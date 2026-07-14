import { createMiddleware } from "@tanstack/react-start"

// Define your allowed origins. 
// In production, load this from env variables: process.env.ALLOWED_ORIGINS?.split(",")
const ALLOWED_ORIGINS = ["http://localhost:3000", "https://yourfrontend.com"]

export const corsMiddleware = createMiddleware({
  type: "request",
}).server(async ({ next, context, request }) => {
  const origin = request.headers.get("origin")
  const method = request.method

  // 1. Determine if the incoming origin is explicitly allowed
  // If you want to allow EVERYTHING (public API), just use: const originHeader = "*"
  const isAllowedOrigin = origin && ALLOWED_ORIGINS.includes(origin)
  const originHeader = isAllowedOrigin ? origin : ""

  const corsHeaders: Record<string, string> = {
    "Access-Control-Allow-Origin": originHeader,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
    "Access-Control-Allow-Credentials": "true", // Allow cookies/auth headers if needed
    "Access-Control-Max-Age": "86400", // Cache preflight response for 24 hours
  }

  // 2. Handle HTTP OPTIONS Preflight Requests immediately
  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204, // 204 No Content is standard for preflight responses
      headers: corsHeaders,
    })
  }

  // 3. Process the actual downstream request/endpoint logic
  const response = await next({ context })

  // 4. Inject CORS headers into the final response object
  if (response instanceof Response && isAllowedOrigin) {
    Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value)
    })
  }

  return response
})