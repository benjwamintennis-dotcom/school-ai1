"use client"

import Link from "next/link"
import { useState } from "react"
import { useClerk } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import {
  Loader2,
  LogOut,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import type { AppUser } from "@/lib/auth-mode"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useBillingStatus } from "@/lib/hooks/use-billing-status"
import { cn } from "@/lib/utils"

const clerkClientConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

type ProfileMenuProps = {
  user: AppUser | null | undefined
  onSignOutStart?: () => void
}

export function ProfileMenu(props: ProfileMenuProps) {
  if (!clerkClientConfigured) {
    return <LocalProfileMenu {...props} />
  }

  return <ClerkProfileMenu {...props} />
}

function ProfileMenuTrigger({
  user,
  open,
}: Pick<ProfileMenuProps, "user"> & { open: boolean }) {
  const initials = `${user?.firstName?.[0] ?? "U"}${user?.lastName?.[0] ?? ""}`

  return (
    <Button
      variant="ghost"
      className="group flex h-14 w-14 flex-col items-center justify-center rounded-none px-0 hover:bg-transparent"
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full border border-transparent transition-colors",
          open ? "bg-accent/10 text-foreground" : "text-foreground/90 group-hover:bg-accent/10"
        )}
      >
        <Avatar className="h-8 w-8">
          <AvatarImage src={user?.imageUrl ?? undefined} alt="Profile" />
          <AvatarFallback className="border border-foreground/20 bg-background text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
      <span
        className={cn(
          "mt-1 h-[3px] w-10 rounded-full transition-colors",
          open ? "bg-foreground/55" : "bg-transparent group-hover:bg-border"
        )}
      />
    </Button>
  )
}

function MenuAction({
  children,
  onClick,
  href,
  disabled = false,
  destructive = false,
}: {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  disabled?: boolean
  destructive?: boolean
}) {
  const className = cn(
    "block w-full rounded-xl px-3 py-3 text-left text-[1.05rem] font-medium transition-colors",
    destructive
      ? "text-destructive hover:bg-destructive/10"
      : "text-foreground hover:bg-accent/45",
    disabled && "cursor-not-allowed opacity-60"
  )

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  )
}

function MenuHeader({ user }: Pick<ProfileMenuProps, "user">) {
  return (
    <div className="border-b border-border/70 px-4 pb-4 pt-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-muted/30 text-muted-foreground">
          <UserRound className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[1.05rem] font-semibold text-slate-600 dark:text-slate-200">
            {user?.fullName || "Your account"}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {user?.primaryEmailAddress?.emailAddress || "Signed in"}
          </p>
        </div>
      </div>
    </div>
  )
}

function ClerkProfileMenu({ user, onSignOutStart }: ProfileMenuProps) {
  const { signOut } = useClerk()
  const router = useRouter()
  const { billing, isLoaded: billingLoaded } = useBillingStatus()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [open, setOpen] = useState(false)
  const [isManagingBilling, setIsManagingBilling] = useState(false)

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)
      onSignOutStart?.()
      await signOut({ redirectUrl: "/auth/login" })
    } catch (error) {
      console.error("Clerk sign out failed:", error)
      setIsSigningOut(false)
    }
  }

  const handleManageSubscriptions = async () => {
    if (isManagingBilling) {
      return
    }

    if (!billingLoaded) {
      toast.message("Loading subscription options...")
      return
    }

    if (!billing.billingEnabled || !billing.hasActiveSubscription || !billing.hasBillingAccount) {
      setOpen(false)
      router.push("/pricing")
      return
    }

    try {
      setIsManagingBilling(true)
      const response = await fetch("/api/billing/portal", {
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

        toast.error(data?.error || "Could not open subscription settings.")
        return
      }

      if (!data?.url) {
        toast.error("No billing portal link was returned.")
        return
      }

      window.location.href = data.url
    } catch (error) {
      toast.error((error as Error).message || "Could not open subscription settings.")
    } finally {
      setIsManagingBilling(false)
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <ProfileMenuTrigger user={user} open={open} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={14}
        className="w-[320px] rounded-2xl border border-slate-200/80 bg-background/98 p-0 shadow-[0_22px_60px_-18px_rgba(15,23,42,0.35)] dark:border-slate-800/90"
      >
        <MenuHeader user={user} />
        <div className="space-y-1 px-4 py-4">
          <MenuAction href="/dashboard/account#profile-information">
            Edit Profile
          </MenuAction>
          <MenuAction href="/dashboard/account#security">
            Enter Password
          </MenuAction>
          <MenuAction onClick={() => void handleManageSubscriptions()} disabled={isManagingBilling}>
            {isManagingBilling ? "Opening..." : "Manage Subscriptions"}
          </MenuAction>
          <MenuAction
            destructive
            disabled={isSigningOut}
            onClick={() => void handleSignOut()}
          >
            <span className="inline-flex items-center gap-2">
              {isSigningOut ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSigningOut ? "Signing out..." : "Sign Out"}
            </span>
          </MenuAction>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function LocalProfileMenu({ user, onSignOutStart }: ProfileMenuProps) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [open, setOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true)
      onSignOutStart?.()
      await fetch("/api/demo-auth/session", {
        method: "DELETE",
      })
    } catch (error) {
      console.error("Local sign out failed:", error)
    } finally {
      window.location.href = "/auth/login"
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <ProfileMenuTrigger user={user} open={open} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={14}
        className="w-[320px] rounded-2xl border border-slate-200/80 bg-background/98 p-0 shadow-[0_22px_60px_-18px_rgba(15,23,42,0.35)] dark:border-slate-800/90"
      >
        <MenuHeader user={user} />
        <div className="space-y-1 px-4 py-4">
          <MenuAction href="/dashboard/account#profile-information">
            Edit Profile
          </MenuAction>
          <MenuAction href="/dashboard/account#security">
            Enter Password
          </MenuAction>
          <MenuAction
            onClick={() => {
              setOpen(false)
              router.push("/pricing")
            }}
          >
            Manage Subscriptions
          </MenuAction>
          <MenuAction
            destructive
            disabled={isSigningOut}
            onClick={() => void handleSignOut()}
          >
            <span className="inline-flex items-center gap-2">
              {isSigningOut ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSigningOut ? "Signing out..." : "Sign Out"}
            </span>
          </MenuAction>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
