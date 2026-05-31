export type UserRole = 'trainer' | 'student'
export type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'pre_workout' | 'post_workout'

export interface User {
  id: string; email: string; name: string; avatar_url: string | null
  role: UserRole; created_at: string; push_token?: string | null
}
export interface Trainer {
  id: string; user_id: string; bio: string | null
  specialty: string | null; cref: string | null; created_at: string
}
export interface Student {
  id: string; user_id: string; trainer_id: string; name: string
  phone: string | null; birth_date: string | null; weight_kg: number | null
  height_cm: number | null; goal: string | null; active: boolean
  start_date: string; created_at: string; current_streak: number; total_workouts: number
}
export interface Workout {
  id: string; trainer_id: string; name: string
  description: string | null; created_at: string
}
export interface WorkoutBlock {
  id: string; workout_id: string; name: string; order_index: number
}
export interface Exercise {
  id: string; block_id: string; name: string; muscle_group: string | null
  sets: number; reps: number; rest_seconds: number
  video_url: string | null; notes: string | null; order_index: number
}
export interface WorkoutPrescription {
  id: string; student_id: string; workout_id: string
  weekdays: string[]; start_date: string; end_date: string | null; active: boolean
}
export interface WorkoutLog {
  id: string; student_id: string; exercise_id: string
  sets_done: number; reps_done: number; weight_kg: number | null
  logged_date: string; created_at: string
}
export interface Diet {
  id: string; trainer_id: string; name: string; total_kcal: number | null
  protein_g: number | null; carbs_g: number | null; fat_g: number | null
  notes: string | null; created_at: string
}
export interface Meal {
  id: string; diet_id: string; name: string; meal_type: MealType
  scheduled_time: string; deadline_time: string; kcal: number | null; order_index: number
}
export interface MealItem {
  id: string; meal_id: string; food_name: string
  quantity_g: number | null; unit: string; order_index: number
}
export interface MealChecklist {
  id: string; student_id: string; meal_id: string; checklist_date: string
  completed: boolean; photo_url: string | null
  completed_at: string | null; notified_trainer: boolean
}
export interface AccessLog {
  id: string; student_id: string; accessed_at: string; device_type: string | null
}
export interface TrainerNote {
  id: string; trainer_id: string; student_id: string
  content: string; created_at: string; updated_at: string
}
export interface Message {
  id: string; sender_id: string; receiver_id: string
  content: string; read_at: string | null; created_at: string
}
export interface BodyMeasurement {
  id: string; student_id: string; weight_kg: number | null
  body_fat_pct: number | null; waist_cm: number | null
  chest_cm: number | null; arm_cm: number | null
  thigh_cm: number | null; hip_cm: number | null
  photo_url: string | null; notes: string | null
  measured_at: string; created_at: string
}
export interface ExerciseLibraryItem {
  id: string; trainer_id: string; name: string
  muscle_group: string | null; video_url: string | null
  notes: string | null; created_at: string
}
export interface CommunityPost {
  id: string; user_id: string; content: string
  image_url: string | null; created_at: string
  likes_count: number; comments_count: number
  user?: { name: string; avatar_url: string | null; role: UserRole }
}
export interface CommunityComment {
  id: string; post_id: string; user_id: string; content: string
  created_at: string
  user?: { name: string; avatar_url: string | null }
}

export interface WorkoutWithBlocks extends Workout {
  workout_blocks: (WorkoutBlock & { exercises: Exercise[] })[]
}
export interface MealWithItems extends Meal { meal_items: MealItem[] }
export interface DietWithMeals extends Diet { meals: MealWithItems[] }
