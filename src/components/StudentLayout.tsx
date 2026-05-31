import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  Dumbbell, UtensilsCrossed, Flame, MessageCircle, User,
  LogOut, Menu, Bell,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const nav = [
  { to: '/student/workout',      icon: Dumbbell,         label: 'Treino' },
  { to: '/student/diet',         icon: UtensilsCrossed,  label: 'Dieta' },
  { to: '/student/community',    icon: Flame,            label: 'Comunidade' },
  { to: '/student/chat',         icon: MessageCircle,    label: 'Chat' },
  { to: '/student/profile',      icon: User,             label: 'Perfil' },
]

export default function StudentLayout() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-blue/15 text-blue border border-blue/30'
        : 'text-muted hover:text-white hover:bg-white/5'
    }`

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex flex-col items-center gap-1 px-3 py-2 text-xs font-semibold transition-all ${
      isActive ? 'text-blue' : 'text-muted'
    }`

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-5 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-blue/15 border border-blue/30 flex items-center justify-center flex-shrink-0">
          <Dumbbell size={18} className="text-blue" />
        </div>
        <div className="flex items-center gap-1 overflow-hidden">
          <span className="text-white font-black text-lg tracking-tight">FIT</span>
          <span className="text-blue font-black text-lg tracking-tight">COACH</span>
          <span className="text-[10px] font-black bg-blue text-black rounded px-1 py-0.5 ml-1">PRO</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={linkClass} onClick={() => setMobileOpen(false)}>
            <Icon size={18} className="flex-shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
        <NavLink to="/student/notifications" className={linkClass} onClick={() => setMobileOpen(false)}>
          <Bell size={18} className="flex-shrink-0" />
          <span>Notificações</span>
        </NavLink>
        <NavLink to="/student/progress" className={linkClass} onClick={() => setMobileOpen(false)}>
          <Dumbbell size={18} className="flex-shrink-0" />
          <span>Progresso</span>
        </NavLink>
      </nav>

      {/* User + logout */}
      <div className="px-2 py-3 border-t border-border space-y-1">
        {user?.avatar_url && (
          <div className="flex items-center gap-2 px-3 py-2">
            <img src={user.avatar_url} className="w-7 h-7 rounded-full" alt="" />
            <span className="text-xs text-muted truncate">{user.name}</span>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-muted hover:text-danger hover:bg-danger/10 transition-all"
        >
          <LogOut size={18} />
          <span>Sair</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col bg-card border-r border-border w-56 flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 bg-card border-r border-border flex flex-col">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-card border-b border-border">
          <button onClick={() => setMobileOpen(true)} className="text-muted hover:text-white">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-1">
            <span className="text-white font-black">FIT</span>
            <span className="text-blue font-black">COACH</span>
          </div>
          <NavLink to="/student/notifications" className="text-muted hover:text-white">
            <Bell size={22} />
          </NavLink>
        </header>

        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <Outlet />
        </main>

        {/* Mobile bottom tabs */}
        <nav className="md:hidden flex items-center bg-card border-t border-border fixed bottom-0 left-0 right-0 z-10">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={mobileLinkClass} style={{ flex: 1 }}>
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
