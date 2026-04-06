"use client"

import { BookOpen } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  COURSE_CREDIT_LABELS,
  COURSE_LEVEL_LABELS,
  syncCourseSettingsWithCourses,
  type CourseGpaSetting,
  type CourseOption,
  type CourseCredit,
  type CourseLevel,
} from "@/lib/gpa-course-settings"

interface CourseGpaSettingsEditorProps {
  courses: CourseOption[]
  value: CourseGpaSetting[]
  onChange: (settings: CourseGpaSetting[]) => void
}

export function CourseGpaSettingsEditor({
  courses,
  value,
  onChange,
}: CourseGpaSettingsEditorProps) {
  const mergedSettings = syncCourseSettingsWithCourses(courses, value)

  const updateCourse = (
    courseId: string,
    patch: Partial<Pick<CourseGpaSetting, "level" | "credit">>
  ) => {
    onChange(
      mergedSettings.map((setting) =>
        setting.courseId === courseId ? { ...setting, ...patch } : setting
      )
    )
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-accent" />
          <h4 className="font-medium">Class GPA Setup</h4>
        </div>
        <p className="text-sm text-muted-foreground">
          Pick the class level and credit amount for each course so we can auto-calculate GPA from your live grades.
        </p>
      </div>

      {mergedSettings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-background/80 p-4 text-sm text-muted-foreground">
          Connect Canvas first to load your classes, then choose Normal, Honors, or AP plus Half or Full credit.
        </div>
      ) : (
        <div className="space-y-3">
          {mergedSettings.map((setting) => (
            <div key={setting.courseId} className="rounded-lg border border-border bg-background p-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Class</Label>
                  <p className="mt-1 font-medium text-foreground">{setting.courseName}</p>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Level of Class</Label>
                    <Select
                      value={setting.level}
                      onValueChange={(value) =>
                        updateCourse(setting.courseId, { level: value as CourseLevel })
                      }
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select class level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">{COURSE_LEVEL_LABELS.normal}</SelectItem>
                        <SelectItem value="honors">{COURSE_LEVEL_LABELS.honors}</SelectItem>
                        <SelectItem value="ap">{COURSE_LEVEL_LABELS.ap}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Credit Amount</Label>
                    <Select
                      value={setting.credit}
                      onValueChange={(value) =>
                        updateCourse(setting.courseId, { credit: value as CourseCredit })
                      }
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select credit amount" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full_credit">{COURSE_CREDIT_LABELS.full_credit}</SelectItem>
                        <SelectItem value="half_credit">{COURSE_CREDIT_LABELS.half_credit}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
