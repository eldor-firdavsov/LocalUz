import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft } from 'lucide-react'

export default function PostPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('hiking')
  const [description, setDescription] = useState('')
  const [locationName, setLocationName] = useState('')
  const [dateTime, setDateTime] = useState('')
  const [spotsTotal, setSpotsTotal] = useState(5)
  const [isFree, setIsFree] = useState(true)
  const [price, setPrice] = useState(0)
  
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!user) return

    if (!title.trim() || !description.trim() || !locationName.trim() || !dateTime) {
      setError('Please fill in all required fields.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const { error: insertError } = await supabase.from('activities').insert({
        host_id: user.id,
        category,
        title: title.trim(),
        description: description.trim(),
        location_name: locationName.trim(),
        date_time: new Date(dateTime).toISOString(),
        date_label: new Date(dateTime).toLocaleDateString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit' }),
        spots_total: Number(spotsTotal),
        spots_left: Number(spotsTotal),
        is_free: isFree,
        price: isFree ? 0 : Number(price),
        lat: 41.2995 + (Math.random() * 0.05 - 0.025), // Mock coordinates around Tashkent
        lng: 69.2401 + (Math.random() * 0.05 - 0.025), // Mock coordinates around Tashkent
      })

      if (insertError) {
        console.error('[Post] error:', insertError)
        setError('Failed to post activity. Please try again.')
        setLoading(false)
        return
      }

      navigate('/')
    } catch (err) {
      console.error('[Post] exception:', err)
      setError('Something went wrong.')
      setLoading(false)
    }
  }

  return (
    <div className="page-no-nav" style={{ paddingBottom: 40 }}>
      {/* Header */}
      <div className="page-header">
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}><ArrowLeft size={24} /></button>
        <span style={{ fontSize: 16, fontWeight: 500 }}>Create Activity</span>
        <div style={{ width: 24 }} />
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '24px 16px 0' }}>
        
        {/* Title */}
        <div className="input-group">
          <label className="input-label">Activity Title *</label>
          <input className="input" type="text" placeholder="e.g. Sunset Hike at Chimgan" value={title} onChange={e => setTitle(e.target.value)} required />
        </div>

        {/* Category */}
        <div className="input-group">
          <label className="input-label">Category *</label>
          <select className="input" style={{ background: '#fff' }} value={category} onChange={e => setCategory(e.target.value)} required>
            <option value="hiking">Hiking</option>
            <option value="food">Food</option>
            <option value="walk">Walk</option>
            <option value="photography">Photography</option>
            <option value="art">Art</option>
            <option value="nightlife">Nightlife</option>
            <option value="wellness">Wellness</option>
          </select>
        </div>

        {/* Location */}
        <div className="input-group">
          <label className="input-label">Location *</label>
          <input className="input" type="text" placeholder="Where are we meeting?" value={locationName} onChange={e => setLocationName(e.target.value)} required />
        </div>

        {/* Date & Time */}
        <div className="input-group">
          <label className="input-label">Date and Time *</label>
          <input className="input" type="datetime-local" value={dateTime} onChange={e => setDateTime(e.target.value)} required />
        </div>

        {/* Spots */}
        <div className="input-group">
          <label className="input-label">Spots Available *</label>
          <input className="input" type="number" min="1" value={spotsTotal} onChange={e => setSpotsTotal(e.target.value)} required />
        </div>

        {/* Price Toggle */}
        <div className="input-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
          <label className="input-label" style={{ marginBottom: 0 }}>Is this activity free?</label>
          <input type="checkbox" checked={isFree} onChange={e => setIsFree(e.target.checked)} style={{ width: 20, height: 20, accentColor: 'var(--accent)' }} />
        </div>

        {/* Price Input */}
        {!isFree && (
          <div className="input-group" style={{ marginTop: 8 }}>
            <label className="input-label">Price per person (UZS) *</label>
            <input className="input" type="number" min="0" placeholder="e.g. 50000" value={price} onChange={e => setPrice(e.target.value)} required={!isFree} />
          </div>
        )}

        {/* Description */}
        <div className="input-group">
          <label className="input-label">Description *</label>
          <textarea className="textarea" placeholder="Tell people what to expect, what to bring, etc." value={description} onChange={e => setDescription(e.target.value)} required />
        </div>

        {error && <div className="error-banner" style={{ marginTop: 12 }}>{error}</div>}

        <button 
          type="submit" 
          className="btn btn-primary btn-full" 
          disabled={loading}
          style={{ marginTop: 24, opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Posting...' : 'Post Activity'}
        </button>

      </form>
    </div>
  )
}
