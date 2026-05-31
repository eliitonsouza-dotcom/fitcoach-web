import React, { useCallback, useEffect, useState } from 'react'
import { Dumbbell, ChevronDown, ChevronUp, CheckCircle, Circle, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getTodayWorkout, logExercise } from '../../api/workouts'
import { getStudentByUserId } from '../../api/students'
import { PageLoader, EmptyState, Card, Badge } from '../../components/ui'
import type { WorkoutWithBlocks, Exercise } from '../../types'

export default function StudentWorkout() {
  const { userId } = useAuth()
  const [workout, setWorkout] = useState<WorkoutWithBlocks | null>(null)
  const [studentId, setStudentId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [logging, setLogging] = useState<Record<string, boolean>>({})

  const load = useCallback(async () => {
    if (!userId) return
    const student = await getStudentByUserId(userId)
    if (!student) return
    setStudentId(student.id)
    const w = await getTodayWorkout(student.id)
    setWorkout(w)

    if (w) {
      const today = new Date().toISOString().split('T')[0]
      const allExIds = w.workout_blocks.flatMap(b => b.exercises.map(e => e.id))
      const { data: logs } = await supabase
        .from('workout_logs').select('exercise_id').eq('student_id', student.id).eq('logged_date', today).in('exercise_id', allExIds)
      setDone(new Set((logs ?? []).map((l: any) => l.exercise_id)))
    }
  }, [userId])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function toggleDone(exercise: Exercise) {
    if (!studentId) return
    const isDone = done.has(exercise.id)
    if (isDone) {
      setDone(prev => { const n = new Set(prev); n.delete(exercise.id); return n })
      return
    }
    setLogging(l => ({ ...l, [exercise.id]: true }))
    try {
      await logExercise({ studentId, exerciseId: exercise.id, setsDone: exercise.sets, repsDone: exercise.reps })
      setDone(prev => new Set([...prev, exercise.id]))
    } finally {
      setLogging(l => ({ ...l, [exercise.id]: false }))
    }
  }

  const day = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  if (loading) return <PageLoader />

  if (!workout) {
    return (
      <div className="p-6">
        <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-1">{day}</p>
        <h1 className="text-xl font-black text-white mb-6">Treino de Hoje</h1>
        <EmptyState
          icon={<Dumbbell size={48} className="text-muted" />}
          title="Dia de descanso!"
          desc="Nenhum treino programado para hoje. Aproveite para recuperar."
        />
      </div>
    )
  }

  const totalEx = workout.workout_blocks.flatMap(b => b.exercises).length
  const doneCount = done.size
  const pct = totalEx > 0 ? Math.round((doneCount / totalEx) * 100) : 0

  return (
    <div className="p-6 space-y-5">
      <div>
        <p className="text-xs text-muted font-semibold uppercase tracking-wide">{day}</p>
        <h1 className="text-xl font-black text-white mt-1">{workout.name}</h1>
        {workout.description && <p className="text-sm text-muted mt-1">{workout.description}</p>}
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-muted mb-1.5">
          <span>{doneCount}/{totalEx} exercícios</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 bg-border rounded-full overflow-hidden">
          <div className="h-full bg-accent rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        {pct === 100 && (
          <p className="text-center text-success text-sm font-bold mt-3">🎉 Treino concluído!</p>
        )}
      </div>

      {workout.workout_blocks.map(block => (
        <Card key={block.id} className="overflow-hidden">
          <button
            onClick={() => setCollapsed(c => ({ ...c, [block.id]: !c[block.id] }))}
            className="flex items-center gap-3 w-full px-4 py-3 hover:bg-white/5 transition-colors border-b border-border"
          >
            <span className="text-sm font-black text-white flex-1 text-left">{block.name}</span>
            <span className="text-xs text-muted">{block.exercises.filter(e => done.has(e.id)).length}/{block.exercises.length}</span>
            {collapsed[block.id] ? <ChevronDown size={16} className="text-muted" /> : <ChevronUp size={16} className="text-muted" />}
          </button>

          {!collapsed[block.id] && (
            <div className="divide-y divide-border">
              {block.exercises.map(ex => {
                const isDone = done.has(ex.id)
                const isLogging = logging[ex.id]
                return (
                  <div key={ex.id} className={`flex items-center gap-3 px-4 py-3 transition-colors ${isDone ? 'bg-success/5' : ''}`}>
                    <button onClick={() => toggleDone(ex)} disabled={isLogging}
                      className="flex-shrink-0 transition-all">
                      {isLogging
                        ? <div className="w-5 h-5 animate-spin rounded-full border-2 border-border border-t-accent" />
                        : isDone
                          ? <CheckCircle size={22} className="text-success" />
                          : <Circle size={22} className="text-border hover:text-accent" />
                      }
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${isDone ? 'text-muted line-through' : 'text-white'}`}>{ex.name}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-accent font-bold">{ex.sets}×{ex.reps}</span>
                        {ex.rest_seconds > 0 && <span className="text-xs text-muted">{ex.rest_seconds}s descanso</span>}
                        {ex.muscle_group && <span className="text-xs text-muted">{ex.muscle_group}</span>}
                      </div>
                      {ex.notes && <p className="text-xs text-muted mt-1 italic">{ex.notes}</p>}
                    </div>
                    {ex.video_url && (
                      <a href={ex.video_url} target="_blank" rel="noopener noreferrer"
                        className="text-blue text-xs font-bold hover:underline flex-shrink-0">Ver</a>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}
