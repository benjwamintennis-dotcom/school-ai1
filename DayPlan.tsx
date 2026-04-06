"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Brain, Clock, Target, AlertCircle, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { formatToLocalDisplay, getLocalDateKey } from "@/lib/date-helpers"

interface DayPlanProps {
    selectedDate: Date
    dayAssignments: any[]
    isUnavailable: boolean
    onUpdateSession: (id: string, updates: any) => void
    onDeleteSession: (id: string) => void
    formatTime: (time: string) => string
}

export function DayPlan({
    selectedDate,
    dayAssignments,
    isUnavailable,
    onUpdateSession,
    onDeleteSession,
    formatTime,
}: DayPlanProps) {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col gap-1">
                <h3 className="text-2xl font-heading font-bold">
                    {format(selectedDate, "EEEE")}
                </h3>
                <p className="text-muted-foreground text-sm font-medium">
                    {format(selectedDate, "MMMM d, yyyy")}
                </p>
            </header>

            {isUnavailable && (
                <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-bold text-yellow-800 dark:text-yellow-200">Rest Day</p>
                        <p className="text-xs text-yellow-700/80 dark:text-yellow-300/80 mt-1">
                            You marked this day as unavailable. Perfect for a break!
                        </p>
                    </div>
                </div>
            )}

            <div className="space-y-4">
                {dayAssignments.length > 0 ? (
                    dayAssignments.map((item) => {
                        const isSession = item.type === "study-session"
                        const assignment = isSession ? item.assignment : item.data
                        const session = isSession ? item.data : null

                        if (!assignment) return null

                        return (
                            <div
                                key={item.id}
                                className={`
                  p-4 rounded-3xl border transition-all duration-300
                  ${isSession
                                        ? "bg-primary/5 border-primary/20 shadow-sm"
                                        : assignment.status === "completed"
                                        ? "bg-green-500/10 border-green-500/30"
                                        : "bg-muted/30 border-border/50"
                                    }
                `}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            {isSession && <Badge className="bg-primary hover:bg-primary text-[9px] px-1.5 h-4 uppercase tracking-wider">Prepare</Badge>}
                                            {!isSession && assignment.status === "completed" && (
                                                <Badge className="bg-green-500 hover:bg-green-600 text-[9px] px-1.5 h-4 uppercase tracking-wider text-white">
                                                    ✓ Submitted
                                                </Badge>
                                            )}
                                            {assignment.isMajorAssessment && assignment.assessmentKind && (
                                                <Badge variant="outline" className="text-[9px] px-1.5 h-4 uppercase tracking-wider">
                                                    {assignment.assessmentKind}
                                                </Badge>
                                            )}
                                            <span className="text-[10px] font-bold text-muted-foreground uppercase">{assignment.subject}</span>
                                        </div>
                                        <h4 className={`text-base font-bold leading-tight italic ${assignment.status === "completed" ? "line-through opacity-60" : ""}`}>
                                            {isSession ? assignment.title : `Due: ${assignment.title}`}
                                        </h4>

                                        {isSession && session && (
                                            <div className="flex items-center gap-3 mt-2">
                                                <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                                                    <Clock className="h-3 w-3" />
                                                    {formatTime(session.startTime)}
                                                    <span className="text-muted-foreground/50 mx-1">•</span>
                                                    {session.duration} min
                                                </div>
                                                {session.topic && (
                                                    <Badge variant="secondary" className="text-[9px] uppercase tracking-wider">
                                                        {session.topic}
                                                    </Badge>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {!isSession && assignment.dueDate && (
                                        <div className="text-right">
                                            {(() => {
                                                const todayKey = getLocalDateKey(new Date()) || ""
                                                const isOverdue = assignment.dueDate < todayKey && assignment.status !== "completed"

                                                return (
                                                    <>
                                                        <p className={`text-[10px] font-black uppercase mb-1 ${isOverdue ? "text-destructive" : "text-red-500"}`}>
                                                            {isOverdue ? "OVERDUE" : "Final Deadline"}
                                                        </p>
                                                        <div className={`flex flex-col items-end gap-0.5 ${isOverdue ? "text-destructive" : ""}`}>
                                                            {/* Primary: Local Time */}
                                                            {assignment.localTime && (
                                                                <div className="flex flex-col items-end gap-0.5">
                                                                    <div className={`text-xs font-bold ${assignment.timesDiffer ? "text-orange-600 dark:text-orange-400" : ""}`}>
                                                                        {assignment.localTime}
                                                                    </div>
                                                                    {assignment.timesDiffer && (
                                                                        <span className="text-[9px] text-orange-600 dark:text-orange-400 font-semibold">
                                                                            ⚠️ Date differs!
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {/* Secondary: School Time (if different or for reference) */}
                                                            {assignment.schoolTime && assignment.timesDiffer && (
                                                                <div className="text-[10px] font-medium text-muted-foreground/80 mt-0.5">
                                                                    School: {assignment.schoolTime}
                                                                    <span className="ml-2 text-orange-600 dark:text-orange-400">⚠️ Date differs!</span>
                                                                </div>
                                                            )}
                                                            {assignment.schoolTime && !assignment.timesDiffer && assignment.timezone && (
                                                                <div className="text-[10px] font-medium text-muted-foreground/70 mt-0.5">
                                                                    School ({assignment.timezone}): {assignment.schoolTime}
                                                                </div>
                                                            )}
                                                            {/* Fallback to old format if new fields not available */}
                                                            {!assignment.localTime && assignment.dueTime && (
                                                                <div className="text-xs font-medium text-muted-foreground">
                                                                    {assignment.dueTime}
                                                                    {assignment.timezone && (
                                                                        <span className="ml-1 opacity-70">{assignment.timezone}</span>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </>
                                                )
                                            })()}
                                        </div>
                                    )}
                                </div>

                                {isSession && (
                                    <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-primary/10">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] font-bold uppercase opacity-50 pl-1">Start Time</Label>
                                            <Input
                                                type="time"
                                                value={session.startTime}
                                                onChange={(e) => onUpdateSession(session.id, { startTime: e.target.value })}
                                                className="h-9 rounded-xl text-xs bg-background/50 border-primary/10"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] font-bold uppercase opacity-50 pl-1">Mins</Label>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    type="number"
                                                    value={session.duration}
                                                    onChange={(e) => onUpdateSession(session.id, { duration: parseInt(e.target.value) || 0 })}
                                                    className="h-9 rounded-xl text-xs bg-background/50 border-primary/10"
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => onDeleteSession(session.id)}
                                                    className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-30 grayscale">
                        <Brain className="h-12 w-12 mb-4" />
                        <p className="font-heading font-bold">Clear Sky</p>
                        <p className="text-xs">No tasks for this day yet.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
