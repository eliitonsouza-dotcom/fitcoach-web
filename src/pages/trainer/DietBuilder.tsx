import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save, ChevronDown, ChevronUp } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { Input, Textarea, Btn, Card, PageLoader } from '../../components/ui'

type MealType = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'pre_workout' | 'post_workout'

interface DraftItem { id: string; food_name: string; quantity_g: string; unit: string; order_index: number }
interface DraftMeal {
  id: string; name: string; meal_type: MealType; scheduled_time: string
  deadline_time: string; kcal: string; order_index: number; items: DraftItem[]
}

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Café da manhã', lunch: 'Almoço', snack: 'Lanche',
  dinner: 'Jantar', pre_workout: 'Pré-treino', post_workout: 'Pós-treino',
}

function uid() { return Math.random().toString(36).slice(2) }
function newItem(order: number): DraftItem {
  return { id: uid(), food_name: '', quantity_g: '', unit: 'g', order_index: order }
}
function newMeal(order: number): DraftMeal {
  return { id: uid(), name: '', meal_type: 'breakfast', scheduled_time: '08:00', deadline_time: '09:00', kcal: '', order_index: order, items: [newItem(0)] }
}

export default function DietBuilder() {
  const { dietId } = useParams<{ dietId?: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [dietName, setDietName] = useState('')
  const [notes, setNotes] = useState('')
  const [totalKcal, setTotalKcal] = useState('')
  const [proteinG, setProteinG] = useState('')
  const [carbsG, setCarbsG] = useState('')
  const [fatG, setFatG] = useState('')
  const [meals, setMeals] = useState<DraftMeal[]>([newMeal(0)])
  const [trainerId, setTrainerId] = useState<string | null>(null)
  const [loading, setLoading] = useState(!!dietId)
  const [saving, setSaving] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  useEffect(() => {
    async function load() {
      if (!user?.id) return
      const { data: tr } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
      if (!tr) return
      setTrainerId(tr.id)

      if (dietId) {
        const { data } = await supabase
          .from('diets').select('*, meals(*, meal_items(*))')
          .eq('id', dietId).maybeSingle()
        if (data) {
          setDietName(data.name)
          setNotes(data.notes ?? '')
          setTotalKcal(String(data.total_kcal ?? ''))
          setProteinG(String(data.protein_g ?? ''))
          setCarbsG(String(data.carbs_g ?? ''))
          setFatG(String(data.fat_g ?? ''))
          const sorted = [...(data.meals ?? [])].sort((a: any, b: any) => a.order_index - b.order_index)
          setMeals(sorted.map((m: any) => ({
            id: m.id, name: m.name, meal_type: m.meal_type,
            scheduled_time: m.scheduled_time, deadline_time: m.deadline_time,
            kcal: String(m.kcal ?? ''), order_index: m.order_index,
            items: [...(m.meal_items ?? [])].sort((a: any, b: any) => a.order_index - b.order_index).map((i: any) => ({
              id: i.id, food_name: i.food_name,
              quantity_g: String(i.quantity_g ?? ''), unit: i.unit, order_index: i.order_index,
            })),
          })))
        }
      }
    }
    load().finally(() => setLoading(false))
  }, [dietId, user?.id])

  function addMeal() { setMeals(m => [...m, newMeal(m.length)]) }
  function removeMeal(mid: string) { setMeals(m => m.filter(x => x.id !== mid)) }
  function updateMeal(mid: string, field: keyof DraftMeal, value: string) {
    setMeals(m => m.map(x => x.id === mid ? { ...x, [field]: value } : x))
  }
  function addItem(mid: string) {
    setMeals(m => m.map(x => x.id === mid ? { ...x, items: [...x.items, newItem(x.items.length)] } : x))
  }
  function removeItem(mid: string, iid: string) {
    setMeals(m => m.map(x => x.id === mid ? { ...x, items: x.items.filter(i => i.id !== iid) } : x))
  }
  function updateItem(mid: string, iid: string, field: keyof DraftItem, value: string) {
    setMeals(m => m.map(x => x.id === mid
      ? { ...x, items: x.items.map(i => i.id === iid ? { ...i, [field]: value } : i) }
      : x))
  }

  async function save() {
    if (!dietName.trim()) { alert('Nome da dieta é obrigatório.'); return }
    if (!trainerId) return
    setSaving(true)
    try {
      let did = dietId
      const dietPayload = {
        trainer_id: trainerId, name: dietName,
        total_kcal: totalKcal ? parseInt(totalKcal) : null,
        protein_g: proteinG ? parseFloat(proteinG) : null,
        carbs_g: carbsG ? parseFloat(carbsG) : null,
        fat_g: fatG ? parseFloat(fatG) : null,
        notes: notes || null,
      }
      if (did) {
        await supabase.from('diets').update(dietPayload).eq('id', did)
        await supabase.from('meals').delete().eq('diet_id', did)
      } else {
        const { data, error } = await supabase.from('diets').insert(dietPayload).select().single()
        if (error) throw error
        did = data.id
      }

      for (const [mi, meal] of meals.entries()) {
        const { data: md, error: me } = await supabase.from('meals').insert({
          diet_id: did!, name: meal.name || MEAL_LABELS[meal.meal_type],
          meal_type: meal.meal_type, scheduled_time: meal.scheduled_time,
          deadline_time: meal.deadline_time, kcal: meal.kcal ? parseInt(meal.kcal) : null,
          order_index: mi,
        }).select().single()
        if (me) throw me

        for (const [ii, item] of meal.items.entries()) {
          if (!item.food_name.trim()) continue
          const { error: ie } = await supabase.from('meal_items').insert({
            meal_id: md.id, food_name: item.food_name,
            quantity_g: item.quantity_g ? parseFloat(item.quantity_g) : null,
            unit: item.unit || 'g', order_index: ii,
          })
          if (ie) throw ie
        }
      }
      navigate('/trainer/diets')
    } catch (err: any) {
      alert(err?.message ?? 'Erro ao salvar.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white flex-1">{dietId ? 'Editar Dieta' : 'Nova Dieta'}</h1>
        <Btn onClick={save} disabled={saving}>
          <Save size={16} /> {saving ? 'Salvando...' : 'Salvar'}
        </Btn>
      </div>

      {/* Diet meta */}
      <Card className="p-4 space-y-3">
        <Input label="Nome do plano" value={dietName} onChange={e => setDietName(e.target.value)} placeholder="Ex: Plano de Cutting — Fase 1" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Total kcal" type="number" value={totalKcal} onChange={e => setTotalKcal(e.target.value)} placeholder="2000" />
          <Input label="Proteína (g)" type="number" value={proteinG} onChange={e => setProteinG(e.target.value)} placeholder="150" />
          <Input label="Carbs (g)" type="number" value={carbsG} onChange={e => setCarbsG(e.target.value)} placeholder="200" />
          <Input label="Gordura (g)" type="number" value={fatG} onChange={e => setFatG(e.target.value)} placeholder="60" />
        </div>
        <Textarea label="Notas gerais" value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Observações, restrições, substituições..." />
      </Card>

      {/* Meals */}
      {meals.map((meal, mi) => (
        <Card key={meal.id} className="overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card2">
            <select
              value={meal.meal_type}
              onChange={e => updateMeal(meal.id, 'meal_type', e.target.value)}
              className="bg-transparent text-sm font-bold text-white outline-none"
            >
              {Object.entries(MEAL_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={() => setCollapsed(c => ({ ...c, [meal.id]: !c[meal.id] }))} className="text-muted hover:text-white">
                {collapsed[meal.id] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              </button>
              <button onClick={() => removeMeal(meal.id)} className="text-muted hover:text-danger">
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          {!collapsed[meal.id] && (
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <Input label="Nome" value={meal.name} onChange={e => updateMeal(meal.id, 'name', e.target.value)} placeholder={MEAL_LABELS[meal.meal_type]} />
                <Input label="Horário" type="time" value={meal.scheduled_time} onChange={e => updateMeal(meal.id, 'scheduled_time', e.target.value)} />
                <Input label="Limite" type="time" value={meal.deadline_time} onChange={e => updateMeal(meal.id, 'deadline_time', e.target.value)} />
              </div>
              <Input label="Kcal" type="number" value={meal.kcal} onChange={e => updateMeal(meal.id, 'kcal', e.target.value)} placeholder="400" />

              {/* Items */}
              <div className="space-y-2">
                {meal.items.map((item, ii) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <span className="text-xs text-muted w-5">{ii + 1}.</span>
                    <input value={item.food_name} onChange={e => updateItem(meal.id, item.id, 'food_name', e.target.value)}
                      className="flex-1 bg-[#1a1a1a] border border-border rounded-lg px-2 py-1.5 text-xs text-white outline-none" placeholder="Alimento" />
                    <input value={item.quantity_g} onChange={e => updateItem(meal.id, item.id, 'quantity_g', e.target.value)}
                      className="w-16 bg-[#1a1a1a] border border-border rounded-lg px-2 py-1.5 text-xs text-white outline-none" placeholder="Qtd" type="number" />
                    <select value={item.unit} onChange={e => updateItem(meal.id, item.id, 'unit', e.target.value)}
                      className="bg-[#1a1a1a] border border-border rounded-lg px-2 py-1.5 text-xs text-white outline-none">
                      {['g', 'ml', 'unid', 'colher', 'xícara', 'fatia', 'porção'].map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                    <button onClick={() => removeItem(meal.id, item.id)} className="text-muted hover:text-danger transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button onClick={() => addItem(meal.id)} className="flex items-center gap-2 text-xs text-accent font-bold hover:text-accent/80 transition-colors">
                  <Plus size={14} /> Adicionar alimento
                </button>
              </div>
            </div>
          )}
        </Card>
      ))}

      <button
        onClick={addMeal}
        className="flex items-center gap-2 w-full border-2 border-dashed border-border rounded-2xl p-4 text-sm text-muted font-bold hover:border-accent/40 hover:text-accent transition-all justify-center"
      >
        <Plus size={18} /> Adicionar refeição
      </button>
    </div>
  )
}
