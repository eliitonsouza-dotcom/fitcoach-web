import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dumbbell, Mail, Lock, Eye, EyeOff, Zap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const { signIn, role } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Preencha email e senha.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await signIn(email.trim().toLowerCase(), password)
    } catch (err: any) {
      setError(err?.message ?? 'Verifique suas credenciais.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Glow bg */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-accent/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[300px] rounded-full bg-accent/5 blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Logo area */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-accent/15 border-2 border-accent/30 flex items-center justify-center mb-4 glow-orange-sm">
            <Dumbbell size={28} className="text-accent" />
          </div>
          <div className="flex items-start gap-0.5 mb-1">
            <span className="text-5xl font-black text-white tracking-tight">FIT</span>
            <span className="text-5xl font-black text-accent tracking-tight">COACH</span>
            <span className="text-xs font-black bg-accent text-black rounded px-1.5 py-0.5 mt-2 ml-1">PRO</span>
          </div>
          <p className="text-xs text-muted tracking-[0.2em] uppercase font-semibold">Treine. Evolua. Supere.</p>

          <div className="flex items-center gap-2 mt-4">
            {['Treinos', 'Nutrição', 'Progresso'].map(t => (
              <div key={t} className="flex items-center gap-1.5 bg-accent/10 border border-accent/25 rounded-full px-3 py-1">
                <Dumbbell size={11} className="text-accent" />
                <span className="text-[11px] text-accent font-bold">{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form card */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-2xl">
          <h2 className="text-base font-bold text-white text-center mb-5 tracking-wide">Entrar na conta</h2>

          <form onSubmit={handleLogin} className="space-y-3">
            {/* Email */}
            <div className="flex items-center gap-2 bg-[#1a1a1a] border border-border rounded-2xl px-3">
              <Mail size={16} className="text-muted flex-shrink-0" />
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                autoComplete="email"
                className="flex-1 bg-transparent py-3.5 text-sm text-white placeholder-muted outline-none"
              />
            </div>

            {/* Password */}
            <div className="flex items-center gap-2 bg-[#1a1a1a] border border-border rounded-2xl px-3">
              <Lock size={16} className="text-muted flex-shrink-0" />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Senha"
                autoComplete="current-password"
                className="flex-1 bg-transparent py-3.5 text-sm text-white placeholder-muted outline-none"
              />
              <button type="button" onClick={() => setShowPw(v => !v)} className="text-muted hover:text-white transition-colors">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && (
              <div className="bg-danger/10 border border-danger/30 rounded-xl px-3 py-2 text-xs text-danger">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-black font-black text-sm rounded-2xl py-4 flex items-center justify-center gap-2 hover:bg-accent/90 active:scale-95 transition-all disabled:opacity-55 mt-2 glow-orange-sm"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-black/30 border-t-black" />
              ) : (
                <>
                  <Zap size={16} />
                  Entrar agora
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[10px] text-dimmed mt-6">Criado por Flip Digital</p>
      </div>
    </div>
  )
}
