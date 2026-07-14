#!/usr/bin/env node
/**
 * link-env — switch local `.env` to a given environment's Postgres + Redis.
 *
 *   pnpm link-env local     # docker compose postgres/redis
 *   pnpm link-env dev       # Pulumi `dev` stack
 *   pnpm link-env qa        # Neon/Redis QA (owned by Pulumi `dev` stack)
 *   pnpm link-env staging   # reset-from-prod Neon branch + flush Redis, then link
 *   pnpm link-env prod      # Pulumi `prod` stack
 *
 * App secrets that do not change per DB (auth, email, S3) live in `.env.secrets`.
 */

import { execFileSync, spawnSync } from "node:child_process"
import {
  existsSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
} from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, "..")
const INFRA = join(ROOT, "infra")
const ENV_PATH = join(ROOT, ".env")
const SECRETS_PATH = join(ROOT, ".env.secrets")
const SECRETS_EXAMPLE = join(ROOT, ".env.secrets.example")
const LINKED_MARKER = join(ROOT, ".env.linked")

const VALID = new Set(["local", "dev", "qa", "staging", "prod"])

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    "no-sync": { type: "boolean", default: false },
    "no-up": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
  allowPositionals: true,
})

if (values.help) {
  printHelp()
  process.exit(0)
}

if (positionals.length === 0) {
  printHelp()
  process.exit(1)
}

const target = positionals[0]
if (!VALID.has(target)) {
  console.error(`Unknown environment: ${target}`)
  printHelp()
  process.exit(1)
}

await main(target)

async function main(env) {
  ensureSecretsFile()

  const secrets = parseEnvFile(SECRETS_PATH)
  let dynamic

  if (env === "local") {
    dynamic = linkLocal(!values["no-up"])
  } else if (env === "staging") {
    const outputs = getPulumiOutputs("staging")
    if (!values["no-sync"]) {
      await syncStagingFromProd(outputs)
    }
    dynamic = mapPulumiOutputs(outputs)
  } else if (env === "qa") {
    const outputs = getPulumiOutputs("dev")
    dynamic = mapPulumiOutputs(outputs, "qa:")
  } else {
    const outputs = getPulumiOutputs(env)
    dynamic = mapPulumiOutputs(outputs)
  }

  const merged = {
    ...secrets,
    ...dynamic,
    LINKED_ENV: env,
  }

  writeEnvFile(ENV_PATH, merged)
  writeFileSync(LINKED_MARKER, `${env}\n`, "utf8")
  console.log(`\n✓ Linked .env → ${env}`)
  console.log(`  POSTGRES_URL=${maskUrl(merged.POSTGRES_URL ?? "")}`)
  console.log(`  REDIS_URL=${maskUrl(merged.REDIS_URL ?? "")}`)
  console.log(`  APP_URL=${merged.APP_URL ?? "(not set)"}`)
}

function printHelp() {
  console.log(`Usage: pnpm link-env <local|dev|qa|staging|prod> [options]

Options:
  --no-sync   Skip Neon reset + Redis flush when linking staging
  --no-up     Skip \`docker compose up -d\` when linking local
  -h, --help  Show this help
`)
}

function ensureSecretsFile() {
  if (existsSync(SECRETS_PATH)) return
  if (existsSync(SECRETS_EXAMPLE)) {
    copyFileSync(SECRETS_EXAMPLE, SECRETS_PATH)
    console.log(
      "Created .env.secrets from .env.secrets.example — edit secrets before deploying.",
    )
    return
  }
  writeFileSync(
    SECRETS_PATH,
    [
      "# App secrets shared across environments (gitignored)",
      "JWT_SECRET=",
      "BETTER_AUTH_SECRET=",
      "RESEND_API_KEY=",
      'EMAIL_SENDER_NAME="Actaiq"',
      'EMAIL_SENDER_ADDRESS="noreply@example.com"',
      "MINIO_ROOT_USER=",
      "MINIO_ROOT_PASSWORD=",
      "MINIO_ENDPOINT=http://localhost:9000",
      "MINIO_BUCKET=default",
      "",
    ].join("\n"),
    "utf8",
  )
  console.log("Created empty .env.secrets — fill in app secrets.")
}

