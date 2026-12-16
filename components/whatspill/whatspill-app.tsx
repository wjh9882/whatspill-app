'use client'

import { useCallback, useRef, useState, type CSSProperties } from 'react'
import {
  FONT_SCALES,
  getDrug,
  type Alarm,
  type Drug,
  type FontScale,
  type Profile,
  type TabId,
  type TimeSlot,
} from '@/lib/whatspill-data'
import { Splash } from './brand'
import { AppHeader, TabBar, Toast } from './app-chrome'
import { EMPTY_SCAN, HomeTab, type ScanState } from './home-tab'
import { DrugDetail } from './drug-detail'
import { FavoritesTab } from './favorites-tab'
import { SettingsTab } from './settings-tab'
import { AlarmsScreen } from './alarms-screen'

export function WhatsPillApp() {
  const [fontScale, setFontScale] = useState<FontScale>('normal')
  const [tab, setTab] = useState<TabId>('home')
  const [detailId, setDetailId] = useState<string | null>(null)
  const [showAlarms, setShowAlarms] = useState(false)
  const [scan, setScan] = useState<ScanState>(EMPTY_SCAN)
  const [scannedDrugs, setScannedDrugs] = useState<Record<string, Drug>>({})
  const [favorites, setFavorites] = useState<string[]>([])
  const [alarms, setAlarms] = useState<Alarm[]>([])
  const [profile, setProfile] = useState<Profile>({ nickname: '', ageGroup: '', memo: '' })
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const notify = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }, [])

  const findDrug = (id: string) => scannedDrugs[id] ?? getDrug(id)
  const detail = detailId ? findDrug(detailId) : undefined

  const registerScannedDrugs = (drugs: Drug[]) =>
    setScannedDrugs((prev) => ({ ...prev, ...Object.fromEntries(drugs.map((d) => [d.id, d])) }))
  const scale = FONT_SCALES.find((f) => f.id === fontScale)?.value ?? 1

  const toggleFavorite = (id: string) => {
    const has = favorites.includes(id)
    setFavorites(has ? favorites.filter((f) => f !== id) : [...favorites, id])
    notify(has ? '즐겨찾기에서 뺐어요' : '즐겨찾기에 저장했어요')
  }

  const addAlarm = (drugId: string, drugName: string, slot: TimeSlot, time: string) => {
    setAlarms((prev) => [
      ...prev.filter((a) => !(a.drugId === drugId && a.slotLabel === slot.label)),
      { id: `${drugId}-${slot.id}-${Date.now()}`, drugId, drugName, slotLabel: slot.label, time },
    ])
    notify(`매일 ${slot.label} ${time}에 알려드릴게요`)
  }

  const changeTab = (next: TabId) => {
    setShowAlarms(false)
    setTab(next)
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-background" style={{ '--fs': scale } as CSSProperties}>
      {detail ? (
        <DrugDetail
          key={detail.id}
          drug={detail}
          isFavorite={favorites.includes(detail.id)}
          onToggleFavorite={() => toggleFavorite(detail.id)}
          onBack={() => setDetailId(null)}
          onAddAlarm={(slot, time) => addAlarm(detail.id, detail.name, slot, time)}
        />
      ) : showAlarms ? (
        <AlarmsScreen
          alarms={alarms}
          onBack={() => setShowAlarms(false)}
          onDelete={(id) => {
            setAlarms((prev) => prev.filter((a) => a.id !== id))
            notify('알림을 삭제했어요')
          }}
          onExported={() => notify('캘린더 파일을 저장했어요')}
        />
      ) : (
        <>
          <AppHeader alarmCount={alarms.length} onOpenAlarms={() => setShowAlarms(true)} />
          <div key={tab} className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
            {tab === 'home' && (
              <HomeTab scan={scan} setScan={setScan} onOpenDrug={setDetailId} onResults={registerScannedDrugs} profile={profile} />
            )}
            {tab === 'favorites' && (
              <FavoritesTab
                favoriteIds={favorites}
                findDrug={findDrug}
                onOpenDrug={setDetailId}
                onRemove={(id) => {
                  setFavorites((prev) => prev.filter((f) => f !== id))
                  notify('즐겨찾기에서 삭제했어요')
                }}
              />
            )}
            {tab === 'settings' && (
              <SettingsTab
                fontScale={fontScale}
                onFontScaleChange={setFontScale}
                profile={profile}
                onSaveProfile={(next) => {
                  setProfile(next)
                  notify(next.nickname ? `${next.nickname}님의 프로필을 저장했어요` : '프로필을 저장했어요')
                }}
              />
            )}
          </div>
        </>
      )}
      {!detail && <TabBar active={showAlarms ? null : tab} onChange={changeTab} />}
      <Toast message={toast} />
      <Splash />
    </div>
  )
}
