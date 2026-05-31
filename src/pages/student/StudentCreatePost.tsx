import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, Image, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { createPost } from '../../api/community'
import { Btn } from '../../components/ui'

export default function StudentCreatePost() {
  const { userId } = useAuth()
  const navigate = useNavigate()
  const [caption, setCaption] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [showImageInput, setShowImageInput] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!caption.trim() || !userId) return
    setLoading(true)
    try {
      await createPost({ userId, caption: caption.trim(), imageUrl: imageUrl.trim() || null })
      navigate('/student/community')
    } catch (err: any) {
      alert(err?.message ?? 'Erro ao publicar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-5 max-w-lg">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-muted hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-black text-white flex-1">Nova Publicação</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={caption}
          onChange={e => setCaption(e.target.value)}
          placeholder="Compartilhe seu progresso, dúvidas ou motivação..."
          rows={6}
          maxLength={1000}
          className="w-full bg-card border border-border rounded-2xl px-4 py-4 text-sm text-white placeholder-muted outline-none focus:border-accent/60 transition-colors resize-none"
          autoFocus
        />

        {showImageInput && (
          <div className="flex items-center gap-2">
            <input
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="URL da imagem (ex: https://...)"
              className="flex-1 bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/60"
            />
            <button type="button" onClick={() => { setShowImageInput(false); setImageUrl('') }} className="text-muted hover:text-white">
              <X size={18} />
            </button>
          </div>
        )}

        {imageUrl && (
          <img src={imageUrl} alt="" className="w-full object-cover rounded-xl max-h-48" onError={() => setImageUrl('')} />
        )}

        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setShowImageInput(v => !v)}
            className="flex items-center gap-2 text-sm text-muted hover:text-blue transition-colors">
            <Image size={18} /> Adicionar imagem
          </button>
          <Btn type="submit" disabled={!caption.trim() || loading}>
            <Send size={16} /> {loading ? 'Publicando...' : 'Publicar'}
          </Btn>
        </div>

        <p className="text-xs text-muted text-right">{caption.length}/1000</p>
      </form>
    </div>
  )
}
