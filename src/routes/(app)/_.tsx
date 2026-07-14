import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { getSession } from "@/server/auth/session"
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router"
import { useMemo } from "react"
import { Separator } from "@/components/ui/separator"
import { authClient } from "@/lib/auth-client"

export const Route = createFileRoute("/(app)/_")({
  component: App,
  loader: async () => {
    const { session, user } = await getSession()

    if (!session?.id || !user?.id) {
      throw redirect({ to: "/login", replace: true })
    }

    if (!session.activeOrganizationId) {
      throw redirect({ to: "/select-org", replace: true })
    }

    return { session, user }
  },
})

function App() {
  const { user } = Route.useLoaderData()
  const { data: orgs } = authClient.useListOrganizations()

  const userData = useMemo(
    () => ({
      name: user.name,
      email: user.email,
      image: user.image ?? null,
    }),
    [user]
  )

  const orgsData = useMemo(
    () =>
      orgs?.map((org) => ({
        name: org.name,
        slug: org.slug,
        logo: org.logo ?? "",
      })) ?? [],
    [orgs]
  )

  return (
    <SidebarProvider>
      <AppSidebar
        user={userData}
        orgs={orgsData}
      />
      <SidebarInset className="flex h-full flex-1 flex-col">
        <AppHeader />
        <Separator />
        <div className="flex h-full flex-1 flex-col">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
