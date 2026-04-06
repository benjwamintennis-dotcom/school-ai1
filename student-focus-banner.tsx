import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import type { StudentInsights } from "@/lib/student-insights"
import { BookOpen, Target, TrendingUp, AlertTriangle } from "lucide-react"

interface StudentFocusBannerProps {
  insights: StudentInsights
  title?: string
  description?: string
  className?: string
}

export function StudentFocusBanner({
  insights,
  title = "Personalized from your classes",
  description,
  className = "",
}: StudentFocusBannerProps) {
  if (!insights.courses.length) {
    return null
  }

  return (
    <Card className={`border-border bg-card/60 ${className}`}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Target className="h-4 w-4 text-accent" />
              <span>{title}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {description || insights.summary || "The app is prioritizing what matters most in your current coursework."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {insights.focusCourse ? (
              <Badge variant="secondary" className="gap-1.5">
                <AlertTriangle className="h-3 w-3" />
                Focus: {insights.focusCourse.name}
                {insights.focusCourse.grade !== null ? ` (${Math.round(insights.focusCourse.grade)}%)` : ""}
              </Badge>
            ) : null}

            {insights.strongestCourse ? (
              <Badge variant="outline" className="gap-1.5">
                <TrendingUp className="h-3 w-3" />
                Strongest: {insights.strongestCourse.name}
                {insights.strongestCourse.grade !== null ? ` (${Math.round(insights.strongestCourse.grade)}%)` : ""}
              </Badge>
            ) : null}

            {insights.busiestCourse && insights.busiestCourse.upcomingAssignments > 0 ? (
              <Badge variant="outline" className="gap-1.5">
                <BookOpen className="h-3 w-3" />
                Most upcoming: {insights.busiestCourse.name} ({insights.busiestCourse.upcomingAssignments})
              </Badge>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
