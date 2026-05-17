import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { Briefcase, GraduationCap, MapPin, Users, Calendar, CheckCircle2 } from 'lucide-react'

export default function ProfilePage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) fetchBookings()
  }, [user])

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

      {/* My Bookings */}
      <div style={{ padding: '20px 16px 0' }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>My bookings</div>
        {loading ? (
          Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 60, marginBottom: 10 }} />)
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
