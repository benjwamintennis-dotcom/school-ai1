"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CANVAS_SCHOOL_SEARCH_MIN_QUERY_LENGTH,
  type CanvasSchoolDirectoryEntry,
} from "@/lib/canvas/school-search"
import { cn } from "@/lib/utils"
import { CheckCircle2, ExternalLink, Loader2, Search } from "lucide-react"

interface CanvasSchoolSearchProps {
  selectedSchool: CanvasSchoolDirectoryEntry | null
  onSelectSchool: (school: CanvasSchoolDirectoryEntry) => void
  className?: string
}

type SchoolSearchResponse = {
  schools?: CanvasSchoolDirectoryEntry[]
  error?: string
}

const SEARCH_DEBOUNCE_MS = 300

export function CanvasSchoolSearch({
  selectedSchool,
  onSelectSchool,
  className,
}: CanvasSchoolSearchProps) {
  const [query, setQuery] = useState(selectedSchool?.name ?? "")
  const [results, setResults] = useState<CanvasSchoolDirectoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchError, setSearchError] = useState("")
  const latestRequestRef = useRef(0)

  useEffect(() => {
    if (selectedSchool?.name && selectedSchool.name !== query) {
      setQuery(selectedSchool.name)
    }
  }, [query, selectedSchool])

  useEffect(() => {
    const trimmedQuery = query.trim()

    if (trimmedQuery.length < CANVAS_SCHOOL_SEARCH_MIN_QUERY_LENGTH) {
      setResults([])
      setSearchError("")
      setIsLoading(false)
      return
    }

    const requestId = latestRequestRef.current + 1
    latestRequestRef.current = requestId
    const controller = new AbortController()

    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true)
      setSearchError("")

      try {
        const response = await fetch(`/api/canvas/schools?query=${encodeURIComponent(trimmedQuery)}`, {
          signal: controller.signal,
        })

        const data = (await response.json().catch(() => null)) as SchoolSearchResponse | null

        if (latestRequestRef.current !== requestId) {
          return
        }

        if (!response.ok) {
          setResults([])
          setSearchError(data?.error || "We couldn't search Canvas schools right now.")
          return
        }

        setResults(Array.isArray(data?.schools) ? data!.schools! : [])
      } catch (error) {
        if (controller.signal.aborted || latestRequestRef.current !== requestId) {
          return
        }

        setResults([])
        setSearchError("We couldn't search Canvas schools right now.")
      } finally {
        if (latestRequestRef.current === requestId) {
          setIsLoading(false)
        }
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      controller.abort()
      window.clearTimeout(timeoutId)
    }
  }, [query])

  const trimmedQuery = query.trim()
  const hasSelectedExactSchool = selectedSchool?.name === trimmedQuery
  const shouldShowResults =
    trimmedQuery.length >= CANVAS_SCHOOL_SEARCH_MIN_QUERY_LENGTH &&
    (!hasSelectedExactSchool || isLoading || !!searchError || results.length > 0)
  const authProviderHint = useMemo(
    () => formatAuthenticationProvider(selectedSchool?.authenticationProvider ?? null),
    [selectedSchool?.authenticationProvider]
  )

  return (
    <div className={cn("space-y-3", className)}>
      <div className="space-y-2">
        <Label htmlFor="canvasSchoolSearch" className="text-sm font-medium">
          Find your school
        </Label>
        <div className="relative">
          <Input
            id="canvasSchoolSearch"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Type your school name"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            className="pl-9"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground">
          Search Canvas’s school directory, then pick your school to fill in the right Canvas website automatically.
        </p>
      </div>

      {selectedSchool ? (
        <div className="rounded-lg border border-emerald-200/70 bg-emerald-50/40 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm font-semibold text-foreground">{selectedSchool.name}</p>
              </div>
              <p className="text-xs text-muted-foreground">{selectedSchool.domain}</p>
              {authProviderHint ? <p className="text-xs text-muted-foreground">{authProviderHint}</p> : null}
            </div>
            {selectedSchool.authenticationProvider ? (
              <Badge variant="outline" className="shrink-0">
                {selectedSchool.authenticationProvider.toUpperCase()}
              </Badge>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={selectedSchool.homepageUrl} target="_blank" rel="noreferrer">
                Open School Canvas
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={selectedSchool.settingsUrl} target="_blank" rel="noreferrer">
                Open Token Settings
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      ) : null}

      {shouldShowResults ? (
        <div className="rounded-lg border border-border/70 bg-background/70">
          {isLoading ? (
            <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Searching Canvas schools...
            </div>
          ) : searchError ? (
            <div className="px-3 py-4 text-sm text-destructive">{searchError}</div>
          ) : results.length > 0 ? (
            <div className="max-h-72 overflow-y-auto p-1">
              {results.map((school) => (
                <button
                  key={school.id}
                  type="button"
                  onClick={() => {
                    onSelectSchool(school)
                    setResults([])
                    setSearchError("")
                  }}
                  className="flex w-full items-start justify-between rounded-md px-3 py-2 text-left transition-colors hover:bg-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">{school.name}</p>
                    <p className="text-xs text-muted-foreground">{school.domain}</p>
                    {school.authenticationProvider ? (
                      <p className="text-xs text-muted-foreground">
                        Uses {school.authenticationProvider.toUpperCase()} sign-in
                      </p>
                    ) : null}
                  </div>
                  {selectedSchool?.id === school.id ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : null}
                </button>
              ))}
            </div>
          ) : (
            <div className="px-3 py-4 text-sm text-muted-foreground">
              No Canvas schools matched that search. You can still paste the Canvas website manually below.
            </div>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Type at least {CANVAS_SCHOOL_SEARCH_MIN_QUERY_LENGTH} letters to search, or skip this and paste the Canvas website manually below.
        </p>
      )}
    </div>
  )
}

function formatAuthenticationProvider(provider: string | null): string | null {
  if (!provider) {
    return null
  }

  const normalized = provider.trim().toLowerCase()

  switch (normalized) {
    case "saml":
      return "This school uses SAML sign-in before Canvas."
    case "cas":
      return "This school uses CAS sign-in before Canvas."
    case "google":
      return "This school signs in through Google before Canvas."
    default:
      return `This school uses ${provider.toUpperCase()} sign-in before Canvas.`
  }
}
