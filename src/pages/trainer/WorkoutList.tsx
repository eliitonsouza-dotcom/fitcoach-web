import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Dumbbell, Trash2, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getTrainerWorkoutsWithStats, deleteWorkout } from '../../api/workouts'
import { PageLoader, EmptyState, Btn, Badge } from '../../components/ui'

export default function WorkoutList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [workouts, setWorkouts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user?.id) return
    const data = await getTrainerWorkoutsWithStats(user.id)
    setWorkouts(data)
  }, [user?.id])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Excluir "${name}"?`)) return
    await deleteWorkout(id)
    setWorkouts(p => p.filter(w => w.id !== id))
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Treinos</h1>
          <p className="text-sm text-muted">{workouts.length} treino{workouts.length !== 1 ? 's' : ''}</p>
        </div>
        <Btn onClick={() => navigate('/trainer/workouts/new')}>
          <Plus size={16} /> Novo treino
        </Btn>
      </div>

      {workouts.length === 0 ? (
        <EmptyState icon={<Dumbbell size={40} />} title="Nenhum treino ainda" desc="Crie seu primeiro treino." />
      ) : (
        <div className="space-y-3">
          {workouts.map(w => (
            <div key={w.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3 hover:border-accent/20 transition-all">
              <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <Dumbbell size={18} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{w.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted">{w.blockCount} blocos</span>
                  <span className="text-xs text-muted">{w.exerciseCount} exercícios</span>
                  {w.activeStudents > 0 && <Badge label={`${w.activeStudents} aluno(s)`} color="orange" />}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleDelete(w.id, w.name)} className="text-muted hover:text-danger transition-colors p-1">
                  <Trash2 size={16} />
                </button>
                <button onClick={() => navigate(`/trainer/workouts/${w.id}`)} className="text-muted hover:text-white transition-colors p-1">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
