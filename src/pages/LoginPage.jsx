import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) {
        setError('Wrong email address or password')
        setLoading(false)
        return
      }
      navigate('/')
    } catch (e) {
      console.error('[Login] exception:', e)
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="page-no-nav" style={{ padding: '48px 24px', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <h1 style={{ fontSize: 24, fontWeight: 500 }}>Welcome back</h1>
        <p style={{ fontSize: 14, color: 'var(--accent)', marginTop: 4, fontWeight: 500 }}>LocalUz</p>
      </div>

      <form onSubmit={handleLogin}>
        {/* Email */}
        <div className="input-group">
          <label className="input-label">Email address</label>
          <input
            className="input"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Password */}
        <div className="input-group">
          <label className="input-label">Password</label>
          <div className="input-wrapper">
            <input
              className="input"
              type={showPass ? 'text' : 'password'}
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="input-icon-right" onClick={() => setShowPass(!showPass)} style={{ display: 'flex', alignItems: 'center' }}>
              {showPass ? <EyeOff size={20} color="var(--text-secondary)" /> : <Eye size={20} color="var(--text-secondary)" />}
            </span>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <button
          className="btn btn-primary btn-full"
          type="submit"
          disabled={loading}
          style={{ marginTop: 8, opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', marginTop: 24 }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 500, textDecoration: 'none' }}>Register</Link>
      </p>
    </div>
  )
}
