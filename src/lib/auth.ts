import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "@/lib/db"
import { schema } from "@/lib/db/schema"
import { env } from "@/env"
import { resend } from "./email"
import {
  ForgotPasswordEmail,
  VerifyEmail,
  OrganizationInvitationEmail,
} from "./email-templates"
import { isProduction } from "./constants"
import { organization } from "better-auth/plugins"
import { ac, member, owner, admin } from "./rbac"

export const auth = betterAuth({
  appUrl: env.APP_URL,
  baseURL: env.APP_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await resend.emails.send({
        from: `${env.EMAIL_SENDER_NAME} <${env.EMAIL_SENDER_ADDRESS}>`,
        to: user.email,
        subject: "Verify your email",
        react: VerifyEmail({ username: user.name, verifyUrl: url }),
      })
    },
    sendOnSignUp: isProduction,
  },
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      await resend.emails.send({
        from: `${env.EMAIL_SENDER_NAME} <${env.EMAIL_SENDER_ADDRESS}>`,
        to: user.email,
        subject: "Reset your password",
        react: ForgotPasswordEmail({
          username: user.name,
          resetUrl: url,
          userEmail: user.email,
        }),
      })
    },
    requireEmailVerification: isProduction,
  },
  plugins: [
    organization({
      ac,
      dynamicAccessControl: {
        enabled: true,
      },
      roles: {
        admin,
        member,
        owner,
      },
      allowUserToCreateOrganization: true,
      sendInvitationEmail: async (data) => {
        const inviteLink = `${env.APP_URL}/api/accept-invitation/${data.id}`

        await resend.emails.send({
          from: `${process.env.EMAIL_SENDER_NAME} <${process.env.EMAIL_SENDER_ADDRESS}>`,
          to: data.email,
          subject: "You've been invited to join our organization",
          react: OrganizationInvitationEmail({
            email: data.email,
            invitedByUsername: data.inviter.user.name,
            invitedByEmail: data.inviter.user.email,
            organizationName: data.organization.name,
            inviteLink,
          }),
        })
      },
    }),
  ],
  secret: env.BETTER_AUTH_SECRET,
  advanced: {
    defaultCookieAttributes: {
      domain: env.BETTER_AUTH_DOMAIN, // <-- important: share across subdomains
      secure: isProduction, // required for HTTPS
      sameSite: "lax", // allow cross-subdomain navigation
      httpOnly: true, // keep it safe from JS access
    },
  },
  trustedOrigins: [env.APP_URL],
})
