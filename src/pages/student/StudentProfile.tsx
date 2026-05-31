import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, TrendingUp, Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getStudentByUserId } from '../../api/students'
import { Input, Btn, Card, Avatar, PageLoader, StatCard } from '../../components/ui'

export default function StudentProfile() {
  const { user, signOut, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [student, setStudent] = useState<any>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!user?.id) return
    const s = await getStudentByUserId(user.id)
    setStudent(s)
    setName(user.name ?? '')
    setPhone(s?.phone ?? '')
    setGoal(s?.goal ?? '')
  }, [user?.id, user?.name])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function save() {
    if (!user?.id || !student?.id) return
    setSaving(true)
    try {
      await supabase.from('users').update({ name }).eq('id', user.id)
      await supabase.from('students').update({ phone: phone || null, goal: goal || null }).eq('id', student.id)
      await refreshUser()
    } finally { setSaving(false) }
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5 max-w-lg">
      <h1 className="text-xl font-black text-white">Meu Perfil</h1>

      {/* Avatar + stats */}
      <div className="flex flex-col items-center gap-3">
        <Avatar url={user?.avatar_url} name={user?.name} size={20} />
        <div className="text-center">
          <p className="text-lg font-black text-white">{user?.name}</p>
          <p className="text-sm text-muted">{user?.email}</p>
        </div>
      </div>

      {student && (
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Streak" value={`${student.current_streak}d`} accent />
          <StatCard label="Treinos" value={student.total_workouts} />
          <StatCard label="Desde" value={new Date(student.start_date).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })} />
        </div>
      )}

      <Card className="p-4 space-y-4">
        <p className="text-xs text-muted font-semibold uppercase tracking-wide">Minhas informações</p>
        <Input label="Nome" value={name} onChange={e => setName(e.target.value)} />
        <Input label="Email" value={user?.email ?? ''} disabled className="opacity-60 cursor-not-allowed" />
        <Input label="Telefone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="(00) 00000-0000" />
        <Input label="Objetivo" value={goal} onChange={e => setGoal(e.target.value)} placeholder="Ex: Perder peso, ganhar massa..." />
        {student && (
          <div className="grid grid-cols-2 gap-3">
            <div className="text-sm">
              <p className="text-xs text-muted">Peso</p>
              <p className="font-bold text-white">{student.weight_kg ? `${student.weight_kg} kg` : '—'}</p>
            </div>
            <div className="text-sm">
              <p className="text-xs text-muted">Altura</p>
              <p className="font-bold text-white">{student.height_cm ? `${student.height_cm} cm` : '—'}</p>
            </div>
          </div>
        )}
      </Card>

      <Btn onClick={() => navigate('/student/progress')} variant="secondary" className="w-full justify-center" size="lg">
        <TrendingUp size={18} /> Ver Progresso
      </Btn>

      <Btn onClick={save} disabled={saving} className="w-full justify-center" size="lg">
        <Save size={18} /> {saving ? 'Salvando...' : 'Salvar'}
      </Btn>

      <button onClick={async () => { await signOut(); navigate('/login') }}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-danger/30 text-danger text-sm font-bold hover:bg-danger/10 transition-all">
        <LogOut size={18} /> Sair
      </button>
    </div>
  )
}
