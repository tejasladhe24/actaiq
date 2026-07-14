import { HTTPError } from "@/lib/errors/http"
import { createMiddleware } from "@tanstack/react-start"

const MAX_CONCURRENT_REQUESTS = 100

let activeRequests = 0

export const concurrencyLimiter = createMiddleware({ type: "request" }).server(
  async ({ next, context }) => {
    if (activeRequests >= MAX_CONCURRENT_REQUESTS) {
      return HTTPError.serviceUnavailable()
    }

    activeRequests++

    try {
      return await next({ context })
    } finally {
      activeRequests--
    }
  }
)
