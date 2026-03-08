'use client'

import { useEffect, useState } from 'react'

interface CyberLoaderProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
}

export function CyberLoader({ size = 'md', text = 'Loading' }: CyberLoaderProps) {
  const [dots, setDots] = useState('')

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'))
    }, 400)
    return () => clearInterval(interval)
  }, [])

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-32 h-32'
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <div className="relative">
        {/* Outer rotating ring */}
        <div className={`${sizeClasses[size]} relative`}>
          <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-spin" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin"
            style={{ animationDuration: '1s' }}
          />

          {/* Middle pulsing ring */}
          <div className="absolute inset-2 rounded-full border-2 border-pink-400/20 animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
          />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-pink-400 animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
          />

          {/* Inner glowing core */}
          <div className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-400 to-pink-400 animate-pulse blur-md opacity-50" />
          <div className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-400 to-pink-400 animate-pulse" />

          {/* Center dot */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white animate-ping" />
          </div>
        </div>
      </div>

      {/* Loading text with animated dots */}
      {text && (
        <div className="text-lg font-medium">
          <span className="bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">
            {text}{dots}
          </span>
        </div>
      )}
    </div>
  )
}

// Full page loader with backdrop
export function CyberPageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md">
      {/* Animated background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-400/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        />
      </div>

      {/* Grid lines animation */}
      <div className="absolute inset-0 opacity-10">
        <div className="h-full w-full"
          style={{
            backgroundImage: `
              linear-gradient(0deg, transparent 24%, hsl(187 92% 69% / 0.05) 25%, hsl(187 92% 69% / 0.05) 26%, transparent 27%, transparent 74%, hsl(187 92% 69% / 0.05) 75%, hsl(187 92% 69% / 0.05) 76%, transparent 77%, transparent),
              linear-gradient(90deg, transparent 24%, hsl(330 85% 65% / 0.05) 25%, hsl(330 85% 65% / 0.05) 26%, transparent 27%, transparent 74%, hsl(330 85% 65% / 0.05) 75%, hsl(330 85% 65% / 0.05) 76%, transparent 77%, transparent)
            `,
            backgroundSize: '100px 100px',
            animation: 'gridMove 10s linear infinite'
          }}
        />
      </div>

      {/* Main loader */}
      <div className="relative">
        <CyberLoader size="lg" text="Initializing System" />
      </div>
    </div>
  )
}

// Skeleton loader with gradient wave
export function CyberSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent -translate-x-full animate-shimmer"
        style={{
          animation: 'shimmer 2s infinite'
        }}
      />
      <div className="h-full w-full bg-muted/30 backdrop-blur-sm" />
    </div>
  )
}

// Inline spinner for buttons
export function CyberSpinner({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}

// Progress bar with neon glow
export function CyberProgress({ value, max = 100 }: { value: number; max?: number }) {
  const percentage = Math.min((value / max) * 100, 100)

  return (
    <div className="relative w-full h-2 bg-muted/30 rounded-full overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-pink-400 opacity-20 blur-sm"
        style={{ width: `${percentage}%` }}
      />

      {/* Main progress bar */}
      <div
        className="relative h-full bg-gradient-to-r from-cyan-400 to-pink-400 rounded-full transition-all duration-500 ease-out"
        style={{ width: `${percentage}%` }}
      >
        {/* Animated shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shine"
          style={{
            animation: 'shine 2s infinite'
          }}
        />
      </div>

      {/* Leading edge glow */}
      {percentage > 0 && percentage < 100 && (
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full blur-md animate-pulse"
          style={{ left: `${percentage}%`, marginLeft: '-8px' }}
        />
      )}
    </div>
  )
}

// Data loading states with stagger animation
export function CyberDataLoader({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 animate-slideInUp"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <CyberSkeleton className="w-12 h-12 rounded-full" />
          <div className="flex-1 space-y-2">
            <CyberSkeleton className="h-4 w-3/4" />
            <CyberSkeleton className="h-3 w-1/2" />
          </div>
          <CyberSkeleton className="w-20 h-8 rounded-lg" />
        </div>
      ))}
    </div>
  )
}