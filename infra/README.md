# Actaiq infrastructure

Pulumi program for Neon Postgres + Upstash Redis across `dev`, `staging`, and `prod` stacks.

See [../docs/ENVIRONMENTS.md](../docs/ENVIRONMENTS.md) for the full setup guide.

```bash
pnpm install --ignore-workspace
export NEON_API_KEY=...
export UPSTASH_EMAIL=...
export UPSTASH_API_KEY=...

pulumi login
pulumi stack init prod   # then staging, then dev
pulumi config set neonOrgId <org-id>   # on each stack
pulumi stack select prod && pulumi up  # first
```
