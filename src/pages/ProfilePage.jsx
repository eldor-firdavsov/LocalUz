import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { Briefcase, GraduationCap, MapPin, Users, Calendar, CheckCircle2, MessageCircle, Check } from 'lucide-react'

export default function ProfilePage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('bookings') // 'bookings' or 'requests'

  useEffect(() => {
    if (user) {
      fetchBookings()
      if (profile?.role === 'host') fetchRequests()
    }
  }, [user, profile])

  async function fetchBookings() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) console.error('[Profile] bookings fetch:', error)
      if (data) setBookings(data)
    } catch (e) { console.error('[Profile] bookings exception:', e) }
    setLoading(false)
  }

  async function fetchRequests() {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`*, user:user_id(full_name)`)
        .eq('host_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
      if (error) console.error('[Profile] requests fetch:', error)
      if (data) setRequests(data)
    } catch (e) { console.error('[Profile] requests exception:', e) }
  }

  async function handleAccept(request) {
    try {
      const { error } = await supabase.from('bookings').update({ status: 'confirmed' }).eq('id', request.id)
      if (error) throw error

      if (request.item_type === 'activity' && !request.item_id.startsWith('static-')) {
        await supabase.rpc('decrement_spots', { activity_id: request.item_id, decrement_by: request.people_count })
      }
      
      // Remove from requests list
      setRequests(prev => prev.filter(r => r.id !== request.id))
    } catch (e) {
      console.error('[Profile] accept error:', e)
    }
  }

  async function handleMessage(touristId) {
    if (!user || !touristId) return
    try {
      const p1 = user.id < touristId ? user.id : touristId
      const p2 = user.id < touristId ? touristId : user.id
      const { data: existing } = await supabase.from('conversations').select('id').eq('participant_one', p1).eq('participant_two', p2).single()
      if (existing) { navigate(`/chat/${existing.id}`); return }
      const { data: newConv } = await supabase.from('conversations').insert({ participant_one: p1, participant_two: p2 }).select('id').single()
      if (newConv) navigate(`/chat/${newConv.id}`)
    } catch (e) { console.error('[Profile] message error:', e) }
  }

  async function handleSignOut() {
    try {
      await supabase.auth.signOut()
    } catch (e) { console.error('[Profile] signOut error:', e) }
    navigate('/login')
  }

  const name = profile?.full_name || 'User'
  const initials = profile?.avatar_initials || name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="page">
      {/* Profile Header */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 16px 0' }}>
        <div className="avatar" style={{
          width: 64, height: 64, fontSize: 22, fontWeight: 600,
          background: profile?.avatar_bg || 'var(--accent-light)',
          color: profile?.avatar_text_color || 'var(--accent-text)',
        }}>{initials}</div>
        <div style={{ fontSize: 20, fontWeight: 500, marginTop: 10 }}>{name}</div>
        <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>{profile?.email || user?.email}</div>
        <span className="tag tag-neutral" style={{ marginTop: 8, fontSize: 12, padding: '4px 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {profile?.role === 'host' ? <><GraduationCap size={14} /> Host</> : <><Briefcase size={14} /> Tourist</>}
        </span>
        {profile?.location && (
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {profile.location}</div>
        )}
        {profile?.bio && (
          <div style={{
            fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, fontStyle: 'italic',
            textAlign: 'center', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>{profile.bio}</div>
        )}
      </div>

      {/* Stats */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 24, margin: '20px 16px 0',
        padding: '14px 0', borderTop: '0.5px solid var(--border)', borderBottom: '0.5px solid var(--border)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{bookings.length}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Bookings</div>
        </div>
      </div>

      {/* Tabs for Hosts */}
      {profile?.role === 'host' && (
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', margin: '20px 16px 0' }}>
          <button
            onClick={() => setActiveTab('bookings')}
            style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: activeTab === 'bookings' ? '2px solid var(--accent)' : '2px solid transparent', color: activeTab === 'bookings' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 500, cursor: 'pointer' }}
          >My Bookings</button>
          <button
            onClick={() => setActiveTab('requests')}
            style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: activeTab === 'requests' ? '2px solid var(--accent)' : '2px solid transparent', color: activeTab === 'requests' ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >Requests {requests.length > 0 && <span style={{ background: 'var(--accent)', color: '#fff', fontSize: 10, padding: '2px 6px', borderRadius: 10 }}>{requests.length}</span>}</button>
        </div>
      )}

      {/* Content */}
      <div style={{ padding: profile?.role === 'host' ? '12px 16px 0' : '20px 16px 0' }}>
        {profile?.role !== 'host' && <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>My bookings</div>}
        
        {loading ? (
          Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 60, marginBottom: 10 }} />)
        ) : activeTab === 'requests' ? (
          requests.length === 0 ? (
             <div style={{ fontSize: 13, color: 'var(--text-hint)', padding: '12px 0', textAlign: 'center' }}>No pending requests right now.</div>
          ) : (
            requests.map(r => (
              <div className="card" key={r.id}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{r.item_title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>Requested by: <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{r.user?.full_name || 'Tourist'}</span></div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> {r.people_count} {r.people_count === 1 ? 'person' : 'people'}
                    {r.booking_date && <><span style={{ color: 'var(--text-hint)' }}>·</span><Calendar size={14} /> {r.booking_date}</>}
                </div>
                {r.special_requests && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, fontStyle: 'italic' }}>"{r.special_requests}"</div>}
                
                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  <button className="btn btn-primary" style={{ flex: 1, padding: '8px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={() => handleAccept(r)}><Check size={16} /> Accept</button>
                  <button className="btn btn-outline" style={{ flex: 1, padding: '8px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} onClick={() => handleMessage(r.user_id)}><MessageCircle size={16} /> Message</button>
                </div>
              </div>
            ))
          )
        ) : bookings.length === 0 ? (
          <div style={{ fontSize: 13, color: 'var(--text-hint)', padding: '12px 0' }}>
            No bookings yet — explore activities!
          </div>
        ) : (
          bookings.map(b => (
            <div className="card" key={b.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{b.item_title || b.item_type}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={14} /> {b.people_count} {b.people_count === 1 ? 'person' : 'people'}
                    {b.booking_date && <><span style={{ color: 'var(--text-hint)' }}>·</span><Calendar size={14} /> {b.booking_date}</>}
                  </div>
                  {b.item_location && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {b.item_location}</div>}
                </div>
                <span className="tag" style={{
                  background: b.status === 'confirmed' ? '#EAF3DE' : '#fdecea',
                  color: b.status === 'confirmed' ? '#27500A' : '#c0392b',
                  display: 'flex', alignItems: 'center', gap: 4
                }}><CheckCircle2 size={12} /> {b.status}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sign Out */}
      <div style={{ padding: '24px 16px 0' }}>
        <button className="btn btn-ghost btn-full" onClick={handleSignOut}>
          Sign out
        </button>
      </div>

      <BottomNav />
    </div>
  )
}
