import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flame, Plus, Heart, MessageCircle, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getFeedPosts, toggleLike, timeAgo } from '../../api/community'
import { PageLoader, EmptyState, Avatar } from '../../components/ui'
import type { FeedPost } from '../../api/community'

export default function StudentCommunity() {
  const { userId } = useAuth()
  const navigate = useNavigate()
  const [posts, setPosts] = useState<FeedPost[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [liking, setLiking] = useState<Record<string, boolean>>({})

  const load = useCallback(async () => {
    if (!userId) return
    const data = await getFeedPosts(userId)
    setPosts(data)
  }, [userId])

  useEffect(() => { load().finally(() => setLoading(false)) }, [load])

  async function onRefresh() {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  async function handleLike(postId: string, likedByMe: boolean) {
    if (!userId || liking[postId]) return
    setLiking(l => ({ ...l, [postId]: true }))
    try {
      await toggleLike(postId, userId, likedByMe)
      setPosts(prev => prev.map(p => p.id === postId
        ? { ...p, likes_count: likedByMe ? Math.max(0, p.likes_count - 1) : p.likes_count + 1, liked_by_me: !likedByMe }
        : p))
    } finally {
      setLiking(l => ({ ...l, [postId]: false }))
    }
  }

  if (loading) return <PageLoader />

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white">Comunidade</h1>
          <p className="text-sm text-muted">Feed da sua academia</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onRefresh} disabled={refreshing} className="text-muted hover:text-white transition-colors">
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => navigate('/student/community/new')}
            className="flex items-center gap-1.5 bg-accent text-black text-sm font-black px-3 py-2 rounded-xl hover:bg-accent/90 transition-all">
            <Plus size={16} /> Postar
          </button>
        </div>
      </div>

      {posts.length === 0 ? (
        <EmptyState icon={<Flame size={48} />} title="Nenhum post ainda" desc="Seja o primeiro a postar!" />
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <div key={post.id} className="bg-card border border-border rounded-2xl overflow-hidden">
              {/* Post header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <div className="w-9 h-9 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {post.author_avatar
                    ? <img src={post.author_avatar} alt="" className="w-full h-full object-cover" />
                    : <span className="text-accent font-bold text-xs">{post.author_name[0]?.toUpperCase()}</span>
                  }
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{post.author_name}</p>
                  <p className="text-xs text-muted">{timeAgo(post.created_at)}</p>
                </div>
              </div>

              {/* Content */}
              {post.caption && (
                <div className="px-4 py-3">
                  <p className="text-sm text-white leading-relaxed">{post.caption}</p>
                </div>
              )}

              {/* Image */}
              {post.image_url && (
                <img src={post.image_url} alt="" className="w-full object-cover max-h-72" />
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 px-4 py-3 border-t border-border">
                <button onClick={() => handleLike(post.id, post.liked_by_me)} disabled={liking[post.id]}
                  className={`flex items-center gap-1.5 transition-colors ${post.liked_by_me ? 'text-danger' : 'text-muted hover:text-danger'}`}>
                  <Heart size={18} className={post.liked_by_me ? 'fill-danger' : ''} />
                  <span className="text-xs font-bold">{post.likes_count}</span>
                </button>
                <button onClick={() => navigate(`/student/community/${post.id}`)}
                  className="flex items-center gap-1.5 text-muted hover:text-blue transition-colors">
                  <MessageCircle size={18} />
                  <span className="text-xs font-bold">{post.comments_count}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
