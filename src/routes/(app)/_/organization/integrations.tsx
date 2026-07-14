import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/integrations")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Integrations</div>
}
