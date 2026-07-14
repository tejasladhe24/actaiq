import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/settings")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Settings</div>
}
