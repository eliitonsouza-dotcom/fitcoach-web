import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, UtensilsCrossed, Trash2, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { PageLoader, EmptyState, Btn } from '../../components/ui'

export default function DietList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [diets, setDiets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!user?.id) return
    const { data: trainer } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
    if (!trainer) return
    const { data } = await supabase.from('diets').select('*').eq('trainer_id', trainer.id).order('created_at', { ascending: false })
    setDiets(data ?? [])
  }, [user?.id])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Excluir dieta "${name}"?`)) return
    await supabase.from('diets').delete().eq('id', id)
    setDiets(p => p.filter(d => d.id !== id))
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Dietas</h1>
          <p className="text-sm text-muted">{diets.length} plano{diets.length !== 1 ? 's' : ''}</p>
        </div>
        <Btn onClick={() => navigate('/trainer/diets/new')}>
          <Plus size={16} /> Nova dieta
        </Btn>
      </div>

      {diets.length === 0 ? (
        <EmptyState icon={<UtensilsCrossed size={40} />} title="Nenhuma dieta ainda" desc="Crie seu primeiro plano alimentar." />
      ) : (
        <div className="space-y-3">
          {diets.map(d => (
            <div key={d.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3 hover:border-accent/20 transition-all">
              <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <UtensilsCrossed size={18} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{d.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  {d.total_kcal && <span className="text-xs text-muted">{d.total_kcal} kcal</span>}
                  {d.protein_g && <span className="text-xs text-muted">{d.protein_g}g proteína</span>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleDelete(d.id, d.name)} className="text-muted hover:text-danger transition-colors p-1">
                  <Trash2 size={16} />
                </button>
                <button onClick={() => navigate(`/trainer/diets/${d.id}`)} className="text-muted hover:text-white transition-colors p-1">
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
