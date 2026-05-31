import React from 'react'

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <div className={`h-8 w-8 animate-spin rounded-full border-3 border-border border-t-accent ${className}`} />
  )
}

export function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <Spinner />
    </div>
  )
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-border rounded-2xl ${className}`}>
      {children}
    </div>
  )
}

export function Badge({ label, color = 'orange' }: { label: string; color?: 'orange' | 'blue' | 'green' | 'red' | 'muted' }) {
  const cls = {
    orange: 'bg-accent/15 text-accent border-accent/30',
    blue:   'bg-blue/15 text-blue border-blue/30',
    green:  'bg-success/15 text-success border-success/30',
    red:    'bg-danger/15 text-danger border-danger/30',
    muted:  'bg-white/5 text-muted border-border',
  }[color]
  return (
    <span className={`inline-flex items-center border text-xs font-bold px-2 py-0.5 rounded-full ${cls}`}>
      {label}
    </span>
  )
}

export function StatCard({ label, value, sub, accent = false }: {
  label: string; value: string | number; sub?: string; accent?: boolean
}) {
  return (
    <div className={`bg-card border ${accent ? 'border-accent/30' : 'border-border'} rounded-2xl p-4`}>
      <p className="text-xs text-muted font-semibold uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-black mt-1 ${accent ? 'text-accent' : 'text-white'}`}>{value}</p>
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  )
}

export function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-muted mb-3">{icon}</div>
      <p className="text-white font-bold text-lg">{title}</p>
      {desc && <p className="text-muted text-sm mt-1 max-w-xs">{desc}</p>}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: {
  title: string; subtitle?: string; action?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between px-6 py-5 border-b border-border">
      <div>
        <h1 className="text-xl font-black text-white">{title}</h1>
        {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export function Input({
  label, error, className = '', ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <div className="space-y-1">
      {label && <label className="text-xs font-semibold text-muted uppercase tracking-wide">{label}</label>}
      <input
        className={`w-full bg-[#1a1a1a] border ${error ? 'border-danger' : 'border-border'} rounded-xl px-4 py-3 text-sm text-white placeholder-muted focus:border-accent/60 transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Textarea({
  label, error, className = '', ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  return (
    <div className="space-y-1">
      {label && <label className="text-xs font-semibold text-muted uppercase tracking-wide">{label}</label>}
      <textarea
        className={`w-full bg-[#1a1a1a] border ${error ? 'border-danger' : 'border-border'} rounded-xl px-4 py-3 text-sm text-white placeholder-muted focus:border-accent/60 transition-colors resize-none ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Select({
  label, error, className = '', children, ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <div className="space-y-1">
      {label && <label className="text-xs font-semibold text-muted uppercase tracking-wide">{label}</label>}
      <select
        className={`w-full bg-[#1a1a1a] border ${error ? 'border-danger' : 'border-border'} rounded-xl px-4 py-3 text-sm text-white focus:border-accent/60 transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}

export function Btn({
  variant = 'primary', size = 'md', className = '', children, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
}) {
  const variants = {
    primary:   'bg-accent text-black font-black hover:bg-accent/90 active:scale-95',
    secondary: 'bg-card2 border border-border text-white font-semibold hover:bg-white/10',
    danger:    'bg-danger/15 border border-danger/30 text-danger font-semibold hover:bg-danger/25',
    ghost:     'text-muted hover:text-white hover:bg-white/5',
  }
  const sizes = { sm: 'px-3 py-1.5 text-xs rounded-lg', md: 'px-4 py-2.5 text-sm rounded-xl', lg: 'px-6 py-3 text-base rounded-xl' }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Avatar({ url, name, size = 8 }: { url?: string | null; name?: string; size?: number }) {
  const cls = `w-${size} h-${size} rounded-full object-cover`
  if (url) return <img src={url} className={cls} alt={name ?? ''} />
  const initials = name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() ?? '?'
  return (
    <div className={`w-${size} h-${size} rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center flex-shrink-0`}>
      <span className="text-accent font-bold text-xs">{initials}</span>
    </div>
  )
}
