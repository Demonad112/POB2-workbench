## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `Demonad112/POB2-workbench` (via `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Commands

- Fast checks (CI `unit` job, ~10s): `scripts/check.sh` — worker `test_server_unit`, `node --test tests/unit/*.test.cjs`, `shellcheck scripts/*.sh`, `node --check js/*.js`.
- WASM e2e (CI `wasm-e2e`, ~6 min): `scripts/check.sh e2e` — Playwright 1.63.0 + Chromium; loads pako from cdn.jsdelivr.net; the Render worker is mocked.
- Native worker (CI `docker` job): `scripts/dev-docker.sh` (= `up build run smoke test`, ~2–3 min cold). Steps: `up | build | run | smoke | test | integration | logs | stop`. `integration` runs `test_autoconfig`, then `worker/test_workbench.py` and `worker/test_stun_invariants.py` on `tests/fixtures/{corpus,real-builds,pobr}` against `:8080`.
- Refresh the WASM data pack after a PoB2 patch: see README ("Refreshing the PoB2 Data Pack"). A full WASM rebuild needs Emscripten, which cloud sessions don't have.

## Cloud-session gotchas (handled by `scripts/dev-docker.sh`)

- No Docker daemon runs at session start; `dev-docker.sh up` starts `dockerd` (log: `/tmp/dockerd.log`).
- Docker Hub often returns 429 here; the script falls back to `mirror.gcr.io/library/debian:bookworm-slim` and tags it `debian:bookworm-slim`.
- The builder stage's `git fetch` of PoB2 fails TLS through the agent proxy. The script builds from a temp copy of `worker/` that trusts `/root/.ccr/ca-bundle.crt` in the builder stage only, with `--network host` and `https_proxy` only (the proxy returns 405 to plain-HTTP apt). Don't edit `worker/Dockerfile` for this: any `worker/**` change redeploys Render and costs a cold boot.
- Python here is 3.13; CI uses 3.11.
- PoB2 pin: `97b8e1d340ec2a498ac15818885033a1c6370236` (worker/Dockerfile `POB2_COMMIT` + `wasm/pob2-data-manifest.json`; ADR-0001 rule, ADR-0003 pin). Change both together.

## External resources

- GitHub Pages: https://demonad112.github.io/POB2-workbench/ — deploys on push to `main` via `.github/workflows/pages.yml`.
- Render web service `pob2-workbench-worker` (oregon, free plan, Docker, root `worker/`, blueprint `render.yaml`): https://pob2-workbench-worker.onrender.com. `ALLOWED_ORIGIN`, `API_TOKEN` and `CALC_TIMEOUT` live in the Render dashboard (never in the repo). Free-tier cold boot can take over 20s.
