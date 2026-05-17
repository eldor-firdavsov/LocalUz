import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import BottomNav from '../components/BottomNav'
import { ACTIVITIES, MASTERCLASSES } from '../data'
import { supabase } from '../lib/supabase'

const createPin = (color) => L.divIcon({
  className: '',
  html: `<div style="width:14px;height:14px;background:${color};border:2px solid #fff;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
})

const activityPin = createPin('#2D6A4F')
const masterclassPin = createPin('#E8A838')

function FlyTo({ coords }) {
  const map = useMap()
  useEffect(() => { if (coords) map.flyTo(coords, 14, { duration: 0.5 }) }, [coords])
  return null
}

export default function MapPage() {
  const [activities, setActivities] = useState(ACTIVITIES)
  const [masterclasses, setMasterclasses] = useState(MASTERCLASSES)
  const [activeId, setActiveId] = useState(null)
  const cardRefs = useRef({})
  const navigate = useNavigate()

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    if (!supabase) return
    try {
      const { data: acts } = await supabase.from('activities').select('*, profiles(full_name, avatar_initials)').order('created_at', { ascending: false })
      if (acts?.length > 0) {
        const realIds = acts.map(d => d.id)
        setActivities([...acts, ...ACTIVITIES.filter(a => !realIds.includes(a.id))])
      }
    } catch (e) { console.error('[Map] activities:', e) }
    try {
      const { data: mcs } = await supabase.from('masterclasses').select('*').order('created_at', { ascending: false })
      if (mcs?.length > 0) {
        const catMap = { food: 'tag-food', craft: 'tag-craft', photography: 'tag-photo', wellness: 'tag-wellness' }
        const realIds = mcs.map(d => d.id)
        const normalized = mcs.map(m => ({ ...m, tag: `${(m.category||'').charAt(0).toUpperCase()+(m.category||'').slice(1)} · ${m.duration_hours}h`, tagClass: catMap[m.category]||'tag-food', price: Number(m.price) }))
        setMasterclasses([...normalized, ...MASTERCLASSES.filter(m => !realIds.includes(m.id))])
      }
    } catch (e) { console.error('[Map] masterclasses:', e) }
  }

  const allMarkers = [
    ...activities.filter(a => a.lat && a.lng).map(a => ({ id: a.id, coords: [a.lat, a.lng], type: 'activity' })),
    ...masterclasses.filter(m => m.lat && m.lng).map(m => ({ id: m.id, coords: [m.lat, m.lng], type: 'masterclass' })),
  ]

  const handleMarkerClick = useCallback((id) => {
    setActiveId(id)
    cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [])

  const flyCoords = activeId ? allMarkers.find(m => m.id === activeId)?.coords : null

  return (
    <div style={{ height: '100vh', position: 'relative' }}>
      <MapContainer center={[41.2995, 69.2401]} zoom={12} style={{ height: '100%', width: '100%' }} zoomControl={false}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>' />
        {allMarkers.map(m => (
          <Marker
            key={m.id}
            position={m.coords}
            icon={m.type === 'activity' ? activityPin : masterclassPin}
            eventHandlers={{ click: () => handleMarkerClick(m.id) }}
          />
        ))}
        <FlyTo coords={flyCoords} />
      </MapContainer>

      {/* Bottom Sheet */}
      <div style={{
        position: 'fixed', bottom: 'var(--nav-height)', left: '50%', transform: 'translateX(-50%)',
        width: 390, background: '#fff', borderRadius: '20px 20px 0 0',
        borderTop: '0.5px solid var(--border)', padding: '10px 0 14px', zIndex: 500,
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 999, background: 'var(--border)', margin: '0 auto 10px' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 16px', marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Masterclasses near you</span>
          <span style={{ fontSize: 12, color: 'var(--accent)', cursor: 'pointer', fontWeight: 500 }} onClick={() => navigate('/')}>See all</span>
        </div>
        <div className="scroll-hide" style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '0 16px' }}>
          {masterclasses.map(m => (
            <div
              key={m.id}
              ref={el => { cardRefs.current[m.id] = el }}
              style={{
                flexShrink: 0, width: 200, background: 'var(--bg)',
                border: activeId === m.id ? '1.5px solid var(--accent)' : '0.5px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: 12,
              }}
            >
              <span className={`tag ${m.tagClass}`}>{m.tag}</span>
              <div style={{ fontSize: 13, fontWeight: 500, marginTop: 6, lineHeight: 1.4 }}>{m.title}</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent-text)', marginTop: 6 }}>{Number(m.price).toLocaleString()} UZS</div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: 8, padding: '8px 0' }} onClick={() => navigate(`/book/${m.id}?type=masterclass`)}>Book</button>
            </div>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
