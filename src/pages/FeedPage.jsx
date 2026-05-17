import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { ACTIVITIES, MASTERCLASSES, FILTER_CATEGORIES } from '../data'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Search, Calendar, Users, MapPin, Star } from 'lucide-react'

function normalizeActivity(a) {
  return {
    ...a,
    host: a.profiles || { full_name: 'Unknown', avatar_initials: '??', avatar_bg: '#EEE', avatar_text_color: '#666', bio: '' },
    date_time: a.date_label || (a.date_time ? new Date(a.date_time).toLocaleDateString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : ''),
  }
}

function normalizeMasterclass(m) {
  const catMap = { food: 'tag-food', craft: 'tag-craft', photography: 'tag-photo', wellness: 'tag-wellness' }
  return {
    ...m,
    host: m.profiles || { full_name: 'Unknown', avatar_initials: '??', avatar_bg: '#EEE', avatar_text_color: '#666', bio: '' },
    tag: m.tag || `${(m.category || '').charAt(0).toUpperCase() + (m.category || '').slice(1)} · ${m.duration_hours}h`,
    tagClass: m.tagClass || catMap[m.category] || 'tag-food',
    price: Number(m.price),
    rating: Number(m.rating || 5),
  }
}

export default function FeedPage() {
  const [tab, setTab] = useState('activities')
  const [filter, setFilter] = useState('all')
  const [activities, setActivities] = useState(ACTIVITIES)
  const [masterclasses, setMasterclasses] = useState(MASTERCLASSES)
  const [joined, setJoined] = useState({})
  const navigate = useNavigate()
  const { user, profile } = useAuth()

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    if (!supabase) return
    try {
      const { data: acts, error: aErr } = await supabase
        .from('activities')
        .select('*, profiles(full_name, avatar_initials, avatar_bg, avatar_text_color, bio)')
        .order('created_at', { ascending: false })
      if (aErr) console.error('[Feed] activities fetch error:', aErr)
      if (!aErr && acts && acts.length > 0) {
        const realIds = acts.map(d => d.id)
        const filtered = ACTIVITIES.filter(a => !realIds.includes(a.id))
        setActivities([...acts.map(normalizeActivity), ...filtered])
      }
    } catch (e) { console.error('[Feed] activities exception:', e) }

    try {
      const { data: mcs, error: mErr } = await supabase
        .from('masterclasses')
        .select('*, profiles(full_name, avatar_initials, avatar_bg, avatar_text_color, bio)')
        .order('created_at', { ascending: false })
      if (mErr) console.error('[Feed] masterclasses fetch error:', mErr)
      if (!mErr && mcs && mcs.length > 0) {
        const realIds = mcs.map(d => d.id)
        const filtered = MASTERCLASSES.filter(m => !realIds.includes(m.id))
        setMasterclasses([...mcs.map(normalizeMasterclass), ...filtered])
      }
    } catch (e) { console.error('[Feed] masterclasses exception:', e) }
  }

  const handleTabChange = (t) => { setTab(t); setFilter('all') }
  const filters = FILTER_CATEGORIES[tab]
  const list = tab === 'activities'
    ? (filter === 'all' ? activities : activities.filter(a => a.category === filter))
    : (filter === 'all' ? masterclasses : masterclasses.filter(m => m.category === filter))

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 16px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <img style={{ width: 30, height: 35 }} src="/localuzlogo.png" alt="" />
          <span style={{ fontSize: 22, fontWeight: 500 }}>LocalUz</span>
        </div>
        <div
          className="avatar"
          onClick={() => navigate('/profile')}
          style={{
            width: 36, height: 36, cursor: 'pointer',
            background: profile?.avatar_bg || 'var(--bg-secondary)',
            color: profile?.avatar_text_color || 'var(--text-secondary)',
          }}
        >{profile?.avatar_initials || 'U'}</div>
      </div>

      {/* Tab Switcher */}
      <div style={{ margin: '12px 16px 0', background: 'var(--bg-secondary)', borderRadius: 999, padding: 3, display: 'flex' }}>
        {['activities', 'masterclasses'].map(t => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className="btn"
            style={{
              flex: 1, borderRadius: 999, padding: '8px 0',
              background: tab === t ? '#fff' : 'transparent',
              border: tab === t ? '0.5px solid var(--border)' : 'none',
              color: tab === t ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: tab === t ? 500 : 400,
            }}
          >{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {/* Filter Chips */}
      <div className="scroll-hide" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '10px 16px 0' }}>
        {filters.map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className="btn"
            style={{
              flexShrink: 0, height: 32, borderRadius: 999, padding: '0 14px',
              background: filter === f.id ? 'var(--accent)' : 'var(--bg-surface)',
              color: filter === f.id ? '#fff' : 'var(--text-secondary)',
              border: filter === f.id ? 'none' : '0.5px solid var(--border)',
            }}
          >{f.label}</button>
        ))}
      </div>

      {/* Post Input Bar (activities only) */}
      {tab === 'activities' && (
        <div
          onClick={() => navigate('/post')}
          style={{
            margin: '12px 16px 0', background: 'var(--bg-surface)', border: '0.5px solid var(--border)',
            borderRadius: 14, height: 44, display: 'flex', alignItems: 'center', padding: '0 14px', cursor: 'pointer',
          }}
        >
          <span style={{ flex: 1, fontSize: 13, color: 'var(--text-hint)' }}>Going somewhere? Find your people...</span>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" fill="var(--accent)" />
            <path d="M14 18V10M10 14l4-4 4 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}

      {/* Section Label */}
      {tab === 'activities' && <div className="section-label">Happening soon</div>}
      {tab === 'masterclasses' && <div className="section-label">Top masterclasses</div>}

      {/* Cards */}
      <div style={{ padding: '0 12px' }}>
        {list.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-hint)' }}>
            <Search size={48} style={{ opacity: 0.5, margin: '0 auto' }} />
            <p style={{ marginTop: 12, fontSize: 14 }}>No {tab === 'activities' ? 'activities' : 'masterclasses'} in this category yet</p>
          </div>
        ) : tab === 'activities' ? (
          list.map(a => {
            const h = a.host || {}
            return (
              <div className="card" key={a.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="avatar" style={{ width: 32, height: 32, background: h.avatar_bg || '#EAF3EC', color: h.avatar_text_color || '#1F5038', fontSize: 12 }}>
                    {h.avatar_initials || '??'}
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{h.full_name || 'Unknown'}</span>
                  {a.age && (
                    <>
                      <span style={{ color: 'var(--text-hint)', fontSize: 12 }}>·</span>
                      <span className="tag tag-neutral" style={{ fontSize: 11 }}>{a.age} · {a.interest}</span>
                    </>
                  )}
                </div>
                <div style={{ fontSize: 16, fontWeight: 500, marginTop: 8 }}>{a.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={14} /> <span>{a.date_time}</span>
                  <span style={{ color: 'var(--text-hint)' }}>·</span>
                  <Users size={14} /> <span>{a.spots_left} spots left</span>
                </div>
                <div style={{
                  fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: 6,
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>{a.description}</div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
                  {joined[a.id] ? (
                    <span className="btn btn-outline" style={{ color: 'var(--accent)', cursor: 'default' }}>✓ Joined!</span>
                  ) : (
                    <button className="btn btn-primary" onClick={() => setJoined(p => ({ ...p, [a.id]: true }))}>Join</button>
                  )}
                  <button className="btn btn-outline" onClick={() => navigate(`/activity/${a.id}`)}>See details</button>
                </div>
              </div>
            )
          })
        ) : (
          list.map(m => (
            <div className="card" key={m.id}>
              <span className={`tag ${m.tagClass}`}>{m.tag}</span>
              <div style={{ fontSize: 15, fontWeight: 500, marginTop: 8 }}>{m.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {m.location_name}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{Number(m.price).toLocaleString()} UZS</span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}><Star size={14} fill="currentColor" /> {m.rating}</span>
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 10, padding: '10px 0' }}
                onClick={() => navigate(`/book/${m.id}?type=masterclass`)}
              >Book a spot</button>
            </div>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
