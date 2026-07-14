import { AssignRoleForm } from "@/components/auth/assign-role-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/roles/assign")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <AssignRoleForm />
    </div>
  )
}
