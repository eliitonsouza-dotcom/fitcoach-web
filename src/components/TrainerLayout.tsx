import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Users, Dumbbell, UtensilsCrossed, User, LogOut,
  ChevronLeft, ChevronRight, Menu, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const nav = [
  { to: '/trainer/home',      icon: Home,           label: 'Início' },
  { to: '/trainer/students',  icon: Users,          label: 'Alunos' },
  { to: '/trainer/workouts',  icon: Dumbbell,       label: 'Treinos' },
  { to: '/trainer/diets',     icon: UtensilsCrossed, label: 'Dietas' },
  { to: '/trainer/profile',   icon: User,           label: 'Perfil' },
]

export default function TrainerLayout() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-accent/15 text-accent border border-accent/30'
        : 'text-muted hover:text-white hover:bg-white/5'
    }`

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-2 px-3 py-5 border-b border-border ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center flex-shrink-0">
          <Dumbbell size={18} className="text-accent" />
        </div>
        {!collapsed && (
          <div className="flex items-center gap-1 overflow-hidden">
            <span className="text-white font-black text-lg tracking-tight">FIT</span>
            <span className="text-accent font-black text-lg tracking-tight">COACH</span>
            <span className="text-[10px] font-black bg-accent text-black rounded px-1 py-0.5 ml-1">PRO</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={linkClass} onClick={() => setMobileOpen(false)}>
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="px-2 py-3 border-t border-border space-y-1">
        {user?.avatar_url && !collapsed ? (
          <div className="flex items-center gap-2 px-3 py-2">
            <img src={user.avatar_url} className="w-7 h-7 rounded-full" alt="" />
            <span className="text-xs text-muted truncate">{user.name}</span>
          </div>
        ) : null}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-muted hover:text-danger hover:bg-danger/10 transition-all"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>Sair</span>}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      {/* Desktop sidebar */}
      <aside className={`hidden md:flex flex-col bg-card border-r border-border transition-all duration-200 flex-shrink-0 ${collapsed ? 'w-[60px]' : 'w-56'}`}>
        {sidebarContent}
        <button
          onClick={() => setCollapsed(v => !v)}
          className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-full bg-card border border-border rounded-r-lg p-1 text-muted hover:text-white transition-all z-10"
          style={{ marginLeft: collapsed ? 60 : 224 }}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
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
            <span className="text-accent font-black">COACH</span>
          </div>
          <div className="w-6" />
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
