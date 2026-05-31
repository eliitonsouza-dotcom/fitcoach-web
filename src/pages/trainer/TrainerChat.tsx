import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getConversation, sendMessage, markMessagesRead } from '../../api/messages'
import { PageLoader, Avatar } from '../../components/ui'
import type { Message } from '../../types'

export default function TrainerChat() {
  const { studentId } = useParams<{ studentId: string }>()
  const navigate = useNavigate()
  const { user, userId } = useAuth()
  const [student, setStudent] = useState<any>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const channelRef = useRef<any>(null)

  const load = useCallback(async () => {
    if (!studentId || !userId) return
    const { data: s } = await supabase
      .from('students').select('name, user_id, user:users(avatar_url)').eq('id', studentId).maybeSingle()
    setStudent(s)

    if (s?.user_id) {
      const msgs = await getConversation(userId, s.user_id)
      setMessages(msgs)
      await markMessagesRead(userId, s.user_id)
    }
  }, [studentId, userId])

  useEffect(() => {
    load().finally(() => setLoading(false))

    // Realtime subscription
    channelRef.current = supabase.channel(`chat-${userId}-${studentId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async payload => {
        const msg = payload.new as Message
        if ((msg.sender_id === userId || msg.receiver_id === userId)) {
          setMessages(prev => {
            if (prev.find(m => m.id === msg.id)) return prev
            return [...prev, msg]
          })
          bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
      })
      .subscribe()

    return () => { channelRef.current?.unsubscribe() }
  }, [load, userId, studentId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'instant' })
  }, [messages])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || !student?.user_id || !userId) return
    setSending(true)
    try {
      const msg = await sendMessage({ senderId: userId, receiverId: student.user_id, content: text.trim() })
      setMessages(prev => [...prev, msg])
      setText('')
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    } finally {
      setSending(false)
    }
  }

  if (loading) return <PageLoader />

  const studentName = student?.name ?? 'Aluno'

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card flex-shrink-0">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <Avatar url={student?.user?.avatar_url} name={studentName} size={9} />
        <p className="text-sm font-bold text-white">{studentName}</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map(msg => {
          const isMe = msg.sender_id === userId
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isMe ? 'bg-accent text-black rounded-br-sm' : 'bg-card2 border border-border text-white rounded-bl-sm'}`}>
                <p className="text-sm">{msg.content}</p>
                <p className={`text-[10px] mt-1 ${isMe ? 'text-black/50' : 'text-muted'}`}>
                  {new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          )
        })}
        {messages.length === 0 && (
          <div className="text-center text-muted text-sm py-8">Nenhuma mensagem ainda. Diga olá!</div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-3 px-4 py-3 border-t border-border bg-card flex-shrink-0">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Digite sua mensagem..."
          className="flex-1 bg-card2 border border-border rounded-2xl px-4 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/60 transition-colors"
        />
        <button type="submit" disabled={!text.trim() || sending}
          className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-black hover:bg-accent/90 disabled:opacity-50 transition-all flex-shrink-0">
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
