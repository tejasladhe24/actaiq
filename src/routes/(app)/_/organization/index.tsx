import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Organization</div>
}
