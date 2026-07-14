import { assertStack, loadEnvConfig } from "./config.js"
import {
  createBranchPostgres,
  createProdPostgres,
  readProdStack,
  type PostgresResult,
} from "./neon.js"
import { createRedis, type RedisResult } from "./redis.js"
import * as pulumi from "@pulumi/pulumi"

/**
 * Pulumi entrypoint — stack outputs are the returned object.
 * Deploy prod first (owns Neon project), then staging +dev.
 */
export default async function () {
  const stack = assertStack(pulumi.getStack())
  const cfg = loadEnvConfig(stack)

  const redis = createRedis(stack, cfg.upstashPrimaryRegion)
  const outputs: Record<string, pulumi.Input<unknown>> = {
    environment: stack,
    appUrl: cfg.appUrl,
    betterAuthDomain: cfg.betterAuthDomain,
    APP_URL: cfg.appUrl,
    VITE_APP_URL: cfg.appUrl,
    BETTER_AUTH_DOMAIN: cfg.betterAuthDomain,
    POSTGRES_SSL: "true",
  }

  let postgres: PostgresResult

  if (stack === "prod") {
    postgres = createProdPostgres(cfg)
  } else {
    const prod = readProdStack(cfg.prodStackRef!)
    const parent = {
      projectId: prod.neonProjectId,
      branchId: prod.neonBranchId,
      databaseName: prod.databaseName,
      databaseUser: prod.databaseUser,
      databasePassword: prod.databasePassword,
    }

    postgres = createBranchPostgres(
      stack === "staging" ? "staging" : "dev",
      parent,
    )

    if (stack === "dev") {
      const qaPostgres = createBranchPostgres("qa", parent)
      const qaRedis = createRedis("qa", cfg.upstashPrimaryRegion)
      Object.assign(outputs, namedOutputs("qa", qaPostgres, qaRedis))
    }
  }

  Object.assign(outputs, namedOutputs(stack, postgres, redis, true))
  return outputs
}

function namedOutputs(
  name: string,
  postgres: PostgresResult,
  redis: RedisResult,
  root = false,
): Record<string, pulumi.Input<unknown>> {
  const prefix = root ? "" : `${name}:`
  const out: Record<string, pulumi.Input<unknown>> = {
    [`${prefix}neonProjectId`]: postgres.neonProjectId,
    [`${prefix}neonBranchId`]: postgres.neonBranchId,
    [`${prefix}POSTGRES_URL`]: postgres.postgresUrl,
    [`${prefix}databaseName`]: postgres.databaseName,
    [`${prefix}databaseUser`]: postgres.databaseUser,
    [`${prefix}databasePassword`]: postgres.databasePassword,
    [`${prefix}databaseHost`]: postgres.databaseHost,
    [`${prefix}REDIS_URL`]: redis.redisUrl,
    [`${prefix}REDIS_PASSWORD`]: redis.redisPassword,
    [`${prefix}redisEndpoint`]: redis.redisEndpoint,
    [`${prefix}redisRestUrl`]: redis.redisRestUrl,
    [`${prefix}redisRestToken`]: redis.redisRestToken,
    [`${prefix}redisDatabaseId`]: redis.databaseId,
  }
  if (postgres.neonParentBranchId) {
    out[`${prefix}neonParentBranchId`] = postgres.neonParentBranchId
  }
  return out
}
