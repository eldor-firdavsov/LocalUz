import { useNavigate, useLocation, Navigate } from 'react-router-dom'

export default function ConfirmationPage() {
  const navigate = useNavigate()
  const { state } = useLocation()

  if (!state) return <Navigate to="/" replace />

  const { booking, item } = state
  const isFree = Number(booking?.total_price || 0) === 0
  const totalLabel = isFree ? 'Free' : `${Number(booking?.total_price || 0).toLocaleString()} UZS`

  return (
    <div className="page-no-nav" style={{ padding: '32px 16px', textAlign: 'center' }}>
      {/* Green Checkmark */}
      <div style={{
        width: 72, height: 72, borderRadius: '50%', margin: '32px auto 0',
        background: 'var(--accent-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 32, color: 'var(--accent)', lineHeight: 1 }}>✓</span>
      </div>

      <h1 style={{ fontSize: 22, fontWeight: 500, marginTop: 20 }}>Booking confirmed! 🎉</h1>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>
        You're all set. The host will contact you soon with the details.
      </p>

      {/* Summary Card */}
      {item && (
        <div className="card" style={{ textAlign: 'left', marginTop: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{item.title}</div>
          {item.date_time && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6 }}>📅 {typeof item.date_time === 'string' ? item.date_time : ''}</div>}
          {item.location_name && <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>📍 {item.location_name}</div>}
          {booking?.people_count && (
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              👥 {booking.people_count} {booking.people_count === 1 ? 'person' : 'people'}
            </div>
          )}
          <div className="divider" style={{ margin: '10px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 600 }}>
            <span>Total</span>
            <span>{totalLabel}</span>
          </div>
        </div>
      )}

      <button className="btn btn-primary btn-full" style={{ marginTop: 24 }} onClick={() => navigate('/')}>
        Back to explore
      </button>
      <button className="btn btn-ghost btn-full" style={{ marginTop: 8 }} onClick={() => navigate('/chat')}>
        View messages
      </button>
    </div>
  )
}
