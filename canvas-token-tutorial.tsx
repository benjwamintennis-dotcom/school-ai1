"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ExternalLink, PlayCircle, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getCanvasProfileSettingsUrl } from "@/lib/canvas/url"
import { cn } from "@/lib/utils"

type CanvasTokenTutorialProps = {
  canvasUrl?: string
  title?: string
  description?: string
  className?: string
  showSettingsButton?: boolean
  noteWhenNoSettingsUrl?: string
  visualOnly?: boolean
}

const STEP_CHIPS = ["Open Settings", "Create Token", "Paste It In"]

export function CanvasTokenTutorial({
  canvasUrl = "",
  title = "How to get your Canvas token",
  description = "Watch the quick loop, then follow the same steps on your own Canvas page.",
  className,
  showSettingsButton = true,
  noteWhenNoSettingsUrl = "Your school-specific Canvas settings link will appear as soon as you enter your Canvas homepage.",
  visualOnly = false,
}: CanvasTokenTutorialProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const [manualPlay, setManualPlay] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const settingsUrl = getCanvasProfileSettingsUrl(canvasUrl)
  const shouldAutoplay = !shouldReduceMotion || manualPlay

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (!shouldAutoplay) {
      video.pause()
      video.currentTime = 0
      return
    }

    const playPromise = video.play()
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay failures; the poster and play button still make the tutorial usable.
      })
    }
  }, [shouldAutoplay])

  useEffect(() => {
    if (shouldReduceMotion) {
      return
    }

    const interval = window.setInterval(() => {
      setActiveStep((current) => (current + 1) % STEP_CHIPS.length)
    }, 1400)

    return () => {
      window.clearInterval(interval)
    }
  }, [shouldReduceMotion])

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[1.5rem] border border-violet-500/20 bg-[linear-gradient(160deg,rgba(255,255,255,0.98),rgba(245,243,255,0.96),rgba(236,254,255,0.94))] shadow-[0_18px_40px_-26px_rgba(79,70,229,0.45)]",
        visualOnly ? "p-3" : "p-4",
        className
      )}
    >
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-violet-400/20 blur-3xl" />
      <div className="absolute -left-6 bottom-0 h-20 w-20 rounded-full bg-cyan-400/15 blur-3xl" />

      <div className="relative space-y-4">
        {visualOnly ? (
          <div className="sr-only">
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-violet-500/20 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-violet-700">
                Quick walkthrough
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-700">
                <Sparkles className="h-3.5 w-3.5" />
                Silent loop
              </span>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-foreground">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
            </div>
          </>
        )}

        <div className="relative overflow-hidden rounded-[1.35rem] border border-white/80 bg-slate-950 shadow-[0_14px_35px_-24px_rgba(15,23,42,0.85)]">
          <div className="relative aspect-[16/10]">
            <motion.video
              ref={videoRef}
              src="/tutorials/canvas-token-tutorial.mp4"
              poster="/tutorials/canvas-token-tutorial-poster.png"
              autoPlay={!shouldReduceMotion}
              loop
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      scale: [1, 1.018, 1],
                    }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: 6,
                      ease: "easeInOut",
                      repeat: Number.POSITIVE_INFINITY,
                    }
              }
            />

            <motion.div
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0"
              animate={
                shouldReduceMotion
                  ? undefined
                  : { x: ["-120%", "120%"] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : { duration: 2.6, ease: "easeInOut", repeat: Number.POSITIVE_INFINITY, repeatDelay: 1.2 }
              }
            />

            {visualOnly ? (
              <>
                <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/90 backdrop-blur">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <motion.div
                    className="h-2.5 w-2.5 rounded-full bg-emerald-300 shadow-[0_0_20px_rgba(110,231,183,0.8)]"
                    animate={shouldReduceMotion ? undefined : { opacity: [0.45, 1, 0.45], scale: [1, 1.15, 1] }}
                    transition={shouldReduceMotion ? undefined : { duration: 1.4, repeat: Number.POSITIVE_INFINITY }}
                  />
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4">
                  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/55 px-3 py-2 backdrop-blur-md">
                    {STEP_CHIPS.map((step, index) => {
                      const isActive = index === activeStep
                      return (
                        <motion.div
                          key={step}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold",
                            isActive
                              ? "border-white/60 bg-white text-slate-950"
                              : "border-white/20 bg-white/10 text-white/85"
                          )}
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : isActive
                                ? { y: [0, -3, 0], scale: [1, 1.06, 1] }
                                : { opacity: [0.8, 1, 0.8] }
                          }
                          transition={
                            shouldReduceMotion
                              ? undefined
                              : { duration: isActive ? 0.9 : 1.4, repeat: Number.POSITIVE_INFINITY }
                          }
                        >
                          {index + 1}
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-r from-violet-500/25 via-cyan-400/20 to-transparent px-3 py-2 text-[11px] font-medium text-white/90">
                <span>Canvas token steps</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em]">8.8 sec</span>
              </div>
            )}

            {shouldReduceMotion && !manualPlay ? (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35">
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white"
                  onClick={() => setManualPlay(true)}
                >
                  <PlayCircle className="h-4 w-4" />
                  Play walkthrough
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        {!visualOnly ? (
          <div className="flex flex-wrap gap-2">
            {STEP_CHIPS.map((step, index) => (
              <motion.div
                key={step}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={shouldReduceMotion ? undefined : { delay: index * 0.08, duration: 0.24 }}
                className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-white/80 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/10 text-[11px] text-accent">
                  {index + 1}
                </span>
                {step}
              </motion.div>
            ))}
          </div>
        ) : null}

        <div className={cn("flex flex-wrap items-center gap-3", visualOnly && "hidden")}>
          {showSettingsButton && settingsUrl ? (
            <Button asChild size="sm" variant="outline" className="rounded-full bg-white/85">
              <a href={settingsUrl} target="_blank" rel="noreferrer">
                Open Canvas Settings
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          ) : null}

          {!settingsUrl ? (
            <p className="text-xs leading-5 text-muted-foreground">{noteWhenNoSettingsUrl}</p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
