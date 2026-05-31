import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Send, MessageCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getStudentByUserId } from '../../api/students'
import { getConversation, sendMessage, markMessagesRead } from '../../api/messages'
import { PageLoader, Avatar, EmptyState } from '../../components/ui'
import type { Message } from '../../types'

export default function StudentChat() {
  const { userId } = useAuth()
  const [trainerUser, setTrainerUser] = useState<any>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [noTrainer, setNoTrainer] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const channelRef = useRef<any>(null)

  const load = useCallback(async () => {
    if (!userId) return
    const student = await getStudentByUserId(userId)
    if (!student) { setNoTrainer(true); return }

    const { data: trainer } = await supabase
      .from('trainers').select('user_id, user:users(id, name, avatar_url)').eq('id', student.trainer_id).maybeSingle()
    if (!trainer) { setNoTrainer(true); return }

    setTrainerUser((trainer as any).user)
    const msgs = await getConversation(userId, (trainer as any).user.id)
    setMessages(msgs)
    await markMessagesRead(userId, (trainer as any).user.id)
  }, [userId])

  useEffect(() => {
    load().finally(() => setLoading(false))
    channelRef.current = supabase.channel(`student-chat-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
        const msg = payload.new as Message
        if (msg.sender_id === userId || msg.receiver_id === userId) {
          setMessages(prev => prev.find(m => m.id === msg.id) ? prev : [...prev, msg])
          bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
      })
      .subscribe()
    return () => { channelRef.current?.unsubscribe() }
  }, [load, userId])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'instant' }) }, [messages])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || !trainerUser || !userId) return
    setSending(true)
    try {
      const msg = await sendMessage({ senderId: userId, receiverId: trainerUser.id, content: text.trim() })
      setMessages(prev => [...prev, msg])
      setText('')
    } finally { setSending(false) }
  }

  if (loading) return <PageLoader />

  if (noTrainer) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-black text-white mb-6">Chat</h1>
        <EmptyState icon={<MessageCircle size={48} />} title="Sem personal vinculado" desc="Você ainda não tem um personal trainer vinculado." />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card flex-shrink-0">
        <Avatar url={trainerUser?.avatar_url} name={trainerUser?.name} size={9} />
        <div>
          <p className="text-sm font-bold text-white">{trainerUser?.name}</p>
          <p className="text-xs text-muted">Seu Personal Trainer</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map(msg => {
          const isMe = msg.sender_id === userId
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isMe ? 'bg-blue text-black rounded-br-sm' : 'bg-card2 border border-border text-white rounded-bl-sm'}`}>
                <p className="text-sm">{msg.content}</p>
                <p className={`text-[10px] mt-1 ${isMe ? 'text-black/50' : 'text-muted'}`}>
                  {new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )
        })}
        {messages.length === 0 && <div className="text-center text-muted text-sm py-8">Nenhuma mensagem ainda. Diga olá!</div>}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-3 px-4 py-3 border-t border-border bg-card flex-shrink-0">
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Digite sua mensagem..."
          className="flex-1 bg-card2 border border-border rounded-2xl px-4 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-blue/60 transition-colors" />
        <button type="submit" disabled={!text.trim() || sending}
          className="w-10 h-10 bg-blue rounded-xl flex items-center justify-center text-black hover:bg-blue/90 disabled:opacity-50 transition-all flex-shrink-0">
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
