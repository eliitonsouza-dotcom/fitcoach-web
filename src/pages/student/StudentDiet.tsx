import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UtensilsCrossed, CheckCircle, Clock, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getStudentByUserId } from '../../api/students'
import { getStudentDiet, getMealComplianceRate } from '../../api/diets'
import { PageLoader, EmptyState, Card, StatCard } from '../../components/ui'
import type { DietWithMeals } from '../../types'

const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Café da manhã', lunch: 'Almoço', snack: 'Lanche',
  dinner: 'Jantar', pre_workout: 'Pré-treino', post_workout: 'Pós-treino',
}

export default function StudentDiet() {
  const { userId } = useAuth()
  const navigate = useNavigate()
  const [diet, setDiet] = useState<DietWithMeals | null>(null)
  const [studentId, setStudentId] = useState<string | null>(null)
  const [compliance, setCompliance] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!userId) return
    const student = await getStudentByUserId(userId)
    if (!student) return
    setStudentId(student.id)

    const [d, c] = await Promise.all([
      getStudentDiet(student.id),
      getMealComplianceRate(student.id, 1),
    ])
    setDiet(d)
    setCompliance(c)
  }, [userId])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  if (loading) return <PageLoader />

  if (!diet) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-black text-white mb-6">Minha Dieta</h1>
        <EmptyState icon={<UtensilsCrossed size={48} />} title="Nenhuma dieta prescrita" desc="Seu personal ainda não prescreveu um plano alimentar." />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-black text-white">{diet.name}</h1>
        {diet.notes && <p className="text-sm text-muted mt-1">{diet.notes}</p>}
      </div>

      {/* Macros */}
      <div className="grid grid-cols-4 gap-2">
        {diet.total_kcal && <StatCard label="kcal" value={diet.total_kcal} accent />}
        {diet.protein_g && <StatCard label="Proteína" value={`${diet.protein_g}g`} />}
        {diet.carbs_g && <StatCard label="Carbs" value={`${diet.carbs_g}g`} />}
        {diet.fat_g && <StatCard label="Gordura" value={`${diet.fat_g}g`} />}
      </div>

      {/* Compliance */}
      <div>
        <div className="flex justify-between text-xs text-muted mb-1.5">
          <span>Adesão hoje</span>
          <span>{compliance}%</span>
        </div>
        <div className="h-2 bg-border rounded-full overflow-hidden">
          <div className="h-full bg-success rounded-full transition-all duration-500" style={{ width: `${compliance}%` }} />
        </div>
      </div>

      {/* Meals */}
      <div className="space-y-3">
        {diet.meals.map(meal => (
          <button
            key={meal.id}
            onClick={() => navigate(`/student/diet/checklist/${diet.id}`, { state: { mealId: meal.id } })}
            className="w-full bg-card border border-border rounded-2xl p-4 flex items-center gap-3 hover:border-accent/20 transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
              <UtensilsCrossed size={18} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">{meal.name || MEAL_LABELS[meal.meal_type]}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Clock size={12} className="text-muted" />
                <span className="text-xs text-muted">{meal.scheduled_time}</span>
                {meal.kcal && <span className="text-xs text-muted">• {meal.kcal} kcal</span>}
              </div>
              <p className="text-xs text-muted mt-1">{meal.meal_items.length} item{meal.meal_items.length !== 1 ? 's' : ''}</p>
            </div>
            <ChevronRight size={16} className="text-muted flex-shrink-0" />
          </button>
        ))}
      </div>
    </div>
  )
}
