#!/usr/bin/env bash
# Build, run and test the native LuaJIT worker (worker/) locally, including in Claude Code cloud sessions.
#
# Usage: scripts/dev-docker.sh [up|build|run|smoke|test|integration|logs|stop|all]...
#   up           start dockerd if no daemon answers (cloud containers don't start one)
#   build        build pob2-live-worker from worker/
#   run          (re)start the "worker" container on :8080 and wait for /health
#   smoke        worker/smoke_test.py against :8080
#   test         in-image unittests (test_lua_restore, test_group_index), as CI runs them
#   integration  test_workbench.py + test_stun_invariants.py on every fixture corpus, as CI runs them
#   logs         container logs
#   stop         remove the container
#   all          up build run smoke test (default)
#
# Cloud-session workarounds, applied only when needed:
#   - Docker Hub rate limits (429): the base image is pulled from mirror.gcr.io and tagged debian:bookworm-slim.
#   - Agent HTTPS proxy: if /root/.ccr/ca-bundle.crt exists, the build runs from a temp copy of worker/ whose
#     builder stage trusts that CA, with --network host and https_proxy only (the proxy rejects plain-HTTP apt).
#     The committed Dockerfile is never changed, so CI and Render build exactly what is in the repo.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IMAGE="${IMAGE:-pob2-live-worker}"
CONTAINER="${CONTAINER:-worker}"
PORT="${PORT:-8080}"
ENDPOINT="http://127.0.0.1:${PORT}"
BASE_IMAGE="debian:bookworm-slim"
MIRROR_IMAGE="mirror.gcr.io/library/${BASE_IMAGE}"
PROXY_CA="${PROXY_CA:-/root/.ccr/ca-bundle.crt}"
CALC_TIMEOUT="${CALC_TIMEOUT:-300}"

log() { printf '==> %s\n' "$*" >&2; }

cmd_up() {
  if docker info >/dev/null 2>&1; then return 0; fi
  command -v dockerd >/dev/null || { echo "dockerd not installed" >&2; exit 1; }
  log "Starting dockerd (log: /tmp/dockerd.log)"
  if [ "$(id -u)" -eq 0 ]; then
    nohup dockerd >/tmp/dockerd.log 2>&1 &
  else
    sudo -n sh -c 'nohup dockerd >/tmp/dockerd.log 2>&1 &'
  fi
  for _ in $(seq 1 30); do docker info >/dev/null 2>&1 && return 0; sleep 1; done
  echo "dockerd did not come up; see /tmp/dockerd.log" >&2
  exit 1
}

ensure_base_image() {
  if docker image inspect "$BASE_IMAGE" >/dev/null 2>&1; then return 0; fi
  log "Pulling $BASE_IMAGE"
  if ! docker pull -q "$BASE_IMAGE" >/dev/null 2>&1; then
    log "Docker Hub pull failed (often 429); using $MIRROR_IMAGE"
    docker pull -q "$MIRROR_IMAGE" >/dev/null
    docker tag "$MIRROR_IMAGE" "$BASE_IMAGE"
  fi
}

cmd_build() {
  cmd_up
  ensure_base_image
  local start=$SECONDS
  if [ -f "$PROXY_CA" ] && [ -n "${HTTPS_PROXY:-${https_proxy:-}}" ]; then
    local proxy="${HTTPS_PROXY:-${https_proxy:-}}"
    local ctx
    ctx="$(mktemp -d)"
    trap 'rm -rf "$ctx"' RETURN
    cp -r "$REPO_ROOT/worker/." "$ctx/"
    cp "$PROXY_CA" "$ctx/proxy-ca.crt"
    # Trust the proxy CA in the builder stage only (right after its apt step); the runtime stage has no
    # ca-certificates and makes no HTTPS calls.
    python3 - "$ctx/Dockerfile" <<'EOF'
import sys
path = sys.argv[1]
src = open(path).read()
marker = "&& rm -rf /var/lib/apt/lists/*\n"
if marker not in src:
    sys.exit("dev-docker.sh: builder apt step not found in worker/Dockerfile; update the CA injection")
inject = "COPY proxy-ca.crt /usr/local/share/ca-certificates/proxy-ca.crt\nRUN update-ca-certificates\n"
open(path, "w").write(src.replace(marker, marker + inject, 1))
EOF
    log "Building $IMAGE through the agent proxy (temp context $ctx)"
    docker build --network host \
      --build-arg "HTTPS_PROXY=$proxy" --build-arg "https_proxy=$proxy" \
      -t "$IMAGE" "$ctx"
  else
    log "Building $IMAGE from worker/"
    docker build -t "$IMAGE" "$REPO_ROOT/worker"
  fi
  log "Build done in $((SECONDS - start))s"
}

cmd_run() {
  cmd_up
  docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
  log "Starting $CONTAINER on $ENDPOINT"
  docker run -d --name "$CONTAINER" -p "${PORT}:8080" -e ALLOWED_ORIGIN="*" "$IMAGE" >/dev/null
  for _ in $(seq 1 120); do
    curl -fsS --noproxy '*' "$ENDPOINT/health" >/dev/null 2>&1 && { log "Healthy"; return 0; }
    sleep 1
  done
  docker logs "$CONTAINER" | tail -20 >&2
  echo "Worker did not become healthy within 120s" >&2
  exit 1
}

cmd_smoke() {
  python3 "$REPO_ROOT/worker/smoke_test.py" "$ENDPOINT" --timeout 120
}

cmd_test() {
  cmd_up
  docker run --rm -e POB2_FAULT_INJECTION=1 -e CALC_TIMEOUT="$CALC_TIMEOUT" \
    -v "$REPO_ROOT":/repo:ro -w /repo/worker "$IMAGE" \
    python3 -m unittest -v test_lua_restore test_group_index
}

cmd_integration() {
  cmd_up
  docker run --rm -e CALC_TIMEOUT="$CALC_TIMEOUT" -v "$REPO_ROOT":/repo:ro -w /repo/worker "$IMAGE" \
    python3 -m unittest -v test_autoconfig
  local corpus
  for corpus in corpus real-builds pobr; do
    python3 "$REPO_ROOT/worker/test_workbench.py" "$REPO_ROOT/tests/fixtures/$corpus" --endpoint "$ENDPOINT"
    python3 "$REPO_ROOT/worker/test_stun_invariants.py" "$REPO_ROOT/tests/fixtures/$corpus" --endpoint "$ENDPOINT"
  done
}

cmd_logs() { docker logs "$CONTAINER"; }
cmd_stop() { docker rm -f "$CONTAINER" >/dev/null 2>&1 || true; }

[ $# -eq 0 ] && set -- all
for step in "$@"; do
  case "$step" in
    all) cmd_up; cmd_build; cmd_run; cmd_smoke; cmd_test ;;
    up|build|run|smoke|test|integration|logs|stop) "cmd_$step" ;;
    *) echo "Unknown step: $step (see header of $0)" >&2; exit 2 ;;
  esac
done
