"use client"

import { useState } from "react"
import { useSignIn } from "@clerk/nextjs"
import { motion } from "framer-motion"

type GoogleSignInButtonProps = {
  mode?: "signin" | "signup"
  className?: string
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.43-1.66 4.2-5.5 4.2-3.31 0-6-2.69-6-6s2.69-6 6-6c1.89 0 3.17.8 3.9 1.5l2.66-2.56C16.7 3.2 14.54 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10c5.77 0 9.6-4.06 9.6-9.78 0-.66-.07-1.15-.16-1.62H12z"/>
    </svg>
  )
}

const buttonVariants = {
  hover: { scale: 1.02, transition: { duration: 0.2 } },
  tap: { scale: 0.98 },
}

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

export function GoogleSignInButton({ mode = "signin", className }: GoogleSignInButtonProps) {
  if (!clerkConfigured) {
    return <DemoSignInButton mode={mode} className={className} />
  }

  return <ClerkGoogleSignInButton mode={mode} className={className} />
}

function DemoSignInButton({ mode = "signin", className }: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    if (loading) return

    try {
      setLoading(true)

      const response = await fetch("/api/demo-auth/session", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to start local session")
      }

      const redirectUrl =
        (typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirect_url")
          : null) || (mode === "signin" ? "/dashboard" : "/onboarding")

      window.location.href = redirectUrl
    } catch (error) {
      console.error("Local sign-in failed", error)
      setLoading(false)
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={
        "w-full h-12 sm:h-14 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-lg border border-gray-300 dark:border-gray-600 shadow-sm hover:shadow-md dark:shadow-gray-900/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group disabled:hover:bg-white dark:disabled:hover:bg-gray-800 disabled:hover:shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-background active:scale-[0.98] flex items-center justify-center space-x-2 sm:space-x-3 " +
        (className ?? "")
      }
      variants={buttonVariants}
      whileHover="hover"
      whileTap="tap"
      aria-label="Continue locally"
    >
      {loading ? (
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-gray-400 dark:border-gray-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs sm:text-sm">Opening local workspace...</span>
        </div>
      ) : (
        <>
          <GoogleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-gray-700 dark:text-gray-200 font-medium text-sm">Continue Locally</span>
        </>
      )}
    </motion.button>
  )
}

function ClerkGoogleSignInButton({ mode = "signin", className }: GoogleSignInButtonProps) {
  const { isLoaded, signIn } = useSignIn()
  const [loading, setLoading] = useState(false)

  const handleClick = async () => {
    if (!isLoaded || !signIn || loading) return
    try {
      setLoading(true)
      try {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("sso_provider", "google")
        }
      } catch {}
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback?provider=google",
        redirectUrlComplete: mode === "signin" ? "/dashboard" : "/onboarding",
      })
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Google auth redirect failed", err)
      setLoading(false)
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={!isLoaded || loading}
      className={
        "w-full h-12 sm:h-14 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-lg border border-gray-300 dark:border-gray-600 shadow-sm hover:shadow-md dark:shadow-gray-900/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group disabled:hover:bg-white dark:disabled:hover:bg-gray-800 disabled:hover:shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-background active:scale-[0.98] flex items-center justify-center space-x-2 sm:space-x-3 " +
        (className ?? "")
      }
      variants={buttonVariants}
      whileHover="hover"
      whileTap="tap"
      aria-label={mode === "signin" ? "Sign in with Google" : "Sign up with Google"}
    >
      {loading ? (
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-gray-400 dark:border-gray-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs sm:text-sm">Connecting to Google...</span>
        </div>
      ) : (
        <>
          <GoogleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-gray-700 dark:text-gray-200 font-medium text-sm">
            {mode === "signin" ? "Sign in with Google" : "Sign up with Google"}
          </span>
        </>
      )}
    </motion.button>
  )
}

export default GoogleSignInButton
