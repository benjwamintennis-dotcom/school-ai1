import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const clickableContainerVariants = cva(
  "transition-all duration-200 ease-in-out cursor-pointer hover:cursor-pointer focus:cursor-pointer active:cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "hover:bg-accent/5 hover:shadow-sm active:bg-accent/10",
        card: "hover:bg-accent/5 hover:shadow-md hover:scale-[1.02] active:bg-accent/10 active:scale-[0.98]",
        subtle: "hover:bg-accent/3 active:bg-accent/5",
        interactive: "hover:bg-accent/8 hover:shadow-sm active:bg-accent/12",
      },
      size: {
        default: "p-4",
        sm: "p-2",
        lg: "p-6",
        none: "p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ClickableContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof clickableContainerVariants> {
  asChild?: boolean
  disabled?: boolean
}

const ClickableContainer = React.forwardRef<HTMLDivElement, ClickableContainerProps>(
  ({ className, variant, size, asChild = false, disabled = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div"

    return (
      <Comp
        ref={ref}
        className={cn(
          clickableContainerVariants({ variant, size, className }),
          disabled && "opacity-50"
        )}
        {...props}
      />
    )
  }
)
ClickableContainer.displayName = "ClickableContainer"

export { ClickableContainer, clickableContainerVariants }
