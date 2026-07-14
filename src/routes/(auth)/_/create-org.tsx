import { CreateOrgForm } from "@/components/auth/create-org-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(auth)/_/create-org")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-4">
      <CreateOrgForm />
    </div>
  )
}
