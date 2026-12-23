'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { BellRing, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fetchDrugInfo } from '@/lib/pill-api'
import { cautionPreview, cautionSections, doseLines, drugParagraphs, ingredientLines, isMissingDrugText } from '@/lib/drug-text'
import { TIME_SLOTS, type Drug, type TimeSlot } from '@/lib/whatspill-data'
import { BrandBadge, SubHeader } from './app-chrome'

const INFO_TABS = [
  { id: 'ingredients', label: '성분' },
  { id: 'efficacy', label: '효능' },
  { id: 'dosage', label: '복용법' },
  { id: 'cautions', label: '주의사항' },
] as const

type InfoTabId = (typeof INFO_TABS)[number]['id']

function InfoText({ body, kind }: { body: string; kind: InfoTabId }) {
  const [expanded, setExpanded] = useState(false)
  const sections = kind === 'cautions' ? cautionSections(body) : []
  const preview = cautionPreview(sections)
  const lines = kind === 'ingredients' ? ingredientLines(body) : kind === 'dosage' ? doseLines(body) : drugParagraphs(body)
  if (kind === 'ingredients') {
    return <div className="flex min-w-0 flex-col gap-2">
      <p className="text-xs font-bold text-muted-foreground">주성분</p>
      <ul className="flex min-w-0 flex-col divide-y divide-border rounded-2xl border border-border px-4">
        {lines.map((line, i) => <li key={i} className="break-words py-3 text-base leading-relaxed text-foreground">{line}</li>)}
      </ul>
    </div>
  }
  if (kind === 'cautions') {
    return <div className="flex min-w-0 flex-col gap-3">
      {preview.truncated && !expanded && <p className="text-xs font-bold text-muted-foreground">주의사항 앞부분</p>}
      {(expanded ? sections : preview.sections).map((section, i) => <div key={i}
        className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-muted/30 p-4">
        {section.heading && <p className="break-words text-sm font-bold leading-relaxed text-foreground">{section.heading}</p>}
        {section.paragraphs.map((paragraph, j) => <p key={j}
          className="whitespace-pre-line break-words text-sm leading-7 text-foreground">{paragraph}</p>)}
      </div>)}
      {preview.truncated && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
        className="self-start text-sm font-bold text-primary">{expanded ? '접기' : '전체 주의사항 보기'}</button>}
    </div>
  }
  const long = kind !== 'dosage' && lines.length > 3
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {(expanded || kind === 'dosage' ? lines : lines.slice(0, 3)).map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line break-words text-pretty text-base leading-relaxed text-foreground">
          {paragraph}
        </p>
      ))}
      {long && (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
          className="self-start text-sm font-bold text-primary">
          {expanded ? '접기' : '전체 내용 보기'}
        </button>
      )}
    </div>
  )
}

