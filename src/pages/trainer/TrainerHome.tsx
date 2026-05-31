import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Dumbbell, UtensilsCrossed, TrendingUp, ChevronRight, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { PageHeader, StatCard, Card, Avatar, PageLoader } from '../../components/ui'

export default function TrainerHome() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({ students: 0, workouts: 0, diets: 0 })
  const [recentStudents, setRecentStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    if (!user?.id) return
    const { data: trainer } = await supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle()
    if (!trainer) return

    const [studentsRes, workoutsRes, dietsRes] = await Promise.all([
      supabase.from('students').select('id, name, created_at, user:users(avatar_url)', { count: 'exact' })
        .eq('trainer_id', trainer.id).eq('active', true).order('created_at', { ascending: false }).limit(3),
      supabase.from('workouts').select('id', { count: 'exact' }).eq('trainer_id', trainer.id),
      supabase.from('diets').select('id', { count: 'exact' }).eq('trainer_id', trainer.id),
    ])

    setStats({ students: studentsRes.count ?? 0, workouts: workoutsRes.count ?? 0, diets: dietsRes.count ?? 0 })
    setRecentStudents(studentsRes.data ?? [])
  }, [user?.id])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function onRefresh() {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">{greeting},</p>
          <h1 className="text-2xl font-black text-white mt-0.5">{user?.name?.split(' ')[0]} 💪</h1>
          <p className="text-xs text-muted mt-1">Seu painel de treinos</p>
        </div>
        <button onClick={onRefresh} disabled={refreshing} className="text-muted hover:text-white transition-colors">
          <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Alunos" value={stats.students} accent />
        <StatCard label="Treinos" value={stats.workouts} />
        <StatCard label="Dietas" value={stats.diets} />
      </div>

      {/* Quick actions */}
      <div>
        <p className="text-xs text-muted font-semibold uppercase tracking-wide mb-3">Acesso rápido</p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Users, label: 'Ver Alunos', to: '/trainer/students', accent: false },
            { icon: Dumbbell, label: 'Meus Treinos', to: '/trainer/workouts', accent: false },
            { icon: UtensilsCrossed, label: 'Minhas Dietas', to: '/trainer/diets', accent: false },
            { icon: TrendingUp, label: 'Adicionar Aluno', to: '/trainer/students/add', accent: true },
          ].map(({ icon: Icon, label, to, accent }) => (
            <button
              key={to}
              onClick={() => navigate(to)}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all hover:scale-[1.02] active:scale-95 text-left ${
                accent
                  ? 'bg-accent/10 border-accent/30 text-accent'
                  : 'bg-card border-border text-white hover:border-accent/20'
              }`}
            >
              <Icon size={20} />
              <span className="text-sm font-bold">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent students */}
      {recentStudents.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted font-semibold uppercase tracking-wide">Alunos recentes</p>
            <button onClick={() => navigate('/trainer/students')} className="text-xs text-accent font-semibold flex items-center gap-1">
              Ver todos <ChevronRight size={14} />
            </button>
          </div>
          <Card>
            {recentStudents.map((s, i) => (
              <button
                key={s.id}
                onClick={() => navigate(`/trainer/students/${s.id}`)}
                className={`flex items-center gap-3 w-full px-4 py-3 hover:bg-white/5 transition-colors ${i !== recentStudents.length - 1 ? 'border-b border-border' : ''}`}
              >
                <Avatar url={s.user?.avatar_url} name={s.name} size={9} />
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-bold text-white truncate">{s.name}</p>
                  <p className="text-xs text-muted">
                    Desde {new Date(s.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <ChevronRight size={16} className="text-muted" />
              </button>
            ))}
          </Card>
        </div>
      )}
    </div>
  )
}
