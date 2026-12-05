# ADR-0002: Host the native worker on Railway Free

Status: proposed (2026-12-05). Becomes accepted after the owner measures a real Railway cold call with [hosting-setup.md](../plans/hosting-setup.md) §9.

## Context
- Render free (0.1 CPU / 512 MB) cold first call is 49.5 s, over the 45 s goal (outline §5, D8, D16).
- Local container measurements ([hosting-options.md](../plans/hosting-options.md) §11): 3.7 s at 1 CPU / 512 MB, 7.3 s at 0.5 CPU, 16.2 s at 0.25 CPU, 45.5 s at 0.1 CPU (n=1). Peak memory about 245 MiB throughout.
- Owner constraints: no card preferred (a card only for an always-free or >3-month offer), no surprise charges.

## Decision
- Move the hosted worker to Railway Free (up to 1 vCPU / 0.5 GB, $5/month, no card, services stop rather than bill).
- Fallback: Google Cloud Run (us-west1). Rollback: Render, kept deployed during the trial.
- Do not change `worker/server.py`: booting the daemon before the port binds did not change the total first-call time at any CPU level. It is only needed on Cloud Run (hosting-setup §8).
- Free tiers move: re-check the facts before each release.

## Consequences
- Expected cold path ≈ 3.7 s of compute plus the provider's wake time (unmeasured, budget about 15-20 s).
- The first request to a sleeping Railway service may return a 502 without CORS headers, so the client must retry; keep the 90 s Go-deeper timeout and progress message.
- Credit burn from an always-warm container is an estimate (about $2.4/month RAM) and must be watched for the first week.
- If the measured wake exceeds 45 s, the documented trade-off is the 90 s timeout plus progress message, with Cloud Run as the next step.
