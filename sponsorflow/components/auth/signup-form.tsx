'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { User, Mail, Lock, Building2, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react'
import { CyberSpinner } from '@/components/shared/cyber-loader'

export function SignupForm() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [organizationName, setOrganizationName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const router = useRouter()

  const checkPasswordStrength = (pass: string) => {
    let strength = 0
    if (pass.length >= 6) strength++
    if (pass.length >= 8) strength++
    if (/[A-Z]/.test(pass)) strength++
    if (/[0-9]/.test(pass)) strength++
    if (/[^A-Za-z0-9]/.test(pass)) strength++
    setPasswordStrength(strength)
  }

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            organization_name: organizationName,
          },
        },
      })

      if (authError) {
        setError(authError.message)
        return
      }

      if (!authData.user) {
        setError('Failed to create user account')
        return
      }

      // Create organization
      const { data: orgData, error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: organizationName,
          owner_id: authData.user.id,
        })
        .select()
        .single()

      if (orgError) {
        console.error('Error creating organization:', orgError)
        setError('Failed to create organization')
        return
      }

      // Create organization membership
      const { error: memberError } = await supabase
        .from('memberships')
        .insert({
          organization_id: orgData.id,
          user_id: authData.user.id,
          role: 'owner',
        })

      if (memberError) {
        console.error('Error creating membership:', memberError)
        setError('Failed to set up organization membership')
        return
      }

      // Create user profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: fullName,
          email: email,
        })

      if (profileError) {
        console.error('Error creating profile:', profileError)
        // Continue anyway as this is not critical
      }

      // Redirect to onboarding
      router.push('/onboarding/welcome')
      router.refresh()
    } catch (err) {
      setError('An unexpected error occurred')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignup = async () => {
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback?next=/onboarding/welcome`,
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

  const getPasswordStrengthColor = () => {
    if (passwordStrength === 0) return 'from-gray-400 to-gray-500'
    if (passwordStrength <= 2) return 'from-red-400 to-orange-400'
    if (passwordStrength <= 3) return 'from-yellow-400 to-lime-400'
    return 'from-lime-400 to-green-400'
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

      <form onSubmit={handleEmailSignup} className="space-y-5">
        {/* Full name field */}
        <div className="space-y-2">
          <label
            htmlFor="fullName"
            className="block text-sm font-medium text-muted-foreground"
          >
            Full Name
          </label>
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-pink-400 to-lime-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-300 ${focusedField === 'fullName' ? 'opacity-30' : ''}`} />
            <div className="relative flex items-center">
              <User className="absolute left-3 h-5 w-5 text-muted-foreground/50" />
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onFocus={() => setFocusedField('fullName')}
                onBlur={() => setFocusedField(null)}
                className="w-full pl-10 pr-3 py-3 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-pink-400/50 transition-all placeholder-muted-foreground/30"
                placeholder="John Doe"
              />
            </div>
          </div>
        </div>

        {/* Email field */}
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-muted-foreground"
          >
            Email Address
          </label>
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-pink-400 to-lime-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-300 ${focusedField === 'email' ? 'opacity-30' : ''}`} />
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
                className="w-full pl-10 pr-3 py-3 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-pink-400/50 transition-all placeholder-muted-foreground/30"
                placeholder="you@example.com"
              />
            </div>
          </div>
        </div>

        {/* Password field with strength indicator */}
        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-muted-foreground"
          >
            Password
          </label>
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-pink-400 to-lime-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-300 ${focusedField === 'password' ? 'opacity-30' : ''}`} />
            <div className="relative flex items-center">
              <Lock className="absolute left-3 h-5 w-5 text-muted-foreground/50" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  checkPasswordStrength(e.target.value)
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                className="w-full pl-10 pr-3 py-3 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-pink-400/50 transition-all placeholder-muted-foreground/30"
                placeholder="••••••••"
                minLength={6}
              />
            </div>
          </div>
          {/* Password strength indicator */}
          {password && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className="flex-1 h-1 rounded-full bg-muted/30 overflow-hidden"
                  >
                    <div
                      className={`h-full bg-gradient-to-r ${getPasswordStrengthColor()} transition-all duration-300`}
                      style={{ width: passwordStrength >= level ? '100%' : '0%' }}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground/60">
                {passwordStrength === 0 && 'Enter at least 6 characters'}
                {passwordStrength === 1 && 'Weak password'}
                {passwordStrength === 2 && 'Fair password'}
                {passwordStrength === 3 && 'Good password'}
                {passwordStrength === 4 && 'Strong password'}
                {passwordStrength === 5 && 'Excellent password'}
              </p>
            </div>
          )}
        </div>

        {/* Organization name field */}
        <div className="space-y-2">
          <label
            htmlFor="organizationName"
            className="block text-sm font-medium text-muted-foreground"
          >
            Organization Name
          </label>
          <div className="relative group">
            <div className={`absolute -inset-0.5 bg-gradient-to-r from-pink-400 to-lime-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-300 ${focusedField === 'organizationName' ? 'opacity-30' : ''}`} />
            <div className="relative flex items-center">
              <Building2 className="absolute left-3 h-5 w-5 text-muted-foreground/50" />
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                onFocus={() => setFocusedField('organizationName')}
                onBlur={() => setFocusedField(null)}
                className="w-full pl-10 pr-3 py-3 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-pink-400/50 transition-all placeholder-muted-foreground/30"
                placeholder="Acme Inc."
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
          <div className="absolute -inset-1 bg-gradient-to-r from-pink-400 to-lime-400 rounded-lg blur opacity-50 group-hover:opacity-75 transition duration-300" />
          <div className="relative bg-gradient-to-r from-pink-500 to-lime-500 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 group-hover:shadow-2xl transition-all">
            {loading ? (
              <>
                <CyberSpinner className="h-5 w-5" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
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
        onClick={handleGoogleSignup}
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
          <span>Sign up with Google</span>
        </div>
      </button>

      <p className="text-xs text-muted-foreground/60 text-center flex items-center justify-center gap-1">
        <CheckCircle className="h-3 w-3" />
        By signing up, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  )
}