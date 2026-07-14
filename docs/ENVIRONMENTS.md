# Infrastructure setup (Pulumi + Vercel + link-env)

This repo uses four git environments and three Pulumi stacks.

| Git branch | Vercel | Pulumi stack | Postgres | Redis |
|------------|--------|--------------|----------|-------|
| `local` (compose) | — | — | Docker | Docker |
| `dev` | Preview / project | `dev` | Neon branch `dev` | Upstash `actaiq-dev` |
| `qa` | Preview / project | outputs on `dev` | Neon branch `qa` | Upstash `actaiq-qa` |
| `staging` | Preview / project | `staging` | Neon branch `staging` (child of prod) | Upstash `actaiq-staging` |
| `main` | Production | `prod` | Neon branch `production` | Upstash `actaiq-prod` |

Staging is a **Neon branch parented on production**. Changes on staging never write back to prod. Running `pnpm link-env staging` resets that branch from prod (then flushes staging Redis) so you always start from a prod snapshot.

## Prerequisites

1. [Pulumi](https://www.pulumi.com/docs/install/) CLI + free Pulumi Cloud account
2. [Neon](https://console.neon.tech) account + API key (`NEON_API_KEY`) + org id
3. [Upstash](https://console.upstash.com) account + email + management API key
4. [Vercel](https://vercel.com) free account + GitHub repo connected
5. Docker (local only)

> **Free-tier notes**
> - Neon free: one project, several branches — this design fits.
> - Upstash free Redis is one database; this stack creates one Redis **per** env. Use Upstash **pay-as-you-go** (generous free allowance) or temporarily drop qa Redis and share staging.
> - Vercel Hobby: one Production (`main`) + Preview deployments for other branches. Create additional Vercel projects if you want dedicated URLs for staging/dev.

## 1. Create git branches

```bash
# after your first commit on main:
chmod +x scripts/setup-git-branches.sh
./scripts/setup-git-branches.sh
git push -u origin main staging qa dev
```

## 2. Configure Pulumi

```bash
export NEON_API_KEY=...
export UPSTASH_EMAIL=...
export UPSTASH_API_KEY=...

cd infra
pnpm install --ignore-workspace

pulumi login
pulumi stack init prod
pulumi stack init staging
pulumi stack init dev

# neon org id: Neon Console → Account Settings → Organization
pulumi stack select prod
pulumi config set neonOrgId <your-org-id>
pulumi config set appUrl https://actaiq.vercel.app

pulumi stack select staging
pulumi config set neonOrgId <your-org-id>
# Stack reference defaults to <pulumi-org>/actaiq/prod

pulumi stack select dev
pulumi config set neonOrgId <your-org-id>
```

Deploy **prod first** (owns the Neon project), then staging +dev:

```bash
pulumi stack select prod && pulumi up
pulumi stack select staging && pulumi up
pulumi stack select dev && pulumi up
```

## 3. link-env

From the repo root:

```bash
cp .env.secrets.example .env.secrets   # fill secrets
export NEON_API_KEY=...                # needed for staging sync

pnpm link-env local
pnpm link-env dev
pnpm link-env qa
pnpm link-env staging   # resets Neon branch from prod + flushes Redis
pnpm link-env prod
```

`link-env` writes `.env` by merging `.env.secrets` with Docker or Pulumi outputs.

## 4. Vercel

```bash
npm i -g vercel
vercel login
vercel link                 # create/link project
```

Recommended Hobby setup:

1. Production branch = `main`
2. Push `staging` / `qa` / `dev` → Preview deployments
3. In Vercel → Settings → Environment Variables, paste Pulumi outputs
   (`POSTGRES_URL`, `REDIS_URL`, …) scoped to Production vs Preview

Or mirror stacks with three Vercel projects (`actaiq`, `actaiq-staging`, `actaiq-dev`) for stable URLs on the free tier.

Push env vars from Pulumi:

```bash
cd infra
pulumi stack select prod
pulumi stack output POSTGRES_URL --show-secrets | vercel env add POSTGRES_URL production
# repeat for REDIS_URL, REDIS_PASSWORD, APP_URL, …
```

## Staging sync behavior

```
prod  ──parent──►  staging branch
                      ▲
                      │ reset on `link-env staging`
```

- Writes on staging stay on the staging branch.
- `link-env staging` calls Neon restore-from-parent, then `FLUSHDB` on staging Redis.
- Use `--no-sync` to link without resetting: `pnpm link-env staging --no-sync`