function linkLocal(shouldUp) {
  if (shouldUp) {
    console.log("Starting local postgres + redis via docker compose…")
    run("docker", ["compose", "up", "-d", "postgres", "redis"], ROOT)
    waitForComposeHealthy()
  }

  const composeEnv = {
    ...parseEnvFile(SECRETS_PATH),
    ...parseEnvFile(ENV_PATH),
  }

  const pgUser = composeEnv.POSTGRES_USER || "postgres"
  const pgDb = composeEnv.POSTGRES_DB || "postgres"
  const pgPassword = composeEnv.POSTGRES_PASSWORD || "postgres"
  const redisPassword = composeEnv.REDIS_PASSWORD || "Hello123"

  return {
    POSTGRES_USER: pgUser,
    POSTGRES_DB: pgDb,
    POSTGRES_PASSWORD: pgPassword,
    POSTGRES_URL: `postgresql://${encodeURIComponent(pgUser)}:${encodeURIComponent(pgPassword)}@localhost:5432/${pgDb}`,
    POSTGRES_SSL: "false",
    REDIS_PASSWORD: redisPassword,
    REDIS_URL: `redis://:${encodeURIComponent(redisPassword)}@localhost:6379`,
    APP_URL: composeEnv.APP_URL || "http://localhost:3000",
    VITE_APP_URL: composeEnv.VITE_APP_URL || "http://localhost:3000",
    BETTER_AUTH_DOMAIN: composeEnv.BETTER_AUTH_DOMAIN || "localhost",
  }
}

function waitForComposeHealthy() {
  const maxAttempts = 30
  for (let i = 0; i < maxAttempts; i++) {
    const result = spawnSync(
      "docker",
      ["compose", "ps", "--format", "json"],
      { cwd: ROOT, encoding: "utf8" },
    )
    if (result.status === 0 && result.stdout) {
      const lines = result.stdout
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => {
          try {
            return JSON.parse(line)
          } catch {
            return null
          }
        })
        .filter(Boolean)

      const postgres = lines.find((l) => l.Service === "postgres")
      const redis = lines.find((l) => l.Service === "redis")
      const ok =
        (!postgres || postgres.Health === "healthy" || !postgres.Health) &&
        (!redis || redis.Health === "healthy" || !redis.Health)

      if (ok && lines.length > 0) return
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000)
  }
  console.warn(
    "Timed out waiting for compose healthchecks — continuing anyway.",
  )
}

function getPulumiOutputs(stack) {
  if (!existsSync(join(INFRA, "Pulumi.yaml"))) {
    throw new Error("infra/Pulumi.yaml not found")
  }

  console.log(`Reading Pulumi stack outputs: ${stack}`)
  try {
    const raw = execFileSync(
      "pulumi",
      ["stack", "output", "--json", "--show-secrets", "-s", stack],
      { cwd: INFRA, encoding: "utf8" },
    )
    return JSON.parse(raw)
  } catch (err) {
    console.error(
      `\nFailed to read Pulumi stack "${stack}". Deploy it first:\n` +
        `  cd infra && pulumi stack select ${stack} && pulumi up\n`,
    )
    throw err
  }
}

function mapPulumiOutputs(outputs, prefix = "") {
  const get = (key) => {
    const value = outputs[`${prefix}${key}`]
    if (value === undefined || value === null) {
      throw new Error(
        `Missing Pulumi output "${prefix}${key}". Did you run \`pulumi up\`?`,
      )
    }
    return String(value)
  }

  return {
    POSTGRES_URL: get("POSTGRES_URL"),
    POSTGRES_SSL: String(
      outputs[`${prefix}POSTGRES_SSL`] ?? outputs.POSTGRES_SSL ?? "true",
    ),
    REDIS_URL: get("REDIS_URL"),
    REDIS_PASSWORD: get("REDIS_PASSWORD"),
    APP_URL: String(outputs[`${prefix}APP_URL`] ?? outputs.APP_URL ?? ""),
    VITE_APP_URL: String(
      outputs[`${prefix}VITE_APP_URL`] ??
        outputs.VITE_APP_URL ??
        outputs.APP_URL ??
        "",
    ),
    BETTER_AUTH_DOMAIN: String(
      outputs[`${prefix}BETTER_AUTH_DOMAIN`] ??
        outputs.BETTER_AUTH_DOMAIN ??
        "",
    ),
  }
}

