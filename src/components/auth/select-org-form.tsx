import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Link, useNavigate } from "@tanstack/react-router"
import { Building2, Loader2, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

type Organization = {
  id: string
  name: string
  slug: string
  logo?: string | null
}

export function SelectOrgCard({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate()
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectingId, setSelectingId] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      const { data: sessionData } = await authClient.getSession()

      if (!sessionData?.session || !sessionData?.user) {
        navigate({ to: "/login", replace: true })
        return
      }

      const { data, error } = await authClient.organization.list()

      if (error) {
        toast.error(error.message ?? "Failed to load organizations")
        setIsLoading(false)
        return
      }

      const orgs = data ?? []
      setOrganizations(orgs)
      setIsLoading(false)

      if (orgs.length === 0) {
        navigate({ to: "/create-org", replace: true })
      }
    })()
  }, [navigate])

  const handleSelect = async (organizationId: string) => {
    setSelectingId(organizationId)
    try {
      const { error } = await authClient.organization.setActive({
        organizationId,
      })

      if (error) {
        toast.error(error.message ?? "Failed to select organization")
        return
      }

      toast.success("Organization selected")
      navigate({ to: "/", replace: true })
    } finally {
      setSelectingId(null)
    }
  }

  return (
    <div
      className={cn("flex w-full max-w-md flex-col gap-6", className)}
      {...props}
    >
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Select an organization</CardTitle>
          <CardDescription>
            Choose an organization to continue, or create a new one.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                {organizations.map((org) => {
                  const isSelecting = selectingId === org.id

                  return (
                    <Button
                      key={org.id}
                      type="button"
                      variant="outline"
                      className="h-auto justify-start gap-3 px-3 py-3"
                      disabled={Boolean(selectingId)}
                      onClick={() => void handleSelect(org.id)}
                    >
                      <Avatar className="size-9">
                        <AvatarImage
                          src={org.logo ?? undefined}
                          alt={org.name}
                        />
                        <AvatarFallback>
                          <Building2 className="size-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-1 flex-col items-start text-left">
                        <span className="truncate font-medium">{org.name}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {org.slug}
                        </span>
                      </div>
                      {isSelecting && (
                        <Loader2 className="size-4 shrink-0 animate-spin" />
                      )}
                    </Button>
                  )
                })}
              </div>

              <Button asChild variant="secondary" className="w-full">
                <Link to="/create-org">
                  <Plus className="size-4" />
                  Create organization
                </Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
