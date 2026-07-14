import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/dashboard")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Dashboard</div>
}
