import React, { useCallback, useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getNotifications, markAllRead as markAllReadApi } from '../../api/notifications'
import { PageLoader, EmptyState, Btn } from '../../components/ui'

export default function StudentNotifications() {
  const { userId } = useAuth()
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)

  const load = useCallback(async () => {
    if (!userId) return
    const data = await getNotifications(userId)
    setNotifications(data)
  }, [userId])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function handleMarkAll() {
    if (!userId) return
    setMarking(true)
    try {
      await markAllReadApi(userId)
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } finally { setMarking(false) }
  }

  const unread = notifications.filter(n => !n.read).length

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Notificações</h1>
          {unread > 0 && <p className="text-sm text-muted">{unread} não lida{unread !== 1 ? 's' : ''}</p>}
        </div>
        {unread > 0 && (
          <Btn size="sm" variant="secondary" onClick={handleMarkAll} disabled={marking}>
            <CheckCheck size={14} /> Marcar todas
          </Btn>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={<Bell size={48} />} title="Nenhuma notificação" desc="Você está em dia!" />
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id} className={`bg-card border rounded-2xl p-4 transition-all ${n.read ? 'border-border' : 'border-accent/30 bg-accent/5'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold ${n.read ? 'text-white' : 'text-accent'}`}>{n.title}</p>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">{n.body}</p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-1.5" />}
              </div>
              <p className="text-[10px] text-muted mt-2">
                {new Date(n.created_at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
