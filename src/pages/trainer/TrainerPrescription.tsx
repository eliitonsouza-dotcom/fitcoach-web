import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft, Dumbbell, UtensilsCrossed, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { assignWorkout } from '../../api/workouts'
import { PageLoader, Btn, Card } from '../../components/ui'

const WEEKDAYS = [
  { key: 'mon', label: 'Seg' }, { key: 'tue', label: 'Ter' }, { key: 'wed', label: 'Qua' },
  { key: 'thu', label: 'Qui' }, { key: 'fri', label: 'Sex' }, { key: 'sat', label: 'Sáb' }, { key: 'sun', label: 'Dom' },
]

export default function TrainerPrescription() {
  const { studentId } = useParams<{ studentId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()

  const initialType = (location.state as any)?.type ?? 'workout'
  const [type, setType] = useState<'workout' | 'diet'>(initialType)
  const [workouts, setWorkouts] = useState<any[]>([])
  const [diets, setDiets] = useState<any[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [weekdays, setWeekdays] = useState<string[]>(['mon', 'tue', 'wed', 'thu', 'fri'])
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [trainerId, setTrainerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      if (!user?.id) return
      const { data: tr } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
      if (!tr) return
      setTrainerId(tr.id)

      const [wRes, dRes] = await Promise.all([
        supabase.from('workouts').select('id, name').eq('trainer_id', tr.id).order('name'),
        supabase.from('diets').select('id, name, total_kcal').eq('trainer_id', tr.id).order('name'),
      ])
      setWorkouts(wRes.data ?? [])
      setDiets(dRes.data ?? [])
    }
    load().finally(() => setLoading(false))
  }, [user?.id])

  function toggleWeekday(day: string) {
    setWeekdays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  async function save() {
    if (!selectedId) { alert('Selecione um ' + (type === 'workout' ? 'treino' : 'plano alimentar') + '.'); return }
    if (!studentId) return
    setSaving(true)
    try {
      if (type === 'workout') {
        if (weekdays.length === 0) { alert('Selecione pelo menos um dia.'); return }
        await assignWorkout({ studentId, workoutId: selectedId, weekdays, startDate })
      } else {
        // Deactivate existing diet prescriptions
        await supabase.from('diet_prescriptions').update({ active: false }).eq('student_id', studentId)
        const { error } = await supabase.from('diet_prescriptions').insert({
          student_id: studentId, diet_id: selectedId, start_date: startDate, active: true,
        })
        if (error) throw error
      }
      navigate(-1)
    } catch (err: any) {
      alert(err?.message ?? 'Erro ao prescrever.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  const items = type === 'workout' ? workouts : diets

  return (
    <div className="p-6 space-y-5 max-w-lg">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white flex-1">Prescrever</h1>
        <Btn onClick={save} disabled={saving}>
          <Check size={16} /> {saving ? 'Salvando...' : 'Confirmar'}
        </Btn>
      </div>

      {/* Type toggle */}
      <div className="flex gap-2 bg-card2 border border-border rounded-2xl p-1">
        {(['workout', 'diet'] as const).map(t => (
          <button key={t} onClick={() => { setType(t); setSelectedId('') }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-bold transition-all ${type === t ? 'bg-accent text-black' : 'text-muted hover:text-white'}`}>
            {t === 'workout' ? <Dumbbell size={16} /> : <UtensilsCrossed size={16} />}
            {t === 'workout' ? 'Treino' : 'Dieta'}
          </button>
        ))}
      </div>

      {/* Item list */}
      <Card className="divide-y divide-border max-h-64 overflow-y-auto">
        {items.length === 0 ? (
          <p className="px-4 py-3 text-sm text-muted">Nenhum {type === 'workout' ? 'treino' : 'plano'} encontrado.</p>
        ) : items.map(item => (
          <button key={item.id} onClick={() => setSelectedId(item.id)}
            className={`flex items-center gap-3 w-full px-4 py-3 hover:bg-white/5 transition-colors ${selectedId === item.id ? 'bg-accent/10' : ''}`}>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedId === item.id ? 'border-accent bg-accent' : 'border-border'}`}>
              {selectedId === item.id && <Check size={12} className="text-black" />}
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-white">{item.name}</p>
              {item.total_kcal && <p className="text-xs text-muted">{item.total_kcal} kcal</p>}
            </div>
          </button>
        ))}
      </Card>

      {/* Weekdays (workout only) */}
      {type === 'workout' && (
        <div>
          <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-2">Dias da semana</p>
          <div className="flex gap-2 flex-wrap">
            {WEEKDAYS.map(({ key, label }) => (
              <button key={key} onClick={() => toggleWeekday(key)}
                className={`w-11 h-11 rounded-xl text-xs font-bold border transition-all ${weekdays.includes(key) ? 'bg-accent/15 border-accent/30 text-accent' : 'bg-card border-border text-muted hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Start date */}
      <div>
        <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-2">Data de início</p>
        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
          className="bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-accent/60" />
      </div>
    </div>
  )
}
