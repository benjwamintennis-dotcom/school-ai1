import React from 'react'

export type AuthProvider = "google" | "apple" | "github" | "microsoft" | "default"

interface ProviderIconProps {
  provider: AuthProvider
  className?: string
  size?: number
}

/**
 * ProviderIcon renders a crisp vector logo for common auth providers.
 * Fallback renders a neutral glyph.
 */
export function ProviderIcon({ provider, className = "", size = 20 }: ProviderIconProps) {
  switch (provider) {
    case "google":
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.43-1.66 4.2-5.5 4.2-3.31 0-6-2.69-6-6s2.69-6 6-6c1.89 0 3.17.8 3.9 1.5l2.66-2.56C16.7 3.2 14.54 2 12 2 6.48 2 2 6.48 2 12s4.48 10 10 10c5.77 0 9.6-4.06 9.6-9.78 0-.66-.07-1.15-.16-1.62H12z"/>
        </svg>
      )
    case "apple":
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M16.365 12.327c-.03-3.023 2.465-4.47 2.58-4.54-1.406-2.06-3.59-2.344-4.358-2.373-1.858-.19-3.62 1.09-4.557 1.09-.957 0-2.4-1.068-3.957-1.038-2.033.03-3.92 1.185-4.97 3.003-2.12 3.67-.542 9.09 1.523 12.067 1.01 1.453 2.21 3.08 3.785 3.022 1.523-.06 2.094-.975 3.94-.975 1.828 0 2.37.975 3.957.945 1.646-.03 2.693-1.483 3.702-2.943 1.17-1.71 1.65-3.36 1.68-3.45-.03-.015-3.213-1.233-3.326-4.808zM13.8 3.85c.84-1.02 1.41-2.43 1.26-3.85-1.22.05-2.69.81-3.56 1.83-.782.9-1.47 2.34-1.29 3.72 1.36.11 2.74-.69 3.59-1.7z"/>
        </svg>
      )
    case "github":
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M12 .5C5.73.5.89 5.34.89 11.62c0 4.88 3.17 9.02 7.57 10.49.55.1.75-.24.75-.54 0-.27-.01-1.17-.02-2.12-3.08.67-3.73-1.31-3.73-1.31-.5-1.27-1.22-1.6-1.22-1.6-.99-.68.08-.66.08-.66 1.09.08 1.66 1.12 1.66 1.12.98 1.66 2.57 1.18 3.2.9.1-.71.38-1.19.69-1.46-2.46-.28-5.05-1.23-5.05-5.49 0-1.21.43-2.2 1.13-2.98-.11-.28-.49-1.42.11-2.96 0 0 .93-.3 3.04 1.14.88-.24 1.81-.36 2.74-.36.93 0 1.86.12 2.74.36 2.11-1.44 3.04-1.14 3.04-1.14.6 1.54.22 2.68.11 2.96.7.78 1.13 1.77 1.13 2.98 0 4.27-2.6 5.21-5.07 5.49.39.34.74 1 .74 2.02 0 1.46-.01 2.64-.01 3 0 .3.2.66.76.54 4.39-1.48 7.56-5.62 7.56-10.49C23.11 5.34 18.27.5 12 .5z"/>
        </svg>
      )
    case "microsoft":
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#F25022" d="M11.5 11.5H2.5V2.5h9z"/>
          <path fill="#7FBA00" d="M21.5 11.5h-9V2.5h9z"/>
          <path fill="#00A4EF" d="M11.5 21.5H2.5v-9h9z"/>
          <path fill="#FFB900" d="M21.5 21.5h-9v-9h9z"/>
        </svg>
      )
    default:
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.2" />
          <path d="M12 5v7l5 3" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}


