import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/(app)/_/")({
  loader: () => {
    throw redirect({ to: "/dashboard" })
  },
})
