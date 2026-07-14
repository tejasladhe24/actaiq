import { createMiddleware } from "@tanstack/react-start"


export const requestIdMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next, context, request }) => {
    const requestId = crypto.randomUUID()
    request.headers.set("x-request-id", requestId)
    return next({ context: { ...(context ?? {}), requestId } })
  }
)
