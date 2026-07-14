import { timeoutMiddleware } from "@/middlewares/timeout"
import { createFileRoute } from "@tanstack/react-router"


export const Route = createFileRoute("/api/test/")({
  server: {
    middleware: [timeoutMiddleware],
    handlers: {
      GET: async () => {
        return new Response("Hello")
      },
    },
  },
})
