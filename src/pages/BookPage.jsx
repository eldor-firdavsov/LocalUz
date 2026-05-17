import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ACTIVITIES, MASTERCLASSES } from '../data'
import { ArrowLeft, MapPin, Calendar } from 'lucide-react'

export default function BookPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type') || 'masterclass'
  const navigate = useNavigate()
  const { user, profile } = useAuth()

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState(profile?.full_name || '')
  const [people, setPeople] = useState(1)
  const [date, setDate] = useState('')
  const [requests, setRequests] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { if (profile?.full_name) setName(profile.full_name) }, [profile])

  useEffect(() => {
    const source = type === 'activity' ? ACTIVITIES : MASTERCLASSES
    const staticItem = source.find(i => i.id === id)
    if (staticItem) { setItem(staticItem); setLoading(false); return }

    if (!supabase) { setLoading(false); return }
    const table = type === 'activity' ? 'activities' : 'masterclasses'
    supabase.from(table).select('*').eq('id', id).single()
      .then(({ data }) => { if (data) setItem(data); setLoading(false) })
      .catch(e => { console.error('[Book] fetch:', e); setLoading(false) })
  }, [id, type])

  const unitPrice = Number(item?.price) || 0
  const isFree = type === 'activity' && (item?.is_free !== false && unitPrice === 0)
  const total = unitPrice * people

  async function handleConfirm() {
    if (!user || !item) return
    setError('')
    setSubmitting(true)

    try {
      const { data, error: insertError } = await supabase.from('bookings').insert({
        user_id: user.id,
        item_id: id,
        item_type: type,
        item_title: item.title,
        item_location: item.location_name,
        people_count: people,
        special_requests: requests || null,
        total_price: total,
        booking_date: date || null,
        status: 'confirmed',
      }).select().single()

      if (insertError) {
        console.error('[Book] insert error:', insertError)
        setError('Booking failed. Please try again.')
        setSubmitting(false)
        return
      }

      if (type === 'activity' && !id.startsWith('static-')) {
        await supabase.rpc('decrement_spots', { activity_id: id, decrement_by: people }).catch(e => console.error('[Book] rpc:', e))
      }

      navigate('/confirmation', { state: { booking: data, item } })
    } catch (e) {
      console.error('[Book] exception:', e)
      setError('Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div style={{ padding: 16 }}>
      <div className="skeleton" style={{ height: 24, width: '40%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 120, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 200 }} />
    </div>
  )

  if (!item) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <p className="text-secondary">Item not found.</p>
      <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/')}>Back to feed</button>
    </div>
  )

  return (
    <div className="page-no-nav" style={{ paddingBottom: 32 }}>
      {/* Header */}
      <div className="page-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}><ArrowLeft size={24} /></button>
        <span style={{ fontSize: 14, fontWeight: 500 }}>Book a spot</span>
        <div style={{ width: 24 }} />
      </div>

      {/* Summary Card */}
      <div className="card" style={{ margin: '16px 16px 0' }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{item.title}</div>
        {item.location_name && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {item.location_name}</div>}
        {item.date_time && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} /> {typeof item.date_time === 'string' ? item.date_time : new Date(item.date_time).toLocaleDateString()}</div>}
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 6, color: 'var(--accent-text)' }}>
          {isFree ? 'Free' : `${unitPrice.toLocaleString()} UZS per person`}
        </div>
      </div>

      {/* Form */}
      <div style={{ padding: '20px 16px 0' }}>
        <div className="input-group">
          <label className="input-label">Full name</label>
          <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Number of people</label>
          <input className="input" type="number" min="1" value={people} onChange={e => setPeople(Math.max(1, Number(e.target.value)))} />
        </div>
        <div className="input-group">
          <label className="input-label">Date</label>
          <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Special requests</label>
          <textarea className="textarea" placeholder="Any special requests..." value={requests} onChange={e => setRequests(e.target.value)} />
        </div>
      </div>

      {/* Price Summary */}
      {!isFree && (
        <div className="card-surface" style={{ margin: '0 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-secondary)' }}>
            <span>Price per person</span>
            <span>{unitPrice.toLocaleString()} UZS</span>
          </div>
          <div className="divider" style={{ margin: '10px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600 }}>
            <span>Total</span>
            <span>{total.toLocaleString()} UZS</span>
          </div>
        </div>
      )}

      {error && <div className="error-banner" style={{ margin: '12px 16px 0' }}>{error}</div>}

      <div style={{ padding: '24px 16px 0' }}>
        <button
          className="btn btn-primary btn-full"
          disabled={submitting}
          style={{ opacity: submitting ? 0.7 : 1 }}
          onClick={handleConfirm}
        >{submitting ? 'Confirming...' : 'Confirm booking'}</button>
      </div>
    </div>
  )
}
