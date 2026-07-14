import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/organization/connected-accounts")({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Connected Accounts</div>
}
