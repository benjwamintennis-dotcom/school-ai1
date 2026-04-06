"use client"

import { ReactNode, forwardRef, cloneElement, isValidElement, ReactElement } from "react"

interface AnimatedButtonProps {
  children: ReactNode
  className?: string
  delay?: number
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
  onClick?: () => void
  disabled?: boolean
  type?: "button" | "submit" | "reset"
  asChild?: boolean
}

export const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(({ 
  children, 
  className = "", 
  delay = 0, 
  variant = "default",
  size = "default",
  onClick,
  disabled = false,
  type = "button",
  asChild = false,
  ...props
}, ref) => {
  const baseClasses = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 ease-out cursor-pointer hover:cursor-pointer disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
  
  const variantClasses = {
    default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
    destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90",
    outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    link: "text-primary underline-offset-4 hover:underline"
  }
  
  const sizeClasses = {
    default: "h-9 px-4 py-2",
    sm: "h-8 rounded-md gap-1.5 px-3",
    lg: "h-10 rounded-md px-6",
    icon: "size-9"
  }

  const combinedClassName = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`

  if (asChild) {
    if (!isValidElement(children)) {
      throw new Error("AnimatedButton with asChild requires a single valid React element as children")
    }

    return cloneElement(children as ReactElement<any>, {
      className: combinedClassName,
      disabled,
      onClick,
      ref,
      ...props
    })
  }

  return (
    <button
      ref={ref}
      className={combinedClassName}
      onClick={onClick}
      disabled={disabled}
      type={type}
      {...props}
    >
      {children}
    </button>
  )
})

AnimatedButton.displayName = "AnimatedButton"
