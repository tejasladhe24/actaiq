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

const formSchema = z.object({
  memberId: z.string().min(1),
  roleId: z.string().min(1),
})

export function AssignRoleForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()

  const form = useForm({
    defaultValues: {
      memberId: "",
      roleId: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      const { data, error } = await authClient.organization.updateMemberRole({
        role: value.roleId,
        memberId: value.memberId,
      })

      if (data) {
        toast.success("Member role assigned successfully")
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
          <CardTitle className="text-xl">Assign Role</CardTitle>
          <CardDescription>Assign role to a member</CardDescription>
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
                name="roleId"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldLabel>Role</FieldLabel>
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
                name="memberId"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid

                  return (
                    <Field>
                      <FieldLabel>Permission</FieldLabel>
                      <FieldContent>
                        <Textarea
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
                  "Assign Role"
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
