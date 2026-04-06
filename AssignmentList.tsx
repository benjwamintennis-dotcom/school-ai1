"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Target, AlertCircle, CheckCircle2 } from "lucide-react"
import { getLocalDateKey, formatToLocalDisplay } from "@/lib/date-helpers"

interface Assignment {
    id: number
    title: string
    subject: string
    dueDate: string | null
    status: string
    progress: number
    priority: string
    isMajorAssessment?: boolean
    assessmentKind?: string | null
}

interface AssignmentListProps {
    assignments: Assignment[]
    onDragStart: (e: React.DragEvent, id: number) => void
    onDragEnd: () => void
}

export function AssignmentList({ assignments, onDragStart, onDragEnd }: AssignmentListProps) {
    // Sort assignments: Not started first, then due date
    const sortedAssignments = [...assignments].sort((a, b) => {
        if (a.status === "completed" && b.status !== "completed") return 1
        if (a.status !== "completed" && b.status === "completed") return -1

        const dateA = a.dueDate || "9999-12-31"
        const dateB = b.dueDate || "9999-12-31"
        return dateA.localeCompare(dateB)
    })

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "completed": return <CheckCircle2 className="h-3 w-3 text-green-500" />
            case "in-progress": return <Clock className="h-3 w-3 text-blue-500" />
            default: return <AlertCircle className="h-3 w-3 text-muted-foreground" />
        }
    }

    return (
        <Card className="h-full border-none bg-transparent shadow-none">
            <CardHeader className="px-0 pb-4">
                <CardTitle className="text-lg font-heading flex items-center gap-2">
                    Assignments
                    <Badge variant="secondary" className="font-normal">{assignments.length}</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="px-0 space-y-3 overflow-y-auto max-h-[calc(100vh-250px)] pr-2 scrollbar-none">
                {sortedAssignments.map((assignment) => {
                    const todayKey = getLocalDateKey(new Date()) || ""
                    const isOverdue = assignment.dueDate && assignment.dueDate < todayKey && assignment.status !== "completed"
                    const isCompleted = assignment.status === "completed"

                    return (
                        <div
                            key={assignment.id}
                            draggable={!isCompleted}
                            onDragStart={(e) => onDragStart(e, assignment.id)}
                            onDragEnd={onDragEnd}
                            className={`
                group p-3 rounded-xl border bg-card/50 backdrop-blur-sm transition-all duration-200
                hover:border-primary/50 hover:shadow-sm cursor-grab active:cursor-grabbing
                ${isCompleted ? "opacity-40 grayscale pointer-events-none" : ""}
                ${isOverdue ? "border-destructive/30 bg-destructive/5" : ""}
              `}
                        >
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {isCompleted && (
                                        <Badge className="bg-green-500 hover:bg-green-600 text-[9px] px-1.5 h-4 uppercase tracking-wider text-white shrink-0">
                                            ✓ Submitted
                                        </Badge>
                                    )}
                                    <span className={`text-[10px] font-medium uppercase tracking-wider truncate ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}>
                                        {assignment.subject}
                                    </span>
                                </div>
                                {isOverdue ? <AlertCircle className="h-3 w-3 text-destructive animate-pulse shrink-0" /> : getStatusIcon(assignment.status)}
                            </div>

                            <h4 className={`text-sm font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors italic ${isOverdue ? "text-destructive/80" : ""}`}>
                                {assignment.title}
                            </h4>

                            <div className="flex items-center justify-between mt-auto">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <div className="flex items-center gap-1.5">
                                        <Target className={`h-3 w-3 ${isOverdue ? "text-destructive" : "text-red-500"}`} />
                                        <span className={`text-[11px] font-medium ${isOverdue ? "text-destructive font-bold" : ""}`}>
                                            {assignment.dueDate ? formatToLocalDisplay(assignment.dueDate, "MMM d") : "No date"}
                                        </span>
                                    </div>
                                    {assignment.isMajorAssessment && assignment.assessmentKind && (
                                        <Badge variant="outline" className="h-4 px-1.5 text-[9px] uppercase">
                                            {assignment.assessmentKind}
                                        </Badge>
                                    )}
                                </div>

                                {isOverdue && (
                                    <Badge variant="destructive" className="text-[9px] px-1.5 h-4 uppercase bg-destructive text-destructive-foreground">Ended</Badge>
                                )}
                                {!isOverdue && assignment.priority === "high" && (
                                    <Badge variant="destructive" className="text-[9px] px-1.5 h-4 uppercase">Urgent</Badge>
                                )}
                            </div>
                        </div>
                    )
                })}

                {assignments.length === 0 && (
                    <div className="text-center py-12 opacity-50">
                        <p className="text-xs">No assignments found</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
