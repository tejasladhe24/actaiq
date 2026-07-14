import { cn } from "@/lib/utils"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./ui/breadcrumb"
import { useLocation } from "@tanstack/react-router"
import { useMemo } from "react"

export const AppHeader = () => {
  const { pathname } = useLocation()

  const parts = useMemo(() => {
    return pathname
      .split("/")
      .filter(Boolean)
      .map((part) => part.replace(/-/g, " "))
  }, [pathname])

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4">
        <Breadcrumb>
          <BreadcrumbList>
            {parts.map((part, i) => {
              const items = []

              if (i === parts.length - 1) {
                items.push(
                  <BreadcrumbItem key={`part-${i}`}>
                    <BreadcrumbPage className={cn("capitalize")}>
                      {part}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                )
              }

              if (i !== parts.length - 1) {
                items.push(
                  <BreadcrumbItem key={`part-${i}`}>
                    <BreadcrumbLink
                      href={`/${parts.slice(0, i + 1).join("/")}`}
                      className="capitalize"
                    >
                      {part}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                )
              }

              if (i !== parts.length - 1) {
                items.push(
                  <BreadcrumbSeparator
                    key={`sep-${i}`}
                    className="hidden md:block"
                  />
                )
              }

              return items
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  )
}
