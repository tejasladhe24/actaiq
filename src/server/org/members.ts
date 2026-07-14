import { auth } from "@/lib/auth"
import { authMiddleware, rbacMiddleware } from "@/middlewares/auth"
import { createServerFn } from "@tanstack/react-start"
import { getRequestHeaders } from "@tanstack/react-start/server"
import z from "zod"

export const getMembers = createServerFn()
  .middleware([authMiddleware, rbacMiddleware({ ac: ["read"] })])
  .validator(
    z
      .object({
        limit: z.number().optional(),
        offset: z.number().optional(),
        sortBy: z.string().optional(),
        sortDirection: z.enum(["asc", "desc"]).optional(),
      })
      .optional()
  )
  .handler(async ({ data }) => {
    const { members } = await auth.api.listMembers({
      headers: getRequestHeaders(),
      query: {
        limit: data?.limit ?? 10,
        offset: data?.offset ?? 0,
        sortBy: data?.sortBy ?? "role",
        sortDirection: data?.sortDirection ?? "asc",
      },
    })

    return { members }
  })
