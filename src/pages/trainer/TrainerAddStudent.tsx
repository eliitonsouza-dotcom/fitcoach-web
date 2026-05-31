import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { Input, Btn, Card } from '../../components/ui'

export default function TrainerAddStudent() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', name: '', phone: '', goal: '', weight_kg: '', height_cm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(prev => ({ ...prev, [k]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.email.trim() || !form.name.trim()) {
      setError('Email e nome são obrigatórios.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data: trainer } = await supabase.from('trainers').select('id').eq('user_id', user!.id).maybeSingle()
      if (!trainer) throw new Error('Trainer não encontrado.')

      // 1. Check if user exists in users table
      const { data: existingUser } = await supabase
        .from('users').select('id').eq('email', form.email.trim().toLowerCase()).maybeSingle()

      let userId: string
      if (existingUser) {
        userId = existingUser.id
      } else {
        // Invite via supabase admin or use a temporary password flow
        const { data: authData, error: authErr } = await supabase.auth.admin
          ? { data: null, error: new Error('use service key') }
          : { data: null, error: new Error('use service key') }

        // Fallback: create user record directly if already exists
        throw new Error('O aluno precisa criar conta primeiro, depois você pode vinculá-lo.')
      }

      // Check if already a student of this trainer
      const { data: existing } = await supabase
        .from('students').select('id').eq('user_id', userId).eq('trainer_id', trainer.id).maybeSingle()
      if (existing) throw new Error('Este usuário já é seu aluno.')

      const { error: sErr } = await supabase.from('students').insert({
        user_id: userId,
        trainer_id: trainer.id,
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        goal: form.goal.trim() || null,
        weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
        height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
        active: true,
        start_date: new Date().toISOString().split('T')[0],
        current_streak: 0,
        total_workouts: 0,
      })
      if (sErr) throw sErr

      setSuccess(true)
      setTimeout(() => navigate('/trainer/students'), 1500)
    } catch (err: any) {
      setError(err?.message ?? 'Erro ao adicionar aluno.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-lg space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white">Adicionar Aluno</h1>
      </div>

      {success ? (
        <Card className="p-6 text-center">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-white font-bold">Aluno adicionado com sucesso!</p>
          <p className="text-muted text-sm mt-1">Redirecionando...</p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Card className="p-5 space-y-4">
            <p className="text-xs text-muted font-semibold uppercase tracking-wide">Dados do aluno</p>
            <Input label="Email *" type="email" value={form.email} onChange={set('email')} placeholder="aluno@email.com" />
            <Input label="Nome completo *" value={form.name} onChange={set('name')} placeholder="Nome do aluno" />
            <Input label="Telefone" value={form.phone} onChange={set('phone')} placeholder="(00) 00000-0000" />
            <Input label="Objetivo" value={form.goal} onChange={set('goal')} placeholder="Ex: Perder peso, ganhar massa..." />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Peso (kg)" type="number" value={form.weight_kg} onChange={set('weight_kg')} placeholder="70" />
              <Input label="Altura (cm)" type="number" value={form.height_cm} onChange={set('height_cm')} placeholder="175" />
            </div>
          </Card>

          <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 text-sm text-accent">
            <strong>Importante:</strong> O aluno precisa ter uma conta criada no sistema com o mesmo email informado.
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/30 rounded-xl p-3 text-sm text-danger">{error}</div>
          )}

          <Btn type="submit" disabled={loading} className="w-full justify-center" size="lg">
            <UserPlus size={18} />
            {loading ? 'Adicionando...' : 'Adicionar aluno'}
          </Btn>
        </form>
      )}
    </div>
  )
}
