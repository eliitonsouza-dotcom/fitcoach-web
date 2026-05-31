import { supabase } from '../lib/supabase'
import type { DietWithMeals, MealChecklist } from '../types'

export async function getStudentDiet(studentId: string): Promise<DietWithMeals | null> {
  const { data: prescription, error: presError } = await supabase
    .from('diet_prescriptions')
    .select('diet_id')
    .eq('student_id', studentId)
    .eq('active', true)
    .maybeSingle()

  if (presError) throw presError
  if (!prescription) return null

  return getDietWithMeals(prescription.diet_id)
}

export async function getDietWithMeals(dietId: string): Promise<DietWithMeals | null> {
  const { data, error } = await supabase
    .from('diets')
    .select(`
      *,
      meals (
        *,
        meal_items ( * )
      )
    `)
    .eq('id', dietId)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  data.meals.sort((a: any, b: any) => a.order_index - b.order_index)
  data.meals.forEach((meal: any) =>
    meal.meal_items.sort((a: any, b: any) => a.order_index - b.order_index)
  )

  return data as DietWithMeals
}

export async function getTodayChecklist(
  studentId: string,
  date?: string
): Promise<MealChecklist[]> {
  const targetDate = date ?? new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('meal_checklists')
    .select('*')
    .eq('student_id', studentId)
    .eq('checklist_date', targetDate)
    .order('completed_at', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function completeMeal(params: {
  studentId: string
  mealId: string
  photoUri?: string | null
  date?: string
}): Promise<MealChecklist> {
  const { studentId, mealId, photoUri, date } = params
  const targetDate = date ?? new Date().toISOString().split('T')[0]

  let photoUrl: string | null = null

  if (photoUri) {
    photoUrl = await uploadMealPhoto({ studentId, mealId, photoUri, date: targetDate })
  }

  const { data, error } = await supabase
    .from('meal_checklists')
    .upsert(
      {
        student_id: studentId,
        meal_id: mealId,
        checklist_date: targetDate,
        completed: true,
        photo_url: photoUrl,
        completed_at: new Date().toISOString(),
        notified_trainer: false,
      },
      { onConflict: 'student_id,meal_id,checklist_date' }
    )
    .select()
    .single()

  if (error) throw error
  return data as MealChecklist
}

export async function uncompleteMeal(params: {
  studentId: string
  mealId: string
  date?: string
}): Promise<void> {
  const { studentId, mealId, date } = params
  const targetDate = date ?? new Date().toISOString().split('T')[0]

  const { error } = await supabase
    .from('meal_checklists')
    .update({
      completed: false,
      completed_at: null,
      photo_url: null,
    })
    .eq('student_id', studentId)
    .eq('meal_id', mealId)
    .eq('checklist_date', targetDate)

  if (error) throw error
}

async function uploadMealPhoto(params: {
  studentId: string
  mealId: string
  photoUri: string
  date: string
}): Promise<string> {
  const { mealId, photoUri, date } = params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { supabaseUrl } = await import('../lib/supabase')
  const { data: session } = await supabase.auth.getSession()
  const token = session.session?.access_token

  const ext = (photoUri.split('.').pop() ?? 'jpg').split('?')[0].toLowerCase()
  const path = `${user.id}/${date}/${mealId}.${ext}`

  const formData = new FormData()
  formData.append('file', { uri: photoUri, name: path, type: `image/${ext}` } as any)

  const res = await fetch(`${supabaseUrl}/storage/v1/object/meal-photos/${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'x-upsert': 'true' },
    body: formData,
  })
  if (!res.ok) throw new Error(`Upload falhou: ${await res.text()}`)

  const { data } = supabase.storage.from('meal-photos').getPublicUrl(path)
  return `${data.publicUrl}?v=${Date.now()}`
}

export async function getMealChecklistHistory(
  studentId: string,
  days = 30
): Promise<MealChecklist[]> {
  const since = new Date()
  since.setDate(since.getDate() - days)

  const { data, error } = await supabase
    .from('meal_checklists')
    .select('*')
    .eq('student_id', studentId)
    .gte('checklist_date', since.toISOString().split('T')[0])
    .order('checklist_date', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getMealComplianceRate(
  studentId: string,
  days = 7
): Promise<number> {
  const history = await getMealChecklistHistory(studentId, days)
  if (history.length === 0) return 0
  const completed = history.filter((c) => c.completed).length
  return Math.round((completed / history.length) * 100)
}

export async function getTrainerDiets(trainerId: string) {
  const { data, error } = await supabase
    .from('diets')
    .select('*')
    .eq('trainer_id', trainerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getTrainerDietsWithStats(userId: string) {
  const { data: tr } = await supabase
    .from('trainers')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle()

  if (!tr) return []

  const { data, error } = await supabase
    .from('diets')
    .select(`
      id, name, notes, created_at,
      meals ( id, meal_items ( id ) ),
      diet_prescriptions ( active )
    `)
    .eq('trainer_id', tr.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []).map((d: any) => ({
    id: d.id as string,
    name: d.name as string,
    description: d.notes as string | null,
    created_at: d.created_at as string,
    mealCount: (d.meals ?? []).length,
    itemCount: (d.meals ?? []).reduce(
      (sum: number, m: any) => sum + (m.meal_items ?? []).length, 0
    ),
    activeStudents: (d.diet_prescriptions ?? []).filter((p: any) => p.active).length,
  }))
}

export async function deleteDiet(dietId: string): Promise<void> {
  const { error } = await supabase.from('diets').delete().eq('id', dietId)
  if (error) throw error
}

export async function createDietFromTemplate(
  userId: string,
  template: import('../data/dietTemplates').DietTemplate
): Promise<string> {
  const { data: tr } = await supabase
    .from('trainers').select('id').eq('user_id', userId).maybeSingle()
  if (!tr) throw new Error('Trainer not found')

  const { data: diet, error: de } = await supabase
    .from('diets')
    .insert({
      trainer_id: tr.id,
      name: template.name,
      notes: template.notes,
      total_kcal: template.total_kcal,
      protein_g: template.protein_g,
      carbs_g: template.carbs_g,
      fat_g: template.fat_g,
    })
    .select().single()
  if (de) throw de

  for (const [mi, meal] of template.meals.entries()) {
    const { data: mealData, error: me } = await supabase
      .from('meals')
      .insert({
        diet_id: diet.id,
        name: meal.name,
        meal_type: meal.meal_type,
        scheduled_time: meal.scheduled_time,
        deadline_time: meal.deadline_time,
        kcal: meal.kcal,
        order_index: mi,
      })
      .select().single()
    if (me) throw me

    for (const [ii, item] of meal.items.entries()) {
      const { error: ie } = await supabase.from('meal_items').insert({
        meal_id: mealData.id,
        food_name: item.food_name,
        quantity_g: item.quantity_g,
        unit: item.unit,
        order_index: ii,
      })
      if (ie) throw ie
    }
  }

  return diet.id
}

export async function assignDiet(params: {
  studentId: string
  dietId: string
  startDate: string
  endDate?: string | null
}): Promise<void> {
  const { studentId, dietId, startDate, endDate } = params

  await supabase
    .from('diet_prescriptions')
    .update({ active: false })
    .eq('student_id', studentId)

  const { error } = await supabase
    .from('diet_prescriptions')
    .insert({
      student_id: studentId,
      diet_id: dietId,
      start_date: startDate,
      end_date: endDate ?? null,
      active: true,
    })

  if (error) throw error
}

export async function getPendingMealNotifications(trainerId: string): Promise<MealChecklist[]> {
  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('meal_checklists')
    .select(`
      *,
      students!inner ( trainer_id )
    `)
    .eq('students.trainer_id', trainerId)
    .eq('checklist_date', today)
    .eq('completed', true)
    .eq('notified_trainer', false)

  if (error) throw error
  return data ?? []
}
