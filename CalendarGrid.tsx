"use client"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, AlertCircle, CheckCircle2 } from "lucide-react"
import { format } from "date-fns"
import { getLocalDateKey, isStrictlyPastDate } from "@/lib/date-helpers"

interface CalendarGridProps {
    currentWeekStart: Date
    selectedDate: Date | undefined
    onSelectDate: (date: Date) => void
    onPrevWeek: () => void
    onNextWeek: () => void
    getDayAssignmentsCount: (date: Date) => number
    getDayScheduledTime: (date: Date) => string | null
    getDayLoadPercentage: (date: Date) => number
    hasDayOverdue: (date: Date) => boolean
    isDayUnavailable: (date: Date) => boolean
    dragOverDate: string | null
    onDragEnter: (date: string) => void
    onDragLeave: () => void
    onDrop: (e: React.DragEvent, date: string) => void
    isDragging: boolean
    draggedAssignmentId: number | null
    assignments: any[]
}

export function CalendarGrid({
    currentWeekStart,
    selectedDate,
    onSelectDate,
    onPrevWeek,
    onNextWeek,
    getDayAssignmentsCount,
    getDayScheduledTime,
    getDayLoadPercentage,
    hasDayOverdue,
    isDayUnavailable,
    dragOverDate,
    onDragEnter,
    onDragLeave,
    onDrop,
    isDragging,
    draggedAssignmentId,
    assignments,
}: CalendarGridProps) {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const lastNavRef = useRef(0)
    const throttledNav = (navFn: () => void) => {
        const now = Date.now()
        if (now - lastNavRef.current > 500) {
            navFn()
            lastNavRef.current = now
        }
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = "move"
    }

    return (
        <div className="space-y-6">
            <nav className="flex items-center justify-between bg-card/50 dark:bg-card/30 backdrop-blur-md px-3 py-2.5 rounded-2xl border border-border shadow-sm">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onPrevWeek}
                    onDragOver={handleDragOver}
                    onDragEnter={() => throttledNav(onPrevWeek)}
                    className="rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                >
                    <ChevronLeft className="h-5 w-5" />
                </Button>

                <div className="text-center cursor-default px-2">
                    <h2 className="text-sm font-bold text-foreground tracking-tight">
                        {format(currentWeekStart, "MMMM yyyy")}
                    </h2>
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest mt-0.5">
                        {format(currentWeekStart, "MMM d")} — {format(new Date(currentWeekStart.getTime() + 6 * 86400000), "MMM d")}
                    </p>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onNextWeek}
                    onDragOver={handleDragOver}
                    onDragEnter={() => throttledNav(onNextWeek)}
                    className="rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                >
                    <ChevronRight className="h-5 w-5" />
                </Button>
            </nav>

            <div onDragOver={handleDragOver} className="grid grid-cols-7 gap-2">
                {daysOfWeek.map((dayName, index) => {
                    const currentDate = new Date(currentWeekStart)
                    currentDate.setDate(currentWeekStart.getDate() + index)
                    currentDate.setHours(0, 0, 0, 0)

                    const dateKey = getLocalDateKey(currentDate) || ''
                    const isToday = dateKey === getLocalDateKey(today)
                    const isSelected = selectedDate && dateKey === getLocalDateKey(selectedDate)
                    const count = getDayAssignmentsCount(currentDate)
                    const scheduledTime = getDayScheduledTime(currentDate)
                    const loadPercentage = getDayLoadPercentage(currentDate)
                    const isUnavailable = isDayUnavailable(currentDate)
                    const isOverdue = hasDayOverdue(currentDate)

                    // Get assignments for this day
                    const dayAssignments = assignments.filter((a: any) => a.dueDate === dateKey)
                    const submittedCount = dayAssignments.filter((a: any) => a.status === "completed").length
                    const activeCount = dayAssignments.filter((a: any) => a.status !== "completed").length
                    const subjects = Array.from(new Set(dayAssignments.map((a: any) => a.subject))).slice(0, 4)

                    // Map subject names to theme-aware chart colors (consistent with design system)
                    const getSubjectColor = (name: string) => {
                        const hash = name.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0)
                        const colors = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']
                        return colors[hash % colors.length]
                    }

                    // Drop validation
                    let isInvalidDropTarget = false
                    if (isDragging && draggedAssignmentId) {
                        const assignment = assignments.find((a: any) => a.id === draggedAssignmentId)
                        if (assignment) {
                            if (isStrictlyPastDate(dateKey)) isInvalidDropTarget = true
                            if (assignment.dueDate && dateKey > (assignment.dueDate.split('T')[0])) isInvalidDropTarget = true
                        }
                    }

                    return (
                        <div
                            key={dateKey}
                            onDragOver={isUnavailable || isInvalidDropTarget ? undefined : handleDragOver}
                            onDragEnter={isUnavailable || isInvalidDropTarget ? undefined : () => onDragEnter(dateKey)}
                            onDragLeave={onDragLeave}
                            onDrop={isUnavailable || isInvalidDropTarget ? undefined : (e) => onDrop(e, dateKey)}
                            onClick={() => onSelectDate(new Date(currentDate))}
                            className={`
                relative flex flex-col items-center p-3 rounded-2xl border-2 transition-all duration-300 cursor-pointer group min-h-[140px]
                ${isSelected
                                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25 scale-[1.02] z-10"
                                    : "bg-card/60 hover:bg-card border-border/70 hover:border-primary/30 active:scale-[0.98]"
                                }
                ${isToday && !isSelected ? "border-primary/60 ring-2 ring-primary/25 bg-primary/6 dark:bg-primary/8" : ""}
                ${isOverdue && !isSelected ? "ring-2 ring-destructive/40 border-destructive/30 bg-destructive/6 dark:bg-destructive/8" : ""}
                ${isUnavailable ? "opacity-50 cursor-not-allowed bg-muted/40 dark:bg-muted/20" : ""}
                ${dragOverDate === dateKey ? "ring-4 ring-primary ring-offset-2 ring-offset-background scale-[1.02] z-20 border-primary bg-primary/10" : ""}
                ${isInvalidDropTarget ? "bg-destructive/10 border-destructive/30 opacity-60 cursor-no-drop" : ""}
              `}
                        >
                            <span className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isDragging ? "pointer-events-none" : ""} ${isSelected ? "text-primary-foreground/70" : (isOverdue ? "text-destructive" : "text-muted-foreground")}`}>
                                {dayName}
                            </span>

                            <div className={`flex flex-col items-center justify-center flex-1 ${isDragging ? "pointer-events-none" : ""}`}>
                                <span className={`text-3xl font-heading font-black leading-none mb-1 ${isSelected ? "text-primary-foreground" : "text-foreground"}`}>
                                    {currentDate.getDate()}
                                </span>

                                {/* Subject Dots */}
                                <div className="flex gap-1 h-1 mb-3">
                                    {subjects.map((sub, i) => (
                                        <div key={i} className={`w-1 h-1 rounded-full ${isSelected ? "bg-white" : getSubjectColor(sub as string)} shadow-sm`} />
                                    ))}
                                </div>
                            </div>

                            <div className={`flex flex-col items-center w-full mt-auto space-y-2 ${isDragging ? "pointer-events-none" : ""}`}>
                                {count > 0 && (
                                    <div className={`
                    flex items-center justify-center px-2 h-5 rounded-full text-[9px] font-black uppercase tracking-wider
                    ${isSelected
                                            ? "bg-primary-foreground/95 text-primary"
                                            : (isOverdue ? "bg-destructive text-destructive-foreground shadow-sm" : "bg-primary/90 dark:bg-primary text-primary-foreground shadow-sm")
                                        }
                  `}>
                                        {count} Work
                                    </div>
                                )}

                                {submittedCount > 0 && (
                                    <div className={`flex items-center justify-center gap-1 px-1.5 h-4 rounded-full text-[8px] font-bold ${isSelected ? "bg-green-500/20 text-green-300" : "bg-green-500/20 text-green-600 dark:text-green-400"}`}>
                                        <CheckCircle2 className="h-2.5 w-2.5" />
                                        {submittedCount} Done
                                    </div>
                                )}

                                {scheduledTime && (
                                    <span className={`text-[9px] font-bold ${isSelected ? "text-primary-foreground/80" : "text-primary"}`}>
                                        {scheduledTime}
                                    </span>
                                )}

                                {/* Intensity Meter */}
                                <div className="w-14 h-1.5 bg-muted/40 dark:bg-muted/30 rounded-full overflow-hidden mt-3 relative">
                                    <div
                                        className={`absolute inset-0 h-full rounded-full ${isSelected ? "bg-primary-foreground/90" : loadPercentage > 80 ? "bg-destructive/90" : "bg-primary/90 dark:bg-primary"} transition-all duration-700 ease-in-out`}
                                        style={{ width: `${loadPercentage}%` }}
                                    />
                                </div>
                            </div>

                            {isUnavailable && <AlertCircle className={`absolute top-4 right-4 h-3.5 w-3.5 text-muted-foreground/70 ${isDragging ? "pointer-events-none" : ""}`} />}
                            {isOverdue && !isSelected && <div className={`absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background shadow-md ${isDragging ? "pointer-events-none" : ""}`} />}
                            {isToday && !isSelected && <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-background shadow-md" />}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
