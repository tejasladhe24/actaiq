import { SelectOrgCard } from "@/components/auth/select-org-form"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/(auth)/_/select-org")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-4">
      <SelectOrgCard />
    </div>
  )
}
