import { createBrowserClient } from '@supabase/ssr'

/**
 * Create a Supabase client for use in the browser
 * This client is used in Client Components and client-side code
 */
export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://pekmxohlectjeozyovlb.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBla214b2hsZWN0amVvenlvdmxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1MTQwODUsImV4cCI6MjA4MjA5MDA4NX0.PXx7XL5ltO01r4az-Y0GD9k_yR-Gd1VK14feiBHVy10'

  return createBrowserClient(
    supabaseUrl,
    supabaseAnonKey
  )
}
