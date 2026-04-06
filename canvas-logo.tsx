import React from 'react'

interface CanvasLogoProps {
  className?: string
  size?: number
}

export function CanvasLogo({ className = "", size = 24 }: CanvasLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Canvas official logo - simplified version with dark mode support */}
      <path
        d="M12 2L2 7L12 12L22 7L12 2Z"
        fill="#E63E31"
        stroke="#E63E31"
        strokeWidth="0.5"
        className="dark:fill-[#FF6B6B] dark:stroke-[#FF6B6B]"
      />
      <path
        d="M2 17L12 22L22 17"
        fill="#E63E31"
        stroke="#E63E31"
        strokeWidth="0.5"
        className="dark:fill-[#FF6B6B] dark:stroke-[#FF6B6B]"
      />
      <path
        d="M2 12L12 17L22 12"
        fill="#E63E31"
        stroke="#E63E31"
        strokeWidth="0.5"
        className="dark:fill-[#FF6B6B] dark:stroke-[#FF6B6B]"
      />
    </svg>
  )
}
