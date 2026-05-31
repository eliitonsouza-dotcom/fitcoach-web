import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, TrendingUp, Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getStudentByUserId } from '../../api/students'
import { getMeasurements, addMeasurement } from '../../api/measurements'
import { PageLoader, Card, StatCard, Btn, Input, Textarea } from '../../components/ui'
import type { BodyMeasurement } from '../../types'

export default function StudentProgress() {
  const { userId } = useAuth()
  const navigate = useNavigate()
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([])
  const [studentId, setStudentId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ weight_kg: '', body_fat_pct: '', waist_cm: '', chest_cm: '', arm_cm: '', thigh_cm: '', hip_cm: '', notes: '' })

  function setF(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [k]: e.target.value }))
  }

  const load = useCallback(async () => {
    if (!userId) return
    const student = await getStudentByUserId(userId)
    if (!student) return
    setStudentId(student.id)
    const data = await getMeasurements(student.id)
    setMeasurements(data)
  }, [userId])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!studentId) return
    setSaving(true)
    try {
      const m = await addMeasurement({
        studentId,
        weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
        body_fat_pct: form.body_fat_pct ? parseFloat(form.body_fat_pct) : null,
        waist_cm: form.waist_cm ? parseFloat(form.waist_cm) : null,
        chest_cm: form.chest_cm ? parseFloat(form.chest_cm) : null,
        arm_cm: form.arm_cm ? parseFloat(form.arm_cm) : null,
        thigh_cm: form.thigh_cm ? parseFloat(form.thigh_cm) : null,
        hip_cm: form.hip_cm ? parseFloat(form.hip_cm) : null,
        notes: form.notes || null,
        measured_at: new Date().toISOString(),
      })
      setMeasurements(p => [m, ...p])
      setShowForm(false)
      setForm({ weight_kg: '', body_fat_pct: '', waist_cm: '', chest_cm: '', arm_cm: '', thigh_cm: '', hip_cm: '', notes: '' })
    } finally { setSaving(false) }
  }

  const latest = measurements[0]

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5 max-w-lg">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white flex-1">Meu Progresso</h1>
        <Btn size="sm" onClick={() => setShowForm(v => !v)}>
          <Plus size={14} /> Nova medida
        </Btn>
      </div>

      {/* Latest stats */}
      {latest && (
        <div>
          <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-3">Última medição</p>
          <div className="grid grid-cols-3 gap-3">
            {latest.weight_kg && <StatCard label="Peso" value={`${latest.weight_kg}kg`} accent />}
            {latest.body_fat_pct && <StatCard label="% Gordura" value={`${latest.body_fat_pct}%`} />}
            {latest.waist_cm && <StatCard label="Cintura" value={`${latest.waist_cm}cm`} />}
          </div>
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <Card className="p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-xs text-muted font-semibold uppercase tracking-wide">Nova medição</p>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Peso (kg)" type="number" step="0.1" value={form.weight_kg} onChange={setF('weight_kg')} placeholder="70.5" />
              <Input label="% Gordura" type="number" step="0.1" value={form.body_fat_pct} onChange={setF('body_fat_pct')} placeholder="15.0" />
              <Input label="Cintura (cm)" type="number" step="0.1" value={form.waist_cm} onChange={setF('waist_cm')} placeholder="80" />
              <Input label="Peito (cm)" type="number" step="0.1" value={form.chest_cm} onChange={setF('chest_cm')} placeholder="100" />
              <Input label="Braço (cm)" type="number" step="0.1" value={form.arm_cm} onChange={setF('arm_cm')} placeholder="35" />
              <Input label="Coxa (cm)" type="number" step="0.1" value={form.thigh_cm} onChange={setF('thigh_cm')} placeholder="55" />
              <Input label="Quadril (cm)" type="number" step="0.1" value={form.hip_cm} onChange={setF('hip_cm')} placeholder="95" />
            </div>
            <Textarea label="Observações" value={form.notes} onChange={setF('notes')} rows={2} placeholder="Como você está se sentindo..." />
            <div className="flex gap-2">
              <Btn type="submit" disabled={saving} className="flex-1 justify-center">
                {saving ? 'Salvando...' : 'Salvar medição'}
              </Btn>
              <Btn type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Btn>
            </div>
          </form>
        </Card>
      )}

      {/* History */}
      <div>
        <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-3">Histórico</p>
        {measurements.length === 0 ? (
          <Card className="px-4 py-8 text-center text-muted text-sm">Nenhuma medição registrada ainda.</Card>
        ) : (
          <div className="space-y-3">
            {measurements.map(m => (
              <Card key={m.id} className="p-4">
                <p className="text-xs text-muted mb-2">{new Date(m.measured_at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {m.weight_kg && <div><span className="text-muted">Peso:</span> <span className="font-bold text-white">{m.weight_kg}kg</span></div>}
                  {m.body_fat_pct && <div><span className="text-muted">Gorura:</span> <span className="font-bold text-white">{m.body_fat_pct}%</span></div>}
                  {m.waist_cm && <div><span className="text-muted">Cintura:</span> <span className="font-bold text-white">{m.waist_cm}cm</span></div>}
                  {m.arm_cm && <div><span className="text-muted">Braço:</span> <span className="font-bold text-white">{m.arm_cm}cm</span></div>}
                  {m.thigh_cm && <div><span className="text-muted">Coxa:</span> <span className="font-bold text-white">{m.thigh_cm}cm</span></div>}
                  {m.hip_cm && <div><span className="text-muted">Quadril:</span> <span className="font-bold text-white">{m.hip_cm}cm</span></div>}
                </div>
                {m.notes && <p className="text-xs text-muted mt-2 italic">{m.notes}</p>}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
