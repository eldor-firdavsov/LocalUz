import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Eye, EyeOff, Briefcase, GraduationCap } from 'lucide-react'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState('tourist')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [bio, setBio] = useState('')
  const [city, setCity] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    setError('')

    // Validation
    if (fullName.trim().length < 2) { setError('Full name must be at least 2 characters'); return }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Enter a valid email address'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (role === 'host' && !bio.trim()) { setError('Bio is required for hosts'); return }

    setLoading(true)

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password })

      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
        return
      }

      if (data.user) {
        // If Supabase didn't auto-login the user (session is null), force a manual login
        // so that the RLS policy for inserting the profile succeeds.
        if (!data.session) {
          await supabase.auth.signInWithPassword({ email, password })
        }

        const initials = fullName.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        const { error: profileError } = await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: fullName.trim(),
          email: email.trim(),
          role,
          bio: bio || null,
          location: city || null,
          avatar_initials: initials,
          avatar_bg: role === 'host' ? '#FEF3EA' : '#EAF3EC',
          avatar_text_color: role === 'host' ? '#8B4513' : '#1F5038',
        })

        if (profileError) {
          console.error('[Register] profile insert error:', profileError)
          setError('Account created but profile failed. Try logging in.')
        } else {
          navigate('/')
        }
      }
    } catch (e) {
      console.error('[Register] exception:', e)
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  const roles = [
    { key: 'tourist', icon: <Briefcase size={28} />, label: 'Tourist', sub: 'Explore & join activities' },
    { key: 'host', icon: <GraduationCap size={28} />, label: 'Host', sub: 'Share your skills & culture' },
  ]

  return (
    <div className="page-no-nav" style={{ padding: '40px 24px', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 500, color: 'var(--accent)' }}>LocalUz</h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Join your local travel community</p>
      </div>

      {/* Role Selector */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        {roles.map(r => (
          <button
            key={r.key}
            type="button"
            onClick={() => setRole(r.key)}
            style={{
              flex: 1, padding: '16px 12px', textAlign: 'center', cursor: 'pointer',
              borderRadius: 14,
              background: role === r.key ? 'var(--accent-light)' : 'var(--bg-surface)',
              border: role === r.key ? '2px solid var(--accent)' : '0.5px solid var(--border)',
              transition: 'all 0.15s',
            }}
          >
            <div style={{ color: role === r.key ? 'var(--accent)' : 'var(--text-secondary)', display: 'flex', justifyContent: 'center', marginBottom: 6 }}>{r.icon}</div>
            <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6, color: 'var(--text-primary)' }}>{r.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{r.sub}</div>
          </button>
        ))}
      </div>

      <form onSubmit={handleRegister}>
        {/* Full name */}
        <div className="input-group">
          <label className="input-label">Full name</label>
          <input className="input" type="text" placeholder="Your full name" value={fullName} onChange={e => setFullName(e.target.value)} required />
        </div>

        {/* Email */}
        <div className="input-group">
          <label className="input-label">Email address</label>
          <input className="input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>

        {/* Password */}
        <div className="input-group">
          <label className="input-label">Password</label>
          <div className="input-wrapper">
            <input className="input" type={showPass ? 'text' : 'password'} placeholder="At least 6 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            <span className="input-icon-right" onClick={() => setShowPass(!showPass)} style={{ display: 'flex', alignItems: 'center' }}>
              {showPass ? <EyeOff size={20} color="var(--text-secondary)" /> : <Eye size={20} color="var(--text-secondary)" />}
            </span>
          </div>
        </div>

        {/* Host-only fields */}
        {role === 'host' && (
          <>
            <div className="input-group">
              <label className="input-label">Bio</label>
              <textarea
                className="textarea"
                placeholder="Tell tourists about yourself and what you offer"
                value={bio}
                onChange={e => setBio(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Your city</label>
              <input className="input" type="text" placeholder="e.g. Tashkent, Samarkand..." value={city} onChange={e => setCity(e.target.value)} />
            </div>
          </>
        )}

        {error && <div className="error-banner">{error}</div>}

        <button
          className="btn btn-primary btn-full"
          type="submit"
          disabled={loading}
          style={{ marginTop: 4, opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', marginTop: 24 }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
      </p>
    </div>
  )
}
