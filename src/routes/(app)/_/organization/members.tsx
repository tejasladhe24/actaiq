import { OrganizationMembersTable } from "@/components/auth/org-members-table"
import type { DBMember } from "@/lib/db/schema"
import { getMembers } from "@/server/org/members"
import { createFileRoute } from "@tanstack/react-router"
import z from "zod"

export const Route = createFileRoute("/(app)/_/organization/members")({
  component: RouteComponent,
  validateSearch: z.object({
    limit: z.coerce.number().optional(),
    offset: z.coerce.number().optional(),
    sortBy: z.string().optional(),
    sortDirection: z.enum(["asc", "desc"]).optional(),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const { limit, offset, sortBy, sortDirection } = deps

    const { members } = await getMembers({
      data: {
        limit,
        offset,
        sortBy,
        sortDirection,
      },
    })
    return { members }
  },
})

function RouteComponent() {
  const { members } = Route.useLoaderData()
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Organization Members</h1>
      <OrganizationMembersTable members={members as DBMember[]} />
    </div>
  )
}
