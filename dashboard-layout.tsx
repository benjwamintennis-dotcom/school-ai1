"use client"

import type { ReactNode } from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Home, BookOpen, TrendingUp, Brain, Clock, Target, Settings, Menu, X, RefreshCw, Calendar, Gamepad2 } from "lucide-react"
import Link from "next/link"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import { usePathname } from "next/navigation"
import { useIsMounted } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { modalAnimation, backdropAnimation, staggerContainer, fadeInUp, slideInLeft, slideInLeftMobile, signOutPageAnimation } from "@/lib/animations"
import { AnimatedSignOutButton } from "@/components/ui/animated-sign-out-button"
import { BrandLogo } from "@/components/brand-logo"
import { useCanvasData } from "@/lib/hooks/use-canvas-data"
import { useAppUser } from "@/lib/hooks/use-app-user"
import { ProfileMenu } from "@/components/profile-menu"

interface DashboardLayoutProps {
  children: ReactNode
}

const navigation = [
  { name: "Overview", href: "/dashboard", icon: Home },
  { name: "Performance", href: "/dashboard/grades", icon: TrendingUp },
  { name: "Planner", href: "/dashboard/calendar", icon: Calendar },
  { name: "Study Center", href: "/dashboard/study-helper", icon: BookOpen },
  { name: "Academic Coach", href: "/dashboard/understanding", icon: Brain },
  { name: "Practice Center", href: "/dashboard/quizzer", icon: Brain },
  { name: "Play & Learn", href: "/dashboard/play-and-learn", icon: Gamepad2 },
]

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()
  const isMounted = useIsMounted()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const { user } = useAppUser()

  // Canvas sync functionality - uses context, no auto-fetch
  const { sync, loading: canvasLoading } = useCanvasData('all', { autoFetch: false })
  const [isSyncing, setIsSyncing] = useState(false)

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMobileMenuOpen])

  const handleSync = async () => {
    try {
      setIsSyncing(true)
      await sync()
      // Event is already dispatched by the context provider
    } catch (error) {
      console.error('Sync error:', error)
    } finally {
      setIsSyncing(false)
    }
  }

  // Auto-sync on mount (only if not already synced this session - i.e., on Login)
  useEffect(() => {
    const initSync = async () => {
      // Check if we already synced in this session
      if (typeof window !== 'undefined' && sessionStorage.getItem('has_synced_on_login')) {
        return
      }

      try {
        const statusResponse = await fetch('/api/canvas/data?type=status', {
          cache: 'no-store',
        })

        if (statusResponse.ok) {
          const { syncStatus } = await statusResponse.json()
          const hasConnectedCanvas =
            syncStatus?.sync_status === 'completed' ||
            syncStatus?.sync_status === 'syncing' ||
            Boolean(syncStatus?.canvas_user_id) ||
            (Number(syncStatus?.courses_synced || 0) > 0)

          if (!hasConnectedCanvas) {
            return
          }
        }
      } catch (error) {
        console.error('Initial sync status check failed:', error)
      }

      try {
        setIsSyncing(true)
        await sync()
        // Mark as synced for this session
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('has_synced_on_login', 'true')
        }
      } catch (error) {
        console.error('Auto-sync error:', error)
      } finally {
        setIsSyncing(false)
      }
    }

    initSync()
  }, []) // Run once on component mount

  // Use loading state from context if syncing

  const isSyncingNow = isSyncing || canvasLoading

  // Sign out is handled by Clerk; we wrap our button with <SignOutButton>

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const handleSignOutStart = () => {
    // Clear sync session flag so next login triggers valid sync
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('has_synced_on_login')
    }

    setIsSigningOut(true)
    // Close mobile menu if open
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false)
    }
  }

  return (
    <motion.div
      className="min-h-screen bg-background"
      variants={signOutPageAnimation}
      initial="initial"
      animate={isSigningOut ? "animate" : "initial"}
    >
      {/* Show loading state while not mounted */}
      {!isMounted ? (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-pulse">Loading...</div>
        </div>
      ) : (
        <>
          {/* Top Navigation */}
          <nav className="border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-4">
                  {/* Mobile menu button */}
                  <button
                    onClick={toggleMobileMenu}
                    className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background"
                    aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMobileMenuOpen}
                  >
                    <motion.div
                      animate={{ rotate: isMobileMenuOpen ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                      {isMobileMenuOpen ? (
                        <X className="h-6 w-6" />
                      ) : (
                        <Menu className="h-6 w-6" />
                      )}
                    </motion.div>
                  </button>

                  <Link href="/dashboard" className="flex items-center hover:opacity-90 transition-opacity duration-200">
                    <BrandLogo size={28} withText className="text-foreground" textClassName="text-xl" />
                  </Link>
                </div>

                <div className="flex items-center space-x-2 sm:space-x-4">
                  <AnimatedThemeToggler />

                  {/* Canvas Sync Button - Moved to Settings */}


                  <Button asChild variant="ghost" size="sm" className="hidden sm:flex">
                    <Link href="/dashboard/settings">
                      <Settings className="h-4 w-4 mr-2" />
                      <span className="hidden md:inline">Settings</span>
                    </Link>
                  </Button>
                  <ProfileMenu
                    user={user}
                    onSignOutStart={handleSignOutStart}
                  />
                </div>
              </div>
            </div>
          </nav>

          <div className="flex min-h-[calc(100vh-4rem)]">
            {/* Mobile Menu Backdrop */}
            <AnimatePresence>
              {isMobileMenuOpen && (
                <motion.div
                  className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                  variants={backdropAnimation}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  onClick={closeMobileMenu}
                />
              )}
            </AnimatePresence>

            {/* Mobile Sidebar */}
            <AnimatePresence>
              {isMobileMenuOpen && (
                <motion.aside
                  className="fixed top-16 left-0 z-40 w-64 bg-background border-r border-border h-[calc(100vh-4rem)] h-[calc(100dvh-4rem)] lg:hidden"
                  variants={slideInLeftMobile}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <motion.nav
                    className="px-4 pb-4 pt-8 space-y-2 h-full overflow-y-auto overscroll-contain"
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                  >
                    {navigation.map((item, index) => {
                      const isActive = pathname === item.href
                      return (
                        <motion.div key={item.name} variants={fadeInUp}>
                          <Link
                            href={item.href}
                            onClick={closeMobileMenu}
                            className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive
                              ? "bg-accent text-accent-foreground"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                              }`}
                          >
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span>{item.name}</span>
                          </Link>
                        </motion.div>
                      )
                    })}

                    <motion.div variants={fadeInUp} className="pt-4 mt-4 border-t border-border">
                      {/* Canvas Sync Button - Moved to Settings */}


                      {/* Settings link under separator, above Sign Out (mobile sidebar) */}
                      <Link
                        href="/dashboard/settings"
                        onClick={closeMobileMenu}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${pathname === "/dashboard/settings"
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                      >
                        <Settings className="h-4 w-4 shrink-0" />
                        <span>Settings</span>
                      </Link>

                      <AnimatedSignOutButton
                        redirectUrl="/auth/login"
                        onSignOutStart={handleSignOutStart}
                      />
                    </motion.div>
                  </motion.nav>
                </motion.aside>
              )}
            </AnimatePresence>

            {/* Desktop Sidebar - Always visible on desktop */}
            <motion.aside
              className="hidden lg:block w-64 bg-background border-r border-border sticky top-16 self-start z-30 shrink-0"
              variants={slideInLeft}
              initial="initial"
              animate="animate"
              style={{ maxHeight: 'calc(100vh - 4rem)' }}
            >
              <motion.nav
                className="p-4 space-y-2 overflow-y-auto"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                style={{ maxHeight: 'calc(100vh - 4rem)' }}
              >
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <motion.div key={item.name} variants={fadeInUp}>
                      <Link
                        href={item.href}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span>{item.name}</span>
                      </Link>
                    </motion.div>
                  )
                })}

                <motion.div variants={fadeInUp} className="pt-4 mt-4 border-t border-border space-y-4">
                  <AnimatedSignOutButton
                    redirectUrl="/auth/login"
                    onSignOutStart={handleSignOutStart}
                  />
                </motion.div>
              </motion.nav>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 w-full">{children}</main>
          </div>
        </>
      )}
    </motion.div>
  )
}

export default DashboardLayout
