import { HTTPError } from "@/lib/errors/http"
import { createMiddleware } from "@tanstack/react-start"

const WINDOW_MS = 60 * 1000 // 1 minute window
const MAX_REQUESTS = 60 // Max 60 requests per window

const rateLimitStore = new Map<string, number[]>()

setInterval(() => {
  const now = Date.now()
  for (const [ip, timestamps] of rateLimitStore.entries()) {
    const validTimestamps = timestamps.filter((time) => now - time < WINDOW_MS)
    if (validTimestamps.length === 0) {
      rateLimitStore.delete(ip)
    } else {
      rateLimitStore.set(ip, validTimestamps)
    }
  }
}, WINDOW_MS * 2)

const getClientIP = (headers: Headers) => {
  return (
    headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    "anonymous"
  )
}

const appendRateLimitHeaders = (
  response: Response,
  config: { limit: number; remaining: number; reset: number }
): Response => {
  // Clone or modify the response headers directly
  response.headers.set("X-RateLimit-Limit", String(config.limit))
  response.headers.set("X-RateLimit-Remaining", String(config.remaining))
  response.headers.set("X-RateLimit-Reset", String(config.reset))
  return response
}

export const rateLimiter = createMiddleware({
  type: "request",
}).server(async ({ next, context, request }) => {
  const ip = getClientIP(request.headers)

  const now = Date.now()
  const timestamps = rateLimitStore.get(ip) || []

  const activeTimestamps = timestamps.filter((time) => now - time < WINDOW_MS)

  // Calculate remaining requests BEFORE adding the current one
  const remaining = Math.max(0, MAX_REQUESTS - activeTimestamps.length)

  // Calculate Reset Time (Unix epoch seconds)
  // In a sliding window, the next slot opens up exactly WINDOW_MS after the oldest active request.
  // If there are no active requests, the window is technically reset "now".
  const oldestTimestamp =
    activeTimestamps.length > 0 ? activeTimestamps[0] : now
  const resetTimeSeconds = Math.ceil((oldestTimestamp + WINDOW_MS) / 1000)

  // 1. Return if Handle Rate Limit Exceeded
  if (activeTimestamps.length >= MAX_REQUESTS) {
    const response = HTTPError.rateLimit()

    return appendRateLimitHeaders(response, {
      limit: WINDOW_MS,
      remaining: 0,
      reset: resetTimeSeconds,
    })
  }

  // 2. Track the current valid request
  activeTimestamps.push(now)
  rateLimitStore.set(ip, activeTimestamps)

  // 3. Execute downstream logic
  const response = await next({ context })

  // 4. Cleanly append headers to the successful downstream response object
  if (response instanceof Response) {
    return appendRateLimitHeaders(response, {
      limit: MAX_REQUESTS,
      remaining: Math.max(0, remaining - 1),
      reset: resetTimeSeconds,
    })
  }

  return response
})
