import { relations } from "drizzle-orm"
import {
  pgTable,
  text,
  timestamp,
  boolean,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { timestamps } from "./utils"

export const $user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  ...timestamps,
})

export type DBUser = typeof $user.$inferSelect

export const $session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => $user.id, { onDelete: "cascade" }),
    activeOrganizationId: text("active_organization_id"),
    ...timestamps,
  },
  (table) => [index("session_userId_idx").on(table.userId)]
)

export type DBSession = typeof $session.$inferSelect

export const $account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => $user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    ...timestamps,
  },
  (table) => [index("account_userId_idx").on(table.userId)]
)

export type DBAccount = typeof $account.$inferSelect

export const $verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    ...timestamps,
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export type DBVerification = typeof $verification.$inferSelect

export const $organization = pgTable(
  "organization",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    logo: text("logo"),
    createdAt: timestamp("created_at").notNull(),
    metadata: text("metadata"),
  },
  (table) => [uniqueIndex("organization_slug_uidx").on(table.slug)]
)

export type DBOrganization = typeof $organization.$inferSelect

export const $organizationRole = pgTable(
  "organization_role",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => $organization.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    permission: text("permission").notNull(),
    ...timestamps,
  },
  (table) => [
    index("organizationRole_organizationId_idx").on(table.organizationId),
    index("organizationRole_role_idx").on(table.role),
  ]
)

export type DBOrganizationRole = typeof $organizationRole.$inferSelect & {permission: Record<string, string[]>}

export const $member = pgTable(
  "member",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => $organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => $user.id, { onDelete: "cascade" }),
    role: text("role").default("member").notNull(),
    createdAt: timestamp("created_at").notNull(),
  },
  (table) => [
    index("member_organizationId_idx").on(table.organizationId),
    index("member_userId_idx").on(table.userId),
  ]
)

export type DBMember = typeof $member.$inferSelect & {
  user: Pick<DBUser, "email" | "id" | "name"> & { image?: string }
}

export const $invitation = pgTable(
  "invitation",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => $organization.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    role: text("role"),
    status: text("status").default("pending").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    inviterId: text("inviter_id")
      .notNull()
      .references(() => $user.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("invitation_organizationId_idx").on(table.organizationId),
    index("invitation_email_idx").on(table.email),
  ]
)

export type DBInvitation = typeof $invitation.$inferSelect

export const $userRelations = relations($user, ({ many }) => ({
  sessions: many($session),
  accounts: many($account),
  members: many($member),
  invitations: many($invitation),
}))

export const $sessionRelations = relations($session, ({ one }) => ({
  user: one($user, {
    fields: [$session.userId],
    references: [$user.id],
  }),
}))

export const $accountRelations = relations($account, ({ one }) => ({
  user: one($user, {
    fields: [$account.userId],
    references: [$user.id],
  }),
}))

export const $organizationRelations = relations($organization, ({ many }) => ({
  organizationRoles: many($organizationRole),
  members: many($member),
  invitations: many($invitation),
}))

export const $organizationRoleRelations = relations(
  $organizationRole,
  ({ one }) => ({
    organization: one($organization, {
      fields: [$organizationRole.organizationId],
      references: [$organization.id],
    }),
  })
)

export const $memberRelations = relations($member, ({ one }) => ({
  organization: one($organization, {
    fields: [$member.organizationId],
    references: [$organization.id],
  }),
  user: one($user, {
    fields: [$member.userId],
    references: [$user.id],
  }),
}))

export const $invitationRelations = relations($invitation, ({ one }) => ({
  organization: one($organization, {
    fields: [$invitation.organizationId],
    references: [$organization.id],
  }),
  user: one($user, {
    fields: [$invitation.inviterId],
    references: [$user.id],
  }),
}))

export const schema = {
  // tables
  user: $user,
  session: $session,
  account: $account,
  verification: $verification,
  organization: $organization,
  member: $member,
  organizationRole: $organizationRole,
  invitation: $invitation,

  // relations
  userRelations: $userRelations,
  accountRelations: $accountRelations,
  invitationRelations: $invitationRelations,
  memberRelations: $memberRelations,
  organizationRelations: $organizationRelations,
  organizationRoleRelations: $organizationRoleRelations,
}
