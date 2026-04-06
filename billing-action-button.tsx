"use client"

import type { ReactNode } from "react"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

type BillingAction = "checkout" | "portal"

type BillingActionButtonProps = {
  action: BillingAction
  children: ReactNode
  className?: string
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  onFinished?: () => void
}

export function BillingActionButton({
  action,
  children,
  className,
  variant = "default",
  onFinished,
}: BillingActionButtonProps) {
  const [loading, setLoading] = useState(false)

  const endpoint = action === "checkout" ? "/api/billing/checkout" : "/api/billing/portal"

  const handleClick = async () => {
    try {
      setLoading(true)

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = (await response.json().catch(() => null)) as
        | { error?: string; loginUrl?: string; url?: string }
        | null

      if (!response.ok) {
        if (response.status === 401 && data?.loginUrl) {
          window.location.href = data.loginUrl
          return
        }

        toast.error(data?.error || "Billing action failed.")
        return
      }

      if (!data?.url) {
        toast.error("Stripe did not return a redirect URL.")
        return
      }

      onFinished?.()
      window.location.href = data.url
    } catch (error) {
      toast.error((error as Error).message || "Billing action failed.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleClick} disabled={loading} className={className} variant={variant}>
      {loading ? "Redirecting..." : children}
    </Button>
  )
}
