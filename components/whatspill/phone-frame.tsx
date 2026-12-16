'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { BatteryFull, SignalHigh, Wifi } from 'lucide-react'

const BEZEL = 12
const SCREEN_W = 375
const SCREEN_H = 812
const FRAME_W = SCREEN_W + BEZEL * 2
const FRAME_H = SCREEN_H + BEZEL * 2
const MARGIN = 24

export function PhoneFrame({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const update = () =>
      setScale(
        Math.min(1, (window.innerHeight - MARGIN * 2) / FRAME_H, (window.innerWidth - MARGIN * 2) / FRAME_W),
      )
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return (
    <main className="flex h-dvh w-full items-center justify-center overflow-hidden bg-canvas">
      <h1 className="sr-only">WhatsPill AI 알약 인식 및 복약 관리</h1>
      <div className="relative" style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
        <div
          className="absolute left-0 top-0 rounded-[56px] bg-foreground shadow-2xl"
          style={{ width: FRAME_W, height: FRAME_H, padding: BEZEL, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        >
          <div
            className="relative flex flex-col overflow-hidden rounded-[44px] bg-background"
            style={{ width: SCREEN_W, height: SCREEN_H }}
          >
            <StatusBar />
            <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-1/2 z-50 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-foreground"
            />
          </div>
        </div>
      </div>
    </main>
  )
}

function StatusBar() {
  return (
    <div className="relative z-[60] flex h-[47px] shrink-0 items-center justify-between bg-background px-7 pt-1">
      <span className="text-[15px] font-bold tracking-tight text-foreground">9:41</span>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[11px] h-[34px] w-[120px] -translate-x-1/2 rounded-full bg-foreground"
      />
      <div className="flex items-center gap-1 text-foreground" aria-hidden="true">
        <SignalHigh className="size-4" strokeWidth={2.75} />
        <Wifi className="size-4" strokeWidth={2.75} />
        <BatteryFull className="size-6" strokeWidth={2} />
      </div>
    </div>
  )
}
