import { auth } from "@/lib/auth"
import { authMiddleware, rbacMiddleware } from "@/middlewares/auth"
import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"

export const getRoles = createServerFn()
  .middleware([authMiddleware, rbacMiddleware({ ac: ["read"] })])
  .handler(async () => {
    const roles = await auth.api.listOrgRoles({
      headers: getRequestHeaders(),
    })

    return { roles }
  })
