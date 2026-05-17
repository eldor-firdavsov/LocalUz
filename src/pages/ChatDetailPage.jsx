import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, Hand, Send } from 'lucide-react'

export default function ChatDetailPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [content, setContent] = useState('')
  const [otherUser, setOtherUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (user && conversationId) {
      fetchConversation()
      fetchMessages()
      markAsRead()
    }
  }, [user, conversationId])

  // Real-time subscription
  useEffect(() => {
    if (!conversationId || !supabase) return
    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      }, (payload) => {
        setMessages(prev => {
          // Avoid duplicates
          if (prev.find(m => m.id === payload.new.id)) return prev
          return [...prev, payload.new]
        })
        setTimeout(scrollToBottom, 100)
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [conversationId])

  async function fetchConversation() {
    try {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          participant_one, participant_two,
          p1:profiles!conversations_participant_one_fkey(id, full_name, avatar_initials, avatar_bg, avatar_text_color),
          p2:profiles!conversations_participant_two_fkey(id, full_name, avatar_initials, avatar_bg, avatar_text_color)
        `)
        .eq('id', conversationId)
        .single()
      if (error) console.error('[ChatDetail] conv fetch error:', error)
      if (data) {
        const other = data.participant_one === user.id ? data.p2 : data.p1
        setOtherUser(other)
      }
    } catch (e) { console.error('[ChatDetail] conv exception:', e) }
  }

  async function fetchMessages() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
      if (error) console.error('[ChatDetail] messages fetch error:', error)
      if (data) setMessages(data)
    } catch (e) { console.error('[ChatDetail] messages exception:', e) }
    setLoading(false)
    setTimeout(scrollToBottom, 150)
  }

  async function markAsRead() {
    try {
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('receiver_id', user.id)
    } catch (e) { console.error('[ChatDetail] markAsRead error:', e) }
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  async function sendMessage() {
    if (!content.trim() || !otherUser || !supabase) return
    const msg = {
      conversation_id: conversationId,
      sender_id: user.id,
      receiver_id: otherUser.id,
      content: content.trim(),
    }
    try {
      const { error } = await supabase.from('messages').insert(msg)
      if (error) { console.error('[ChatDetail] send error:', error); return }
      await supabase.from('conversations').update({
        last_message: content.trim(),
        last_message_at: new Date().toISOString(),
      }).eq('id', conversationId)
      setContent('')
    } catch (e) { console.error('[ChatDetail] send exception:', e) }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div className="page-header" style={{ borderBottom: '0.5px solid var(--border)' }}>
        <button onClick={() => navigate('/chat')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}><ArrowLeft size={24} /></button>
        <span style={{ fontSize: 16, fontWeight: 500 }}>{otherUser?.full_name || 'Chat'}</span>
        {otherUser ? (
          <div className="avatar" style={{
            width: 32, height: 32, fontSize: 12,
            background: otherUser.avatar_bg || 'var(--bg-secondary)',
            color: otherUser.avatar_text_color || 'var(--text-secondary)',
          }}>{otherUser.avatar_initials || '??'}</div>
        ) : <div style={{ width: 32 }} />}
      </div>

      {/* Messages Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', paddingBottom: 80 }}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{
              height: 36, marginBottom: 8, width: i % 2 === 0 ? '60%' : '45%',
              alignSelf: i % 2 === 0 ? 'flex-end' : 'flex-start',
            }} />
          ))
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-hint)', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Hand size={32} style={{ opacity: 0.5 }} />
            <span>No messages yet. Say hello!</span>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isSent = msg.sender_id === user.id
            const showTime = i === messages.length - 1 || messages[i + 1]?.sender_id !== msg.sender_id
            return (
              <div key={msg.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <div className={isSent ? 'bubble-sent' : 'bubble-received'}>{msg.content}</div>
                {showTime && (
                  <div className="bubble-time" style={{ alignSelf: isSent ? 'flex-end' : 'flex-start' }}>
                    {formatTime(msg.created_at)}
                  </div>
                )}
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: 390, background: 'var(--bg)', borderTop: '0.5px solid var(--border)',
        padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center', zIndex: 200,
      }}>
        <input
          className="input"
          style={{ flex: 1, height: 42 }}
          placeholder="Type a message..."
          value={content}
          onChange={e => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          onClick={sendMessage}
          className="btn btn-primary"
          style={{ width: 42, height: 42, borderRadius: '50%', padding: 0, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        ><Send size={18} /></button>
      </div>
    </div>
  )
}
