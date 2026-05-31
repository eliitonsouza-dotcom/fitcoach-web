import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserPlus, Search, ChevronRight, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { PageLoader, Avatar, EmptyState, Btn } from '../../components/ui'
import type { Student, User } from '../../types'

type StudentWithUser = Student & { user: User }

export default function TrainerDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [students, setStudents] = useState<StudentWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showInactive, setShowInactive] = useState(false)

  const load = useCallback(async () => {
    if (!user?.id) return
    const { data: trainer } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
    if (!trainer) return

    const query = supabase
      .from('students')
      .select('*, user:users(id, name, email, avatar_url)')
      .eq('trainer_id', trainer.id)
      .order('name', { ascending: true })

    if (!showInactive) query.eq('active', true)

    const { data, error } = await query
    if (error) throw error
    setStudents((data ?? []) as StudentWithUser[])
  }, [user?.id, showInactive])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.user?.email?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Alunos</h1>
          <p className="text-sm text-muted">{students.length} aluno{students.length !== 1 ? 's' : ''}</p>
        </div>
        <Btn onClick={() => navigate('/trainer/students/add')}>
          <UserPlus size={16} /> Adicionar
        </Btn>
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2 bg-card border border-border rounded-xl px-3">
          <Search size={16} className="text-muted flex-shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar alunos..."
            className="flex-1 bg-transparent py-2.5 text-sm text-white placeholder-muted outline-none"
          />
        </div>
        <button
          onClick={() => setShowInactive(v => !v)}
          className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${showInactive ? 'bg-accent/15 border-accent/30 text-accent' : 'bg-card border-border text-muted'}`}
        >
          {showInactive ? 'Todos' : 'Ativos'}
        </button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users size={40} />}
          title={search ? 'Nenhum aluno encontrado' : 'Nenhum aluno ainda'}
          desc={search ? 'Tente outra busca.' : 'Adicione seu primeiro aluno para começar.'}
        />
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {filtered.map((s, i) => (
            <button
              key={s.id}
              onClick={() => navigate(`/trainer/students/${s.id}`)}
              className={`flex items-center gap-3 w-full px-4 py-3 hover:bg-white/5 transition-colors ${i !== filtered.length - 1 ? 'border-b border-border' : ''}`}
            >
              <Avatar url={s.user?.avatar_url} name={s.name} size={10} />
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-white truncate">{s.name}</p>
                  {!s.active && (
                    <span className="text-[10px] bg-danger/15 text-danger border border-danger/30 rounded-full px-2 py-0.5 font-bold">Inativo</span>
                  )}
                </div>
                <p className="text-xs text-muted">{s.user?.email}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs text-muted">{s.current_streak} dias</span>
                <ChevronRight size={16} className="text-muted" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
