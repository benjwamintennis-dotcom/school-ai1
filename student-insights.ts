type CourseInsight = {
  id: number
  name: string
  courseCode: string
  grade: number | null
  gradeLetter: string | null
  upcomingAssignments: number
  missingAssignments: number
  totalAssignments: number
  nextDueAt: string | null
}

export type StudentInsights = {
  courses: CourseInsight[]
  focusCourse: CourseInsight | null
  strongestCourse: CourseInsight | null
  busiestCourse: CourseInsight | null
  averageGrade: number | null
  totalUpcomingAssignments: number
  totalMissingAssignments: number
  summary: string | null
}

function isSubmitted(workflowState?: string | null) {
  return workflowState === "graded" || workflowState === "submitted"
}

export function buildStudentInsights(canvasData: any): StudentInsights {
  if (!canvasData?.courses?.length) {
    return {
      courses: [],
      focusCourse: null,
      strongestCourse: null,
      busiestCourse: null,
      averageGrade: null,
      totalUpcomingAssignments: 0,
      totalMissingAssignments: 0,
      summary: null,
    }
  }

  const assignments = canvasData.assignments || []
  const submissions = canvasData.submissions || []
  const missingAssignments = canvasData.missing || []
  const submissionMap = new Map<number, any>(
    submissions.map((submission: any) => [submission.assignment_id, submission])
  )
  const missingSet = new Set(missingAssignments.map((assignment: any) => assignment.id))
  const now = Date.now()

  const courses: CourseInsight[] = canvasData.courses.map((course: any) => {
    const enrollment = course.enrollments?.[0]
    const grade =
      typeof enrollment?.current_score === "number"
        ? enrollment.current_score
        : typeof enrollment?.final_score === "number"
          ? enrollment.final_score
          : null

    const gradeLetter =
      enrollment?.current_grade ||
      enrollment?.final_grade ||
      null

    const courseAssignments = assignments.filter((assignment: any) => assignment.course_id === course.id)

    const pendingAssignments = courseAssignments.filter((assignment: any) => {
      if (!assignment.due_at) {
        return false
      }

      const dueTime = new Date(assignment.due_at).getTime()
      if (dueTime < now) {
        return false
      }

      return !isSubmitted(submissionMap.get(assignment.id)?.workflow_state)
    })

    const nextDueAt =
      pendingAssignments
        .map((assignment: any) => assignment.due_at)
        .sort((left: string, right: string) => new Date(left).getTime() - new Date(right).getTime())[0] || null

    return {
      id: course.id,
      name: course.name,
      courseCode: course.course_code || "",
      grade,
      gradeLetter,
      upcomingAssignments: pendingAssignments.length,
      missingAssignments: courseAssignments.filter((assignment: any) => missingSet.has(assignment.id)).length,
      totalAssignments: courseAssignments.length,
      nextDueAt,
    }
  })

  const gradedCourses = courses.filter((course) => course.grade !== null)
  const averageGrade = gradedCourses.length
    ? gradedCourses.reduce((sum, course) => sum + (course.grade || 0), 0) / gradedCourses.length
    : null

  const sortedByPriority = [...courses].sort((left, right) => {
    if (left.missingAssignments !== right.missingAssignments) {
      return right.missingAssignments - left.missingAssignments
    }

    if (left.grade !== null && right.grade !== null && left.grade !== right.grade) {
      return left.grade - right.grade
    }

    if (left.grade === null && right.grade !== null) return 1
    if (left.grade !== null && right.grade === null) return -1

    if (left.upcomingAssignments !== right.upcomingAssignments) {
      return right.upcomingAssignments - left.upcomingAssignments
    }

    if (left.nextDueAt && right.nextDueAt) {
      return new Date(left.nextDueAt).getTime() - new Date(right.nextDueAt).getTime()
    }

    if (left.nextDueAt && !right.nextDueAt) return -1
    if (!left.nextDueAt && right.nextDueAt) return 1

    return left.name.localeCompare(right.name)
  })

  const focusCourse = sortedByPriority[0] || null
  const strongestCourse =
    [...gradedCourses].sort((left, right) => (right.grade || 0) - (left.grade || 0))[0] || null
  const busiestCourse =
    [...courses].sort((left, right) => right.upcomingAssignments - left.upcomingAssignments)[0] || null

  let summary: string | null = null
  if (focusCourse) {
    const gradeText = focusCourse.grade !== null ? `${Math.round(focusCourse.grade)}%` : "no current grade yet"
    const workloadBits = [
      focusCourse.missingAssignments > 0
        ? `${focusCourse.missingAssignments} missing`
        : null,
      focusCourse.upcomingAssignments > 0
        ? `${focusCourse.upcomingAssignments} upcoming`
        : null,
    ].filter(Boolean)

    summary =
      workloadBits.length > 0
        ? `Focus on ${focusCourse.name}: ${gradeText} with ${workloadBits.join(" and ")} assignments.`
        : `Current course focus: ${focusCourse.name} at ${gradeText}.`
  }

  return {
    courses: sortedByPriority,
    focusCourse,
    strongestCourse,
    busiestCourse,
    averageGrade,
    totalUpcomingAssignments: courses.reduce((sum, course) => sum + course.upcomingAssignments, 0),
    totalMissingAssignments: courses.reduce((sum, course) => sum + course.missingAssignments, 0),
    summary,
  }
}
