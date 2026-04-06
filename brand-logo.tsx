"use client"

import React from "react"
import clsx from "clsx"

type BrandLogoProps = {
  /** Pixel size for the icon height; width scales with viewBox. */
  size?: number
  /** Render the wordmark text next to the icon. */
  withText?: boolean
  /** Optional className applied to the root container. */
  className?: string
  /** Optional className applied to the SVG element. */
  iconClassName?: string
  /** Optional className applied to the text wrapper. */
  textClassName?: string
  /** Accessible label for screen readers. */
  ariaLabel?: string
}

/**
 * BrandLogo renders the SchoolTutorAI wordmark with a clean, modern, and theme-aware SVG.
 *
 * Design notes:
 * - Uses currentColor for primary strokes/fills so it adapts to light/dark themes automatically.
 * - Accent details (AI dot and underline) use the Tailwind "accent" color via utility classes.
 * - Geometry is simple and legible at small sizes, suitable for headers and footers.
 */
export function BrandLogo({
  size = 28,
  withText = true,
  className,
  iconClassName,
  textClassName,
  ariaLabel = "SchoolTutorAI logo",
}: BrandLogoProps) {
  return (
    <span className={clsx("inline-flex items-center gap-2 text-foreground", className)} aria-label={ariaLabel}>
      {/* Icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        width={size}
        height={size}
        role="img"
        aria-hidden={!withText}
        className={clsx("shrink-0", iconClassName)}
      >
        {/* Mortarboard top (diamond) */}
        <path
          d="M24 7L6 16l18 9 18-9-8.6-4.3c-3.1-1.6-6.7-1.6-9.8 0L24 7z"
          fill="currentColor"
          fillOpacity="0.95"
        />
        {/* Mortarboard base / edge */}
        <path
          d="M24 25 6 16v6.5c0 2.6 1.4 5 3.6 6.3l10.9 6.3c2.2 1.3 5 1.3 7.2 0l10.9-6.3c2.2-1.3 3.6-3.7 3.6-6.3V16l-18 9z"
          fill="currentColor"
          fillOpacity="0.15"
        />
        {/* Tassel */}
        <path
          d="M30 18c0 5 6 6 6 11"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />
        {/* Accent tassel node */}
        <circle cx="36" cy="29" r="2.6" className="fill-accent" />
        {/* Subtle accent underline suggesting progress */}
        <path
          d="M14 36h20"
          className="stroke-accent"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
      </svg>

      {/* Wordmark */}
      {withText && (
        <span className={clsx("whitespace-nowrap select-none", textClassName)}>
          <span className="font-heading font-bold tracking-tight">SchoolTutor</span>
          <span className="font-heading font-bold tracking-tight text-accent">AI</span>
        </span>
      )}
    </span>
  )
}

export default BrandLogo


