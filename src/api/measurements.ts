import { supabase } from '../lib/supabase'
import type { BodyMeasurement } from '../types'

export async function addMeasurement(params: {
  studentId: string
  weight_kg?: number | null
  body_fat_pct?: number | null
  waist_cm?: number | null
  chest_cm?: number | null
  arm_cm?: number | null
  thigh_cm?: number | null
  hip_cm?: number | null
  notes?: string | null
  measured_at?: string
}): Promise<BodyMeasurement> {
  const { studentId, measured_at, ...rest } = params
  const { data, error } = await supabase
    .from('body_measurements')
    .insert({
      student_id: studentId,
      measured_at: measured_at ?? new Date().toISOString().split('T')[0],
      ...rest,
    })
    .select()
    .single()
  if (error) throw error
  return data as BodyMeasurement
}

export async function getMeasurements(
  studentId: string,
  limit = 30
): Promise<BodyMeasurement[]> {
  const { data, error } = await supabase
    .from('body_measurements')
    .select('*')
    .eq('student_id', studentId)
    .order('measured_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data ?? []
}

export async function getLatestMeasurement(
  studentId: string
): Promise<BodyMeasurement | null> {
  const { data, error } = await supabase
    .from('body_measurements')
    .select('*')
    .eq('student_id', studentId)
    .order('measured_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}
