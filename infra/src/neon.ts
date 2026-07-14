import * as pulumi from "@pulumi/pulumi"
import * as neon from "@pulumi/neon"
import type { EnvConfig } from "./config.js"

export interface PostgresResult {
  neonProjectId: pulumi.Output<string>
  neonBranchId: pulumi.Output<string>
  neonParentBranchId?: pulumi.Output<string>
  postgresUrl: pulumi.Output<string>
  postgresUrlPooler: pulumi.Output<string>
  databaseName: pulumi.Output<string>
  databaseUser: pulumi.Output<string>
  databasePassword: pulumi.Output<string>
  databaseHost: pulumi.Output<string>
}

function buildConnectionUri(args: {
  user: pulumi.Input<string>
  password: pulumi.Input<string>
  host: pulumi.Input<string>
  database: pulumi.Input<string>
}): pulumi.Output<string> {
  return pulumi
    .all([args.user, args.password, args.host, args.database])
    .apply(([user, password, host, database]) => {
      return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}/${database}?sslmode=require`
    })
}

/** Own the shared Neon project. Default branch = production. */
export function createProdPostgres(cfg: EnvConfig): PostgresResult {
  const project = new neon.Project("actaiq", {
    name: "actaiq",
    orgId: cfg.neonOrgId,
    regionId: cfg.neonRegion,
    pgVersion: cfg.neonPgVersion,
    // Free tier max history retention is 6 hours (21600s).
    historyRetentionSeconds: 21600,
    branch: {
      name: "production",
      databaseName: "actaiq",
      roleName: "actaiq",
    },
    defaultEndpointSettings: {
      autoscalingLimitMinCu: 0.25,
      autoscalingLimitMaxCu: 1,
    },
  })

  return {
    neonProjectId: project.id,
    neonBranchId: project.defaultBranchId,
    postgresUrl: pulumi.secret(project.connectionUri),
    postgresUrlPooler: pulumi.secret(project.connectionUriPooler),
    databaseName: project.databaseName,
    databaseUser: project.databaseUser,
    databasePassword: pulumi.secret(project.databasePassword),
    databaseHost: project.databaseHost,
  }
}

/**
 * Child Neon branch of production.
 *
 * Roles + databases are copied from the parent branch. We attach a dedicated
 * compute endpoint and reuse the parent's role credentials so writes stay on
 * this branch and never mutate production.
 */
export function createBranchPostgres(
  env: "dev" | "staging" | "qa",
  parent: {
    projectId: pulumi.Input<string>
    branchId: pulumi.Input<string>
    databaseName: pulumi.Input<string>
    databaseUser: pulumi.Input<string>
    databasePassword: pulumi.Input<string>
  },
): PostgresResult {
  const branch = new neon.Branch(`actaiq-${env}-branch`, {
    projectId: parent.projectId,
    name: env,
    parentId: parent.branchId,
  })

  const endpoint = new neon.Endpoint(`actaiq-${env}-endpoint`, {
    projectId: parent.projectId,
    branchId: branch.id,
    type: "read_write",
    autoscalingLimitMinCu: 0.25,
    autoscalingLimitMaxCu: 1,
    poolerEnabled: true,
  })

  const postgresUrl = pulumi.secret(
    buildConnectionUri({
      user: parent.databaseUser,
      password: parent.databasePassword,
      host: endpoint.host,
      database: parent.databaseName,
    }),
  )

  return {
    neonProjectId: pulumi.output(parent.projectId),
    neonBranchId: branch.id,
    neonParentBranchId: pulumi.output(parent.branchId),
    postgresUrl,
    postgresUrlPooler: postgresUrl,
    databaseName: pulumi.output(parent.databaseName),
    databaseUser: pulumi.output(parent.databaseUser),
    databasePassword: pulumi.secret(pulumi.output(parent.databasePassword)),
    databaseHost: endpoint.host,
  }
}

export function readProdStack(stackRef: string) {
  const ref = new pulumi.StackReference(stackRef)
  return {
    neonProjectId: ref.requireOutput("neonProjectId") as pulumi.Output<string>,
    neonBranchId: ref.requireOutput("neonBranchId") as pulumi.Output<string>,
    databaseName: ref.requireOutput("databaseName") as pulumi.Output<string>,
    databaseUser: ref.requireOutput("databaseUser") as pulumi.Output<string>,
    databasePassword: ref.requireOutput(
      "databasePassword",
    ) as pulumi.Output<string>,
  }
}
