"use client"

import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { AnimatedButton } from "@/components/ui/animated-button"
import { useBillingStatus } from "@/lib/hooks/use-billing-status"

type PricingTier = "free" | "pro" | "enterprise"

type PricingPlanActionsProps = {
  tier: PricingTier
  className?: string
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive"
}

const PRO_IS_FREE_FOR_NOW = true

export function PricingPlanActions({
  tier,
  className = "w-full",
  variant = "default",
}: PricingPlanActionsProps) {
  const { billing, isLoaded } = useBillingStatus()
  const [submitting, setSubmitting] = useState(false)

  const startBillingFlow = async (endpoint: "/api/billing/checkout" | "/api/billing/portal") => {
    try {
      setSubmitting(true)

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

      window.location.href = data.url
    } catch (error) {
      toast.error((error as Error).message || "Billing action failed.")
    } finally {
      setSubmitting(false)
    }
  }

  if (tier === "enterprise") {
    return (
      <AnimatedButton variant="outline" className={className} asChild>
        <Link href="mailto:bsamuel@schooltutorai.com?subject=SchoolTutorAI%20Enterprise">
          Contact Sales
        </Link>
      </AnimatedButton>
    )
  }

  if (tier === "free") {
    const href = billing.authenticated ? "/dashboard" : "/auth/signup"
    const label = billing.authenticated ? "Go to Dashboard" : "Get Started Free"

    return (
      <AnimatedButton variant="outline" className={className} asChild>
        <Link href={href}>{label}</Link>
      </AnimatedButton>
    )
  }

  if (!isLoaded) {
    return (
      <AnimatedButton className={className} disabled>
        Loading Plan...
      </AnimatedButton>
    )
  }

  if (!billing.authenticated) {
    if (PRO_IS_FREE_FOR_NOW) {
      return (
        <AnimatedButton className={className} asChild>
          <Link href="/auth/signup">Unlock Free Access</Link>
        </AnimatedButton>
      )
    }

    return (
      <AnimatedButton className={className} asChild>
        <Link href="/auth/signup">Start Pro Subscription</Link>
      </AnimatedButton>
    )
  }

  if (!billing.billingEnabled) {
    return (
      <AnimatedButton className={className} disabled>
        Stripe Setup Needed
      </AnimatedButton>
    )
  }

  if (billing.hasActiveSubscription) {
    return (
      <div className="w-full space-y-2">
        <AnimatedButton
          className={className}
          variant={variant}
          onClick={() => void startBillingFlow("/api/billing/portal")}
          disabled={submitting}
        >
          {submitting ? "Redirecting..." : "Manage Billing"}
        </AnimatedButton>
        <p className="text-center text-xs text-muted-foreground">
          Your {billing.plan === "premium" ? "Premium" : "Pro"} plan is already active.
        </p>
      </div>
    )
  }

  if (PRO_IS_FREE_FOR_NOW) {
    const href = billing.authenticated ? "/dashboard" : "/auth/signup"
    const label = billing.authenticated ? "Continue With Free Access" : "Unlock Free Access"

    return (
      <div className="w-full space-y-2">
        <AnimatedButton className={className} variant={variant} asChild>
          <Link href={href}>{label}</Link>
        </AnimatedButton>
        <p className="text-center text-xs text-muted-foreground">
          Paid Stripe checkout is still configured, but Pro is unlocked for free right now.
        </p>
      </div>
    )
  }

  return (
    <AnimatedButton
      className={className}
      variant={variant}
      onClick={() => void startBillingFlow("/api/billing/checkout")}
      disabled={submitting}
    >
      {submitting ? "Redirecting..." : "Start Pro Subscription"}
    </AnimatedButton>
  )
}
