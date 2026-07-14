import { createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute("/(auth)/_")({ component: Layout })

function Layout() {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <Outlet />
    </div>
  )
}
