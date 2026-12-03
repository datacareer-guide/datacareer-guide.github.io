# Deploy

The site is static pages plus a handful of Worker routes: the waitlist endpoint,
the auth flow, the account page and `/llms.txt` is prerendered. Cloudflare serves
`dist/client` as assets and `dist/server/entry.mjs` as the Worker.

`main` deploys through `.github/workflows/deploy.yml`. Nothing else does.

## Once, per account

Two resources must exist before the first deploy, and their ids replace the
zeros in `wrangler.jsonc`.

```bash
bunx wrangler login                       # or CLOUDFLARE_API_TOKEN in the shell

bunx wrangler d1 create linhagem          # prints database_id
bunx wrangler kv namespace create SESSION  # prints id
```

Paste both into `wrangler.jsonc`:

```jsonc
"d1_databases": [{ "binding": "DB", "database_name": "linhagem", "database_id": "<d1 id>", ... }]
"kv_namespaces": [{ "binding": "SESSION", "id": "<kv id>" }]
```

Apply the schema to the real database:

```bash
bunx wrangler d1 migrations apply linhagem --remote
```

## Secrets in GitHub

| secret | where |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → My Profile → API Tokens, template "Edit Cloudflare Workers" |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard, right column of the account home |

Without both, the deploy job fails before uploading anything.

## Domain

`wrangler.jsonc` declares `linhagem.dev.br` as a custom domain on the Worker.
The zone must be on Cloudflare and the nameservers must point at it; Cloudflare
issues the certificate on the first deploy that includes the route.

## Variables the site reads at runtime

Set with `wrangler secret put <NAME>` for production, and in `.dev.vars` locally
(copy `.dev.vars.example`).

| name | effect when absent |
|---|---|
| `PUBLIC_WAITLIST_ENDPOINT` | not read at runtime; build-time override only. Leave unset to use `/api/waitlist` |
| `GITHUB_CLIENT_ID` | login runs in development mode, with a local identity and no GitHub call |
| `GITHUB_CLIENT_SECRET` | same |

## After the first deploy

1. `curl -I https://linhagem.dev.br/` → 200 and `content-type: text/html`.
2. `curl -s https://linhagem.dev.br/llms.txt | head` → the generated index.
3. `curl -s https://linhagem.dev.br/robots.txt` → the policy and the sitemap.
4. `curl -s -X POST https://linhagem.dev.br/api/waitlist -H 'content-type: application/json' -d '{"email":"deploy@linhagem.dev.br"}'` → `{"ok":true}`, then check the row:
   `bunx wrangler d1 execute linhagem --remote --command "select email from waitlist"`.
5. `curl -s -o /dev/null -w '%{http_code}' https://linhagem.dev.br/conta` → 200.
6. Open `/conta`: with no credentials it must say it is a development identity.

## Rollback

`wrangler rollback` returns the previous version of the Worker and its assets in
one step. The D1 schema is not rolled back by that; a migration that only adds
tables and columns is safe to leave in place.
