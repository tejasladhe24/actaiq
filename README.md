# Actaiq

TanStack Start app with environment-aware infrastructure (local Docker + Neon/Upstash via Pulumi).

## Quick start (local)

```bash
cp .env.secrets.example .env.secrets
# edit .env.secrets with auth/email/storage secrets

pnpm install
pnpm link-env local    # starts compose postgres/redis and writes .env
pnpm dev
```

## Environments

| Command | What it does |
|---------|----------------|
| `pnpm link-env local` | Docker Postgres + Redis → `.env` |
| `pnpm link-env dev` | Pulumi `dev` stack URLs → `.env` |
| `pnpm link-env qa` | QA Neon/Redis (from `dev` stack) → `.env` |
| `pnpm link-env staging` | Reset staging DB from prod, flush Redis, → `.env` |
| `pnpm link-env prod` | Pulumi `prod` stack URLs → `.env` |

Git branches: `dev`, `qa`, `staging`, `main`. Full setup: [docs/ENVIRONMENTS.md](./docs/ENVIRONMENTS.md).

## Scripts

```bash
pnpm setup:branches   # create main/staging/qa/dev branches
pnpm infra:up         # pulumi up (run from selected stack in infra/)
```
