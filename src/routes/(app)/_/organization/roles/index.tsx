import { OrganizationRolesTable } from "@/components/auth/org-roles-table"
import type { DBOrganizationRole } from "@/lib/db/schema"
import { getRoles } from "@/server/org/roles"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/roles/")({
  component: RouteComponent,
  loader: async () => {
    const { roles } = await getRoles()
    return { roles }
  },
})

function RouteComponent() {
  const { roles } = Route.useLoaderData()
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Roles</h1>
      <OrganizationRolesTable roles={roles as DBOrganizationRole[]} />
    </div>
  )
}
