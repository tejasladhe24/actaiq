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
import { Loader2 } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "@tanstack/react-router"
import { Textarea } from "../ui/textarea"

const SAMPLE_PERMISSION: string = JSON.stringify(
  {
    ac: ["read"],
    project: ["create", "update", "delete"],
  },
  null,
  2
)

const formSchema = z
  .object({
    role: z.string().min(1),
    permission: z.string().min(1),
  })
  .refine(
    ({ permission }) => {
      try {
        // 1. valid json
        const data = JSON.parse(permission)

        // 2. valid structure Record<string, string[]>
        return Object.values(data).every(
          (val) =>
            Array.isArray(val) && val.every((item) => typeof item === "string")
        )
      } catch (err) {
        console.log(err)
        return false
      }
    },
    {
      error: `"permission" should be valid JSON with { [key:string]: string[]} structure.`,
    }
  )

export function CreateRoleForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()

  const form = useForm({
    defaultValues: {
      role: "",
      permission: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const { data, error } = await authClient.organization.createRole({
        role: value.role,
        permission: JSON.parse(value.permission),
      })

      if (data) {
        toast.success("Role created successfully")
        router.invalidate()
      } else {
        toast.error(error?.message as string)
      }
    },
  })

  const isLoading = form.state.isSubmitting

  return (
    <div
      className={cn("flex w-full max-w-md flex-col gap-6", className)}
      {...props}
    >
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Create Role</CardTitle>
          <CardDescription>Set up a new role</CardDescription>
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
                name="role"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldLabel>Role Name</FieldLabel>
                      <FieldContent>
                        <Input
                          placeholder="Custom Role ABC"
                          onChange={(e) => {
                            field.handleChange(e.target.value)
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
                name="permission"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldLabel>Permission</FieldLabel>
                      <FieldContent>
                        <Textarea
                          placeholder={SAMPLE_PERMISSION.trim()}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          value={field.state.value}
                          rows={4}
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
                  "Create Role"
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
