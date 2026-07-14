import { FolderCode, HomeIcon, RotateCcw } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Link, type ErrorComponentProps } from "@tanstack/react-router"
import type { ClientError } from "@/lib/common/client-error"
import { cn } from "@/lib/utils"

export const GlobalError = ({
  error,
  reset,
}: ErrorComponentProps<ClientError>) => {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderCode />
          </EmptyMedia>
          <EmptyTitle>{error.title}</EmptyTitle>
          <EmptyDescription>{error.message}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="flex-row justify-center gap-2">
          <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>
            <HomeIcon /> Home
          </Link>
          {error.showResetButton && (
            <Button onClick={reset}>
              {" "}
              <RotateCcw /> Reset
            </Button>
          )}
        </EmptyContent>
      </Empty>
    </div>
  )
}
