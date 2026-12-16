'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export function PillMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <g transform="rotate(-45 24 24)">
        <rect x="6" y="15" width="36" height="18" rx="9" className="fill-accent" />
        <path d="M24 15h9a9 9 0 0 1 0 18h-9z" className="fill-primary" />
        <rect x="6" y="15" width="36" height="18" rx="9" fill="none" className="stroke-primary" strokeWidth="2.5" />
      </g>
    </svg>
  )
}

export function Logo({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  return (
    <div className="flex items-center gap-1.5">
      <PillMark className={size === 'lg' ? 'size-16' : 'size-6'} />
      <span
        className={cn(
          'font-extrabold tracking-tight text-foreground',
          size === 'lg' ? 'text-[34px]' : 'text-[19px]',
        )}
      >
        WhatsPill
      </span>
    </div>
  )
}

export function Splash() {
  const [phase, setPhase] = useState<'show' | 'fade' | 'done'>('show')

  useEffect(() => {
    const fade = setTimeout(() => setPhase('fade'), 1600)
    const done = setTimeout(() => setPhase('done'), 2600)
    return () => {
      clearTimeout(fade)
      clearTimeout(done)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <div
      role="status"
      aria-label="WhatsPill 시작 중"
      className={cn(
        'absolute inset-0 z-40 flex items-center justify-center bg-background transition-opacity duration-1000 ease-out',
        phase === 'fade' && 'pointer-events-none opacity-0',
      )}
    >
      <div className="flex flex-col items-center gap-3 animate-in fade-in zoom-in-95 duration-500">
        <PillMark className="size-20" />
        <span className="text-[34px] font-extrabold tracking-tight text-foreground">WhatsPill</span>
      </div>
    </div>
  )
}
