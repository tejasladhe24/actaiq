import * as pulumi from "@pulumi/pulumi"

export type AppEnvironment = "dev" | "staging" | "prod"

export interface EnvConfig {
  appUrl: string
  betterAuthDomain: string
  neonOrgId: string
  neonRegion: string
  neonPgVersion: number
  upstashPrimaryRegion: string
  /** Pulumi stack that owns the shared Neon project (always prod). */
  prodStackRef?: string
}

export function loadEnvConfig(stack: AppEnvironment): EnvConfig {
  const config = new pulumi.Config()
  const org = pulumi.getOrganization()
  const project = pulumi.getProject()

  return {
    appUrl: config.get("appUrl") ?? defaultAppUrl(stack),
    betterAuthDomain: config.get("betterAuthDomain") ?? "localhost",
    neonOrgId: config.require("neonOrgId"),
    neonRegion: config.get("neonRegion") ?? "aws-us-east-1",
    neonPgVersion: config.getNumber("neonPgVersion") ?? 16,
    upstashPrimaryRegion: config.get("upstashPrimaryRegion") ?? "us-east-1",
    prodStackRef:
      stack === "prod"
        ? undefined
        : (config.get("prodStackRef") ?? `${org}/${project}/prod`),
  }
}

function defaultAppUrl(stack: AppEnvironment): string {
  switch (stack) {
    case "prod":
      return "https://actaiq.vercel.app"
    case "staging":
      return "https://actaiq-staging.vercel.app"
    case "dev":
      return "https://actaiq-dev.vercel.app"
  }
}

export function assertStack(name: string): AppEnvironment {
  if (name === "dev" || name === "staging" || name === "prod") {
    return name
  }
  throw new Error(
    `Unknown stack "${name}". Expected one of: dev, staging, prod.`,
  )
}
