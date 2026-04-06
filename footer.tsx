"use client"

import { BrandLogo } from "@/components/brand-logo"
import { motion } from "framer-motion"
import Link from "next/link"

export function Footer() {
  return (
    <motion.footer 
      className="border-t border-border py-12 px-4 sm:px-6 lg:px-8 bg-background/50 backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1.9, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Link href="/" className="flex items-center hover:opacity-90 transition-opacity duration-200">
              <BrandLogo size={24} withText className="text-foreground" textClassName="text-base" />
            </Link>
          </div>
          <div className="flex space-x-6 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          © 2025 SchoolTutorAI. Built for students, by educators.
        </div>
      </div>
    </motion.footer>
  )
}
