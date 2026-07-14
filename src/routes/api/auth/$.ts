import { auth } from "@/lib/auth"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: (r) => auth.handler(r.request),
      POST: (r) => auth.handler(r.request),
    },
  },
})