export function DrugDetail({
  drug,
  isFavorite,
  onToggleFavorite,
  onBack,
  onAddAlarm,
}: {
  drug: Drug
  isFavorite: boolean
  onToggleFavorite: () => void
  onBack: () => void
  onAddAlarm: (slot: TimeSlot, time: string) => void
}) {
  const [infoTab, setInfoTab] = useState<InfoTabId>('ingredients')
  const [slot, setSlot] = useState<TimeSlot>(TIME_SLOTS[0])
  const [time, setTime] = useState(TIME_SLOTS[0].defaultTime)
  const [details, setDetails] = useState<Awaited<ReturnType<typeof fetchDrugInfo>> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [requestFailed, setRequestFailed] = useState(false)
  useEffect(() => {
    if (!drug.code || (drug.apiStatus !== '식약처 조회 중' && attempt === 0)) return
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    const deadline = Date.now() + 60_000
    const poll = async (retry: boolean) => {
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)])
        const next = await fetchDrugInfo(drug.code!, retry, signal)
        if (controller.signal.aborted) return
        setDetails(next)
        setRequestFailed(false)
        if (next.apiStatus === '식약처 조회 중') {
          if (Date.now() < deadline) timer = setTimeout(() => void poll(false), 2000)
          else setRequestFailed(true)
        }
      } catch {
        if (!controller.signal.aborted) setRequestFailed(true)
      }
    }
    void poll(attempt > 0)
    return () => { controller.abort(); if (timer) clearTimeout(timer) }
  }, [drug.code, drug.apiStatus, attempt])
  const current = details ?? drug
  const items = current[infoTab]
  const displayItems = drug.code
    ? [{ title: '', body: items.map((item) => [item.title, item.body].filter(Boolean).join('\n')).join('\n') }]
    : items
  const missing = items.every((item) => isMissingDrugText(item.body))
  const canRetry = Boolean(drug.code && !drug.name.startsWith('이름 미등록 약'))

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-canvas">
      <div className="bg-background">
        <SubHeader
          onBack={onBack}
          right={
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? '즐겨찾기 해제' : '즐겨찾기에 추가'}
              className="flex size-10 items-center justify-center rounded-full transition-transform hover:bg-muted active:scale-90"
            >
              <Star
                className={cn('size-6', isFavorite ? 'fill-[#FFC342] text-[#FFC342]' : 'text-muted-foreground')}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
          }
        />
      </div>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-4">
        <section className="flex flex-col gap-4 rounded-b-3xl bg-background px-5 pb-6 pt-1">
          <div className="relative h-40 overflow-hidden rounded-3xl bg-muted">
            <Image
              src={drug.image}
              alt={drug.image.startsWith('/images/') ? `${drug.name} 낱알 사진` : `${drug.name} 인식 부분 사진`}
              fill
              sizes="335px"
              className={drug.image.startsWith('/images/') ? 'object-cover' : 'object-contain'}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-primary">
                {drug.match > 0 ? `일치율 ${drug.match.toFixed(1)}%` : '예시 답안'}
              </span>
              {current.apiStatus && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-primary">{current.apiStatus}</span>
              )}
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground text-balance">{drug.name}</h2>
            {drug.brand && <BrandBadge>{drug.brand}</BrandBadge>}
            {drug.shape && <p className="text-xs text-muted-foreground">모양 · {drug.shape}</p>}
          </div>
        </section>

        <section className="flex flex-col gap-4 bg-background px-5 py-5">
          <div role="tablist" aria-label="의약품 정보" className="grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1">
            {INFO_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={infoTab === tab.id}
                aria-controls="drug-info-panel"
                onClick={() => setInfoTab(tab.id)}
                className={cn(
                  'h-9 rounded-xl text-sm font-bold transition-all',
                  infoTab === tab.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {missing && (current.apiStatus === '식약처 조회 중' || requestFailed) ? (
            <p id="drug-info-panel" role="tabpanel" aria-labelledby={`tab-${infoTab}`} className="text-sm text-muted-foreground">
              {requestFailed ? '조회가 지연되고 있어요. 다시 조회해 주세요.' : '식약처 정보를 불러오고 있어요.'}
            </p>
          ) : missing && drug.code ? (
            <div id="drug-info-panel" role="tabpanel" aria-labelledby={`tab-${infoTab}`} className="text-sm leading-relaxed text-muted-foreground">
              {canRetry ? '식약처에서 이 항목을 아직 확인하지 못했어요.' : '약 이름이 확인되지 않아 식약처 정보를 조회할 수 없어요.'}
            </div>
          ) : <ul
            id="drug-info-panel"
            role="tabpanel"
            aria-labelledby={`tab-${infoTab}`}
            key={infoTab}
            className="flex flex-col gap-4 animate-in fade-in duration-300"
          >
            {displayItems.map((item, i) => (
              <li key={`${i}-${item.title}`} className="flex min-w-0 gap-3">
                {!drug.code && <span
                  aria-hidden="true"
                  className={cn(
                    'mt-2 size-1.5 shrink-0 rounded-full',
                    infoTab === 'cautions' ? 'bg-destructive' : 'bg-primary',
                  )}
                />}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {item.title ? (
                    <>
                      <p className="text-base font-bold text-foreground">{item.title}</p>
                      <InfoText body={item.body} kind={infoTab} />
                    </>
                  ) : (
                    <InfoText body={item.body} kind={infoTab} />
                  )}
                </div>
              </li>
            ))}
          </ul>}
          {canRetry && (requestFailed || (current.apiStatus !== '식약처 조회 중' && (current.apiStatus?.includes('오류') || missing))) && (
            <button type="button" className="self-start text-sm font-bold text-primary"
              onClick={() => {
                setRequestFailed(false)
                setDetails({ ...current, apiStatus: '식약처 조회 중' })
                setAttempt((n) => n + 1)
              }}>다시 조회</button>
          )}
          {current.apiStatus === '식약처 연동됨' && (
            <p className="text-xs text-muted-foreground">
              출처 · 식품의약품안전처 허가정보 / e약은요. 복용 전 처방과 약사 안내를 확인하세요.
            </p>
          )}
        </section>

        <section aria-labelledby="schedule-title" className="flex flex-col gap-4 rounded-t-3xl bg-background px-5 py-5">
          <div className="flex flex-col gap-0.5">
            <h3 id="schedule-title" className="text-lg font-bold text-foreground">
              복용 시간 설정
            </h3>
            <p className="text-sm text-muted-foreground">매일 이 시간에 잊지 않게 알려드려요</p>
          </div>
          <div role="radiogroup" aria-label="복용 시간대" className="grid grid-cols-4 gap-2">
            {TIME_SLOTS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={slot.id === s.id}
                onClick={() => {
                  setSlot(s)
                  setTime(s.defaultTime)
                }}
                className={cn(
                  'h-11 rounded-xl border text-sm font-bold transition-colors',
                  slot.id === s.id ? 'border-primary bg-accent text-primary' : 'bg-background text-muted-foreground',
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
            <span className="text-sm font-medium text-foreground">알림 시각</span>
            <input
              type="time"
              value={time}
              required
              onChange={(e) => setTime(e.target.value || slot.defaultTime)}
              className="bg-transparent text-right text-lg font-bold text-foreground outline-none"
            />
          </label>
        </section>
      </div>

      <div className="shrink-0 bg-background px-5 pb-8 pt-3">
        <button
          type="button"
          onClick={() => onAddAlarm(slot, time)}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground transition-transform active:scale-[0.98]"
        >
          <BellRing className="size-5" aria-hidden="true" />이 시간에 알림 받기
        </button>
      </div>
    </div>
  )
}
