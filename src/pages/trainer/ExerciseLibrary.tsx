import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Dumbbell, Pencil, Trash2, Video } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { PageLoader, EmptyState, Btn, Badge } from '../../components/ui'

export default function ExerciseLibrary() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [exercises, setExercises] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    if (!user?.id) return
    const { data: trainer } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
    if (!trainer) return
    const { data } = await supabase
      .from('exercise_library')
      .select('*')
      .or(`trainer_id.eq.${trainer.id},is_system.eq.true`)
      .order('name')
    setExercises(data ?? [])
  }, [user?.id])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Excluir "${name}"?`)) return
    await supabase.from('exercise_library').delete().eq('id', id)
    setExercises(p => p.filter(e => e.id !== id))
  }

  const filtered = exercises.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    (e.muscle_groups ?? []).join(' ').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Biblioteca de Exercícios</h1>
          <p className="text-sm text-muted">{exercises.length} exercício{exercises.length !== 1 ? 's' : ''}</p>
        </div>
        <Btn onClick={() => navigate('/trainer/exercises/new')}>
          <Plus size={16} /> Novo
        </Btn>
      </div>

      <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-3">
        <Search size={16} className="text-muted flex-shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar exercícios..." className="flex-1 bg-transparent py-2.5 text-sm text-white placeholder-muted outline-none" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Dumbbell size={40} />} title="Nenhum exercício encontrado" />
      ) : (
        <div className="space-y-2">
          {filtered.map(ex => (
            <div key={ex.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3 hover:border-accent/20 transition-all">
              <div className="w-9 h-9 rounded-xl bg-accent/15 flex items-center justify-center flex-shrink-0">
                <Dumbbell size={16} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-white truncate">{ex.name}</p>
                  {ex.is_system && <Badge label="Sistema" color="blue" />}
                </div>
                {(ex.muscle_groups ?? []).length > 0 && (
                  <p className="text-xs text-muted mt-0.5">{ex.muscle_groups.join(', ')}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                {ex.video_url && <Video size={15} className="text-blue" />}
                {!ex.is_system && (
                  <>
                    <button onClick={() => navigate(`/trainer/exercises/${ex.id}`)} className="text-muted hover:text-white p-1 transition-colors">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(ex.id, ex.name)} className="text-muted hover:text-danger p-1 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
