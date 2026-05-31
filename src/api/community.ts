import { supabase, supabaseUrl } from '../lib/supabase'
import { rlsError } from '../lib/rlsDebug'

export interface FeedPost {
  id: string
  user_id: string
  trainer_id: string
  caption: string | null
  image_url: string | null
  created_at: string
  author_name: string
  author_avatar: string | null
  likes_count: number
  comments_count: number
  liked_by_me: boolean
}

export interface PostComment {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
  author_name: string
  author_avatar: string | null
}

// ─── Feed ─────────────────────────────────────────────────────────────────────

export async function getFeedPosts(userId: string): Promise<FeedPost[]> {
  const { data: raw, error } = await supabase
    .from('posts')
    .select(`
      id, user_id, trainer_id, caption, image_url, created_at,
      user:users!user_id (name, avatar_url),
      likes:post_likes (user_id),
      comments:post_comments (id)
    `)
    .order('created_at', { ascending: false })
    .limit(60)

  if (error || !raw) return []

  return raw.map((p: any) => ({
    id: p.id,
    user_id: p.user_id,
    trainer_id: p.trainer_id,
    caption: p.caption,
    image_url: p.image_url,
    created_at: p.created_at,
    author_name: p.user?.name ?? 'Aluno',
    author_avatar: p.user?.avatar_url ?? null,
    likes_count: p.likes?.length ?? 0,
    comments_count: p.comments?.length ?? 0,
    liked_by_me: (p.likes ?? []).some((l: any) => l.user_id === userId),
  }))
}

// ─── Criar post ───────────────────────────────────────────────────────────────

export async function createPost(params: {
  userId: string
  caption: string
  imageUrl: string | null
}): Promise<void> {
  // Usa SECURITY DEFINER no banco — resolve trainer_id internamente,
  // sem depender de RLS policies no insert.
  const { error } = await supabase.rpc('create_community_post', {
    p_caption:   params.caption.trim() || null,
    p_image_url: params.imageUrl,
  })
  if (error) throw rlsError('create_community_post', error)
}

// ─── Upload de imagem ─────────────────────────────────────────────────────────

async function ensurePostsBucket(): Promise<void> {
  const { data: buckets } = await supabase.storage.listBuckets()
  const exists = buckets?.some((b) => b.id === 'posts')
  if (!exists) {
    const { error } = await supabase.storage.createBucket('posts', { public: true })
    if (error && !error.message.includes('already exists')) throw error
  }
}

export async function uploadPostImage(userId: string, uri: string): Promise<string> {
  await ensurePostsBucket()

  const ext = uri.split('.').pop()?.toLowerCase() ?? 'jpg'
  const path = `${userId}/${Date.now()}.${ext}`
  const mime = ext === 'png' ? 'image/png' : 'image/jpeg'

  // FormData upload — funciona em React Native / Expo sem FileReader
  const formData = new FormData()
  formData.append('file', { uri, name: path, type: mime } as any)

  const { data: sessionData } = await supabase.auth.getSession()
  const token = sessionData.session?.access_token

  const res = await fetch(`${supabaseUrl}/storage/v1/object/posts/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'x-upsert': 'false',
    },
    body: formData,
  })

  if (!res.ok) {
    const msg = await res.text()
    throw new Error(`Upload falhou: ${msg}`)
  }

  const { data } = supabase.storage.from('posts').getPublicUrl(path)
  return data.publicUrl
}

// ─── Like / Unlike ────────────────────────────────────────────────────────────

export async function toggleLike(postId: string, _userId: string, _liked: boolean): Promise<void> {
  const { error } = await supabase.rpc('toggle_post_like', { p_post_id: postId })
  if (error) throw rlsError('toggle_post_like', error)
}

// ─── Comentários ─────────────────────────────────────────────────────────────

export async function getPostComments(postId: string): Promise<PostComment[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select(`
      id, post_id, user_id, content, created_at,
      user:users!user_id (name, avatar_url)
    `)
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (error || !data) return []

  return data.map((c: any) => ({
    id: c.id,
    post_id: c.post_id,
    user_id: c.user_id,
    content: c.content,
    created_at: c.created_at,
    author_name: c.user?.name ?? 'Aluno',
    author_avatar: c.user?.avatar_url ?? null,
  }))
}

export async function addComment(postId: string, _userId: string, content: string): Promise<void> {
  const { error } = await supabase.rpc('add_post_comment', {
    p_post_id: postId,
    p_content: content,
  })
  if (error) throw rlsError('add_post_comment', error)
}

export async function deletePost(postId: string): Promise<void> {
  await supabase.from('posts').delete().eq('id', postId)
}

export async function deleteComment(commentId: string): Promise<void> {
  await supabase.from('post_comments').delete().eq('id', commentId)
}

// ─── Utilitário de tempo ─────────────────────────────────────────────────────

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'agora'
  if (m < 60) return `${m}min`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d`
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}
