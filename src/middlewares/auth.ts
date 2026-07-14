import { auth } from "@/lib/auth"
import { HTTPError } from "@/lib/errors/http"
import { createMiddleware } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import { redirect } from "@tanstack/react-router"
import { UIError } from "@/lib/errors/ui"

export const authMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next }) => {
    const data = await auth.api.getSession({
      headers: getRequestHeaders(),
    })

    if (!data?.session || !data?.user) {
      return HTTPError.notAuthenicated()
    }

    return next({
      context: {
        session: data.session,
        user: data.user,
      },
    })
  }
)

export const rbacMiddleware = (permissions: Record<string, string[]>) =>
  createMiddleware({ type: "request" }).server(async ({ next }) => {
    const headers = getRequestHeaders()

    const data = await auth.api.getSession({ headers })

    if (!data?.session || !data?.user)
      throw redirect({ to: "/login", replace: true })

    // Check permissions using better-auth rbac
    const { success: hasAccess } = await auth.api.hasPermission({
      headers,
      body: {
        permissions,
      },
    })

    if (!hasAccess) throw UIError._403()

    console.log("has access", hasAccess)

    return next({
      context: { session: data.session, user: data.user },
    })
  })
