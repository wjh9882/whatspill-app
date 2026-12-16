'use client'

import { useRef, useState, type ChangeEvent, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import {
  Camera,
  ChevronRight,
  ImageIcon,
  Info,
  Lightbulb,
  Loader2,
  RotateCcw,
  SearchX,
  TriangleAlert,
  WifiOff,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { analyzePills, demoScanResult, type ScanResult } from '@/lib/pill-api'
import type { Drug, Profile } from '@/lib/whatspill-data'
import { BrandBadge } from './app-chrome'

export type ScanState = {
  image: string | null
  file: Blob | null
  status: 'idle' | 'loading' | 'done'
  result: ScanResult | null
}

export const EMPTY_SCAN: ScanState = { image: null, file: null, status: 'idle', result: null }

type Mode = 'gallery' | 'camera'

export function HomeTab({
  scan,
  setScan,
  onOpenDrug,
  onResults,
  profile,
}: {
  scan: ScanState
  setScan: Dispatch<SetStateAction<ScanState>>
  onOpenDrug: (id: string) => void
  onResults: (drugs: Drug[]) => void
  profile: Profile
}) {
  const [mode, setMode] = useState<Mode>('gallery')
  const galleryInput = useRef<HTMLInputElement>(null)
  const cameraInput = useRef<HTMLInputElement>(null)

  const openPicker = (target: Mode = mode) => (target === 'gallery' ? galleryInput : cameraInput).current?.click()

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setScan({ image: URL.createObjectURL(file), file, status: 'idle', result: null })
  }

  const analyze = async () => {
    const { image, file } = scan
    if (!image || scan.status === 'loading') return
    setScan((prev) => ({ ...prev, status: 'loading', result: null }))

    let result: ScanResult
    try {
      const blob: Blob = file !== null ? file : await (await fetch(image)).blob()
      result = await analyzePills(blob, image)
    } catch (error) {
      console.warn('Pill API unavailable, falling back to demo data:', error)
      result = demoScanResult()
    }

    onResults(result.drugs)
    setScan((prev) => (prev.image === image && prev.status === 'loading' ? { ...prev, status: 'done', result } : prev))
  }

  const result = scan.status === 'done' ? scan.result : null

  return (
    <div className="flex flex-col gap-5 px-5 pb-8 pt-2">
      <section className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-foreground text-balance">어떤 약인지 궁금하세요?</h2>
        <p className="text-sm text-muted-foreground">알약 사진 한 장이면 AI가 바로 알려드려요</p>
      </section>

      <div role="radiogroup" aria-label="사진 가져오기 방식" className="grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
        {(
          [
            { id: 'gallery', label: '갤러리 선택', icon: ImageIcon },
            { id: 'camera', label: '카메라 촬영', icon: Camera },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={mode === id}
            onClick={() => {
              setMode(id)
              openPicker(id)
            }}
            className={cn(
              'flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition-all',
              mode === id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground',
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <input ref={galleryInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={handleFile} />
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFile}
      />

      <div className="flex items-center gap-3 rounded-2xl bg-accent px-4 py-3.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Lightbulb className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-primary">촬영 가이드</span>
          <p className="text-pretty text-sm font-bold leading-snug text-foreground">
            단색 배경 위에 알약을 놓고 위에서 찍어 주세요
          </p>
        </div>
      </div>

      {scan.image ? (
        <div className="flex flex-col gap-2">
          <div className="relative flex min-h-[165px] items-center justify-center overflow-hidden rounded-3xl bg-muted">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- user uploads are local object URLs */}
              <img src={scan.image} alt="업로드한 알약 사진" className="block max-h-72 w-auto max-w-full" />
            </div>
            {scan.status === 'loading' && (
              <div className="absolute inset-0 flex items-center justify-center bg-foreground/40">
                <div className="absolute inset-x-0 top-0 h-1/2 animate-pulse bg-gradient-to-b from-primary/0 to-primary/30" />
                <span className="relative flex items-center gap-2 rounded-full bg-background px-3.5 py-2 text-sm font-bold text-foreground">
                  <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                  알약을 찾고 있어요
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => openPicker()}
              disabled={scan.status === 'loading'}
              className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-background/90 px-3 py-1.5 text-xs font-bold text-foreground shadow-sm disabled:opacity-60"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              다시 선택
            </button>
          </div>
          {result && (
            <p className="px-1 text-xs text-muted-foreground" aria-live="polite">
              {result.source === 'demo'
                ? '데모 예시 데이터 · '
                : `추론 속도: ${Math.round(result.inferenceTimeMs * 100) / 100}ms · ${
                    result.device ? `실행 환경: ${result.device} · ` : ''
                  }`}
              {`총 ${result.count}개 탐지`}
            </p>
          )}
        </div>
      ) : (
        <div className="flex h-[165px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed bg-muted/60">
          <button type="button" onClick={() => openPicker()} className="flex flex-col items-center gap-2 text-foreground">
            <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
              {mode === 'gallery' ? (
                <ImageIcon className="size-6" aria-hidden="true" />
              ) : (
                <Camera className="size-6" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm font-bold">
              {mode === 'gallery' ? '갤러리에서 사진 선택하기' : '카메라로 알약 촬영하기'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setScan({ image: '/images/sample-pills.png', file: null, status: 'idle', result: null })}
            className="text-xs font-medium text-muted-foreground underline underline-offset-2"
          >
            샘플 사진으로 체험해 보기
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={analyze}
        disabled={!scan.image || scan.status === 'loading'}
        className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground transition-all active:scale-[0.98] disabled:bg-muted disabled:text-muted-foreground"
      >
        {scan.status === 'loading' && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        {scan.status === 'loading' ? '분석 중...' : scan.status === 'done' ? '다시 분석하기' : '알약 분석하기'}
      </button>

      {result && scan.image && <ScanResults result={result} image={scan.image} onOpenDrug={onOpenDrug} profile={profile} />}
    </div>
  )
}

function Notice({ icon, children, tone }: { icon: ReactNode; children: ReactNode; tone: 'info' | 'warn' }) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 rounded-3xl p-4 text-sm font-medium leading-relaxed',
        tone === 'warn' ? 'bg-destructive/10 text-foreground' : 'bg-accent text-foreground',
      )}
    >
      <span className={cn('mt-0.5 shrink-0', tone === 'warn' ? 'text-destructive' : 'text-primary')}>{icon}</span>
      <p className="text-pretty">{children}</p>
    </div>
  )
}

const LOW_CONFIDENCE_THRESHOLD = 50
const NO_INFO = '정보 없음'

function Disclaimer() {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-xs font-medium leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span className="text-pretty">AI 인식 결과는 참고용입니다. 정확한 복용을 위해 약사에게 한 번 더 확인받으세요.</span>
    </p>
  )
}

function PillAttributes({ drug }: { drug: Drug }) {
  const items = [
    { label: '각인', value: drug.imprint },
    { label: '색상', value: drug.color },
    { label: '모양', value: drug.shape },
  ]
  return (
    <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-muted px-3 py-2.5">
      {items.map(({ label, value }) => (
        <div key={label} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className={cn('text-xs font-bold leading-snug', value ? 'text-foreground' : 'text-muted-foreground')}>
            {value ?? NO_INFO}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function AnnotatedPhoto({ image, drugs }: { image: string; drugs: Drug[] }) {
  const hasBoxes = drugs.some((drug) => drug.bbox)
  return (
    <figure className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-3xl bg-muted">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- user uploads are local object URLs */}
          <img src={image} alt="업로드한 알약 사진과 인식된 알약 위치" className="block h-auto w-full" />
          {drugs.map((drug, i) =>
            drug.bbox ? (
              <div
                key={drug.id}
                className="absolute rounded-md border-2 border-primary bg-primary/10 animate-in fade-in zoom-in-95 fill-mode-both duration-300"
                style={{
                  left: `${drug.bbox.x}%`,
                  top: `${drug.bbox.y}%`,
                  width: `${drug.bbox.width}%`,
                  height: `${drug.bbox.height}%`,
                  animationDelay: `${i * 120}ms`,
                }}
              >
                <span
                  className={cn(
                    'absolute left-[-2px] whitespace-nowrap bg-primary px-2 py-0.5 text-xs font-bold leading-tight text-primary-foreground',
                    drug.bbox.y < 10 ? 'top-0 rounded-br-md' : 'top-0 -translate-y-full rounded-t-md',
                  )}
                >
                  {i + 1}번
                </span>
              </div>
            ) : null,
          )}
        </div>
      </div>
      {hasBoxes && (
        <figcaption className="px-1 text-xs text-muted-foreground">
          사진 속 번호는 아래 카드의 번호와 같아요
        </figcaption>
      )}
    </figure>
  )
}

function ScanResults({
  result,
  image,
  onOpenDrug,
  profile,
}: {
  result: ScanResult
  image: string
  onOpenDrug: (id: string) => void
  profile: Profile
}) {
  if (result.source === 'api' && (result.count === 0 || result.drugs.length === 0)) {
    return (
      <section aria-label="분석 결과" className="flex flex-col gap-3">
        <Notice tone="info" icon={<SearchX className="size-5" aria-hidden="true" />}>
          인식된 알약이 없습니다. 밝은 곳에서 알약이 잘 보이도록 다시 촬영해 주세요.
        </Notice>
        <Disclaimer />
      </section>
    )
  }

  return (
    <section aria-labelledby="result-title" className="flex flex-col gap-3">
      {result.source === 'demo' && (
        <Notice tone="warn" icon={<WifiOff className="size-5" aria-hidden="true" />}>
          AI 백엔드 서버와 연결할 수 없습니다. 데모 예시 데이터를 표시합니다.
        </Notice>
      )}
      {result.multiPillWarning && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-3xl border border-destructive/30 bg-destructive/10 p-4"
        >
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-bold text-foreground">병용금기 · 상호작용 주의</p>
            <p className="text-pretty text-sm leading-relaxed text-foreground">
              {`${result.drugs.length}개의 약이 함께 인식됐어요. 같이 복용하면 안 되는 약이거나 서로 영향을 줄 수 있으니, 함께 드시기 전에 반드시 약사나 의사에게 확인해 주세요.`}
            </p>
          </div>
        </div>
      )}
      <AnnotatedPhoto image={image} drugs={result.drugs} />
      <div className="flex items-baseline justify-between">
        <h3 id="result-title" className="text-lg font-bold text-foreground">
          {'찾은 약 '}
          <span className="text-primary">{result.drugs.length}</span>
          {'개'}
        </h3>
        <span className="text-xs text-muted-foreground">눌러서 자세히 보기</span>
      </div>
      <ul className="flex flex-col gap-3">
        {result.drugs.map((drug, i) => (
          <li
            key={drug.id}
            className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-500"
            style={{ animationDelay: `${150 + i * 120}ms` }}
          >
            <button
              type="button"
              onClick={() => onOpenDrug(drug.id)}
              className="flex w-full flex-col gap-3 rounded-3xl border bg-card p-4 text-left transition-colors hover:bg-muted/50 active:scale-[0.99]"
            >
              <div className="flex w-full items-center gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- cropped data URLs and local object URLs */}
                  <img src={drug.image} alt={`${i + 1}번 알약 확대 이미지`} className="size-full object-cover" />
                  <span className="absolute left-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-primary-foreground">
                    {i + 1}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="text-xs font-bold text-primary">
                    {i + 1}번 · 인식 신뢰도 {drug.match.toFixed(1)}%
                  </span>
                  <p className="truncate text-base font-bold text-foreground">{drug.name}</p>
                  {drug.brand && <BrandBadge>{drug.brand}</BrandBadge>}
                </div>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </div>
              <PillAttributes drug={drug} />
              {(drug.lowConfidence || drug.match < LOW_CONFIDENCE_THRESHOLD) && (
                <span className="flex items-start gap-1.5 rounded-xl bg-destructive/10 px-3 py-2 text-xs font-bold leading-relaxed text-destructive">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span className="text-pretty">
                    신뢰도가 낮습니다. 새 알약이거나 인식이 불확실하므로 외형을 직접 대조해 주세요
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <Disclaimer />
    </section>
  )
}
