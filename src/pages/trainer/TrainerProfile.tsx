import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, User, Save, Camera } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { Input, Textarea, Btn, Card, Avatar, PageLoader } from '../../components/ui'

export default function TrainerProfile() {
  const { user, signOut, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [trainer, setTrainer] = useState<any>(null)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [cref, setCref] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!user?.id) return
    const { data } = await supabase.from('trainers').select('*').eq('user_id', user.id).maybeSingle()
    setTrainer(data)
    setName(user.name ?? '')
    setBio(data?.bio ?? '')
    setSpecialty(data?.specialty ?? '')
    setCref(data?.cref ?? '')
  }, [user?.id, user?.name])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function save() {
    if (!user?.id) return
    setSaving(true)
    try {
      await supabase.from('users').update({ name }).eq('id', user.id)
      if (trainer) {
        await supabase.from('trainers').update({ bio: bio || null, specialty: specialty || null, cref: cref || null }).eq('id', trainer.id)
      }
      await refreshUser()
    } finally {
      setSaving(false) }
  }

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-5 max-w-lg">
      <h1 className="text-xl font-black text-white">Meu Perfil</h1>

      {/* Avatar */}
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          <Avatar url={user?.avatar_url} name={user?.name} size={20} />
        </div>
        <p className="text-sm text-muted">Personal Trainer</p>
      </div>

      <Card className="p-4 space-y-4">
        <p className="text-xs text-muted font-semibold uppercase tracking-wide">Informações pessoais</p>
        <Input label="Nome" value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" />
        <Input label="Email" value={user?.email ?? ''} disabled className="opacity-60 cursor-not-allowed" />
        <Input label="CREF" value={cref} onChange={e => setCref(e.target.value)} placeholder="CREF 12345-G/SP" />
        <Input label="Especialidade" value={specialty} onChange={e => setSpecialty(e.target.value)} placeholder="Ex: Hipertrofia, Emagrecimento..." />
        <Textarea label="Bio" value={bio} onChange={e => setBio(e.target.value)} rows={4} placeholder="Conte um pouco sobre você..." />
      </Card>

      <Btn onClick={save} disabled={saving} className="w-full justify-center" size="lg">
        <Save size={18} /> {saving ? 'Salvando...' : 'Salvar alterações'}
      </Btn>

      <button
        onClick={handleSignOut}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-danger/30 text-danger text-sm font-bold hover:bg-danger/10 transition-all"
      >
        <LogOut size={18} /> Sair da conta
      </button>
    </div>
  )
}