async function syncStagingFromProd(outputs) {
  const projectId = String(outputs.neonProjectId ?? "")
  const branchId = String(outputs.neonBranchId ?? "")
  const parentBranchId = String(outputs.neonParentBranchId ?? "")
  const apiKey = process.env.NEON_API_KEY

  if (!projectId || !branchId || !parentBranchId) {
    throw new Error(
      "Staging stack is missing neonProjectId / neonBranchId / neonParentBranchId outputs.",
    )
  }
  if (!apiKey) {
    throw new Error(
      "NEON_API_KEY is required to pre-sync staging from prod. Export it and retry.",
    )
  }

  console.log("Pre-syncing staging Neon branch from production…")
  const res = await fetch(
    `https://console.neon.tech/api/v2/projects/${projectId}/branches/${branchId}/restore`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ source_branch_id: parentBranchId }),
    },
  )

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Neon reset-from-parent failed (${res.status}): ${body}`)
  }
  console.log("✓ Staging Postgres reset to production snapshot")

  const restUrl = String(outputs.redisRestUrl ?? "")
  const restToken = String(outputs.redisRestToken ?? "")
  if (restUrl && restToken) {
    console.log("Flushing staging Redis…")
    const flushUrl = `${restUrl.replace(/\/$/, "")}/flushdb`
    const flush = await fetch(flushUrl, {
      headers: { Authorization: `Bearer ${restToken}` },
    })
    if (!flush.ok) {
      const body = await flush.text()
      console.warn(`Redis flush returned ${flush.status}: ${body}`)
    } else {
      console.log("✓ Staging Redis flushed")
    }
  }
}

function parseEnvFile(path) {
  if (!existsSync(path)) return {}
  const out = {}
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    out[key] = value
  }
  return out
}

function writeEnvFile(path, values) {
  const lines = [
    `# Generated by link-env — do not commit`,
    `# Linked environment: ${values.LINKED_ENV ?? "unknown"}`,
    `# Regenerated: ${new Date().toISOString()}`,
    "",
  ]

  const preferredOrder = [
    "LINKED_ENV",
    "POSTGRES_URL",
    "POSTGRES_SSL",
    "POSTGRES_USER",
    "POSTGRES_DB",
    "POSTGRES_PASSWORD",
    "REDIS_URL",
    "REDIS_PASSWORD",
    "APP_URL",
    "VITE_APP_URL",
    "BETTER_AUTH_DOMAIN",
    "BETTER_AUTH_SECRET",
    "JWT_SECRET",
    "RESEND_API_KEY",
    "EMAIL_SENDER_NAME",
    "EMAIL_SENDER_ADDRESS",
    "MINIO_ROOT_USER",
    "MINIO_ROOT_PASSWORD",
    "MINIO_ENDPOINT",
    "MINIO_BUCKET",
  ]

  const written = new Set()
  for (const key of preferredOrder) {
    if (values[key] === undefined) continue
    lines.push(`${key}=${escapeEnv(values[key])}`)
    written.add(key)
  }
  for (const [key, value] of Object.entries(values)) {
    if (written.has(key)) continue
    lines.push(`${key}=${escapeEnv(value)}`)
  }
  lines.push("")
  writeFileSync(path, lines.join("\n"), "utf8")
}

function escapeEnv(value) {
  if (/[\s#"']/.test(value)) {
    return JSON.stringify(value)
  }
  return value
}

function maskUrl(url) {
  return url.replace(/:([^:@/]+)@/, ":****@")
}

function run(cmd, args, cwd) {
  const result = spawnSync(cmd, args, { cwd, stdio: "inherit" })
  if (result.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} failed`)
  }
}
