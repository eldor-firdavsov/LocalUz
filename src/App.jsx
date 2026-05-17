import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import FeedPage from './pages/FeedPage'
import MapPage from './pages/MapPage'
import ProfilePage from './pages/ProfilePage'
import DetailPage from './pages/DetailPage'
import BookPage from './pages/BookPage'
import ConfirmationPage from './pages/ConfirmationPage'
import ChatPage from './pages/ChatPage'
import ChatDetailPage from './pages/ChatDetailPage'
import PostPage from './pages/PostPage'
import { supabaseConfigured } from './lib/supabase'

export default function App() {
  if (!supabaseConfigured) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <div className="error-banner" style={{ fontSize: 15, fontWeight: 500 }}>
          Supabase not configured
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
          Check your .env file for VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
        </p>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
      <Route path="/map" element={<ProtectedRoute><MapPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/activity/:id" element={<ProtectedRoute><DetailPage /></ProtectedRoute>} />
      <Route path="/book/:id" element={<ProtectedRoute><BookPage /></ProtectedRoute>} />
      <Route path="/confirmation" element={<ProtectedRoute><ConfirmationPage /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
      <Route path="/chat/:conversationId" element={<ProtectedRoute><ChatDetailPage /></ProtectedRoute>} />
      <Route path="/post" element={<ProtectedRoute><PostPage /></ProtectedRoute>} />
    </Routes>
  )
}
