# Hosting setup: deploy the worker on Railway Free

Status: proposed (2026-12-05). Pairs with the **Validation** section of [hosting-options.md](hosting-options.md). Nothing here has been run against Railway: no account was created and nothing was deployed. The fact check was done from the vendor docs, so do step 1 and the measurement in step 9 before you move any traffic.

Goal: cold first call ≤45 s. Rollback target: Render (`https://pob2-workbench-worker.onrender.com`).

## 1. Account (free, no card)

1. Go to <https://railway.com> and sign in with GitHub. Don't add a card, don't pick Hobby or Pro, don't add a database, a volume or a bucket.
2. Open **Account → Billing** and confirm the plan reads **Free**.
   - Free is **$5/month of usage, no credit card** ([changelog 2026-12-04](https://railway.com/changelog/2026-12-04-free-plan-5-dollars), [free plan](https://docs.railway.com/pricing/free-plan)).
   - When the $5 runs out, the services **stop until the next cycle**; they are not billed ([free plan](https://docs.railway.com/pricing/free-plan)).
   - Caps: 1 project, 3 services, each ≤1 vCPU and 0.5 GB RAM.
3. If the page offers a trial or an upgrade, skip it. If the plan page doesn't say Free, stop and re-read [hosting-options.md](hosting-options.md) §2.2.

## 2. Create the service from the repo

1. **New Project → Deploy from GitHub repo → `Demonad112/POB2-workbench`**. Grant the Railway GitHub app access to that one repo only.
2. Open the service → **Settings**:
   - **Root Directory**: `/worker`. The Dockerfile and all `COPY` paths live there.
   - **Builder**: Dockerfile (Railway detects `worker/Dockerfile`). Leave the build command and start command empty; the image's `CMD` runs `server.py`.
   - **Replicas**: 1. **Region**: leave the Free default (Free can't pick one).
   - **Serverless / App Sleeping**: leave on. It is how Free idles ([serverless](https://docs.railway.com/deployments/serverless)).
3. **Settings → Deploy → Healthcheck Path**: `/health`. Timeout: 300 s (the first build pulls PoB2 from GitHub and boots LuaJIT).
4. **Settings → Networking → Generate Domain**. Target port: leave it on the auto-detected value (the worker reads `PORT`, which Railway injects). Copy the URL, referred to below as `https://<railway-url>`.

## 3. Variables (no secrets needed)

Add under **Variables**:

```
ALLOWED_ORIGIN=https://demonad112.github.io
```

- `PORT` is injected by Railway. Don't set it.
- Don't set `API_TOKEN`: the hosted worker is open, as on Render today, and the frontend sends no token for the hosted endpoint.
- Optional, not recommended: `WARMUP=0` disables the boot-time throwaway job.
- Everything else (`CALC_TIMEOUT=90`, `BOOT_TIMEOUT=45`, `LOCK_TIMEOUT=60`) keeps its default. The frontend reads these from `/health`.

## 4. Verify the deploy

```bash
URL=https://<railway-url>
curl -s -o /dev/null -w "health %{http_code} %{time_total}s\n" "$URL/health"
curl -s "$URL/health" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['status'], d['pob2_commit_short'], d['daemon_alive'])"
# expect: ok 5b1fd93 True
curl -s -i -X OPTIONS "$URL/api/calc" -H "Origin: https://demonad112.github.io" \
  -H "Access-Control-Request-Method: POST" | grep -i -E "^HTTP|access-control"
# expect: 204 and access-control-allow-origin: https://demonad112.github.io
```

Full smoke (from a repo checkout; usage is `smoke_test.py [endpoint] [--timeout SECONDS]`):

```bash
python3 worker/smoke_test.py "$URL" --timeout 120
```

## 5. Point the frontend at it

The hosted endpoint is a constant, so this is a one-line change in `js/live-engine.js:14` (`getAutoConfigEndpoint()` returns `cfg.endpoint || HOSTED_RENDER_ENDPOINT`):

```diff
-  const HOSTED_RENDER_ENDPOINT = 'https://pob2-workbench-worker.onrender.com';
+  const HOSTED_RENDER_ENDPOINT = 'https://<railway-url>';
```

The same URL is hardcoded as a fallback in these places and needs the same edit:

- `js/app.js:1728`, `js/app.js:1824`, `js/app.js:1853`
- `index.html:1093` (help text)
- `tests/e2e/wasm-worker.test.cjs:309` (Playwright route mock)

Per-browser test without a code change: Settings → endpoint → paste `https://<railway-url>` (stored in `localStorage`, and `getAutoConfigEndpoint` honors it). Do this first and measure (step 9) before merging the constant change.

The rename of the constant (`HOSTED_RENDER_ENDPOINT`) is optional churn; leave it for a separate PR.

## 6. Cold wake behaviour to expect

- Railway sleeps a service after 5-10 min without **outbound** traffic. The first request to a sleeping service "may return a 502 Bad Gateway" ([serverless](https://docs.railway.com/deployments/serverless)). A proxy 502 carries no CORS headers, so the browser may log it as a CORS error.
- The client should treat a failed first `/health` as "waking" and retry. The existing Go-deeper wake/timeout pattern (`runDeepCalc`, 90 s) already waits; check that a 502 on the first try is retried rather than surfaced.
- Don't add `WARM_BEFORE_BIND` (see step 8): it delays the first `/health`, which lengthens exactly the window where Railway can return 502.

## 7. Keep-warm

- Don't run a cron or an external uptime monitor. Railway's [acceptable-use policy](https://railway.com/legal/acceptable-use) prohibits "evading usage or billing limits", and pings are not addressed either way. A scheduled ping that exists only to defeat sleeping is the grey area.
- Allowed and enough: the page's existing `/health` call on load (ordinary user traffic). It starts the wake while the user is still reading the page.
- Railway's sleep rule is outbound-based: "traffic that reaches your service will keep it awake" ([serverless](https://docs.railway.com/deployments/serverless)). Any real session therefore stays warm without extra pings.
- Credit budget (estimate from the doc's rates, **not measured on Railway**): a warm container at ~245 MiB is ≈ 0.24 GB × $10/GB-month ≈ $2.4/month for RAM, plus CPU time. It fits $5 only while the service sleeps most of the day. Watch **Usage** during the first week; if the service burns >$3/month, move to the fallback in hosting-options §7.

## 8. Warm-before-bind (not used on Railway)

Measured at 1 CPU / 512 MB (see Validation): moving `warm_daemon()` before the port bind does not change the total time to a finished first call (≈3.7 s vs 4.0 s). It only moves the wait from `/api/calc` into `/health`. It matters only on a host that gives CPU **only while a request is in flight** (Cloud Run, request-based billing). For that fallback, apply this local patch to `worker/server.py` (`if __name__ == "__main__":`, immediately before `server = ThreadingHTTPServer(...)`):

```diff
 if __name__ == "__main__":
+    if WARMUP:
+        warm_daemon()  # boot the LuaJIT daemon and run the throwaway job before the port binds
     server = ThreadingHTTPServer(("0.0.0.0", PORT), WorkerHandler)
@@
-    if WARMUP:
-        # Start after the socket is bound so Render's port scan and /health answer immediately; ...
-        threading.Thread(target=warm_daemon, name="warmup", daemon=True).start()
```

Cloud Run allows up to 4 min to bind. Don't apply on Render (its port scan would time out at 0.1 CPU) or Railway. The measured variant used an env-gated version of this diff and was not committed.

## 9. Re-measure the cold call against the 45 s goal

1. Let the service sleep: no traffic for 15 min.
2. From a terminal (Calgary, so latency is realistic):

```bash
URL=https://<railway-url>
XML=$(python3 - <<'EOF'
import re
print(re.search(r"const SAMPLE_XML = `([\s\S]*?)`;", open("js/sample-build.js").read()).group(1))
EOF
)
t0=$(date +%s.%N)
until [ "$(curl -s -o /dev/null -w '%{http_code}' "$URL/health")" = 200 ]; do sleep 0.5; done
t1=$(date +%s.%N)
python3 -c "import json,sys; print(json.dumps({'xml': sys.argv[1]}))" "$XML" > /tmp/calc.json
curl -s -o /dev/null -w "calc %{http_code} %{time_total}s\n" -X POST "$URL/api/calc" -H 'Content-Type: application/json' --data @/tmp/calc.json
t2=$(date +%s.%N)
echo "wake-to-health: $(echo "$t1 - $t0" | bc) s   wake-to-first-calc: $(echo "$t2 - $t0" | bc) s"
```

3. Repeat 3 times, 15+ min apart. **Pass:** the median wake-to-first-calc is ≤45 s. A 502 before the first 200 counts as part of the wake time.
4. Also check **Railway → Usage** after 48 h, and the memory graph: peak must stay well under 512 MB (locally ~245 MiB; an OOM shows as exit 137).
5. Record the numbers in hosting-options.md **Validation** (a "Railway, measured" row) and flip ADR-0002 to Accepted.

## 10. Rollback to Render

Render stays deployed until the owner deletes it. Don't delete the Render service during the trial.

1. Revert the endpoint constant (step 5), or `git revert` that commit. Users who set the endpoint in Settings can clear it.
2. Redeploy Pages (the `pages.yml` workflow runs on merge).
3. Wake Render with `curl -s https://pob2-workbench-worker.onrender.com/health`. Expect the 49.5 s cold figure from hosting-options §2.4.
4. In Railway: service → **Settings → Danger → Delete service**, or leave it asleep (a sleeping free service costs nothing).
