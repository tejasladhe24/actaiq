import * as pulumi from "@pulumi/pulumi"
import * as upstash from "@upstash/pulumi"

export interface RedisResult {
  redisUrl: pulumi.Output<string>
  redisPassword: pulumi.Output<string>
  redisEndpoint: pulumi.Output<string>
  redisPort: pulumi.Output<number>
  redisRestUrl: pulumi.Output<string>
  redisRestToken: pulumi.Output<string>
  databaseId: pulumi.Output<string>
}

/** Create an Upstash Redis database for the given environment. */
export function createRedis(
  env: string,
  primaryRegion = "us-east-1",
): RedisResult {
  const db = new upstash.RedisDatabase(`actaiq-${env}-redis`, {
    databaseName: `actaiq-${env}`,
    region: "global",
    primaryRegion,
    tls: true,
    eviction: true,
  })

  const redisUrl = pulumi
    .all([db.endpoint, db.port, db.password])
    .apply(([endpoint, port, password]) => {
      const host = endpoint.replace(/^https?:\/\//, "")
      return `rediss://default:${encodeURIComponent(password)}@${host}:${port}`
    })

  const redisRestUrl = db.endpoint.apply((endpoint) =>
    endpoint.startsWith("http") ? endpoint : `https://${endpoint}`,
  )

  return {
    redisUrl: pulumi.secret(redisUrl),
    redisPassword: pulumi.secret(db.password),
    redisEndpoint: db.endpoint,
    redisPort: db.port,
    redisRestUrl,
    redisRestToken: pulumi.secret(db.restToken),
    databaseId: db.databaseId,
  }
}
