import { InviteForm } from "@/components/auth/invite-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(auth)/_/invite")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-4">
      <InviteForm />
    </div>
  )
}
