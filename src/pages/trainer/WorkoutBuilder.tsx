import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save, GripVertical, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { Input, Textarea, Btn, Card, PageLoader } from '../../components/ui'

interface DraftExercise {
  id: string; name: string; muscle_group: string
  sets: string; reps: string; rest_seconds: string; notes: string; video_url: string; order_index: number
}
interface DraftBlock {
  id: string; name: string; order_index: number; exercises: DraftExercise[]
}

function uid() { return Math.random().toString(36).slice(2) }
function newExercise(order: number): DraftExercise {
  return { id: uid(), name: '', muscle_group: '', sets: '3', reps: '12', rest_seconds: '60', notes: '', video_url: '', order_index: order }
}
function newBlock(order: number): DraftBlock {
  return { id: uid(), name: `Bloco ${order + 1}`, order_index: order, exercises: [newExercise(0)] }
}

export default function WorkoutBuilder() {
  const { workoutId } = useParams<{ workoutId?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [workoutName, setWorkoutName] = useState('')
  const [description, setDescription] = useState('')
  const [blocks, setBlocks] = useState<DraftBlock[]>([newBlock(0)])
  const [trainerId, setTrainerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!workoutId)
  const [saving, setSaving] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  useEffect(() => {
    async function load() {
      if (!user?.id) return
      const { data: tr } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
      if (!tr) return
      setTrainerId(tr.id)

      if (workoutId) {
        const { data } = await supabase
          .from('workouts').select('*, workout_blocks(*, exercises(*))')
          .eq('id', workoutId).maybeSingle()
        if (data) {
          setWorkoutName(data.name)
          setDescription(data.description ?? '')
          const sorted = [...(data.workout_blocks ?? [])].sort((a: any, b: any) => a.order_index - b.order_index)
          setBlocks(sorted.map((b: any) => ({
            id: b.id, name: b.name, order_index: b.order_index,
            exercises: [...(b.exercises ?? [])].sort((a: any, c: any) => a.order_index - c.order_index).map((e: any) => ({
              id: e.id, name: e.name, muscle_group: e.muscle_group ?? '',
              sets: String(e.sets), reps: String(e.reps),
              rest_seconds: String(e.rest_seconds), notes: e.notes ?? '',
              video_url: e.video_url ?? '', order_index: e.order_index,
            })),
          })))
        }
      }
    }
    load().finally(() => setLoading(false))
  }, [workoutId, user?.id])

  function addBlock() {
    setBlocks(bs => [...bs, newBlock(bs.length)])
  }
  function removeBlock(bid: string) {
    setBlocks(bs => bs.filter(b => b.id !== bid))
  }
  function updateBlock(bid: string, name: string) {
    setBlocks(bs => bs.map(b => b.id === bid ? { ...b, name } : b))
  }
  function addExercise(bid: string) {
    setBlocks(bs => bs.map(b => b.id === bid
      ? { ...b, exercises: [...b.exercises, newExercise(b.exercises.length)] }
      : b))
  }
  function removeExercise(bid: string, eid: string) {
    setBlocks(bs => bs.map(b => b.id === bid
      ? { ...b, exercises: b.exercises.filter(e => e.id !== eid) }
      : b))
  }
  function updateExercise(bid: string, eid: string, field: keyof DraftExercise, value: string) {
    setBlocks(bs => bs.map(b => b.id === bid
      ? { ...b, exercises: b.exercises.map(e => e.id === eid ? { ...e, [field]: value } : e) }
      : b))
  }

  async function save() {
    if (!workoutName.trim()) { alert('Nome do treino é obrigatório.'); return }
    if (!trainerId) return
    setSaving(true)
    try {
      let wid = workoutId
      if (wid) {
        await supabase.from('workouts').update({ name: workoutName, description: description || null }).eq('id', wid)
        // Delete all blocks and re-insert
        await supabase.from('workout_blocks').delete().eq('workout_id', wid)
      } else {
        const { data, error } = await supabase
          .from('workouts').insert({ trainer_id: trainerId, name: workoutName, description: description || null })
          .select().single()
        if (error) throw error
        wid = data.id
      }

      for (const [bi, block] of blocks.entries()) {
        const { data: bd, error: be } = await supabase
          .from('workout_blocks').insert({ workout_id: wid!, name: block.name, order_index: bi }).select().single()
        if (be) throw be

        for (const [ei, ex] of block.exercises.entries()) {
          if (!ex.name.trim()) continue
          const { error: ee } = await supabase.from('exercises').insert({
            block_id: bd.id, name: ex.name, muscle_group: ex.muscle_group || null,
            sets: parseInt(ex.sets) || 3, reps: parseInt(ex.reps) || 12,
            rest_seconds: parseInt(ex.rest_seconds) || 60,
            notes: ex.notes || null, video_url: ex.video_url || null, order_index: ei,
          })
          if (ee) throw ee
        }
      }
      navigate('/trainer/workouts')
    } catch (err: any) {
      alert(err?.message ?? 'Erro ao salvar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white flex-1">{workoutId ? 'Editar Treino' : 'Novo Treino'}</h1>
        <Btn onClick={save} disabled={saving}>
          <Save size={16} /> {saving ? 'Salvando...' : 'Salvar'}
        </Btn>
      </div>

      {/* Workout meta */}
      <Card className="p-4 space-y-3">
        <Input label="Nome do treino" value={workoutName} onChange={e => setWorkoutName(e.target.value)} placeholder="Ex: Treino A - Peito e Tríceps" />
        <Textarea label="Descrição (opcional)" value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Observações gerais..." />
      </Card>

      {/* Blocks */}
      {blocks.map((block, bi) => (
        <Card key={block.id} className="overflow-hidden">
          {/* Block header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card2">
            <GripVertical size={16} className="text-muted flex-shrink-0" />
            <input
              value={block.name}
              onChange={e => updateBlock(block.id, e.target.value)}
              className="flex-1 bg-transparent text-sm font-bold text-white outline-none placeholder-muted"
              placeholder={`Bloco ${bi + 1}`}
            />
            <button
              onClick={() => setCollapsed(c => ({ ...c, [block.id]: !c[block.id] }))}
              className="text-muted hover:text-white transition-colors"
            >
              {collapsed[block.id] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>
            <button onClick={() => removeBlock(block.id)} className="text-muted hover:text-danger transition-colors">
              <Trash2 size={16} />
            </button>
          </div>

          {!collapsed[block.id] && (
            <div className="p-4 space-y-4">
              {block.exercises.map((ex, ei) => (
                <div key={ex.id} className="border border-border rounded-xl p-3 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-accent font-black w-6">{ei + 1}</span>
                    <input
                      value={ex.name}
                      onChange={e => updateExercise(block.id, ex.id, 'name', e.target.value)}
                      className="flex-1 bg-transparent text-sm font-bold text-white outline-none placeholder-muted border-b border-border pb-1"
                      placeholder="Nome do exercício"
                    />
                    <button onClick={() => removeExercise(block.id, ex.id)} className="text-muted hover:text-danger transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Séries', field: 'sets' as const },
                      { label: 'Reps', field: 'reps' as const },
                      { label: 'Descanso (s)', field: 'rest_seconds' as const },
                    ].map(({ label, field }) => (
                      <div key={field}>
                        <label className="text-[10px] text-muted font-semibold uppercase">{label}</label>
                        <input
                          type="number"
                          value={ex[field]}
                          onChange={e => updateExercise(block.id, ex.id, field, e.target.value)}
                          className="w-full bg-[#1a1a1a] border border-border rounded-lg px-2 py-1.5 text-sm text-white outline-none mt-1"
                        />
                      </div>
                    ))}
                  </div>
                  <input
                    value={ex.muscle_group}
                    onChange={e => updateExercise(block.id, ex.id, 'muscle_group', e.target.value)}
                    className="w-full bg-transparent text-xs text-muted outline-none placeholder-muted border-b border-border pb-1"
                    placeholder="Grupo muscular (ex: Peitoral)"
                  />
                  <input
                    value={ex.notes}
                    onChange={e => updateExercise(block.id, ex.id, 'notes', e.target.value)}
                    className="w-full bg-transparent text-xs text-muted outline-none placeholder-muted border-b border-border pb-1"
                    placeholder="Observações (ex: cadência, técnica...)"
                  />
                  <input
                    value={ex.video_url}
                    onChange={e => updateExercise(block.id, ex.id, 'video_url', e.target.value)}
                    className="w-full bg-transparent text-xs text-muted outline-none placeholder-muted border-b border-border pb-1"
                    placeholder="URL do vídeo (YouTube, etc.)"
                  />
                </div>
              ))}

              <button
                onClick={() => addExercise(block.id)}
                className="flex items-center gap-2 text-xs text-accent font-bold hover:text-accent/80 transition-colors"
              >
                <Plus size={14} /> Adicionar exercício
              </button>
            </div>
          )}
        </Card>
      ))}

      <button
        onClick={addBlock}
        className="flex items-center gap-2 w-full border-2 border-dashed border-border rounded-2xl p-4 text-sm text-muted font-bold hover:border-accent/40 hover:text-accent transition-all justify-center"
      >
        <Plus size={18} /> Adicionar bloco
      </button>
    </div>
  )
}
