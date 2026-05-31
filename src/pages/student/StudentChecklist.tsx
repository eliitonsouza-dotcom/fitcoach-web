import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle, Circle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getStudentByUserId } from '../../api/students'
import { getStudentDiet, getTodayChecklist, completeMeal, uncompleteMeal } from '../../api/diets'
import { PageLoader, Card } from '../../components/ui'
import type { MealWithItems, MealChecklist } from '../../types'

const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Café da manhã', lunch: 'Almoço', snack: 'Lanche',
  dinner: 'Jantar', pre_workout: 'Pré-treino', post_workout: 'Pós-treino',
}

export default function StudentChecklist() {
  const { dietId } = useParams<{ dietId: string }>()
  const navigate = useNavigate()
  const { userId } = useAuth()
  const [meals, setMeals] = useState<MealWithItems[]>([])
  const [checklists, setChecklists] = useState<MealChecklist[]>([])
  const [studentId, setStudentId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState<Record<string, boolean>>({})
  const today = new Date().toISOString().split('T')[0]

  const load = useCallback(async () => {
    if (!userId) return
    const student = await getStudentByUserId(userId)
    if (!student) return
    setStudentId(student.id)

    const [diet, cks] = await Promise.all([
      getStudentDiet(student.id),
      getTodayChecklist(student.id, today),
    ])
    if (diet) setMeals(diet.meals)
    setChecklists(cks)
  }, [userId, today])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function toggle(mealId: string) {
    if (!studentId) return
    const isDone = checklists.find(c => c.meal_id === mealId)?.completed ?? false
    setToggling(t => ({ ...t, [mealId]: true }))
    try {
      if (isDone) {
        await uncompleteMeal({ studentId, mealId, date: today })
        setChecklists(prev => prev.map(c => c.meal_id === mealId ? { ...c, completed: false, completed_at: null } : c))
      } else {
        const updated = await completeMeal({ studentId, mealId, date: today })
        setChecklists(prev => {
          const exists = prev.find(c => c.meal_id === mealId)
          if (exists) return prev.map(c => c.meal_id === mealId ? updated : c)
          return [...prev, updated]
        })
      }
    } finally {
      setToggling(t => ({ ...t, [mealId]: false }))
    }
  }

  const doneCount = checklists.filter(c => c.completed).length
  const pct = meals.length > 0 ? Math.round((doneCount / meals.length) * 100) : 0

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-lg font-black text-white">Checklist de Hoje</h1>
          <p className="text-xs text-muted">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-muted mb-1.5">
          <span>{doneCount}/{meals.length} refeições</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2.5 bg-border rounded-full overflow-hidden">
          <div className="h-full bg-success rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        {pct === 100 && <p className="text-center text-success text-sm font-bold mt-2">🎉 Meta diária atingida!</p>}
      </div>

      <div className="space-y-3">
        {meals.map(meal => {
          const checklist = checklists.find(c => c.meal_id === meal.id)
          const isDone = checklist?.completed ?? false
          const isToggling = toggling[meal.id]

          return (
            <Card key={meal.id} className={`overflow-hidden transition-all ${isDone ? 'border-success/30' : ''}`}>
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <button onClick={() => toggle(meal.id)} disabled={isToggling} className="flex-shrink-0">
                  {isToggling
                    ? <div className="w-6 h-6 animate-spin rounded-full border-2 border-border border-t-success" />
                    : isDone
                      ? <CheckCircle size={24} className="text-success" />
                      : <Circle size={24} className="text-border hover:text-success transition-colors" />
                  }
                </button>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${isDone ? 'text-success' : 'text-white'}`}>
                    {meal.name || MEAL_LABELS[meal.meal_type]}
                  </p>
                  <p className="text-xs text-muted">{meal.scheduled_time} — {meal.deadline_time}</p>
                </div>
                {meal.kcal && <span className="text-xs text-muted">{meal.kcal} kcal</span>}
              </div>

              <div className="px-4 py-2 space-y-1">
                {meal.meal_items.map(item => (
                  <div key={item.id} className="flex items-center gap-2 text-xs py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted flex-shrink-0" />
                    <span className="flex-1 text-muted">{item.food_name}</span>
                    {item.quantity_g && <span className="font-bold text-white">{item.quantity_g} {item.unit}</span>}
                  </div>
                ))}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
