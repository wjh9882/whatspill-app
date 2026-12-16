'use client'

import { BellOff, CalendarPlus, Trash2 } from 'lucide-react'
import { downloadCalendar } from '@/lib/ics'
import type { Alarm } from '@/lib/whatspill-data'
import { EmptyState, SubHeader } from './app-chrome'

export function AlarmsScreen({
  alarms,
  onBack,
  onDelete,
  onExported,
}: {
  alarms: Alarm[]
  onBack: () => void
  onDelete: (id: string) => void
  onExported: () => void
}) {
  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time))

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-background">
      <SubHeader title="내 복약 알림" onBack={onBack} />
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6 pt-2">
        {sorted.length === 0 ? (
          <EmptyState
            icon={<BellOff className="size-6" aria-hidden="true" />}
            title="등록된 알림이 없어요"
            body="약 상세 화면에서 복용 시간을 정하고 '이 시간에 알림 받기'를 눌러보세요."
          />
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              총 <span className="font-bold text-foreground">{sorted.length}개</span>의 알림이 매일 울려요
            </p>
            <ul className="flex flex-col gap-3">
              {sorted.map((alarm) => (
                <li key={alarm.id} className="flex items-center gap-4 rounded-3xl bg-muted px-5 py-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-sm font-medium text-muted-foreground">매일 {alarm.slotLabel}</p>
                    <p className="text-3xl font-bold tracking-tight text-foreground tabular-nums">{alarm.time}</p>
                    <p className="truncate text-sm text-foreground">{alarm.drugName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(alarm.id)}
                    aria-label={`${alarm.drugName} ${alarm.slotLabel} ${alarm.time} 알림 삭제`}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <button
          type="button"
          disabled={sorted.length === 0}
          onClick={() => {
            downloadCalendar(sorted)
            onExported()
          }}
          className="mt-auto flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground transition-transform active:scale-[0.98] disabled:bg-muted disabled:text-muted-foreground"
        >
          <CalendarPlus className="size-5" aria-hidden="true" />
          스마트폰 캘린더(.ics)에 저장
        </button>
      </div>
    </div>
  )
}
