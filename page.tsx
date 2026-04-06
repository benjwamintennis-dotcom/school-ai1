"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { GraduationCap, ArrowRight, ArrowLeft } from "lucide-react"
import { useIsMounted } from "@/lib/utils"
import { useCanvasData } from "@/lib/hooks/use-canvas-data"

import { CanvasLogo } from "@/components/ui/canvas-logo"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { Eye, EyeOff } from "lucide-react"
import { CanvasSchoolSearch } from "@/components/canvas/canvas-school-search"
import { ManualCanvasConnectHelp } from "@/components/canvas/manual-canvas-connect-help"
import { type CourseGpaSetting } from "@/lib/gpa-course-settings"
import {
  type CanvasConnectApiResponse,
  formatCanvasConnectFailure,
} from "@/lib/canvas/connect-feedback"
import { type CanvasSchoolDirectoryEntry } from "@/lib/canvas/school-search"
import { getCanvasOrigin } from "@/lib/canvas/url"

const TOTAL_STEPS = 3

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    gradeLevel: "",
    learningStyle: "",
    strengths: "",
    weaknesses: "",
    targetGPA: "",
    letterScale: "af_no_plusminus_10pt",
    courseSettings: [] as CourseGpaSetting[],
  })

  // Canvas State — use full API URL (e.g. https://windward.instructure.com/api/v1)
  const configuredCanvasApiUrl = process.env.NEXT_PUBLIC_CANVAS_API_URL?.trim() || ""
  const defaultCanvasApiUrl =
    configuredCanvasApiUrl && !configuredCanvasApiUrl.includes("your-institution")
      ? configuredCanvasApiUrl
      : ""

  const [selectedSchool, setSelectedSchool] = useState<CanvasSchoolDirectoryEntry | null>(null)
  const [canvasUrl, setCanvasUrl] = useState(defaultCanvasApiUrl)
  const [canvasToken, setCanvasToken] = useState("")
  const [showCanvasToken, setShowCanvasToken] = useState(false)
  const [isConnectingCanvas, setIsConnectingCanvas] = useState(false)
  const [canvasConnectionStatus, setCanvasConnectionStatus] = useState<"idle" | "success" | "error" | "warning">("idle")
  const [canvasError, setCanvasError] = useState("")
  const [canvasErrorHint, setCanvasErrorHint] = useState("")
  const [isCompleting, setIsCompleting] = useState(false)
  const [isLoadingCanvasData, setIsLoadingCanvasData] = useState(true)
  const [canvasInsights, setCanvasInsights] = useState<any>(null)
  const router = useRouter()
  const isMounted = useIsMounted()
  const { refetch: refetchCanvasData } = useCanvasData("all")

  const progress = (currentStep / TOTAL_STEPS) * 100

  // Load Canvas onboarding data on mount
  useEffect(() => {
    const loadCanvasData = async () => {
      try {
        const response = await fetch("/api/canvas/onboarding")
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data) {
            setCanvasInsights(data.data)
            // Pre-populate form with Canvas data
            const canvasFormData = data.data.suggested_data
            if (canvasFormData) {
              setFormData(prev => ({
                ...prev,
                gradeLevel: canvasFormData.gradeLevel || prev.gradeLevel,
              }))
            }
          }
        }
      } catch (error) {
        console.error("Error loading Canvas data:", error)
      } finally {
        setIsLoadingCanvasData(false)
      }
    }

    loadCanvasData()
  }, [])

  useEffect(() => {
    if (!selectedSchool) {
      return
    }

    if (getCanvasOrigin(canvasUrl) !== selectedSchool.homepageUrl) {
      setSelectedSchool(null)
    }
  }, [canvasUrl, selectedSchool])

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleConnectCanvas = async () => {
    setIsConnectingCanvas(true)
    setCanvasError("")
    setCanvasErrorHint("")
    setCanvasConnectionStatus("idle")

    try {
      const res = await fetch("/api/canvas/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          canvasBaseUrl: canvasUrl.trim(),
          canvasToken: canvasToken.trim(),
        }),
      })

      const data = (await res.json().catch(() => null)) as CanvasConnectApiResponse | null

      if (!res.ok) {
        const failure = formatCanvasConnectFailure(data)
        setCanvasConnectionStatus(failure.status)
        setCanvasError(failure.message)
        setCanvasErrorHint(failure.hint ?? "")
        return
      }

      if (data?.warning || data?.synced === false) {
        setCanvasConnectionStatus("warning")
        setCanvasError(data?.warning || "Canvas connected, but the first sync did not finish.")
        setCanvasErrorHint("")
        return
      }

      await refetchCanvasData()
      setCanvasConnectionStatus("success")
      setCanvasErrorHint("")
      // Auto advance after short delay
      setTimeout(() => {
        handleNext()
      }, 1500)
    } catch (error) {
      const failure = formatCanvasConnectFailure(error)
      setCanvasConnectionStatus(failure.status)
      setCanvasError(failure.message)
      setCanvasErrorHint(failure.hint ?? "")
    } finally {
      setIsConnectingCanvas(false)
    }
  }

  const isStepValid = (step: number) => {
    if (step === 1) {
      // Canvas step is optional (can skip) or valid if connecting
      return true
    }
    if (step === 2) {
      return formData.gradeLevel.trim().length > 0
    }
    // Learning preferences are optional during setup
    return true
  }

  const handleComplete = async () => {
    try {
      setIsCompleting(true)
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || "Failed to save onboarding data")
      }
      router.push("/dashboard")
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert((err as Error).message)
    } finally {
      setIsCompleting(false)
    }
  }

  // Don't render until component is mounted to prevent hydration issues
  if (!isMounted || isLoadingCanvasData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <Card className="border-border shadow-lg">
            <CardContent className="flex items-center justify-center p-8">
              <div className="animate-pulse">
                {isLoadingCanvasData ? "Loading your Canvas data..." : "Loading..."}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="border-border shadow-lg">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <GraduationCap className="h-12 w-12 text-accent" />
            </div>
            <div>
              <CardTitle className="font-heading text-2xl">Let's Personalize Your Experience</CardTitle>
              <CardDescription className="text-muted-foreground">
                Help us understand your learning needs to create the perfect AI assistant for you
              </CardDescription>
              {canvasInsights && (
                <div className="mt-2 p-2 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    ✨ We've pre-filled some information from your Canvas account to save you time!
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>
                  Step {currentStep} of {TOTAL_STEPS}
                </span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Connect Canvas */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="mx-auto bg-accent/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                    <CanvasLogo className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2">Connect Canvas</h3>
                  <p className="text-muted-foreground text-sm">
                    Paste your normal Canvas homepage and a fresh token to pull in your classes, grades, and assignments.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-3">
                    <CanvasSchoolSearch
                      selectedSchool={selectedSchool}
                      onSelectSchool={(school) => {
                        setSelectedSchool(school)
                        setCanvasUrl(school.homepageUrl)
                        setCanvasConnectionStatus("idle")
                        setCanvasError("")
                        setCanvasErrorHint("")
                      }}
                    />

                    <div className="space-y-2">
                      <Label htmlFor="canvasUrl">Your school Canvas homepage</Label>
                      <Input
                        id="canvasUrl"
                        placeholder="https://your-school.instructure.com"
                        value={canvasUrl}
                        onChange={(e) => setCanvasUrl(e.target.value)}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className="bg-background"
                      />
                      <p className="text-xs text-muted-foreground">
                        Paste the same website you normally use to open Canvas. Do not paste a course page,
                        assignment link, or Google sign-in page.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="canvasToken">Canvas access token</Label>
                    <div className="relative">
                      <Input
                        id="canvasToken"
                        type={showCanvasToken ? "text" : "password"}
                        placeholder="Paste your Canvas access token"
                        value={canvasToken}
                        onChange={(e) => setCanvasToken(e.target.value)}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className="bg-background pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCanvasToken((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                        aria-label={showCanvasToken ? "Hide Canvas token" : "Show Canvas token"}
                      >
                        {showCanvasToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Create a new token in Canvas settings, paste it here, and we will encrypt it in your account.
                    </p>
                  </div>

                  <ManualCanvasConnectHelp canvasUrl={canvasUrl} showTutorial />

                  {canvasConnectionStatus === "error" && (
                    <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-md flex gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="space-y-1">
                        <p>{canvasError}</p>
                        {canvasErrorHint ? (
                          <p className="text-xs text-red-700/90 dark:text-red-300/90">{canvasErrorHint}</p>
                        ) : null}
                      </div>
                    </div>
                  )}

                  {canvasConnectionStatus === "warning" && (
                    <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-sm rounded-md flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>{canvasError}</span>
                    </div>
                  )}

                  {canvasConnectionStatus === "success" && (
                    <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm rounded-md flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Connected successfully! Moving to next step...</span>
                    </div>
                  )}

                  <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-100 dark:border-blue-900">
                    <h4 className="font-medium text-sm text-blue-800 dark:text-blue-300 mb-1">Why connect Canvas?</h4>
                    <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1 list-disc list-inside">
                      <li>Automatic assignment tracking</li>
                      <li>Smart study scheduling based on due dates</li>
                      <li>Grade analysis and insights</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Basic Info */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="font-heading text-lg font-semibold mb-2">Basic Information</h3>
                  <p className="text-muted-foreground text-sm">Tell us about your current academic level</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="gradeLevel" className="text-sm font-medium">
                      What's your current grade level?
                    </Label>
                    <Select
                      value={formData.gradeLevel}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, gradeLevel: value }))}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select your grade level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6th">6th Grade</SelectItem>
                        <SelectItem value="7th">7th Grade</SelectItem>
                        <SelectItem value="8th">8th Grade</SelectItem>
                        <SelectItem value="9th">9th Grade (Freshman)</SelectItem>
                        <SelectItem value="10th">10th Grade (Sophomore)</SelectItem>
                        <SelectItem value="11th">11th Grade (Junior)</SelectItem>
                        <SelectItem value="12th">12th Grade (Senior)</SelectItem>
                        <SelectItem value="college">College/University</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Learning Style */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="font-heading text-lg font-semibold mb-2">Learning Preferences</h3>
                  <p className="text-muted-foreground text-sm">Pick the learning style that fits you best. You can always change this later.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Preferred Learning Style</Label>
                    <Select
                      value={formData.learningStyle}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, learningStyle: value }))}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select your learning style" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="visual">Visual (diagrams, charts, images)</SelectItem>
                        <SelectItem value="auditory">Auditory (listening, discussions)</SelectItem>
                        <SelectItem value="kinesthetic">Kinesthetic (hands-on, practice)</SelectItem>
                        <SelectItem value="reading">Reading/Writing (text-based)</SelectItem>
                        <SelectItem value="mixed">Mixed (combination of styles)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}



            {/* Navigation */}
            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="flex items-center space-x-2 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{currentStep === 1 ? "Back" : "Previous"}</span>
              </Button>

              {currentStep === 1 ? (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    onClick={handleNext}
                    disabled={isConnectingCanvas}
                  >
                    Skip
                  </Button>
                  <Button
                    onClick={handleConnectCanvas}
                    disabled={isConnectingCanvas || !canvasUrl.trim() || !canvasToken.trim()}
                    className="flex items-center space-x-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                  >
                    {isConnectingCanvas ? "Connecting..." : "Connect Manually"}
                  </Button>
                </div>
              ) : currentStep < TOTAL_STEPS ? (
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid(currentStep)}
                  className="flex items-center space-x-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleComplete}
                  disabled={isCompleting}
                  className="flex items-center space-x-2 bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  <span>{isCompleting ? "Setting up..." : "Complete Setup"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
