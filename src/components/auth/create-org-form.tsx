import { useForm } from "@tanstack/react-form"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
  FieldContent,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { z } from "zod"
import { toast } from "sonner"
import { Building2Icon, Loader2 } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { Link, useNavigate } from "@tanstack/react-router"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { useRef, useState } from "react"

const formSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  logo: z.string(),
})

function slugify(value: string) {
  return value.toLowerCase().replace(/ /g, "-")
}

export function CreateOrgForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  const form = useForm({
    defaultValues: {
      name: "",
      slug: "",
      logo: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const { data, error } = await authClient.organization.create({
        name: value.name,
        slug: value.slug,
        logo: value.logo || undefined,
      })

      if (data) {
        toast.success("Organization created successfully")
        navigate({ to: "/" })
      } else {
        toast.error(error?.message as string)
      }
    },
  })

  const onFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const { url } = (await response.json()) as { url: string }
      form.setFieldValue("logo", url)
      toast.success("Image uploaded successfully")
    } catch {
      toast.error("Failed to upload image")
    } finally {
      setIsUploading(false)
      e.target.value = ""
    }
  }

  const isLoading = form.state.isSubmitting || isUploading

  return (
    <div
      className={cn("flex w-full max-w-md flex-col gap-6", className)}
      {...props}
    >
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Create organization</CardTitle>
          <CardDescription>
            Set up a new organization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
            className="flex flex-col"
          >
            <FieldGroup>
              <form.Field
                name="logo"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldContent className="flex items-center justify-center">
                        <input
                          ref={fileInputRef}
                          id="org-logo"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={onFileUpload}
                        />
                        <button
                          type="button"
                          className="rounded-full"
                          disabled={isUploading}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Avatar className="size-16">
                            <AvatarImage
                              src={field.state.value}
                              alt="Organization logo"
                            />
                            <AvatarFallback>
                              {isUploading ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <Building2Icon className="size-6" />
                              )}
                            </AvatarFallback>
                          </Avatar>
                        </button>
                      </FieldContent>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              />
              <form.Field
                name="name"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldLabel>Name</FieldLabel>
                      <FieldContent>
                        <Input
                          placeholder="My Organization"
                          onChange={(e) => {
                            field.handleChange(e.target.value)
                            form.setFieldValue("slug", slugify(e.target.value))
                          }}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                        />
                      </FieldContent>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              />

              <form.Field
                name="slug"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldLabel>Slug</FieldLabel>
                      <FieldContent>
                        <Input
                          placeholder="my-organization"
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          type="text"
                          value={field.state.value}
                        />
                      </FieldContent>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              />

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "Create organization"
                )}
              </Button>
              <div className="text-center text-sm">
                Already have an organization?{" "}
                <Link to="/select-org" className="underline underline-offset-4">
                  Select one
                </Link>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <div className="text-center text-xs text-balance text-muted-foreground *:[a]:underline *:[a]:underline-offset-4 *:[a]:hover:text-primary">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </div>
    </div>
  )
}
