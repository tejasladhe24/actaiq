import { HTTPError } from "@/lib/errors/http"
import { createMiddleware } from "@tanstack/react-start"

const TIMEOUT_MS = 180_000 // 3 minutes

export const timeoutMiddleware = createMiddleware({
  type: "request",
}).server(async ({ next, context }) => {
  let timeoutId: NodeJS.Timeout | undefined
  
  const controller = new AbortController()

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      controller.abort() 
      reject(HTTPError.gatewayTimeout())
    }, TIMEOUT_MS)
  })

  try {
    return await Promise.race([
      next({
        context: {
          ...(context ?? {}),
          signal: controller.signal, 
        },
      }),
      timeoutPromise,
    ])
  } catch (error) {
    if (error instanceof Response) {
      throw error
    }
    throw error
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
  }
})