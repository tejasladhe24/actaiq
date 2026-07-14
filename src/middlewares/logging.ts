import { logger } from "@/lib/logger"
import { createMiddleware } from "@tanstack/react-start"

export const loggingMiddleware = createMiddleware({ type: "request" }).server(
  async ({ next, request, context }) => {
    const startTime = Date.now()
    const url = new URL(request.url)
    const method = request.method

    logger.http(`➔ ${method} ${url.pathname}`)

    try {
      const result = await next({ context })

      const duration = Date.now() - startTime
      logger.http(`✔ ${method} ${url.pathname} - ${duration}ms`)

      return result
    } catch (error) {
      const duration = Date.now() - startTime
      logger.error(`❌ ${method} ${url.pathname} Failed - ${duration}ms`)
      throw error
    }
  }
)
