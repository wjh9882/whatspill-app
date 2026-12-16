'use client'

import type { ReactNode } from 'react'
import { Bell, ChevronLeft, House, Settings, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TabId } from '@/lib/whatspill-data'
import { Logo } from './brand'

export function AppHeader({ alarmCount, onOpenAlarms }: { alarmCount: number; onOpenAlarms: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-background px-5">
      <Logo />
      <button
        type="button"
        onClick={onOpenAlarms}
        aria-label={alarmCount > 0 ? `내 복약 알림 ${alarmCount}개` : '내 복약 알림'}
        className="relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted active:scale-95"
      >
        <Bell className="size-6" strokeWidth={2} />
        {alarmCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-primary-foreground">
            {alarmCount}
          </span>
        )}
      </button>
    </header>
  )
}

export function SubHeader({ title, onBack, right }: { title?: string; onBack: () => void; right?: ReactNode }) {
  return (
    <header className="relative flex h-14 shrink-0 items-center justify-between bg-background px-2">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 items-center gap-0.5 rounded-xl px-2 text-base font-medium text-foreground transition-colors hover:bg-muted"
      >
        <ChevronLeft className="size-6" strokeWidth={2} aria-hidden="true" />
        뒤로
      </button>
      {title && (
        <h2 className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-base font-bold text-foreground">
          {title}
        </h2>
      )}
      <div className="flex min-w-10 justify-end">{right}</div>
    </header>
  )
}

const TABS: { id: TabId; label: string; icon: typeof House }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'favorites', label: 'Favorites', icon: Star },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function TabBar({ active, onChange }: { active: TabId | null; onChange: (tab: TabId) => void }) {
  return (
    <nav aria-label="하단 메뉴" className="shrink-0 border-t bg-background pb-6 pt-1.5">
      <ul className="grid grid-cols-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const selected = active === id
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange(id)}
                aria-current={selected ? 'page' : undefined}
                className={cn(
                  'flex w-full flex-col items-center gap-1 py-1.5 transition-colors',
                  selected ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                <Icon
                  className={cn('size-6', selected && id === 'favorites' && 'fill-foreground')}
                  strokeWidth={selected ? 2.4 : 2}
                  aria-hidden="true"
                />
                <span className={cn('text-[11px]', selected ? 'font-bold' : 'font-medium')}>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-28 z-30 flex justify-center px-6 transition-all duration-300',
        message ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
      )}
    >
      {message && (
        <span className="rounded-2xl bg-foreground/90 px-4 py-3 text-sm font-medium text-background shadow-lg">
          {message}
        </span>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-8 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">{icon}</div>
      <p className="text-base font-bold text-foreground">{title}</p>
      <p className="text-pretty text-sm text-muted-foreground">{body}</p>
    </div>
  )
}

export function BrandBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit rounded-lg bg-accent px-2 py-1 text-xs font-medium text-accent-foreground">
      {children}
    </span>
  )
}
