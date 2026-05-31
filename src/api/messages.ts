import { supabase } from '../lib/supabase'
import type { Message } from '../types'

export async function sendMessage(params: {
  senderId: string
  receiverId: string
  content: string
}): Promise<Message> {
  const { senderId, receiverId, content } = params
  const { data, error } = await supabase
    .from('messages')
    .insert({ sender_id: senderId, receiver_id: receiverId, content })
    .select()
    .single()
  if (error) throw error
  return data as Message
}

export async function getConversation(
  userId: string,
  otherId: string,
  limit = 80
): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(
      `and(sender_id.eq.${userId},receiver_id.eq.${otherId}),` +
      `and(sender_id.eq.${otherId},receiver_id.eq.${userId})`
    )
    .order('created_at', { ascending: true })
    .limit(limit)
  if (error) throw error
  return data ?? []
}

export async function markMessagesRead(receiverId: string, senderId: string): Promise<void> {
  const { error } = await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('receiver_id', receiverId)
    .eq('sender_id', senderId)
    .is('read_at', null)
  if (error) throw error
}

export async function getUnreadMessageCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .eq('receiver_id', userId)
    .is('read_at', null)
  if (error) throw error
  return count ?? 0
}

export function subscribeToConversation(
  myUserId: string,
  otherUserId: string,
  onMessage: (msg: Message) => void
) {
  const channelId = `conv:${[myUserId, otherUserId].sort().join('-')}`
  return supabase
    .channel(channelId)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `receiver_id=eq.${myUserId}`,
      },
      (payload) => {
        const msg = payload.new as Message
        if (msg.sender_id === otherUserId) onMessage(msg)
      }
    )
    .subscribe()
}
