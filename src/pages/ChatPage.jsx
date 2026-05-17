import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { MessageCircle, Hand } from 'lucide-react'

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(dateStr).getDay()]
  return `${days}d ago`
}

export default function ChatPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) fetchConversations()
  }, [user])

  async function fetchConversations() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          id, last_message, last_message_at,
          participant_one, participant_two,
          p1:profiles!conversations_participant_one_fkey(id, full_name, avatar_initials, avatar_bg, avatar_text_color),
          p2:profiles!conversations_participant_two_fkey(id, full_name, avatar_initials, avatar_bg, avatar_text_color)
        `)
        .or(`participant_one.eq.${user.id},participant_two.eq.${user.id}`)
        .order('last_message_at', { ascending: false })
      if (error) console.error('[Chat] fetch error:', error)
      if (data) setConversations(data)
    } catch (e) { console.error('[Chat] exception:', e) }
    setLoading(false)
  }

  function getOther(conv) {
    return conv.participant_one === user.id ? conv.p2 : conv.p1
  }

  return (
    <div className="page">
      <div style={{ padding: '16px 16px 0' }}>
        <h1 style={{ fontSize: 20, fontWeight: 500 }}>Messages</h1>
      </div>

      {loading ? (
        <div style={{ padding: '12px 16px' }}>
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 56, marginBottom: 10 }} />)}
        </div>
      ) : conversations.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px' }}>
          <MessageCircle size={48} style={{ margin: '0 auto', color: 'var(--text-hint)' }} />
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 16 }}>No conversations yet</div>
          <div style={{ fontSize: 13, color: 'var(--text-hint)', marginTop: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            Join an activity and message someone! <Hand size={16} />
          </div>
        </div>
      ) : (
        <div style={{ padding: '8px 0' }}>
          {conversations.map(conv => {
            const other = getOther(conv)
            if (!other) return null
            return (
              <div
                key={conv.id}
                onClick={() => navigate(`/chat/${conv.id}`)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                  borderBottom: '0.5px solid var(--border)', cursor: 'pointer',
                }}
              >
                <div className="avatar" style={{
                  width: 42, height: 42,
                  background: other.avatar_bg || 'var(--bg-secondary)',
                  color: other.avatar_text_color || 'var(--text-secondary)',
                  fontSize: 14,
                }}>{other.avatar_initials || '??'}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{other.full_name}</div>
                  <div style={{
                    fontSize: 13, color: 'var(--text-secondary)', marginTop: 2,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>{conv.last_message || 'No messages yet'}</div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-hint)', flexShrink: 0 }}>
                  {timeAgo(conv.last_message_at)}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <BottomNav />
    </div>
  )
}
