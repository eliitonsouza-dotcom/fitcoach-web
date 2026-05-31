import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Send, Heart } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { getPostComments, addComment, toggleLike, timeAgo } from '../../api/community'
import { PageLoader, Avatar } from '../../components/ui'
import type { FeedPost, PostComment } from '../../api/community'

export default function StudentPostDetail() {
  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const { userId } = useAuth()
  const [post, setPost] = useState<FeedPost | null>(null)
  const [comments, setComments] = useState<PostComment[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    if (!postId || !userId) return
    const [postRes, commentsRes] = await Promise.all([
      supabase.from('posts').select(`
        id, user_id, trainer_id, caption, image_url, created_at,
        user:users!user_id (name, avatar_url),
        likes:post_likes (user_id),
        comments:post_comments (id)
      `).eq('id', postId).maybeSingle(),
      getPostComments(postId),
    ])
    if (postRes.data) {
      const p = postRes.data as any
      setPost({
        id: p.id, user_id: p.user_id, trainer_id: p.trainer_id,
        caption: p.caption, image_url: p.image_url, created_at: p.created_at,
        author_name: p.user?.name ?? 'Aluno', author_avatar: p.user?.avatar_url ?? null,
        likes_count: p.likes?.length ?? 0, comments_count: p.comments?.length ?? 0,
        liked_by_me: (p.likes ?? []).some((l: any) => l.user_id === userId),
      })
    }
    setComments(commentsRes)
  }, [postId, userId])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function handleComment(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || !userId || !postId) return
    setSending(true)
    try {
      await addComment(postId, userId, text.trim())
      const updated = await getPostComments(postId)
      setComments(updated)
      setText('')
    } finally { setSending(false) }
  }

  async function handleLike() {
    if (!userId || !postId || !post) return
    await toggleLike(postId, userId, post.liked_by_me)
    setPost(p => p ? { ...p, likes_count: p.liked_by_me ? Math.max(0, p.likes_count - 1) : p.likes_count + 1, liked_by_me: !p.liked_by_me } : p)
  }

  if (loading) return <PageLoader />
  if (!post) return <div className="p-6 text-muted">Post não encontrado.</div>

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card flex-shrink-0">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-black text-white">Publicação</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Post */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-accent/20 border border-accent/30 flex items-center justify-center">
              {post.author_avatar
                ? <img src={post.author_avatar} alt="" className="w-full h-full object-cover" />
                : <span className="text-accent font-bold">{post.author_name[0]}</span>
              }
            </div>
            <div>
              <p className="text-sm font-bold text-white">{post.author_name}</p>
              <p className="text-xs text-muted">{timeAgo(post.created_at)}</p>
            </div>
          </div>
          {post.caption && <p className="text-sm text-white leading-relaxed">{post.caption}</p>}
          {post.image_url && <img src={post.image_url} alt="" className="w-full rounded-xl mt-3 max-h-64 object-cover" />}
          <button onClick={handleLike} className={`flex items-center gap-2 mt-3 transition-colors ${post.liked_by_me ? 'text-danger' : 'text-muted hover:text-danger'}`}>
            <Heart size={18} className={post.liked_by_me ? 'fill-danger' : ''} />
            <span className="text-xs font-bold">{post.likes_count} curtidas</span>
          </button>
        </div>

        {/* Comments */}
        <div className="p-4 space-y-4">
          <p className="text-xs text-muted font-semibold uppercase tracking-wide">{comments.length} comentário{comments.length !== 1 ? 's' : ''}</p>
          {comments.map(c => (
            <div key={c.id} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full flex-shrink-0 bg-accent/20 border border-accent/30 flex items-center justify-center overflow-hidden">
                {c.author_avatar
                  ? <img src={c.author_avatar} alt="" className="w-full h-full object-cover" />
                  : <span className="text-accent font-bold text-xs">{c.author_name[0]}</span>
                }
              </div>
              <div className="flex-1 bg-card2 border border-border rounded-2xl rounded-tl-sm px-3 py-2">
                <p className="text-xs font-bold text-white">{c.author_name}</p>
                <p className="text-sm text-white mt-0.5">{c.content}</p>
                <p className="text-[10px] text-muted mt-1">{timeAgo(c.created_at)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comment input */}
      <form onSubmit={handleComment} className="flex items-center gap-3 px-4 py-3 border-t border-border bg-card flex-shrink-0">
        <input value={text} onChange={e => setText(e.target.value)}
          placeholder="Escreva um comentário..."
          className="flex-1 bg-card2 border border-border rounded-2xl px-4 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/60" />
        <button type="submit" disabled={!text.trim() || sending}
          className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-black hover:bg-accent/90 disabled:opacity-50 transition-all flex-shrink-0">
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
