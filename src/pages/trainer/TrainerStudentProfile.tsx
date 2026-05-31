import React, { useCallback, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, MessageCircle, Dumbbell, UtensilsCrossed,
  FileText, ChevronRight, Trash2, Save, Calendar, Target,
  TrendingUp, Clock, Activity,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import {
  getStudentById, getAccessStats, upsertTrainerNote, getTrainerNote, deactivateStudent,
} from '../../api/students'
import {
  getStudentWorkoutPrescriptions, getStudentDietPrescription,
  deactivateWorkoutPrescription, deactivateDietPrescription,
} from '../../api/workouts'
import { getMealComplianceRate } from '../../api/diets'
import { PageLoader, Card, Avatar, Btn, Badge, Input, Textarea, StatCard } from '../../components/ui'
import type { Student, TrainerNote } from '../../types'

const WEEKDAY: Record<string, string> = { mon:'Seg', tue:'Ter', wed:'Qua', thu:'Qui', fri:'Sex', sat:'Sáb', sun:'Dom' }

export default function TrainerStudentProfile() {
  const { studentId } = useParams<{ studentId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [student, setStudent] = useState<Student | null>(null)
  const [userInfo, setUserInfo] = useState<any>(null)
  const [note, setNote] = useState<TrainerNote | null>(null)
  const [noteText, setNoteText] = useState('')
  const [stats, setStats] = useState({ totalDays: 0, lastAccess: null as string | null, accessThisWeek: 0, accessThisMonth: 0 })
  const [compliance, setCompliance] = useState(0)
  const [trainerId, setTrainerId] = useState<string | null>(null)
  const [workoutPrescriptions, setWorkoutPrescriptions] = useState<any[]>([])
  const [dietPrescription, setDietPrescription] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingNote, setSavingNote] = useState(false)
  const [activeTab, setActiveTab] = useState<'info' | 'prescriptions' | 'notes'>('info')

  const load = useCallback(async () => {
    if (!studentId || !user?.id) return
    const [trainerRes, studentRes] = await Promise.all([
      supabase.from('trainers').select('id').eq('user_id', user.id).maybeSingle(),
      getStudentById(studentId),
    ])
    const tid = trainerRes.data?.id ?? null
    setTrainerId(tid)
    setStudent(studentRes)

    const { data: uInfo } = await supabase.from('users').select('name, email, avatar_url').eq('id', studentRes?.user_id ?? '').maybeSingle()
    setUserInfo(uInfo)

    if (tid && studentRes) {
      const [accessS, noteR, wpR, dpR, compR] = await Promise.all([
        getAccessStats(studentId),
        getTrainerNote(tid, studentId),
        getStudentWorkoutPrescriptions(studentId),
        getStudentDietPrescription(studentId),
        getMealComplianceRate(studentId, 7),
      ])
      setStats(accessS)
      setNote(noteR)
      setNoteText(noteR?.content ?? '')
      setWorkoutPrescriptions(wpR)
      setDietPrescription(dpR)
      setCompliance(compR)
    }
  }, [studentId, user?.id])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function saveNote() {
    if (!trainerId || !studentId) return
    setSavingNote(true)
    try {
      const saved = await upsertTrainerNote({ trainerId, studentId, content: noteText })
      setNote(saved)
    } finally { setSavingNote(false) }
  }

  async function removeWorkoutPrescription(prescriptionId: string) {
    if (!confirm('Remover prescrição de treino?')) return
    await deactivateWorkoutPrescription(prescriptionId)
    setWorkoutPrescriptions(p => p.filter(x => x.prescriptionId !== prescriptionId))
  }

  async function removeDietPrescription() {
    if (!dietPrescription || !confirm('Remover prescrição de dieta?')) return
    await deactivateDietPrescription(dietPrescription.prescriptionId)
    setDietPrescription(null)
  }

  if (loading) return <PageLoader />
  if (!student) return <div className="p-6 text-muted">Aluno não encontrado.</div>

  const name = userInfo?.name ?? student.name

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Avatar url={userInfo?.avatar_url} name={name} size={11} />
          <div className="min-w-0">
            <h1 className="text-lg font-black text-white truncate">{name}</h1>
            <p className="text-xs text-muted">{userInfo?.email}</p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/trainer/students/${studentId}/chat`)}
          className="p-2 bg-accent/15 border border-accent/30 rounded-xl text-accent hover:bg-accent/25 transition-all"
        >
          <MessageCircle size={18} />
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Dias" value={stats.totalDays} />
        <StatCard label="Esta semana" value={stats.accessThisWeek} />
        <StatCard label="Adesão dieta" value={`${compliance}%`} accent />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-card2 border border-border rounded-2xl p-1">
        {(['info', 'prescriptions', 'notes'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === tab ? 'bg-accent text-black' : 'text-muted hover:text-white'}`}
          >
            {tab === 'info' ? 'Info' : tab === 'prescriptions' ? 'Prescrições' : 'Notas'}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <Card className="divide-y divide-border">
          {[
            { label: 'Objetivo', value: student.goal ?? '—' },
            { label: 'Peso', value: student.weight_kg ? `${student.weight_kg} kg` : '—' },
            { label: 'Altura', value: student.height_cm ? `${student.height_cm} cm` : '—' },
            { label: 'Telefone', value: student.phone ?? '—' },
            { label: 'Início', value: new Date(student.start_date).toLocaleDateString('pt-BR') },
            { label: 'Streak', value: `${student.current_streak} dias` },
            { label: 'Total treinos', value: student.total_workouts },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-muted">{label}</span>
              <span className="text-sm font-bold text-white">{value}</span>
            </div>
          ))}
        </Card>
      )}

      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          {/* Workout prescriptions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted font-semibold uppercase tracking-wide">Treinos prescritos</p>
              <Btn size="sm" onClick={() => navigate(`/trainer/students/${studentId}/prescription`, { state: { type: 'workout' } })}>
                <Dumbbell size={14} /> Prescrever
              </Btn>
            </div>
            {workoutPrescriptions.length === 0 ? (
              <Card className="px-4 py-3 text-sm text-muted">Nenhum treino prescrito.</Card>
            ) : (
              <Card className="divide-y divide-border">
                {workoutPrescriptions.map(wp => (
                  <div key={wp.prescriptionId} className="flex items-center gap-3 px-4 py-3">
                    <Dumbbell size={16} className="text-accent flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{wp.workoutName}</p>
                      <p className="text-xs text-muted">{wp.weekdays.map((d: string) => WEEKDAY[d] ?? d).join(', ')}</p>
                    </div>
                    <button onClick={() => removeWorkoutPrescription(wp.prescriptionId)} className="text-muted hover:text-danger transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </Card>
            )}
          </div>

          {/* Diet prescription */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted font-semibold uppercase tracking-wide">Dieta prescrita</p>
              <Btn size="sm" onClick={() => navigate(`/trainer/students/${studentId}/prescription`, { state: { type: 'diet' } })}>
                <UtensilsCrossed size={14} /> Prescrever
              </Btn>
            </div>
            {!dietPrescription ? (
              <Card className="px-4 py-3 text-sm text-muted">Nenhuma dieta prescrita.</Card>
            ) : (
              <Card className="px-4 py-3 flex items-center gap-3">
                <UtensilsCrossed size={16} className="text-accent flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white">{dietPrescription.dietName}</p>
                  {dietPrescription.totalKcal && (
                    <p className="text-xs text-muted">{dietPrescription.totalKcal} kcal</p>
                  )}
                </div>
                <button onClick={removeDietPrescription} className="text-muted hover:text-danger transition-colors">
                  <Trash2 size={16} />
                </button>
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-3">
          <Textarea
            label="Anotações internas"
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            rows={8}
            placeholder="Anotações sobre o aluno (visível apenas para você)..."
          />
          <Btn onClick={saveNote} disabled={savingNote} className="w-full justify-center">
            <Save size={16} />
            {savingNote ? 'Salvando...' : 'Salvar anotação'}
          </Btn>
        </div>
      )}
    </div>
  )
}
