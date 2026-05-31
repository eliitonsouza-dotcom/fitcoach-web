import { supabase } from '../lib/supabase'
import type { Student, TrainerNote, AccessLog, User } from '../types'

export async function getStudentByUserId(userId: string): Promise<Student | null> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data as Student | null
}

export async function getStudentById(studentId: string): Promise<Student | null> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .maybeSingle()

  if (error) throw error
  return data as Student | null
}

export async function getTrainerStudents(trainerId: string): Promise<(Student & { user: User })[]> {
  const { data, error } = await supabase
    .from('students')
    .select(`
      *,
      user:users ( id, name, email, avatar_url, push_token )
    `)
    .eq('trainer_id', trainerId)
    .order('name', { ascending: true })

  if (error) throw error
  return (data ?? []) as (Student & { user: User })[]
}

export async function getActiveTrainerStudents(
  trainerId: string
): Promise<(Student & { user: User })[]> {
  const { data, error } = await supabase
    .from('students')
    .select(`
      *,
      user:users ( id, name, email, avatar_url, push_token )
    `)
    .eq('trainer_id', trainerId)
    .eq('active', true)
    .order('name', { ascending: true })

  if (error) throw error
  return (data ?? []) as (Student & { user: User })[]
}

export async function updateStudentProfile(
  studentId: string,
  updates: Partial<Pick<Student, 'name' | 'phone' | 'birth_date' | 'weight_kg' | 'height_cm' | 'goal'>>
): Promise<Student> {
  const { data, error } = await supabase
    .from('students')
    .update(updates)
    .eq('id', studentId)
    .select()
    .single()

  if (error) throw error
  return data as Student
}

export async function deactivateStudent(studentId: string): Promise<void> {
  const { error } = await supabase
    .from('students')
    .update({ active: false })
    .eq('id', studentId)

  if (error) throw error
}

export async function reactivateStudent(studentId: string): Promise<void> {
  const { error } = await supabase
    .from('students')
    .update({ active: true })
    .eq('id', studentId)

  if (error) throw error
}

// ─── Access logs ─────────────────────────────────────────────────────────────

export async function logAppAccess(studentId: string, deviceType?: string): Promise<void> {
  const { error } = await supabase.from('access_logs').insert({
    student_id: studentId,
    accessed_at: new Date().toISOString(),
    device_type: deviceType ?? null,
  })

  if (error) throw error

  await supabase
    .from('students')
    .update({ current_streak: supabase.rpc('calculate_streak', { p_student_id: studentId }) })
    .eq('id', studentId)
}

export async function getAccessLogs(
  studentId: string,
  days = 30
): Promise<AccessLog[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)

  const { data, error } = await supabase
    .from('access_logs')
    .select('*')
    .eq('student_id', studentId)
    .gte('accessed_at', since.toISOString())
    .order('accessed_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getAccessStats(studentId: string): Promise<{
  totalDays: number
  lastAccess: string | null
  accessThisWeek: number
  accessThisMonth: number
}> {
  const { data: student } = await supabase
    .from('students')
    .select('start_date, current_streak')
    .eq('id', studentId)
    .single()

  const now = new Date()

  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - 7)

  const monthStart = new Date(now)
  monthStart.setDate(now.getDate() - 30)

  const [weekLogs, monthLogs, lastLog] = await Promise.all([
    supabase
      .from('access_logs')
      .select('id', { count: 'exact', head: true })
      .eq('student_id', studentId)
      .gte('accessed_at', weekStart.toISOString()),
    supabase
      .from('access_logs')
      .select('id', { count: 'exact', head: true })
      .eq('student_id', studentId)
      .gte('accessed_at', monthStart.toISOString()),
    supabase
      .from('access_logs')
      .select('accessed_at')
      .eq('student_id', studentId)
      .order('accessed_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const startDate = student?.start_date ? new Date(student.start_date) : now
  const totalDays = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

  return {
    totalDays,
    lastAccess: lastLog.data?.accessed_at ?? null,
    accessThisWeek: weekLogs.count ?? 0,
    accessThisMonth: monthLogs.count ?? 0,
  }
}

// ─── Trainer notes ────────────────────────────────────────────────────────────

export async function getTrainerNote(
  trainerId: string,
  studentId: string
): Promise<TrainerNote | null> {
  const { data, error } = await supabase
    .from('trainer_notes')
    .select('*')
    .eq('trainer_id', trainerId)
    .eq('student_id', studentId)
    .maybeSingle()

  if (error) throw error
  return data as TrainerNote | null
}

export async function upsertTrainerNote(params: {
  trainerId: string
  studentId: string
  content: string
}): Promise<TrainerNote> {
  const { trainerId, studentId, content } = params
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from('trainer_notes')
    .upsert(
      {
        trainer_id: trainerId,
        student_id: studentId,
        content,
        updated_at: now,
      },
      { onConflict: 'trainer_id,student_id' }
    )
    .select()
    .single()

  if (error) throw error
  return data as TrainerNote
}

export async function deleteTrainerNote(trainerId: string, studentId: string): Promise<void> {
  const { error } = await supabase
    .from('trainer_notes')
    .delete()
    .eq('trainer_id', trainerId)
    .eq('student_id', studentId)

  if (error) throw error
}

// ─── Student stats ────────────────────────────────────────────────────────────

export async function incrementWorkoutCount(studentId: string): Promise<void> {
  const { error } = await supabase.rpc('increment_total_workouts', {
    p_student_id: studentId,
  })

  if (error) throw error
}

export async function getStudentOverview(studentId: string): Promise<{
  student: Student
  workoutDaysThisWeek: number
  mealComplianceToday: number
}> {
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)
  const today = new Date().toISOString().split('T')[0]

  const [studentRes, workoutLogs, mealLogs] = await Promise.all([
    supabase.from('students').select('*').eq('id', studentId).single(),
    supabase
      .from('workout_logs')
      .select('logged_date')
      .eq('student_id', studentId)
      .gte('logged_date', weekStart.toISOString().split('T')[0]),
    supabase
      .from('meal_checklists')
      .select('completed')
      .eq('student_id', studentId)
      .eq('checklist_date', today),
  ])

  if (studentRes.error) throw studentRes.error

  const uniqueWorkoutDays = new Set(workoutLogs.data?.map((l: any) => l.logged_date)).size
  const meals = mealLogs.data ?? []
  const compliance =
    meals.length > 0
      ? Math.round((meals.filter((m: any) => m.completed).length / meals.length) * 100)
      : 0

  return {
    student: studentRes.data as Student,
    workoutDaysThisWeek: uniqueWorkoutDays,
    mealComplianceToday: compliance,
  }
}
