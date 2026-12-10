# starcharts — outside backends

Tiered backlog of every outside source or service this project talks to (rule: every project with outside sources keeps this file).
Status: live · planned · idea. Account/plan: what it needs. Caveats: rights/terms. Token: the credential the call needs (name the vault item or the kind, never a value). Token-less by: a route that needs no credential, or "unclear".

| tier | backend | what for | account / plan | caveats | status | Token | Token-less by |
|---|---|---|---|---|---|---|---|
| real API | InstantDB (hosted realtime database; magic-code sign-in; permission and schema push) | realtime state, sync and auth for users, groups, charts and gifts | InstantDB app (app id in the client code); plan unclear | single-tenant app; rights/terms unclear | live | `INSTANT_TOKEN` (GitHub Actions secret, for the perms and schema push); worker `INSTANT_ADMIN_TOKEN` (wrangler secret, for join-group); kind only | unclear |
| real API | Azure AI Foundry image generation, `gpt-image-1.5` deployment (`/openai/deployments/<deployment>/images/generations`) | custom star images, called by the Worker (`/api/summon`) and by `scripts/generate-stars.py` | Azure resource `claud-assistant-resource` named in the code; plan unclear | content moderation is left to Azure (`worker/README.md:16`); billing unclear | live | `AZURE_OPENAI_API_KEY` (worker secret; "Pulled from Bitwarden" per the example file); `AZURE_GPT_IMAGE_KEY` env or the vault item named "Azure AI Foundry - GPT Image 1.5" (kind only; values never in the repo) | unclear |
| vendor | Cloudflare Workers platform (Worker `starcharts-summon`, R2 bucket binding `BUCKET`, KV binding `RATE_LIMIT_KV`) | summon and join-group endpoints, image storage, rate limits | Cloudflare account; plan unclear | billing unclear; the KV binding is optional (`README.md:89`) | live | Cloudflare login for `wrangler` and Worker secrets (kind only; vault item unclear) | unclear |

## Where this came from

- InstantDB: `CLAUDE.md:35`, `CLAUDE.md:38`, `CLAUDE.md:43`, `README.md:133`, `app/src/db/client.ts:1`; token use in CI: `.github/workflows/deploy.yml:38`, `.github/workflows/deploy.yml:45`, `.github/workflows/deploy.yml:73`; admin token in the Worker: `worker/src/index.ts:508`, `worker/README.md:30`; magic-code template: `README.md:94`, `README.md:95`.
- Azure image generation in the Worker: `worker/src/index.ts:46` to `worker/src/index.ts:49`, `worker/src/index.ts:227` to `worker/src/index.ts:229`, `worker/src/index.ts:233`, `worker/src/index.ts:237`; example env: `worker/.dev.vars.example:9`, `worker/.dev.vars.example:11`, `worker/.dev.vars.example:12`.
- Azure from the script: `scripts/generate-stars.py:19`, `scripts/generate-stars.py:22`, `scripts/generate-stars.py:107`, `scripts/generate-stars.py:110`.
- Cloudflare: `CLAUDE.md:41`, `README.md:87`, `README.md:126`, `worker/wrangler.toml:23` to `worker/wrangler.toml:25`, `worker/wrangler.toml:30` to `worker/wrangler.toml:31`, `worker/src/index.ts:279`, `worker/src/index.ts:410`.
- Worker endpoints called by the app: `app/src/lib/summon.ts:14`, `app/src/lib/join.ts:18`.

Not rows: the GitHub Pages deploy (`.github/workflows/deploy.yml`) hosts the site and is not a backend; the Google Fonts stylesheet (`app/src/design/globals.css:1`) is a browser font request; the `design_handoff/` prototype loads React from unpkg (`design_handoff/design_handoff_starcharts/Starcharts.html:37`) and is not the shipped app.

Skeleton written 2026-12-10 from the repo's own files only; unclear cells are for the owner.
