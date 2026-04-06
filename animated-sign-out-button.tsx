"use client"

import { useState } from "react"
import { SignOutButton } from "@clerk/nextjs"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { LogOut, Loader2 } from "lucide-react"
import { signOutAnimation, signOutIconAnimation } from "@/lib/animations"

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

interface AnimatedSignOutButtonProps {
  redirectUrl?: string
  className?: string
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
  onSignOutStart?: () => void
}

export function AnimatedSignOutButton({
  redirectUrl = "/auth/login",
  className = "",
  variant = "ghost",
  size = "sm",
  onSignOutStart,
}: AnimatedSignOutButtonProps) {
  if (!clerkConfigured) {
    return (
      <DemoAnimatedSignOutButton
        redirectUrl={redirectUrl}
        className={className}
        variant={variant}
        size={size}
        onSignOutStart={onSignOutStart}
      />
    )
  }

  return (
    <ClerkAnimatedSignOutButton
      redirectUrl={redirectUrl}
      className={className}
      variant={variant}
      size={size}
      onSignOutStart={onSignOutStart}
    />
  )
}

function DemoAnimatedSignOutButton({
  redirectUrl = "/auth/login",
  className = "",
  variant = "ghost",
  size = "sm",
  onSignOutStart,
}: AnimatedSignOutButtonProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOutClick = async () => {
    try {
      setIsSigningOut(true)
      onSignOutStart?.()
      await fetch("/api/demo-auth/session", {
        method: "DELETE",
      })
    } catch (error) {
      console.error("Demo sign out failed:", error)
    } finally {
      window.location.href = redirectUrl
    }
  }

  return (
    <motion.div
      variants={signOutAnimation}
      initial="initial"
      animate={isSigningOut ? "exit" : "initial"}
      className="w-full"
    >
      <Button
        variant={variant}
        size={size}
        className={`w-full justify-start text-muted-foreground hover:text-foreground ${className}`}
        onClick={handleSignOutClick}
        disabled={isSigningOut}
      >
        <AnimatePresence mode="wait">
          {isSigningOut ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="flex items-center"
            >
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              <span>Signing Out...</span>
            </motion.div>
          ) : (
            <motion.div
              key="icon"
              variants={signOutIconAnimation}
              initial="initial"
              whileHover="animate"
              className="flex items-center"
            >
              <LogOut className="h-4 w-4 mr-2" />
              <span>Sign Out</span>
            </motion.div>
          )}
        </AnimatePresence>
      </Button>
    </motion.div>
  )
}

function ClerkAnimatedSignOutButton({
  redirectUrl = "/auth/login",
  className = "",
  variant = "ghost",
  size = "sm",
  onSignOutStart,
}: AnimatedSignOutButtonProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOutClick = () => {
    setIsSigningOut(true)
    onSignOutStart?.()
  }

  return (
    <SignOutButton redirectUrl={redirectUrl}>
      <motion.div
        variants={signOutAnimation}
        initial="initial"
        animate={isSigningOut ? "exit" : "initial"}
        className="w-full"
      >
        <Button
          variant={variant}
          size={size}
          className={`w-full justify-start text-muted-foreground hover:text-foreground ${className}`}
          onClick={handleSignOutClick}
          disabled={isSigningOut}
        >
          <AnimatePresence mode="wait">
            {isSigningOut ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center"
              >
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                <span>Signing Out...</span>
              </motion.div>
            ) : (
              <motion.div
                key="icon"
                variants={signOutIconAnimation}
                initial="initial"
                whileHover="animate"
                className="flex items-center"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span>Sign Out</span>
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>
    </SignOutButton>
  )
}

