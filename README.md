# EntryVault — private entry-profile agent on Terminal 3

Store your hackathon entry profile once in your own Terminal 3 tenant vault,
then generate a ready-to-paste submission packet for each grant — without
re-typing name / email / country / wallet / GitHub into every form.

Built for the Terminal 3 Build+Scale Agent Micro Grant
(DoraHacks, deadline 2026-12-24 15:59 UTC).

## Honest scope

- Data lives in YOUR T3 tenant KV map (`tenant.maps`); whoever holds your key
  can read it. We do **not** claim zero-knowledge proofs or TEE contracts in
  this version.
- Every user brings their own T3 API key (from the T3 claim page) and gets
  their own `tenantDid`. No shared key is embedded anywhere in this repo.
- Mock mode (no key) is a local demo only, clearly labelled
  `mock-demo-not-counted`, and is never counted in the adoption dashboard.
- EntryVault does not auto-submit anything; it produces a packet you paste
  into the form yourself (whole-packet copy + per-field copy buttons).

## Run the local demo (no key, no network, no install)

```bash
node demo.mjs        # validate -> packet -> per-field values -> dashboard export
node --test          # unit tests for the core logic (src/packet.mjs)
```

Or open `index.html` in any browser: fill the profile → **Generate submission
packet** → copy each field (or the whole JSON) into the DoraHacks form.
"Save profile in this browser" keeps it in `localStorage` for the next visit
(mock mode only; nothing leaves the browser).

## Run against real Terminal 3 (your own key)

```bash
npm install
export T3N_API_KEY=<your key from the T3 claim page>
npm run connect      # src/t3-connect.ts — prints: Connected as: <tenantDid>
```

`src/t3-connect.ts` follows the official ADK quickstart pattern
(handshake → `authenticate`). The key is read from the environment only —
never hardcode it, never commit it.

> Status: the real-T3 path is wired to the official quickstart but has not
> been run with a live key yet, so the DID prefix (`did:t3n:` vs
> `did:terminal3:`) and credit consumption still need verification on the
> first real run. Until then, real adoption counts are 0 and the dashboard
> says so.

## Adoption dashboard

`dashboardExport()` in `src/packet.mjs` reports unique DIDs / real packets /
credits consumed from **real runs only**; mock packets are tallied separately
as `mockPacketsExcluded`. Export that JSON as submission proof — it will show
zeros until real users run it with their own keys, which is the honest number.

## Layout

- `index.html` — self-contained demo page (works from `file://`)
- `src/packet.mjs` — core logic: validation, packet building, dashboard export
- `src/t3-connect.ts` — real Terminal 3 connection (official quickstart pattern)
- `demo.mjs` — CLI end-to-end mock demo
- `test/packet.test.mjs` — unit tests (`node --test`)
