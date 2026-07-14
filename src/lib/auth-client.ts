import { createAuthClient } from "better-auth/react"
import { env } from "@/env"
import { organizationClient } from "better-auth/client/plugins"
import { ac, admin, member, owner } from "./rbac"

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined" ? env.VITE_APP_URL : env.APP_URL,
  basePath: "/api/auth",
  plugins: [
    organizationClient({
      ac,
      dynamicAccessControl: {
        enabled: true,
      },
      roles: { owner, admin, member },
    }),
  ],
  fetchOptions: {
    credentials: "include",
  },
})
