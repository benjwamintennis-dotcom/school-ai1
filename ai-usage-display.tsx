"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, CheckCircle2, Zap } from "lucide-react"
import { motion } from "framer-motion"

interface UsageStats {
  dailyRequests: number
  monthlyRequests: number
  dailyTokens: number
  monthlyTokens: number
  dailyLimit: number
  monthlyLimit: number
  dailyTokensLimit?: number
  monthlyTokensLimit?: number
  canMakeRequest: boolean
  resetDate: Date
  resetMonth: Date
}

interface AIUsageDisplayProps {
  className?: string
  compact?: boolean
}

export function AIUsageDisplay({ className, compact = false }: AIUsageDisplayProps) {
  const [usage, setUsage] = useState<UsageStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const fetchingRef = useRef(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchUsage = async () => {
    // Prevent concurrent requests
    if (fetchingRef.current) {
      return
    }

    try {
      fetchingRef.current = true
      setLoading(true)
      setError(null)
      const response = await fetch("/api/ai/usage", {
        // Add cache control to prevent browser caching
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      })
      if (!response.ok) {
        throw new Error("Failed to fetch usage stats")
      }
      const data = await response.json()
      if (data.success && data.usage) {
        // Convert date strings back to Date objects
        setUsage({
          ...data.usage,
          resetDate: new Date(data.usage.resetDate),
          resetMonth: new Date(data.usage.resetMonth),
        })
      }
    } catch (err: any) {
      console.error("Error fetching AI usage:", err)
      setError(err.message || "Failed to load usage stats")
    } finally {
      setLoading(false)
      fetchingRef.current = false
    }
  }

  useEffect(() => {
    // Initial fetch
    fetchUsage()
    
    // Refresh every 60 seconds (reduced from 30 to minimize server load)
    intervalRef.current = setInterval(fetchUsage, 60000)
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [])

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="animate-pulse text-sm text-muted-foreground">Loading usage stats...</div>
        </CardContent>
      </Card>
    )
  }

  if (error || !usage) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="text-sm text-destructive">
            {error || "Failed to load usage stats"}
          </div>
        </CardContent>
      </Card>
    )
  }

  const dailyRequestPercent = (usage.dailyRequests / usage.dailyLimit) * 100
  const monthlyRequestPercent = (usage.monthlyRequests / usage.monthlyLimit) * 100
  const dailyTokenPercent = usage.dailyTokensLimit
    ? (usage.dailyTokens / usage.dailyTokensLimit) * 100
    : 0
  const monthlyTokenPercent = usage.monthlyTokensLimit
    ? (usage.monthlyTokens / usage.monthlyTokensLimit) * 100
    : 0

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date)
  }

  const formatTokens = (tokens: number) => {
    if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(2)}M`
    if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`
    return tokens.toString()
  }

  if (compact) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">AI Usage</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Daily: </span>
                <span className={dailyRequestPercent >= 90 ? "text-destructive font-semibold" : "font-medium"}>
                  {usage.dailyRequests}/{usage.dailyLimit}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Monthly: </span>
                <span className={monthlyRequestPercent >= 90 ? "text-destructive font-semibold" : "font-medium"}>
                  {usage.monthlyRequests}/{usage.monthlyLimit}
                </span>
              </div>
            </div>
          </div>
          {!usage.canMakeRequest && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 flex items-center gap-2 text-sm text-destructive"
            >
              <AlertCircle className="h-4 w-4" />
              <span>Usage limit reached</span>
            </motion.div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          AI Usage Limits
        </CardTitle>
        <CardDescription>
          Track your daily and monthly AI request limits
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Daily Requests */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Daily Requests</span>
            <span className={dailyRequestPercent >= 90 ? "text-destructive font-semibold" : ""}>
              {usage.dailyRequests} / {usage.dailyLimit}
            </span>
          </div>
          <Progress
            value={dailyRequestPercent}
            className={dailyRequestPercent >= 90 ? "h-2" : ""}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Resets {formatDate(usage.resetDate)}</span>
            {usage.canMakeRequest ? (
              <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                <CheckCircle2 className="h-3 w-3" />
                Available
              </span>
            ) : dailyRequestPercent >= 100 ? (
              <span className="flex items-center gap-1 text-destructive">
                <AlertCircle className="h-3 w-3" />
                Limit Reached
              </span>
            ) : null}
          </div>
        </div>

        {/* Monthly Requests */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Monthly Requests</span>
            <span className={monthlyRequestPercent >= 90 ? "text-destructive font-semibold" : ""}>
              {usage.monthlyRequests} / {usage.monthlyLimit}
            </span>
          </div>
          <Progress
            value={monthlyRequestPercent}
            className={monthlyRequestPercent >= 90 ? "h-2" : ""}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Resets {formatDate(usage.resetMonth)}</span>
            {!usage.canMakeRequest && monthlyRequestPercent >= 100 && (
              <span className="flex items-center gap-1 text-destructive">
                <AlertCircle className="h-3 w-3" />
                Limit Reached
              </span>
            )}
          </div>
        </div>

        {/* Token Usage (if limits are set) */}
        {(usage.dailyTokensLimit || usage.monthlyTokensLimit) && (
          <div className="space-y-4 pt-2 border-t">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Daily Tokens</span>
                <span className={dailyTokenPercent >= 90 ? "text-destructive font-semibold" : ""}>
                  {formatTokens(usage.dailyTokens)}
                  {usage.dailyTokensLimit && ` / ${formatTokens(usage.dailyTokensLimit)}`}
                </span>
              </div>
              {usage.dailyTokensLimit && (
                <Progress
                  value={dailyTokenPercent}
                  className={dailyTokenPercent >= 90 ? "h-2" : ""}
                />
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Monthly Tokens</span>
                <span className={monthlyTokenPercent >= 90 ? "text-destructive font-semibold" : ""}>
                  {formatTokens(usage.monthlyTokens)}
                  {usage.monthlyTokensLimit && ` / ${formatTokens(usage.monthlyTokensLimit)}`}
                </span>
              </div>
              {usage.monthlyTokensLimit && (
                <Progress
                  value={monthlyTokenPercent}
                  className={monthlyTokenPercent >= 90 ? "h-2" : ""}
                />
              )}
            </div>
          </div>
        )}

        {/* Warning if limit reached */}
        {!usage.canMakeRequest && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-destructive/50 bg-destructive/10 p-3"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-destructive">
                  AI Usage Limit Reached
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  You've reached your usage limit. Please wait until the reset time to make more AI requests.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}

