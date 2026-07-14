import { NavPlatform } from "./nav-platform"
import { NavLinks } from "./nav-links"
import { NavUser } from "./nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { OrgSwitcher } from "./org-switcher"

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user: {
    name: string
    email: string
    image: string | null
  }
  orgs: {
    name: string
    slug: string
    logo: string
  }[]
}

export function AppSidebar({ user, orgs, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <OrgSwitcher />
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <NavPlatform />
        <NavLinks />
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
