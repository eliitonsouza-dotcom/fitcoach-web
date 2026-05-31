import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { Input, Textarea, Btn, Card, PageLoader } from '../../components/ui'

const MUSCLE_GROUPS = ['Peitoral', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Antebraço', 'Abdômen', 'Glúteos', 'Quadríceps', 'Posteriores', 'Panturrilha', 'Full Body']

export default function CreateExercise() {
  const { exerciseId } = useParams<{ exerciseId?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [name, setName] = useState('')
  const [muscleGroups, setMuscleGroups] = useState<string[]>([])
  const [videoUrl, setVideoUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [difficulty, setDifficulty] = useState('intermediário')
  const [trainerId, setTrainerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!exerciseId)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      if (!user?.id) return
      const { data: tr } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
      if (!tr) return
      setTrainerId(tr.id)

      if (exerciseId) {
        const { data } = await supabase.from('exercise_library').select('*').eq('id', exerciseId).maybeSingle()
        if (data) {
          setName(data.name)
          setMuscleGroups(data.muscle_groups ?? [])
          setVideoUrl(data.video_url ?? '')
          setNotes(data.notes ?? '')
          setDifficulty(data.difficulty ?? 'intermediário')
        }
      }
    }
    load().finally(() => setLoading(false))
  }, [exerciseId, user?.id])

  function toggleMuscle(m: string) {
    setMuscleGroups(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])
  }

  async function save() {
    if (!name.trim()) { alert('Nome é obrigatório.'); return }
    if (!trainerId) return
    setSaving(true)
    try {
      const payload = { trainer_id: trainerId, name, muscle_groups: muscleGroups, video_url: videoUrl || null, notes: notes || null, difficulty }
      if (exerciseId) {
        await supabase.from('exercise_library').update(payload).eq('id', exerciseId)
      } else {
        const { error } = await supabase.from('exercise_library').insert(payload)
        if (error) throw error
      }
      navigate('/trainer/exercises')
    } catch (err: any) {
      alert(err?.message ?? 'Erro ao salvar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5 max-w-lg">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white flex-1">{exerciseId ? 'Editar Exercício' : 'Novo Exercício'}</h1>
        <Btn onClick={save} disabled={saving}>
          <Save size={16} /> {saving ? 'Salvando...' : 'Salvar'}
        </Btn>
      </div>

      <Card className="p-4 space-y-4">
        <Input label="Nome do exercício *" value={name} onChange={e => setName(e.target.value)} placeholder="Ex: Supino Reto com Barra" />
        <Input label="URL do vídeo" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://youtube.com/..." type="url" />
        <Textarea label="Observações / técnica" value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Instruções de execução..." />

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">Dificuldade</label>
          <div className="flex gap-2 mt-2">
            {['iniciante', 'intermediário', 'avançado'].map(d => (
              <button key={d} onClick={() => setDifficulty(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${difficulty === d ? 'bg-accent/15 border-accent/30 text-accent' : 'bg-card border-border text-muted hover:text-white'}`}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted uppercase tracking-wide">Grupos musculares</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {MUSCLE_GROUPS.map(m => (
              <button key={m} onClick={() => toggleMuscle(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${muscleGroups.includes(m) ? 'bg-accent/15 border-accent/30 text-accent' : 'bg-card border-border text-muted hover:text-white'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
