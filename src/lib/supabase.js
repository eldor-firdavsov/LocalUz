import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Log on startup to confirm env vars loaded
console.log('[LocalUz] Supabase URL:', supabaseUrl ? '✓ loaded' : '✗ UNDEFINED')
console.log('[LocalUz] Supabase Key:', supabaseKey ? '✓ loaded' : '✗ UNDEFINED')

export const supabaseConfigured = !!(supabaseUrl && supabaseKey)

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : null
