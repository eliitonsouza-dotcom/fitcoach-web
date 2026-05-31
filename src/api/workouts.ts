import { supabase } from '../lib/supabase'
import type { WorkoutWithBlocks, WorkoutLog, WorkoutPrescription } from '../types'

export async function getTodayWorkout(studentId: string): Promise<WorkoutWithBlocks | null> {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase()

  const { data: prescription, error: presError } = await supabase
    .from('workout_prescriptions')
    .select('workout_id')
    .eq('student_id', studentId)
    .eq('active', true)
    .contains('weekdays', [today])
    .maybeSingle()

  if (presError) throw presError
  if (!prescription) return null

  return getWorkoutWithBlocks(prescription.workout_id)
}

export async function getWorkoutWithBlocks(workoutId: string): Promise<WorkoutWithBlocks | null> {
  const { data, error } = await supabase
    .from('workouts')
    .select(`
      *,
      workout_blocks (
        *,
        exercises ( * )
      )
    `)
    .eq('id', workoutId)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  data.workout_blocks.sort((a: any, b: any) => a.order_index - b.order_index)
  data.workout_blocks.forEach((block: any) =>
    block.exercises.sort((a: any, b: any) => a.order_index - b.order_index)
  )

  return data as WorkoutWithBlocks
}

export async function getStudentPrescriptions(studentId: string): Promise<WorkoutPrescription[]> {
  const { data, error } = await supabase
    .from('workout_prescriptions')
    .select('*')
    .eq('student_id', studentId)
    .eq('active', true)
    .order('start_date', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function logExercise(params: {
  studentId: string
  exerciseId: string
  setsDone: number
  repsDone: number
  weightKg?: number | null
  loggedDate?: string
}): Promise<WorkoutLog> {
  const { studentId, exerciseId, setsDone, repsDone, weightKg, loggedDate } = params

  const { data, error } = await supabase
    .from('workout_logs')
    .upsert(
      {
        student_id: studentId,
        exercise_id: exerciseId,
        sets_done: setsDone,
        reps_done: repsDone,
        weight_kg: weightKg ?? null,
        logged_date: loggedDate ?? new Date().toISOString().split('T')[0],
      },
      { onConflict: 'student_id,exercise_id,logged_date' }
    )
    .select()
    .single()

  if (error) throw error
  return data as WorkoutLog
}

export async function getWorkoutLogs(studentId: string, days = 30): Promise<WorkoutLog[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)

  const { data, error } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('student_id', studentId)
    .gte('logged_date', since.toISOString().split('T')[0])
    .order('logged_date', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getExerciseHistory(
  studentId: string,
  exerciseId: string,
  limit = 10
): Promise<WorkoutLog[]> {
  const { data, error } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('student_id', studentId)
    .eq('exercise_id', exerciseId)
    .order('logged_date', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function getTrainerWorkouts(trainerId: string) {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('trainer_id', trainerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getTrainerWorkoutsWithStats(userId: string) {
  const { data: tr } = await supabase
    .from('trainers')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle()

  if (!tr) return []

  const { data, error } = await supabase
    .from('workouts')
    .select(`
      id, name, description, created_at,
      workout_blocks ( id, exercises ( id ) ),
      workout_prescriptions ( active )
    `)
    .eq('trainer_id', tr.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((w: any) => ({
    id: w.id as string,
    name: w.name as string,
    description: w.description as string | null,
    created_at: w.created_at as string,
    blockCount: (w.workout_blocks ?? []).length,
    exerciseCount: (w.workout_blocks ?? []).reduce(
      (sum: number, b: any) => sum + (b.exercises ?? []).length, 0
    ),
    activeStudents: (w.workout_prescriptions ?? []).filter((p: any) => p.active).length,
  }))
}

export async function deleteWorkout(workoutId: string): Promise<void> {
  const { error } = await supabase.from('workouts').delete().eq('id', workoutId)
  if (error) throw error
}

export async function createWorkoutFromTemplate(
  userId: string,
  template: import('../data/workoutTemplates').WorkoutTemplate
): Promise<string> {
  const { data: tr } = await supabase
    .from('trainers').select('id').eq('user_id', userId).maybeSingle()
  if (!tr) throw new Error('Trainer not found')

  const { data: workout, error: we } = await supabase
    .from('workouts')
    .insert({ trainer_id: tr.id, name: template.name, description: template.description })
    .select().single()
  if (we) throw we

  for (const [bi, block] of template.blocks.entries()) {
    const { data: blockData, error: be } = await supabase
      .from('workout_blocks')
      .insert({ workout_id: workout.id, name: block.name, order_index: bi })
      .select().single()
    if (be) throw be

    for (const [ei, ex] of block.exercises.entries()) {
      const { error: ee } = await supabase.from('exercises').insert({
        block_id: blockData.id,
        name: ex.name,
        muscle_group: ex.muscle_group,
        sets: ex.sets,
        reps: ex.reps,
        rest_seconds: ex.rest_seconds,
        notes: ex.notes ?? null,
        order_index: ei,
      })
      if (ee) throw ee
    }
  }

  return workout.id
}

export async function getStudentWorkoutPrescriptions(studentId: string) {
  const { data, error } = await supabase
    .from('workout_prescriptions')
    .select('id, weekdays, start_date, workout_id, workouts ( id, name, description )')
    .eq('student_id', studentId)
    .eq('active', true)
    .order('start_date', { ascending: false })

  if (error) throw error
  return (data ?? []).map((wp: any) => ({
    prescriptionId: wp.id as string,
    weekdays: wp.weekdays as string[],
    startDate: wp.start_date as string,
    workoutId: wp.workouts?.id as string,
    workoutName: wp.workouts?.name as string,
    description: wp.workouts?.description as string | null,
  }))
}

export async function getStudentDietPrescription(studentId: string) {
  const { data, error } = await supabase
    .from('diet_prescriptions')
    .select('id, start_date, diet_id, diets ( id, name, total_kcal, protein_g )')
    .eq('student_id', studentId)
    .eq('active', true)
    .order('start_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return {
    prescriptionId: (data as any).id as string,
    startDate: (data as any).start_date as string,
    dietId: (data as any).diets?.id as string,
    dietName: (data as any).diets?.name as string,
    totalKcal: (data as any).diets?.total_kcal as number | null,
    proteinG: (data as any).diets?.protein_g as number | null,
  }
}

export async function deactivateWorkoutPrescription(prescriptionId: string): Promise<void> {
  const { error } = await supabase
    .from('workout_prescriptions')
    .update({ active: false })
    .eq('id', prescriptionId)
  if (error) throw error
}

export async function deactivateDietPrescription(prescriptionId: string): Promise<void> {
  const { error } = await supabase
    .from('diet_prescriptions')
    .update({ active: false })
    .eq('id', prescriptionId)
  if (error) throw error
}

export async function assignWorkout(params: {
  studentId: string
  workoutId: string
  weekdays: string[]
  startDate: string
  endDate?: string | null
}): Promise<WorkoutPrescription> {
  const { studentId, workoutId, weekdays, startDate, endDate } = params

  // Deactivate ALL active workout prescriptions for this student to avoid duplicates
  await supabase
    .from('workout_prescriptions')
    .update({ active: false })
    .eq('student_id', studentId)

  const { data, error } = await supabase
    .from('workout_prescriptions')
    .insert({
      student_id: studentId,
      workout_id: workoutId,
      weekdays,
      start_date: startDate,
      end_date: endDate ?? null,
      active: true,
    })
    .select()
    .single()

  if (error) throw error
  return data as WorkoutPrescription
}
