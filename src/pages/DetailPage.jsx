import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import L from 'leaflet'
import BottomNav from '../components/BottomNav'
import { ACTIVITIES } from '../data'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, Calendar, MapPin, Users, Wallet, MessageCircle } from 'lucide-react'

const pinIcon = L.divIcon({
  className: '',
  html: `<div style="width:16px;height:16px;border-radius:50%;background:#2D6A4F;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.2)"></div>`,
  iconSize: [16, 16], iconAnchor: [8, 8],
})

function normalizeActivity(a) {
  return {
    ...a,
    host: a.profiles || { full_name: 'Unknown', avatar_initials: '??', avatar_bg: '#EEE', avatar_text_color: '#666', bio: '' },
    date_time: a.date_label || (a.date_time ? new Date(a.date_time).toLocaleDateString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' }) : ''),
  }
}

export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const staticItem = ACTIVITIES.find(a => a.id === id)
    if (staticItem) { setItem(staticItem); setLoading(false); return }

    if (!supabase) { setLoading(false); return }

    supabase.from('activities')
      .select('*, profiles(id, full_name, avatar_initials, avatar_bg, avatar_text_color, bio)')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (error) console.error('[Detail] fetch error:', error)
        if (data) setItem(normalizeActivity(data))
        setLoading(false)
      })
      .catch(e => { console.error('[Detail] exception:', e); setLoading(false) })
  }, [id])

  async function handleMessage(hostId) {
    if (!user || !supabase) return
    let targetHostId = hostId

    try {
      if (!targetHostId) {
        // Find any existing host in the database to act as the chat partner for demo activities
        const { data: fallbackHost } = await supabase.from('profiles').select('id').eq('role', 'host').limit(1).single()
        if (fallbackHost) {
          targetHostId = fallbackHost.id
        } else {
          // If no hosts exist, just find any user
          const { data: anyUser } = await supabase.from('profiles').select('id').neq('id', user.id).limit(1).single()
          if (anyUser) targetHostId = anyUser.id
          else return // No users exist
        }
      }

      const p1 = user.id < targetHostId ? user.id : targetHostId
      const p2 = user.id < targetHostId ? targetHostId : user.id
      const { data: existing } = await supabase.from('conversations').select('id').eq('participant_one', p1).eq('participant_two', p2).single()
      if (existing) { navigate(`/chat/${existing.id}`); return }
      const { data: newConv } = await supabase.from('conversations').insert({ participant_one: p1, participant_two: p2 }).select('id').single()
      if (newConv) navigate(`/chat/${newConv.id}`)
    } catch (e) { console.error('[Detail] message error:', e) }
  }

  if (loading) return (
    <div style={{ padding: 16 }}>
      <div className="skeleton" style={{ height: 24, width: '40%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 200, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 100 }} />
    </div>
  )

  if (!item) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <p className="text-secondary">Activity not found.</p>
      <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/')}>Back to feed</button>
    </div>
  )

  const h = item.host || {}
  const priceLabel = item.is_free !== false && Number(item.price) === 0 ? 'Free to join' : `${Number(item.price).toLocaleString()} UZS`
  const coords = (item.lat && item.lng) ? [Number(item.lat), Number(item.lng)] : null

  return (
    <div className="page" style={{ paddingBottom: 130 }}>
      {/* Sticky Header */}
      <div className="page-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}><ArrowLeft size={24} /></button>
        <span style={{ fontSize: 14, fontWeight: 500 }}>Activity</span>
        <div style={{ width: 24 }} />
      </div>

      <div style={{ padding: '0 16px' }}>
        <h1 style={{ fontSize: 22, fontWeight: 500, marginTop: 16 }}>{item.title}</h1>

        {/* Host Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
          <div className="avatar" style={{ width: 40, height: 40, background: h.avatar_bg || '#EAF3EC', color: h.avatar_text_color || '#1F5038', fontSize: 14 }}>
            {h.avatar_initials || '??'}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>{h.full_name || 'Unknown'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{h.bio || ''}</div>
          </div>
        </div>

        <div className="divider" />

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}><Calendar size={16} /> {item.date_time}</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}><MapPin size={16} /> {item.location_name}</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}><Users size={16} /> {item.spots_left} of {item.spots_total} spots left</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}><Wallet size={16} /> {priceLabel}</div>
        </div>

        {/* Full Description */}
        <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: 16 }}>
          {item.description}
        </div>

        {/* Map Preview */}
        {coords && (
          <div style={{ marginTop: 16, borderRadius: 12, overflow: 'hidden' }}>
            <MapContainer
              center={coords} zoom={14}
              style={{ height: 160, width: '100%' }}
              dragging={false} zoomControl={false} scrollWheelZoom={false}
              doubleClickZoom={false} touchZoom={false} attributionControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={coords} icon={pinIcon} />
            </MapContainer>
          </div>
        )}

        {/* About Host */}
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>About the host</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="avatar" style={{ width: 40, height: 40, background: h.avatar_bg || '#EAF3EC', color: h.avatar_text_color || '#1F5038', fontSize: 14 }}>
              {h.avatar_initials || '??'}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{h.full_name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{h.bio}</div>
            </div>
          </div>
          {(!item.host_id || item.host_id !== user?.id) && (
            <button className="btn btn-outline" style={{ width: '100%', marginTop: 10, padding: '10px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onClick={() => handleMessage(item.host_id)}><MessageCircle size={18} /> Message host</button>
          )}
        </div>
      </div>

      {/* Fixed Bottom CTA */}
      <div style={{
        position: 'fixed', bottom: 'var(--nav-height)', left: '50%', transform: 'translateX(-50%)',
        width: 390, background: '#fff', borderTop: '0.5px solid var(--border)',
        padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 50,
      }}>
        <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--accent-text)' }}>{priceLabel}</span>
        <button className="btn btn-primary" style={{ padding: '10px 28px', fontSize: 14 }}
          onClick={() => navigate(`/book/${item.id}?type=activity`)}>Join activity</button>
      </div>

      <BottomNav />
    </div>
  )
}
