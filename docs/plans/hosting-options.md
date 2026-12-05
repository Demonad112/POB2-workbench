# Hosting options for the native LuaJIT worker (worker/)

Status: discussion output plus local validation, 2026-12-05 (see §11). Nothing deployed, no accounts created, no code changed.
Recommendation below is **proposed, not confirmed by the owner** (the final-pick question went unanswered).

> **Superseded by Batch 1 (#18, c8b44a3):** the worker now ships a single PoB2 tree at `5b1fd93`. The second tree at `7d6f530` cited in §2.4 and §8.5 is gone, so the image is smaller and boots one daemon. The timings in §2.4 were measured before that change. Re-measure them per §8.

## 0. TL;DR

- **Top pick: Railway Free.** No card, always-free, 1 vCPU / 0.5 GB per service, stops (does not bill) when the $5 monthly credit is spent.
- **Fallback: Google Cloud Run.** Always-free tier, card/billing account required, the only documented hard spend cap, 30-day notice on free-tier changes.
- **Measured-only alternates:** Northflank Sandbox (always-on, card, overage behavior unpublished) and Render free + keep-warm (no card, cold start 49.5 s measured).
- The 45 s cold-start problem is a **CPU** problem (0.1 CPU). Any host with 0.5-1+ vCPU should clear it. The real split between hosts is card and cap policy.

## 1. Owner constraints captured in discussion

- Card policy: no card is best (trial / freemium / credits are fine). If a card is needed, the offer must be **always-free or last more than 3 months**.
- "No surprise charges" stays a hard requirement. That drops hosts that auto-roll into uncapped pay-as-you-go (Azure, Fly) from the top group even though they pass the card rule.
- Student offers: not used (no eligibility stated).

## 2. Facts (primary docs, fetched 2026-12-05)

Short quotes only. "NF" = not found on the pages read.

### 2.1 The six starting hosts

| Host | Facts | Sources |
|---|---|---|
| Hugging Face Spaces (Docker) | CPU Basic = 2 vCPU / 16 GB / 50 GB non-persistent disk. Docs: "Gradio and Docker Spaces run on compute and require a paid plan to create: PRO...". Forum reports Jul-Sep 2026 agree; no reversal found. Sleep duration NF (older 48 h figure not on current page). Port via `app_port` (default 7860), container UID 1000. Timeout, CORS, ping ToS, compute region: NF. | [overview](https://huggingface.co/docs/hub/spaces-overview), [docker](https://huggingface.co/docs/hub/spaces-sdks-docker), [forum 177580](https://discuss.huggingface.co/t/docker-sdk-now-marked-as-paid-when-creating-a-new-space/177580) |
| Google Cloud Run | Free tier (request-based): 2M requests, 180,000 vCPU-s, 360,000 GB-s, 1 GB NA egress per month, per billing account. "A Google Cloud billing account is required". Max 8 vCPU / 32 GiB. Timeout default 5 min, max 60 min. Scale to zero; idle instances kept up to 15 min. Request-based billing: "CPU is only allocated during request processing". Spend caps eligible for Cloud Run; enforcement "isn't instantaneous", overage billed. Montreal and Toronto are Tier 2; no Calgary region; nearest Tier 1 is us-west1 (Oregon). Free-tier eligibility of Tier 2 regions: NF (pricing page is a JS shell). CORS not provided by the platform. | [free tier](https://docs.cloud.google.com/free/docs/gcp-free-tier), [quotas](https://docs.cloud.google.com/run/quotas), [billing-settings](https://docs.cloud.google.com/run/docs/configuring/billing-settings), [container contract](https://docs.cloud.google.com/run/docs/container-contract), [spend caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps), [locations](https://docs.cloud.google.com/run/docs/locations) |
| Azure Container Apps | Always-free grants: 180,000 vCPU-s, 360,000 GiB-s, 2M requests per month per subscription. Consumption max 4 vCPU / 8 GiB (2 / 4 in Consumption-only environments). Scale to zero. Ingress timeout 240 s. Built-in CORS setting. Free account needs phone + card; "Move to pay-as-you-go pricing to continue beyond 30 days"; PAYG has "no cap on service usage". Cold start: NF. | [billing](https://learn.microsoft.com/en-us/azure/container-apps/billing), [containers](https://learn.microsoft.com/en-us/azure/container-apps/containers), [ingress](https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview), [free](https://azure.microsoft.com/en-us/free/) |
| Render free | "free: 0.1 CPU / 512 MB RAM" (this confirms the validation chat's assumption). Spins down after 15 min of no inbound traffic; spin-up "about one minute". 750 free instance hours per workspace per month (744 h in a 31-day month); over the limit, free services are suspended, not billed. Hobby workspace: 5 GB bandwidth, 500 build minutes. "Render might restart a Free web service at any time." No card requirement found. Keep-alive pings: not mentioned in docs, ToS or AUP. `/robots.txt` requests do not wake a spun-down service. Regions: Oregon, Ohio, Virginia, Frankfurt, Singapore. HTTP request timeout: NF. | [free](https://render.com/docs/free), [pricing](https://render.com/pricing), [regions](https://render.com/docs/regions), [AUP](https://render.com/acceptable-use) |
| Koyeb free | Docs still list one Free Instance: 512 MB, 0.1 vCPU, 2 GB SSD, Frankfurt or Washington DC; scales to zero after 1 h, cannot be disabled. Feb 2026 acquisition post: new users "will only be able to sign up" for paid plans; FAQ: "valid payment method" needed; $29 pre-auth hold. | [instances](https://www.koyeb.com/docs/reference/instances), [acquisition post](https://www.koyeb.com/blog/koyeb-is-joining-mistral-ai-to-build-the-future-of-ai-infrastructure), [FAQ](https://www.koyeb.com/docs/faqs/pricing) |
| Oracle Always Free | Docs: A1 is "2 OCPUs and 12 GB" (InfoQ says halved from 4/24 on 2026-06-15; Oracle has not confirmed). Idle reclaim: over 7 days, CPU p95 <20%, network <20%, memory <20% (A1). Home region permanent. Card requirement: NF. No Always Free container service listed. | [Oracle docs](https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm), [InfoQ](https://www.infoq.com/news/2026/07/oracle-cloud-free-tier-limits/) |

### 2.2 Additional hosts

| Host | Facts | Sources |
|---|---|---|
| Railway Free | Changelog 2026-12-04: Free goes "from $1 to $5 of usage every month with no credit card required". Per-service max 1 vCPU / 0.5 GB RAM / 1 replica / 4 GB image. Sleeps 5-10 min after outbound silence; "traffic that reaches your service will keep it awake"; first request "may return a 502 Bad Gateway". When $5 runs out, "your services stop until the next billing cycle". Usage prices: RAM $10/GB/month, CPU $20/vCPU/month. HTTP requests up to 15 min if data flows, 5 min idle. Dockerfile at repo root supported (no plan restriction stated). Free cannot pick a region ("Railway picks"); regions list includes US West Metal. AUP bars "evading usage or billing limits"; pings not named. Shared vs dedicated vCPU on Free: NF. | [free plan](https://docs.railway.com/pricing/free-plan), [changelog](https://railway.com/changelog/2026-12-04-free-plan-5-dollars), [serverless](https://docs.railway.com/deployments/serverless), [limits](https://docs.railway.com/networking/public-networking/specs-and-limits), [AUP](https://railway.com/legal/fair-use) |
| Northflank Sandbox | "Always on, no sleeping"; "Up to $20/mo of resources"; 2 services, 2 jobs. "A valid payment method is required." Dockerfile + GitHub builds included. nf-compute-50 (0.5 vCPU / 1 GB) listed at $12/mo; whether Sandbox may run it: NF ("Free projects have separate limits", numbers unpublished). Default $50 billing threshold on new accounts; free-project overage behavior: NF. Regions include us-west, us-west-california, canada-central; free-project region choice: NF. Docs: not for production. ToS bars automated access "unless... provided by Northflank". | [pricing](https://northflank.com/pricing), [billing docs](https://northflank.com/docs/v1/application/billing/pricing-on-northflank), [thresholds](https://northflank.com/docs/v1/application/billing/billing-thresholds), [terms](https://northflank.com/legal/terms) |
| Fly.io | New Free plan 2026-11-23. $1 credit without card (expires in 7 days); $5/month once a card is added. At $5 the org moves to PAYG and "the whole month's usage is billed at standard rates from the first cent". Up to 3 machines. shared-cpu-1x 512 MB = $3.69/month. Autostop cold start ~2 s platform. Regions: yyz (Toronto), sjc, lax, etc.; no Seattle/Vancouver/Calgary. | [free plan](https://docs.fly.io/about/free-trial), [changelog](https://fly.io/changelog/introducing-the-free-plan.md), [pricing](https://docs.fly.io/about/pricing) |
| AWS Lambda (image) | Free plan: $100 credits + up to $100 more, 6 months; card "isn't required... for most new customers"; at expiry "AWS suspends your account", data kept 90 days. Lambda: up to 10,240 MB, 1,769 MB = 1 vCPU, image 10 GB, timeout 900 s (1,800 s in ca-central-1). Function URLs support CORS config. Calgary region ca-west-1 exists. Behavior of background processes between invocations: NF. | [limits](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html), [free FAQ](https://aws.amazon.com/free/faqs/), [URLs](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html) |
| Cloudflare Containers | Free plan: N/A. Included only with Workers Paid ($5/month minimum). Instance up to 4 vCPU / 12 GiB; cold starts "1-3 second range". | [pricing](https://developers.cloudflare.com/containers/pricing/), [limits](https://developers.cloudflare.com/containers/platform/limits/) |
| IBM Code Engine | Free tier exists, amounts NF. Max 12 vCPU / 48 G, timeout 300 s (max 600), scale to zero. Regions incl. ca-tor, us-south (no west coast). IBM FAQ: "Payment details are required up front"; Lite vs PAYG for Code Engine NF. | [limits](https://cloud.ibm.com/docs/codeengine?topic=codeengine-limits), [regions](https://cloud.ibm.com/docs/codeengine?topic=codeengine-regions), [FAQ](https://www.ibm.com/cloud/free/faq) |
| Zeabur free | "No credit card required"; services auto-sleep and wake on next request. Runtime vCPU/RAM on Free: NF. Dockerfile deploy supported; timeout, regions: NF. | [free plan](https://zeabur.com/docs/en-US/pricing/free-plan), [dockerfile](https://zeabur.com/docs/en-US/deploy/dockerfile) |
| Leapcell Hobby | Free; "Up to 3 vCPUs per project (3 vCPUs, 4GB RAM)"; serverless, dormant after ~30 min; 3 GB-hours/month; request timeout 15 min. Dockerfile deploy: NF. Card: NF. | [pricing](https://leapcell.io/pricing), [limits](https://docs.leapcell.io/limit) |
| SnapDeploy free | 512 MB / 0.25 vCPU, 100 container-hours/month, stops after ~15 min idle, wake 60-90 s "on a browser visit"; "A script... or uptime monitor... does not trigger the wake". | [free tier](https://snapdeploy.dev/docs/free-tier) |

### 2.3 Eliminated without ranking

| Host | Reason | Source |
|---|---|---|
| Back4app Containers | Free tier 0.25 CPU / **256 MB** | [pricing](https://www.back4app.com/pricing/container-as-a-service) |
| Sevalla | No permanent free compute; $20 credit valid 1 month; card required | [pricing](https://sevalla.com/pricing) |
| Deno Deploy | JS/TS only; "will be sunset in April 2027" | [docs](https://docs.deno.com/deploy/) |
| DigitalOcean App Platform | Free tier is static sites only | [pricing](https://docs.digitalocean.com/products/app-platform/details/pricing/) |
| Heroku | No free dyno found; Eco is $5 | [pricing](https://www.heroku.com/pricing) |
| Scaleway Serverless Containers | Pages returned HTTP 403 to the fetcher; unread, unranked | n/a |

### 2.4 Worker facts used (repo)

- Image: debian-slim + luajit + python3, PoB2 at pin 5b1fd93 plus a second tree at 7d6f530; `PORT` env respected (default 8080); `/health` is GET; CORS via `ALLOWED_ORIGIN` (default `*`), OPTIONS returns 204.
- `warm_daemon()` runs in a background thread after the socket is bound (`worker/server.py`).
- Timings (validation report §7): local 4 CPU: boot 2.65 s, warmup 4.1 s, first calc ~1 s. Docker 0.1 CPU: first `/api/calc` 49.5 s, workbench 48.5 s, plan 7.0 s, repeat calc 0.19 s. Render cold wake 11.7 s. RSS 223 MiB local, 262 MiB peak at the 512 MB limit.

## 3. Comparison (spec)

Cold-start figures marked (est.) are scaled from the local vs 0.1-CPU timings above. They are not measured on these hosts.

| Host | CPU / RAM | Idle policy | Cold first calc (this image) | Req. timeout | Limits | Card | Ping ToS |
|---|---|---|---|---|---|---|---|
| Railway Free | <=1 vCPU / 0.5 GB | sleep 5-10 min outbound silence | ~8-15 s (est.) | 15 min active / 5 min idle | $5/mo, 3 services | none | not named |
| Cloud Run | 1-8 vCPU / <=32 GiB | scale to 0, idle <=15 min | ~8-15 s at 1 vCPU (est.) | 5 min (max 60) | 180k vCPU-s, 360k GiB-s, 2M req | billing account | not needed |
| Northflank Sandbox | up to $20/mo of resources | always on | none | NF | 2 services | payment method | automation clause |
| Render free | 0.1 CPU / 512 MB | spin down 15 min | 49.5 s (measured) | NF | 750 h, 5 GB bw | none | not addressed |
| Azure ACA | <=4 vCPU / 8 GiB | scale to 0 | NF | 240 s | 180k vCPU-s, 360k GiB-s, 2M req | card + PAYG | not needed |
| Fly.io | shared-cpu-1x 512 MB ($3.69/mo) | autostop | ~8-15 s (est.) | NF | $5/mo, 3 machines | card | n/a |
| Zeabur free | NF | auto-sleep | NF | NF | NF | none | not named |
| IBM Code Engine | <=12 vCPU / 48 G | scale to 0 | NF | 300 s (max 600) | NF | up front | n/a |
| AWS Lambda | <=10 GB | frozen between calls | unknown | 900 s | credits, 6 months | none for most | n/a |
| HF Spaces | 2 vCPU / 16 GB | sleeps | ~6-10 s (est.) | NF | n/a | paid plan | NF |
| Leapcell | up to 3 vCPU / 4 GB | dormant ~30 min | NF | 15 min | 3 GB-h/mo | NF | not named |
| Cloudflare Containers | <=4 vCPU / 12 GiB | inactivity timeout | 1-3 s | n/a | $5/mo min | required | n/a |
| Koyeb | 0.1 vCPU / 512 MB | 0 after 1 h | ~Render | NF | 1 service | required | not named |
| SnapDeploy | 0.25 vCPU / 512 MB | stops 15 min | 60-90 s wake | NF | 100 h/mo | none | scripts can't wake |
| Oracle A1 | 2 OCPU / 12 GB | reclaim if idle | n/a (VM) | n/a | n/a | NF | n/a |

## 4. Pass/fail on hard requirements

Legend: ✅ pass, ⚠️ conditional/unverified, ❌ fail.

| # | Host | Free, no surprise charges | Dockerfile (minor tweak) | >=512 MB | Cold <=45 s | CORS | No VM upkeep | Pings OK if needed | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Railway Free | ✅ stops at $5 | ✅ | ⚠️ exactly 0.5 GB cap | ✅ est. | ⚠️ 502 on wake lacks CORS | ✅ | ⚠️ unaddressed | **candidate** |
| 2 | Cloud Run | ⚠️ card; cap lags | ⚠️ boot before bind | ✅ | ✅ est. | ✅ | ✅ | ✅ not needed | **candidate** |
| 3 | Northflank | ⚠️ overage unpublished | ✅ | ✅ if plan allowed | ✅ always on | ✅ | ✅ | ✅ not needed | verify first |
| 4 | Render + keep-warm | ✅ | ✅ | ✅ | ⚠️ warm only | ✅ | ✅ | ⚠️ unaddressed | measured alternate |
| 5 | Azure ACA | ❌ no PAYG cap | ✅ | ✅ | ✅ est. | ✅ | ✅ | ✅ | not recommended |
| 6 | Fly.io | ❌ auto-PAYG | ✅ | ✅ | ✅ est. | ✅ | ✅ | ✅ | not recommended |
| 7 | Zeabur | ✅ | ✅ | ⚠️ NF | ⚠️ | ✅ | ✅ | ⚠️ | unverified |
| 8 | IBM Code Engine | ⚠️ | ✅ | ✅ | ⚠️ | ✅ | ✅ | ✅ | unverified |
| 9 | AWS Lambda | ⚠️ ends at 6 months | ❌ | ✅ | ⚠️ | ✅ | ✅ | n/a | no |
| 10 | HF Spaces | ❌ paid plan | ✅ | ✅ | ✅ est. | ⚠️ | ✅ | ⚠️ | no |
| 11 | Leapcell | ⚠️ | ⚠️ Dockerfile NF | ✅ | ⚠️ | ✅ | ✅ | ⚠️ | no |
| 12 | Cloudflare Containers | ❌ $5/mo | ✅ | ✅ | ✅ | ✅ | ✅ | n/a | no |
| 13 | Koyeb | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ | ⚠️ | no |
| 14 | SnapDeploy | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ | no |
| 15 | Oracle | ⚠️ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | reference only |

Ranking order is the table order (1 = best).

## 5. Interpretation (not facts)

1. Cold start scales with CPU. Local 4 CPU first calc is ~1 s; 0.1 CPU is 49.5 s. A host giving >=0.5-1 vCPU should land well under 45 s. This is an extrapolation until measured.
2. **Cloud Run needs one real tweak.** `warm_daemon` boots after the port is bound. Under request-based billing, CPU is allocated only while a request is in flight (startup CPU is allocated until the instance is ready). Boot the daemon before binding the port (allowed up to 4 min), or use instance-based billing. Either changes the free-tier maths.
3. **Railway's first wake can be a browser-visible CORS error.** A proxy 502 has no CORS headers, so the client needs a retry-on-wake path. The page's `/health` ping on load can pre-wake the service, as the Render design already assumes.
4. **Railway credit burn is an estimate.** Always-on at ~0.26 GB RSS is about $2.6/month of RAM plus CPU, so it likely fits $5 even if inbound traffic keeps it awake. Needs measurement.
5. **Render keep-warm uses 744 of 750 free hours** for one service and leaves no room for another. A restart ("at any time") brings back a 49.5 s cold hit, which breaches the 45 s budget.
6. Northflank would remove cold starts entirely, but a card plus unpublished overage behavior is the opposite of "no surprise charges" until tested.
7. Free tiers move fast: Railway changed yesterday, HF Docker closed in July, Koyeb in February, Oracle in June. Prefer a host that commits to notice (Cloud Run: 30 days) or is cheap to leave. The worker is one stateless container, so leaving is cheap on every candidate.

## 6. Discussion outcome

- Owner's card rule recorded in section 1.
- Owner asked for a ranked top 15 (section 4). The ranking was presented.
- Final top/fallback pick: **not answered**. The recommendation below is the assistant's default and is unconfirmed.

## 7. Recommendation (proposed)

- **Top pick: Railway Free.** Only host that is no-card, always-free, stop-not-bill, and gives real CPU. Accept: client retry on first wake, Railway-chosen region, and a free plan that may change.
- **Fallback: Google Cloud Run (us-west1).** Stable terms, spend cap, no pings needed. Accept: billing account, the boot-before-bind tweak, and a spend cap that is not instant.
- **Measured-only alternates:** Northflank Sandbox (if overage behavior is acceptable) and Render free + keep-warm.
- Not recommended: Azure and Fly (uncapped PAYG), HF (paid), the rest per section 4.

## 8. What must be measured to confirm the pick

Run each on the same sample build with the same client timeout. Record for Railway and Cloud Run (and Northflank if tried):

1. Cold wake: time from sleeping to `/health` 200, and whether a 502 or 503 appears first.
2. First `/api/calc` after wake, on a fully cold instance (target <=45 s).
3. Warm `/api/calc` (target 0.2-7 s) and repeat (cache hit).
4. `/autoconfig/plan` warm (local 3-7 s; Render 0.1 CPU 7.0 s).
5. Workbench review (the 7d6f530 tree, if still used).
6. RSS peak under a plan run (Render 262 MiB). Needs a platform metric or `ps` in the container.
7. CORS from https://demonad112.github.io: preflight and a real POST, plus the wake-time error path.
8. Credit/quota burn over 48 h idle and with the page's `/health` ping (Railway $ used; Cloud Run vCPU-s used).
9. Cloud Run only: whether us-west1 and Canadian regions count against the free tier in the console, and a spend-cap dry run.
10. Region and latency from Calgary.

## 9. Risks

| Risk | Host | Mitigation |
|---|---|---|
| Free plan shrinks or closes | Railway, all | Keep the image host-agnostic; Cloud Run as fallback; re-check before each release |
| 0.5 GB cap vs 262 MiB peak | Railway | Measure RSS under a plan run; OOM would show as exit 137 |
| First-wake 502 appears as a CORS error | Railway | Client retry with the "waking" progress message; pre-wake with `/health` on page load |
| Ping/keep-warm not covered by ToS | Railway, Render | Prefer designs that do not need pings; a page-load `/health` is ordinary user traffic |
| Spend cap lag; billing-account card on file | Cloud Run | Set a low cap and a budget alert; the cap pauses services with 5xx |
| Free-tier eligibility of Tier 2 regions unverified | Cloud Run | Use us-west1 (Tier 1) |
| CPU throttling of background boot | Cloud Run | Boot daemon before bind |
| Unpublished overage behavior | Northflank | Do not adopt before a real signup test |
| Estimates not measured | all | Section 8 |
| Worker caches are in-memory; sleep or restart loses them | all | Expected; first call after wake pays the boot |

## 10. Unverified / not found

Railway Free vCPU shared vs dedicated; Cloud Run pricing-page free-tier by region tier; Northflank free-project caps and overage; Zeabur runtime specs; IBM Code Engine free amounts and Lite eligibility; Leapcell Dockerfile and card; Scaleway (403); HF compute region, timeout and CORS; Render HTTP request timeout; Oracle card requirement. Each is tagged NF where it matters above.

## 11. Validation (Batch 7, research half; 2026-12-05)

Goal: cold first call ≤45 s, or a documented trade-off. Nothing was deployed and no account was created. Deploy steps for the winner: [hosting-setup.md](hosting-setup.md). Decision record: [ADR-0002](../adr/0002-worker-hosting.md) (Proposed).

### 11.1 Method

- Image: `worker/Dockerfile` at `main` (PoB2 `5b1fd93`), built with the sandbox workaround from `handoff-batch-4.md` (host clone instead of `git fetch`, proxy CA for apt). The workaround is not committed.
- Run: `docker run -d --cpus=<N> --memory=<M>` on a 4-core, 16 GB Linux container; one run at a time, container removed after each.
- Per run, a Python harness (stdlib, uncommitted) polls `GET /health` every 50 ms from `docker run`, then immediately POSTs `/api/calc` with `SAMPLE_XML` from `js/sample-build.js` (the "sample XML" in `tests/fixtures/README.md`). This is the page-load pattern: `/health` first, calc right after.
- Then 7 more `/api/calc` calls, each with a different XML comment so none is a cache hit (**warm p50**), then one repeat (cache hit, ~2 ms in every run).
- Peak memory: max of `docker stats --no-stream` `MemUsage`, sampled continuously (about 1 s per sample; excludes page cache). `OOMKilled` was `false` in every run.
- Median of 3 runs for every row except the 0.1 CPU rows (see caveats).
- Warm-before-bind variants are an **uncommitted** bind-mounted copy of `server.py` with an env switch just before `ThreadingHTTPServer(...)`:
  - `base`: current behaviour (bind, then `warm_daemon` in a thread);
  - `full`: `warm_daemon()` (boot + throwaway job) before the port binds;
  - `boot`: `DAEMON.boot()` only, before bind;
  - `nowarm`: `WARMUP=0` (the first request boots the daemon).

### 11.2 Results (seconds; peak in MiB)

"Health" = `docker run` to first `/health` 200. "First calc" = duration of the first `/api/calc`. "Total" = `docker run` to first calc finished (the number to compare with 45 s).

| Limits (host class) | Variant | n | Health | First calc | **Total** | Warm p50 | Peak MiB |
|---|---|---|---|---|---|---|---|
| 1 CPU / 512 MB (Railway cap, Cloud Run 1 vCPU, the requested baseline) | base | 3 | 0.2 | 3.5 | **3.7** | 0.5 | 245 |
| | full | 3 | 3.7 | 0.4 | 4.0 | 0.4 | 237 |
| | boot | 3 | 2.3 | 1.6 | 3.9 | 0.4 | 251 |
| | nowarm | 3 | 0.2 | 3.6 | 3.9 | 0.5 | 244 |
| 2 CPU / 1 GB (HF Spaces class; Cloud Run 2 vCPU) | base | 3 | 0.2 | 3.4 | 3.6 | 0.4 | 240 |
| | full | 3 | 3.7 | 0.4 | 4.0 | 0.4 | 242 |
| | boot | 3 | 2.6 | 1.6 | 4.1 | 0.4 | 248 |
| | nowarm | 3 | 0.2 | 3.2 | 3.4 | 0.4 | 245 |
| 0.5 CPU / 1 GB (Northflank nf-compute-50) | base | 3 | 0.2 | 7.1 | **7.3** | 0.9 | 236 |
| | full | 3 | 7.6 | 0.9 | 8.6 | 1.0 | 248 |
| | boot | 3 | 5.3 | 4.1 | 9.5 | 1.1 | 239 |
| | nowarm | 3 | 0.2 | 8.2 | 8.4 | 1.2 | 246 |
| 0.25 CPU / 512 MB (no listed host; interpolation) | base | 3 | 0.3 | 15.9 | 16.2 | 2.2 | 242 |
| | full | 3 | 17.4 | 2.0 | 19.1 | 2.1 | 235 |
| | boot | 3 | 10.7 | 7.6 | 18.3 | 1.9 | 245 |
| | nowarm | 3 | 0.4 | 15.9 | 16.3 | 2.1 | 246 |
| 0.1 CPU / 512 MB (Render free, Koyeb free) | base | **1** | 0.9 | 44.6 | **45.5** | 5.2 | 238 |
| | full | **1** | 42.7 | 5.2 | 47.9 | 5.2 | 244 |

Fly shared-cpu-1x 512 MB was not run: its share is a burstable fraction of a core with no single `--cpus` equivalent. Place it between the 0.25 and 1 CPU rows.

Earlier real-Render figure for comparison (§2.4, validation report §7): first `/api/calc` 49.5 s, workbench 48.5 s, warm 0.19-7 s, peak 262 MiB.

### 11.3 Findings

Facts:
- At 1 CPU the full cold path (container start → first calc done) is **3.7 s**; at 0.5 CPU 7.3 s; at 0.25 CPU 16.2 s; at 0.1 CPU **45.5 s** (one run). The curve is close to inverse in CPU, as §5.1 predicted. The §3 estimates of "8-15 s" at 1 vCPU were pessimistic by about 2-4×.
- Memory is flat: peak 235-251 MiB in all 18 rows (no OOM). That is ≈48% of 512 MB, so the Railway 0.5 GB cap has headroom for `/api/calc`. `/autoconfig/plan` and the workbench were **not** measured, and §2.4 saw 262 MiB for them.
- **Warm-before-bind does not move the total.** `full` shifts the wait from `/api/calc` into `/health` (health 0.2 → 3.7 s, first calc 3.5 → 0.4 s at 1 CPU) and the total stays within -0.3 to +2.9 s of `base`, slightly worse at low CPU (+2.4 s at 0.1, +2.9 s at 0.25, +1.3 s at 0.5, +0.3 s at 1). `boot` (daemon only) is no better. `nowarm` ≈ `base`, so today's warm-up thread buys nothing for a client that calls `/api/calc` right after `/health`.

Interpretation:
- It helps only when the user's first call arrives later than the boot (a gap of 4 s at 1 CPU). That gap case was not measured separately. `full`'s 0.4 s first call is the upper bound of the gain, and `base` already captures it whenever the CPU is available during the gap.
- The one place it matters is a host that withholds CPU outside requests (Cloud Run, request-based billing). Cloud Run allocates startup CPU until the instance is ready, so booting before bind is the safe pattern there. That is the only reason to keep the diff on hand (hosting-setup §8).
- Railway at 1 vCPU clears 45 s with about 40 s to spare on this image. The provider's own wake-up (scheduling, image start, the possible 502) is not in these numbers. Render's wake was 11.7 s (§2.4), so budget ~15-20 s total on a host of this class. That is an estimate, not a measurement.

### 11.4 Caveats

- A local container is not the provider's hardware. `--cpus` is a CFS quota on a 4-core host: bursts at full core speed within each 100 ms window. A vendor "vCPU" may be a shared or throttled slice. The same method gave 45.5 s at 0.1 CPU where Render measured 49.5 s, so expect real hosts to be 5-10% slower at the low end.
- Warm image and page cache (image already local); no pull, no scheduling, no network RTT from Calgary, no TLS. Provider wake time is excluded.
- The **0.1 CPU rows are n=1** (owner asked to cut them to save time), so no median. The 45.5 s base row sits on the 45 s line: read it as "borderline fail", consistent with Render's real 49.5 s.
- The three-run spreads at ≥0.25 CPU are tight (e.g. 0.25 CPU base: 15.9, 16.2, 16.6 s).
- Cloud Run's request-based CPU throttling and Railway's credit burn were not simulated.
- `docker stats` excludes page cache; the provider's memory meter may count it.

### 11.5 Free-tier re-check (primary sources, 2026-12-05)

| Host | Sleep | RAM / CPU | Limits | Card | Source |
|---|---|---|---|---|---|
| Render free | spins down after "15 minutes without receiving any inbound traffic"; spin-up "about one minute"; "might restart ... at any time" | "0.1 CPU / 512 MB RAM" | 750 instance hours per workspace per month | not stated explicitly | [docs](https://render.com/docs/free), [pricing](https://render.com/pricing) |
| Railway Free | sleeps 5-10 min after last **outbound** traffic; "traffic that reaches your service will keep it awake"; first request "may return a 502 Bad Gateway" | up to 1 vCPU / 0.5 GB per service, 3 services | "$5 of resource usage each month"; at zero "services stop until the next billing cycle" | none ("no credit card required") | [free plan](https://docs.railway.com/pricing/free-plan), [serverless](https://docs.railway.com/deployments/serverless), [changelog 2026-12-04](https://railway.com/changelog/2026-12-04-free-plan-5-dollars) |
| Cloud Run | scale to zero | min 512 MiB on 2nd gen; 1 vCPU up to 4 GiB | 2M requests, 180,000 vCPU-s, 360,000 GiB-s, 1 GB NA egress per month | "A Google Cloud billing account is required"; free tier "has no end date", 30 days' notice of change | [free tier](https://docs.cloud.google.com/free/docs/gcp-free-tier), [CPU](https://docs.cloud.google.com/run/docs/configuring/cpu), [memory](https://docs.cloud.google.com/run/docs/configuring/memory-limits) |
| Fly.io | machines auto-stop | smallest always-on machine is $2.19/month (shared-cpu-1x 256 MB) | free plan: $1 credit that lapses in 7 days without a card; $5/month with one; at the $5 "your organization moves to Pay As You Go" | required for the $5; org-wide card on file per pricing page | [free plan](https://docs.fly.io/about/free-trial), [pricing](https://docs.fly.io/about/pricing) |
| Koyeb | "scale down to zero ... for 1 hour" | "512MB of RAM, 0.1 vCPU", Frankfurt or Washington | one free instance per organization | "require a credit card", $29 pre-auth hold | [instances](https://www.koyeb.com/docs/reference/instances), [FAQ](https://www.koyeb.com/docs/faqs/pricing) |
| Northflank Sandbox | "Always on, no sleeping" | "Up to $20/mo of resources"; compute "Limited" | 2 services, 2 jobs, 1 database | "A valid payment method is required"; overage at the cap: not found | [pricing](https://northflank.com/pricing) |

Changes against §2: none that move the ranking. Details added: Fly's smallest always-on machine ($2.19/month) and its page-to-page card wording conflict; Cloud Run's 512 MiB floor for second-generation. Keep-alive/ping policy: **not found** on any of these pages (Railway's AUP bars "evading usage or billing limits" and is silent on pings). The Cloud Run pricing page returned no content to the fetcher, so free tier by region tier is still NF (§10).

### 11.6 Ranked recommendation

1. **Railway Free.** Measured 3.7 s total at its 1 vCPU / 0.5 GB cap (≈40 s margin), 245 MiB peak (≈48% of 0.5 GB), no card, stop-not-bill at $5. Wins because it is the only candidate that clears 45 s with room **and** satisfies the owner's card rule **and** can't surprise-bill. Accept: Railway-picked region, a possible 502 on first wake (client retry), a free plan that changed yesterday, and an unmeasured credit burn.
2. **Google Cloud Run (us-west1), fallback.** Same CPU class gives the same ~4 s. Terms are the most stable (30 days' notice), and the spend cap is real, but it needs a billing account and the warm-before-bind patch (§11.3), and the cap lags.
3. **Northflank Sandbox.** Always on, no cold start at all, and 8.4 s even if it runs at 0.5 CPU on a restart. Held back by the card and by overage behaviour that no page states. Test before relying on it.
4. **Render free (current).** 45.5 s local and 49.5 s measured on Render: fails the goal. With a ~90 s client timeout and a progress message it is usable as the rollback host only. Keep-warm would use 744 of 750 hours and doesn't survive a restart.
5. Not recommended: Fly and Azure (auto pay-as-you-go), Koyeb (card, same 0.1 CPU as Render), HF (paid Docker), per §4.

If Railway's real first-wake exceeds 45 s when measured with the hosting-setup §9 procedure, the accepted trade-off is: keep the 90 s Go-deeper timeout, show the "waking" progress message, and fall back to Cloud Run.
