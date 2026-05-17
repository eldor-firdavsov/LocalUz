import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabaseConfigured || !supabase) {
      setLoading(false)
      return
    }

    // Auto-login logic
    async function autoLogin() {
      const email = 'static_tourist@localuz.com'
      const password = 'password123'
      
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        // Doesn't exist, create it
        const { data: signUpData } = await supabase.auth.signUp({ email, password })
        if (signUpData?.user) {
          await supabase.from('profiles').insert({
            id: signUpData.user.id,
            full_name: 'Demo Tourist',
            email: email,
            role: 'tourist',
            avatar_initials: 'DT'
          }).catch(console.error)
          fetchProfile(signUpData.user.id)
        }
      } else if (data?.user) {
        fetchProfile(data.user.id)
      } else {
        setLoading(false)
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        fetchProfile(session.user.id)
      } else {
        autoLogin()
      }
    }).catch((e) => {
      console.error('[AuthContext] getSession failed:', e)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchProfile(session.user.id)
      else autoLogin()
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
      if (error) console.error('[AuthContext] fetchProfile error:', error)
      setProfile(data || null)
    } catch (e) {
      console.error('[AuthContext] fetchProfile exception:', e)
    }
    setLoading(false)
  }

  const value = { user, profile, loading, fetchProfile, supabaseConfigured }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
