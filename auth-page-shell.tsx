"use client"

import Link from "next/link"
import { SignIn, SignUp } from "@clerk/nextjs"
import { motion } from "framer-motion"
import { ArrowRight, GraduationCap, KeyRound, Mail, ShieldCheck } from "lucide-react"
import { CanvasTokenTutorial } from "@/components/canvas/canvas-token-tutorial"
import GoogleSignInButton from "@/components/ui/google-signin-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type AuthMode = "sign-in" | "sign-up"

type AuthPageShellProps = {
  mode: AuthMode
}

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

const shellCopy: Record<
  AuthMode,
  {
    badge: string
    title: string
    description: string
    helperTitle: string
    helperBody: string
    points: string[]
  }
> = {
  "sign-in": {
    badge: "Google or email sign in",
    title: "Sign in your way",
    description:
      "Use Google for one click, or sign in with your email and password if you want a regular account.",
    helperTitle: "More ways to get in",
    helperBody:
      "The sign-in box supports manual email/password access in addition to Google, so students are not forced into a single login method.",
    points: [
      "Use Google if you want the fastest start.",
      "Use email and password if you want a standard account.",
      "Your dashboard and Canvas data stay tied to the same account either way.",
    ],
  },
  "sign-up": {
    badge: "Create an account manually",
    title: "Create your account",
    description:
      "Sign up with Google or make an account with your email and password if that feels easier.",
    helperTitle: "Manual sign-up is now built in",
    helperBody:
      "New students can create an account directly from this page without needing Google first.",
    points: [
      "Choose Google if you want a quick setup.",
      "Choose email and password if you want a normal account.",
      "After sign-up, we send you into onboarding so you can connect Canvas.",
    ],
  },
}

const clerkAppearance = {
  variables: {
    colorPrimary: "hsl(var(--accent))",
    borderRadius: "0.9rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full",
    card: "shadow-none border border-border/70 bg-card/95",
    headerTitle: "text-foreground",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButton:
      "border-border/70 bg-background text-foreground hover:bg-muted/50 shadow-none",
    socialButtonsBlockButtonText: "text-foreground",
    dividerLine: "bg-border/70",
    dividerText: "text-muted-foreground",
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-none",
    formFieldInput:
      "h-11 border-border/70 bg-background text-foreground shadow-none focus-visible:ring-accent/50",
    formFieldLabel: "text-foreground",
    footerActionLink: "text-accent hover:text-accent/80",
    identityPreviewText: "text-foreground",
    formResendCodeLink: "text-accent hover:text-accent/80",
  },
} as const

function LocalModeFallback({ mode }: { mode: AuthMode }) {
  const isSignIn = mode === "sign-in"

  return (
    <Card className="border-border/70 bg-card/95 shadow-lg">
      <CardHeader className="space-y-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent">
          <KeyRound className="h-5 w-5" />
        </div>
        <div>
          <CardTitle className="font-heading text-xl">
            {isSignIn ? "Local workspace mode" : "Manual accounts need Clerk"}
          </CardTitle>
          <CardDescription className="mt-1">
            {isSignIn
              ? "Clerk is not configured, so this environment can only use the local workspace session."
              : "Email/password accounts need Clerk enabled. In local mode, you can still enter the app with the local workspace session."}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <GoogleSignInButton mode={isSignIn ? "signin" : "signup"} />
        <p className="text-xs text-muted-foreground">
          Add real Clerk keys to enable Google plus manual email/password accounts.
        </p>
      </CardContent>
    </Card>
  )
}

export function AuthPageShell({ mode }: AuthPageShellProps) {
  const isSignIn = mode === "sign-in"
  const copy = shellCopy[mode]

  return (
    <div className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 left-0 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-6"
        >
          <div className="space-y-4">
            <p className="inline-flex items-center rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-[11px] font-medium text-muted-foreground">
              {copy.badge}
            </p>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {copy.title}
                </h1>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">{copy.description}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm">
              <Mail className="h-5 w-5 text-accent" />
              <h2 className="mt-3 text-sm font-semibold text-foreground">Email + password</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Make a regular account manually if that feels easier than Google.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm">
              <ShieldCheck className="h-5 w-5 text-accent" />
              <h2 className="mt-3 text-sm font-semibold text-foreground">Secure auth</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Verification, sessions, and account recovery are handled through Clerk.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm">
              <KeyRound className="h-5 w-5 text-accent" />
              <h2 className="mt-3 text-sm font-semibold text-foreground">Same account data</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Your classes, grades, and quizzes stay with your account whichever method you choose.
              </p>
            </div>
          </div>

          {!isSignIn ? (
            <CanvasTokenTutorial
              title="Getting your Canvas token is quick"
              description="You do not need to figure it out alone. Watch the fast walkthrough now, then we’ll show the same help again when you reach onboarding."
              showSettingsButton={false}
              noteWhenNoSettingsUrl="Your school-specific Canvas settings link appears in onboarding as soon as you choose or paste your Canvas homepage."
              visualOnly
            />
          ) : null}

          <div className="rounded-2xl border border-border/70 bg-card/75 p-5 shadow-sm">
            <h2 className="font-heading text-lg font-semibold text-foreground">{copy.helperTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{copy.helperBody}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {copy.points.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              If email/password does not appear inside the auth box, enable it in your Clerk dashboard under
              authentication methods.
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              School-based sign-in is possible later, but only if each institution has a real SSO connection
              configured in Clerk. The current school list is just for choosing the right Canvas URL and does
              not authenticate students by itself.
            </p>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mx-auto w-full max-w-[440px]"
        >
          {clerkConfigured ? (
            <>
              {isSignIn ? (
                <SignIn
                  path="/auth/login"
                  routing="path"
                  signUpUrl="/auth/signup"
                  fallbackRedirectUrl="/dashboard"
                  signUpFallbackRedirectUrl="/onboarding"
                  appearance={clerkAppearance}
                />
              ) : (
                <SignUp
                  path="/auth/signup"
                  routing="path"
                  signInUrl="/auth/login"
                  fallbackRedirectUrl="/onboarding"
                  signInFallbackRedirectUrl="/dashboard"
                  appearance={clerkAppearance}
                />
              )}
              <div id="clerk-captcha" className="sr-only" aria-hidden="true" />
            </>
          ) : (
            <LocalModeFallback mode={mode} />
          )}

          <p className="mt-4 text-center text-xs text-muted-foreground">
            {isSignIn ? "Need an account?" : "Already have an account?"}{" "}
            <Link
              href={isSignIn ? "/auth/signup" : "/auth/login"}
              className="font-medium text-accent underline-offset-2 hover:underline"
            >
              {isSignIn ? "Create one here" : "Sign in here"}
            </Link>
          </p>
        </motion.section>
      </div>
    </div>
  )
}
