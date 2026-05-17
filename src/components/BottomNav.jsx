import { useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Home, Map as MapIcon, MessageCircle, User } from 'lucide-react'

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user } = useAuth()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!user || !supabase) return
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [user])

  async function fetchUnread() {
    try {
      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('is_read', false)
      setUnread(count || 0)
    } catch (e) { /* silent */ }
  }

  const items = [
    { label: 'Home', path: '/', icon: <Home size={24} /> },
    { label: 'Map', path: '/map', icon: <MapIcon size={24} /> },
    { label: 'Chat', path: '/chat', icon: <MessageCircle size={24} />, badge: unread > 0 },
    { label: 'Profile', path: '/profile', icon: <User size={24} /> },
  ]

  return (
    <nav className="bottom-nav ">
      {items.map(item => (
        <div
          key={item.path}
          className={`nav-item ${pathname === item.path ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          {item.icon}
          {item.badge && <span className="nav-badge" />}
          <span>{item.label}</span>
        </div>
      ))}
    </nav>
  )
}
