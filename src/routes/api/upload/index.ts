import { authClient } from "@/lib/auth-client"
import { uploadObject } from "@/lib/storage"
import { createFileRoute } from "@tanstack/react-router"
import { v4 as uuidv4 } from "uuid"

export const Route = createFileRoute("/api/upload/")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { data } = await authClient.getSession({
          fetchOptions: { headers: request.headers },
        })

        if (!data?.session || !data?.user) {
          return Response.json({ error: "Unauthorized" }, { status: 401 })
        }

        const formData = await request.formData()
        const file = formData.get("file")

        if (!(file instanceof File)) {
          return Response.json({ error: "Missing file" }, { status: 400 })
        }

        const key = `images/${uuidv4()}-${file.name}`
        const body = Buffer.from(await file.arrayBuffer())
        const url = await uploadObject(
          key,
          body,
          file.type || "application/octet-stream"
        )

        return Response.json({ url, key })
      },
    },
  },
})
