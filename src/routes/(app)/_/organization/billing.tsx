import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/billing")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Billing</div>
}
