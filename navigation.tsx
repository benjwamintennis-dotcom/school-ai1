"use client"

import { AnimatedButton } from "@/components/ui/animated-button"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import { Menu, X } from "lucide-react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { useUser, SignOutButton } from "@clerk/nextjs"
import { navAnimation, modalAnimation, backdropAnimation, staggerContainer, fadeInUp, navHighlightAnimation } from "@/lib/animations"
import { BrandLogo } from "@/components/brand-logo"

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)

export function Navigation() {
  if (clerkConfigured) {
    return <NavigationWithAuth />
  }

  return <NavigationShell isSignedIn={false} isLoaded={true} authEnabled={false} />
}

function NavigationWithAuth() {
  const { isSignedIn, isLoaded } = useUser()

  return <NavigationShell isSignedIn={Boolean(isSignedIn)} isLoaded={isLoaded} authEnabled />
}

function NavigationShell({
  isSignedIn,
  isLoaded,
  authEnabled,
}: {
  isSignedIn: boolean
  isLoaded: boolean
  authEnabled: boolean
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const activeTabRef = useRef<HTMLDivElement>(null)
  const prevPathnameRef = useRef(pathname)

  // Navigation items configuration
  const navItems = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/pricing", label: "Pricing" },
  ]

  // Get active navigation item
  const activeItem = navItems.find(item => item.href === pathname) || navItems[0]

  // Don't show navigation on dashboard pages - they have their own navigation
  const isDashboardPage = pathname?.startsWith('/dashboard')

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    // Cleanup function
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMobileMenuOpen])

  // Close mobile menu on window resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [isMobileMenuOpen])

  // Close mobile menu when pathname changes (navigation occurs)
  useEffect(() => {
    // Only close the menu if it's currently open and the pathname has actually changed
    // Skip the initial mount to avoid closing the menu immediately
    if (isMobileMenuOpen && prevPathnameRef.current !== pathname && prevPathnameRef.current !== null) {
      setIsMobileMenuOpen(false)
    }
    
    prevPathnameRef.current = pathname
  }, [pathname, isMobileMenuOpen])

  // Don't render navigation on dashboard pages
  if (isDashboardPage) {
    return null
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  // Desktop navigation link component with highlight
  const DesktopNavLink = ({
    href,
    children,
    isActive
  }: {
    href: string
    children: React.ReactNode
    isActive: boolean
  }) => (
    <div className="relative group">
      <Link
        href={href}
        className={`relative z-10 block px-4 py-2.5 font-medium transition-all duration-300 rounded-lg ${
          isActive
            ? "text-foreground font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {children}
      </Link>
      {/* Hover effect */}
      {!isActive && (
        <div className="absolute inset-0 bg-accent/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}
      {isActive && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-accent/15 via-accent/20 to-accent/15 rounded-lg backdrop-blur-[2px] shadow-sm border border-accent/20"
          layoutId="nav-highlight"
          variants={navHighlightAnimation}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 30,
            duration: 0.4,
          }}
        />
      )}
    </div>
  )

  // Mobile navigation link component with highlight
  const MobileNavLink = ({
    href,
    children,
    isActive,
    onClick
  }: {
    href: string
    children: React.ReactNode
    isActive: boolean
    onClick: () => void
  }) => (
    <div className="relative group">
      <Link
        href={href}
        onClick={onClick}
        className={`relative z-10 block px-5 py-3.5 text-lg font-medium text-foreground rounded-lg transition-all duration-300 ${
          isActive ? "text-foreground font-semibold" : ""
        }`}
      >
        {children}
      </Link>
      {/* Hover effect */}
      {!isActive && (
        <div className="absolute inset-0 bg-accent/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}
      {isActive && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-accent/15 via-accent/20 to-accent/15 rounded-lg backdrop-blur-[2px] shadow-sm border border-accent/20"
          variants={navHighlightAnimation}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{
            duration: 0.4,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        />
      )}
    </div>
  )

  return (
    <>
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 shadow-lg shadow-black/5"
        variants={navAnimation}
        initial="initial"
        animate="animate"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <motion.div
              className="flex items-center space-x-2"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <Link href="/" className="flex items-center hover:opacity-90 transition-opacity duration-200">
                <BrandLogo size={28} withText className="text-foreground" textClassName="text-xl" />
              </Link>
            </motion.div>

            {/* Desktop Navigation Links */}
            <motion.div
              className="hidden md:flex items-center space-x-8"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {navItems.map((item) => (
                <motion.div key={item.href} variants={fadeInUp}>
                  <DesktopNavLink
                    href={item.href}
                    isActive={pathname === item.href}
                  >
                    {item.label}
                  </DesktopNavLink>
                </motion.div>
              ))}
            </motion.div>

            {/* Desktop Auth Buttons */}
            <motion.div
              className="hidden md:flex items-center space-x-4"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <AnimatedThemeToggler />
              {isLoaded && (
                <>
                  {authEnabled && isSignedIn ? (
                    <SignOutButton redirectUrl="/">
                      <AnimatedButton variant="ghost" className="text-muted-foreground hover:text-foreground">
                        Log Out
                      </AnimatedButton>
                    </SignOutButton>
                  ) : (
                    <AnimatedButton className="bg-accent hover:bg-accent/90 text-accent-foreground" asChild>
                      <Link href="/auth/login">Get Started</Link>
                    </AnimatedButton>
                  )}
                </>
              )}
            </motion.div>

            {/* Mobile Menu Button */}
            <motion.div
              className="md:hidden flex items-center space-x-2"
              variants={fadeInUp}
              initial="initial"
              animate="animate"
            >
              <AnimatedThemeToggler />
              <button
                onClick={toggleMobileMenu}
                className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background"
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
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu Backdrop */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            variants={backdropAnimation}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={closeMobileMenu}
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="fixed top-16 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-md border-b border-border/40 shadow-lg"
            variants={modalAnimation}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <motion.div
              className="px-4 py-6 space-y-4"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {/* Mobile Navigation Links */}
              {navItems.map((item) => (
                <motion.div key={item.href} variants={fadeInUp}>
                  <MobileNavLink
                    href={item.href}
                    isActive={pathname === item.href}
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </MobileNavLink>
                </motion.div>
              ))}

              {/* Mobile Auth Buttons */}
              <motion.div variants={fadeInUp} className="pt-4 border-t border-border/40">
                <div className="space-y-3">
                  {isLoaded && (
                    <>
                      {authEnabled && isSignedIn ? (
                        <SignOutButton redirectUrl="/">
                          <AnimatedButton
                            variant="ghost"
                            className="w-full justify-start text-lg py-3"
                            onClick={closeMobileMenu}
                          >
                            Log Out
                          </AnimatedButton>
                        </SignOutButton>
                      ) : (
                        <AnimatedButton
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-3 text-lg"
                          asChild
                        >
                          <Link href="/auth/login" onClick={closeMobileMenu}>
                            Get Started
                          </Link>
                        </AnimatedButton>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
