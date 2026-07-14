import { CreateRoleForm } from "@/components/auth/create-role-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/roles/create")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <CreateRoleForm />
    </div>
  )
}
