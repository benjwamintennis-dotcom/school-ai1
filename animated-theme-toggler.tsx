"use client";

import { Moon, SunDim } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type props = {
  className?: string;
};

export const AnimatedThemeToggler = ({ className }: props) => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  // Initialize theme state on mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDarkMode = theme === "dark";

  const changeTheme = async () => {
    if (!buttonRef.current) return;

    // Blur the button immediately to remove focus
    buttonRef.current.blur();

    // Start spinning animation
    setIsSpinning(true);

    await document.startViewTransition(() => {
      flushSync(() => {
        setTheme(isDarkMode ? "light" : "dark");
      });
    }).ready;

    const { top, left, width, height } =
      buttonRef.current.getBoundingClientRect();
    const y = top + height / 2;
    const x = left + width / 2;

    const right = window.innerWidth - left;
    const bottom = window.innerHeight - top;
    const maxRad = Math.hypot(Math.max(left, right), Math.max(top, bottom));

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRad}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 700,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      },
    );

    // Stop spinning exactly when the transition completes
    setTimeout(() => {
      setIsSpinning(false);
    }, 700);
  };

  // Prevent hydration mismatch by not rendering theme-dependent content until mounted
  if (!mounted) {
    return (
      <button 
        ref={buttonRef} 
        className={cn(
          "group relative inline-flex items-center justify-center rounded-full p-2.5 text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 dark:focus:ring-offset-background cursor-pointer active:scale-95",
          className
        )}
        aria-label="Switch theme"
        suppressHydrationWarning
      >
        <Moon className="h-6 w-6 transition-transform duration-200 hover:rotate-12" />
      </button>
    );
  }

  return (
    <button 
      ref={buttonRef} 
      onClick={changeTheme} 
      className={cn(
        "group relative inline-flex items-center justify-center rounded-full p-2.5 text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 dark:focus:ring-offset-background cursor-pointer active:scale-95",
        className
      )}
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDarkMode ? (
        <SunDim 
          className={cn(
            "h-6 w-6 transition-transform duration-200 hover:rotate-12",
            isSpinning && "theme-toggle-spin"
          )} 
        />
      ) : (
        <Moon 
          className={cn(
            "h-6 w-6 transition-transform duration-200 hover:rotate-12",
            isSpinning && "theme-toggle-spin"
          )} 
        />
      )}
    </button>
  );
};
