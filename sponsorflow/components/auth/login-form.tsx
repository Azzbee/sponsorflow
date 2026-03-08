'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react'
import { CyberSpinner } from '@/components/shared/cyber-loader'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const router = useRouter()

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback?next=/dashboard`,
        },
      })

      if (error) {
        setError(error.message)
      }
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Error message with cyberpunk styling */}
      {error && (
        <div className="relative">
          <div className="absolute -inset-1 bg-red-500/20 blur-xl rounded-lg animate-pulse" />
          <div className="relative bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span className="text-sm">{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleEmailLogin} className="space-y-5">
        {/* Email field with cyberpunk styling */}
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-muted-foreground"
          >
            Email Address
          </label>
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-cyan-400 to-pink-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-300 ${focusedField === 'email' ? 'opacity-30' : ''}`} />
            <div className="relative flex items-center">
              <Mail className="absolute left-3 h-5 w-5 text-muted-foreground/50" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                className="w-full pl-10 pr-3 py-3 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all placeholder-muted-foreground/30"
                placeholder="you@example.com"
              />
            </div>
          </div>
        </div>

        {/* Password field with cyberpunk styling */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-muted-foreground"
            >
              Password
            </label>
            <a
              href="/reset-password"
              className="text-sm bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent hover:underline transition-all"
            >
              Forgot password?
            </a>
          </div>
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-cyan-400 to-pink-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-300 ${focusedField === 'password' ? 'opacity-30' : ''}`} />
            <div className="relative flex items-center">
              <Lock className="absolute left-3 h-5 w-5 text-muted-foreground/50" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                className="w-full pl-10 pr-3 py-3 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all placeholder-muted-foreground/30"
                placeholder="••••••••"
              />
            </div>
          </div>
        </div>

        {/* Submit button with neon effect */}
        <button
          type="submit"
          disabled={loading}
          className="relative w-full group overflow-hidden rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-pink-400 rounded-lg blur opacity-50 group-hover:opacity-75 transition duration-300" />
          <div className="relative bg-gradient-to-r from-cyan-500 to-pink-500 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 group-hover:shadow-2xl transition-all">
            {loading ? (
              <>
                <CyberSpinner className="h-5 w-5" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </div>
        </button>
      </form>

      {/* Divider with cyberpunk styling */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/30"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-background text-muted-foreground/60">Or continue with</span>
        </div>
      </div>

      {/* Google button with hover effects */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="relative w-full group overflow-hidden rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="absolute -inset-0.5 bg-gradient-to-r from-gray-600 to-gray-700 rounded-lg blur opacity-0 group-hover:opacity-30 transition duration-300" />
        <div className="relative bg-card/50 hover:bg-card/70 border border-border/50 text-foreground font-medium py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-3">
          {/* Google logo with glow effect */}
          <div className="relative">
            <div className="absolute inset-0 bg-white blur-md opacity-0 group-hover:opacity-50 transition-opacity" />
            <svg className="w-5 h-5 relative" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          </div>
          <span>Sign in with Google</span>
        </div>
      </button>
    </div>
  )
}