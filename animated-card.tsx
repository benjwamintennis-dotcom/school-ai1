"use client"

import { motion } from "framer-motion"
import { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card"
import { cardHover } from "@/lib/animations"

interface AnimatedCardProps {
  children: ReactNode
  className?: string
  delay?: number
  asChild?: boolean
  href?: string
}

export function AnimatedCard({ children, className = "", delay = 0, href }: AnimatedCardProps) {
  const MotionCard = motion(Card)

  return (
    <MotionCard
      variants={cardHover}
      initial="initial"
      whileHover="hover"
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className={`cursor-pointer ${className}`}
    >
      {href ? (
        <a href={href} className="block">
          {children}
        </a>
      ) : (
        children
      )}
    </MotionCard>
  )
}

// Animated card header
export function AnimatedCardHeader({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      <CardHeader className={className}>{children}</CardHeader>
    </motion.div>
  )
}

// Animated card content
export function AnimatedCardContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: 0.2,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      <CardContent className={className}>{children}</CardContent>
    </motion.div>
  )
}

// Animated card footer
export function AnimatedCardFooter({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      <CardFooter className={className}>{children}</CardFooter>
    </motion.div>
  )
}
