import { auth } from "@/lib/auth"
import { createFileRoute } from "@tanstack/react-router"
import { getRequestHeaders } from "@tanstack/react-start/server"

export const Route = createFileRoute("/api/accept-invitation/$invitationId")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { invitationId } = await params

        await auth.api
          .acceptInvitation({
            body: {
              invitationId,
            },
            headers: getRequestHeaders(),
          })
          .catch((error) => {
            console.error(error)
          })

        return Response.redirect(new URL("/", request.url))
      },
    },
  },
})
