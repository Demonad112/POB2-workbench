#!/usr/bin/env bash
# Run CI's checks locally. Usage: scripts/check.sh [fast|lint|e2e|all]   (default: fast)
#   fast  the CI "unit" job: worker unit tests, JS unit tests, shell lint, JS syntax check (~10s)
#   lint  shellcheck scripts/*.sh (skipped with a note if shellcheck isn't installed)
#   e2e   the CI "wasm-e2e" job: Playwright + Chromium against the in-browser WASM engine (~6 min)
#   all   fast, then e2e
# The native-worker (docker) job lives in scripts/dev-docker.sh.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

fast() {
  echo "==> Worker unit tests"
  (cd worker && python3 -m unittest test_server_unit)
  echo "==> JS unit tests"
  node --test tests/unit/*.test.cjs
  lint
  echo "==> JS syntax check"
  for f in js/*.js; do node --check "$f"; done
}

lint() {
  if command -v shellcheck >/dev/null 2>&1; then
    echo "==> Shell lint"
    shellcheck scripts/*.sh
  else
    echo "==> Shell lint skipped: shellcheck not installed (CI runs it)"
  fi
}

e2e() {
  if ! node -e "require('playwright')" >/dev/null 2>&1; then
    echo "==> Installing playwright@${PLAYWRIGHT_VERSION:-1.63.0} (not found)"
    npm install --no-save --no-package-lock "playwright@${PLAYWRIGHT_VERSION:-1.63.0}"
    npx playwright install chromium
  fi
  echo "==> WASM worker end-to-end tests"
  node --test tests/e2e/wasm-worker.test.cjs
}

case "${1:-fast}" in
  fast) fast ;;
  lint) lint ;;
  e2e) e2e ;;
  all) fast; e2e ;;
  *) echo "Usage: $0 [fast|lint|e2e|all]" >&2; exit 2 ;;
esac
