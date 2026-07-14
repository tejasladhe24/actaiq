import { createAccessControl } from "better-auth/plugins/access"
import { defaultStatements } from "better-auth/plugins/organization/access"

export const statement = {
  ...defaultStatements,
  project: ["create", "share", "update", "delete"],
} as const

export const ac = createAccessControl(statement)

export const member = ac.newRole({
  project: ["create"],
  ac: ["read"],
})

export const admin = ac.newRole({
  project: ["create", "update"],
  organization: ["update"],
  invitation: ["create", "cancel"],
  member: ["create", "update", "delete"],
  ac: ["read", "create", "update", "delete"],
})

export const owner = ac.newRole({
  project: ["create", "update", "delete"],
  organization: ["update", "delete"],
  invitation: ["create", "cancel"],
  member: ["create", "update", "delete"],
  ac: ["read", "create", "update", "delete"],
})