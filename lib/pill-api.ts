import { DEMO_SCAN_DRUGS, type BBox, type Drug, type InfoItem } from './whatspill-data'

const DEFAULT_API_BASE = process.env.NEXT_PUBLIC_PILL_API_URL ?? ''

/**
 * Colab tunnel addresses change on every restart, so the address can be given in the link
 * (?api=https://xxx.trycloudflare.com) instead of being edited and redeployed each time.
 */
export function getApiBase(): string {
  const given = new URLSearchParams(window.location.search).get('api')
  if (given) {
    try {
      const url = new URL(given)
      const isTunnel = url.protocol === 'https:' && url.hostname.endsWith('.trycloudflare.com')
      const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
      if (isTunnel || isLocal) return url.origin
    } catch {
      // fall through to the default address
    }
  }
  return DEFAULT_API_BASE.replace(/\/+$/, '')
}

const CONFIDENCE_THRESHOLD = '0.25'
const LOW_CONFIDENCE_RATIO = 0.5
const REQUEST_TIMEOUT_MS = 30_000

export type ScanResult = {
  source: 'api' | 'demo'
  inferenceTimeMs: number
  device?: string
  count: number
  multiPillWarning: boolean
  drugs: Drug[]
}

type RawPrediction = {
  code?: unknown
  class_id?: unknown
  name?: unknown
  confidence?: unknown
  imprint?: unknown
  color?: unknown
  shape?: unknown
  bbox?: unknown
  low_confidence_warning?: unknown
  brandHint?: unknown
  ingredients?: unknown
  efficacy?: unknown
  dosage?: unknown
  precautions?: unknown
  apiStatus?: unknown
}

type ImageSize = { width: number; height: number }

// Answer-label boxes of the sample photo (976x1280), as percentages.
const DEMO_BOXES: Record<string, BBox> = {
  gabapentin: { x: 48.98, y: 10.16, width: 44.57, height: 26.72 },
  rabiet: { x: 16.09, y: 15.39, width: 19.47, height: 14.45 },
  code6563: { x: 19.47, y: 55.39, width: 22.44, height: 27.97 },
  buspa: { x: 64.04, y: 67.11, width: 19.57, height: 13.36 },
}

const text = (value: unknown, fallback = '') => (typeof value === 'string' && value.trim() ? value.trim() : fallback)
const num = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : 0)
const clampPct = (value: number) => Math.min(100, Math.max(0, value))

function toInfoItems(value: unknown): InfoItem[] {
  const lines = text(value)
    .split(/\r?\n+/)
    .map((line) => line.replace(/^[\s\-•·*]+/, '').trim())
    .filter(Boolean)
  return lines.length > 0 ? lines.map((body) => ({ title: '', body })) : [{ title: '', body: '정보가 등록되지 않았어요.' }]
}

/**
 * Converts the backend's [x1, y1, x2, y2] box into percentages of the image.
 * Pixel coordinates are the default; values that are all <= 1 are treated as
 * normalized fractions, and values that are all <= 100 on a larger image as percentages.
 */
function toBBox(raw: unknown, size: ImageSize | null): BBox | undefined {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const { x, y, width, height } = raw as Record<string, unknown>
    if ([x, y, width, height].every((v) => typeof v === 'number' && Number.isFinite(v))) {
      const left = clampPct(x as number)
      const top = clampPct(y as number)
      return {
        x: left,
        y: top,
        width: Math.min(clampPct(width as number), 100 - left),
        height: Math.min(clampPct(height as number), 100 - top),
      }
    }
    return undefined
  }
  if (!Array.isArray(raw) || raw.length < 4) return undefined
  const [x1, y1, x2, y2] = raw.slice(0, 4).map(num)
  const values = [x1, y1, x2, y2]

  let scaleX = 1
  let scaleY = 1
  if (values.every((v) => v <= 1)) {
    scaleX = scaleY = 100
  } else if (size && !(values.every((v) => v <= 100) && size.width > 100 && size.height > 100)) {
    scaleX = 100 / size.width
    scaleY = 100 / size.height
  }

  const x = clampPct(Math.min(x1, x2) * scaleX)
  const y = clampPct(Math.min(y1, y2) * scaleY)
  return {
    x,
    y,
    width: Math.min(clampPct(Math.abs(x2 - x1) * scaleX), 100 - x),
    height: Math.min(clampPct(Math.abs(y2 - y1) * scaleY), 100 - y),
  }
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  return img
}

const THUMB_SIZE = 256
const THUMB_PADDING = 1.3

/** Square, slightly padded crop around the box, scaled up to fill the thumbnail. */
function cropThumbnail(img: HTMLImageElement, box: BBox): string {
  const { naturalWidth: nw, naturalHeight: nh } = img
  const boxW = (box.width / 100) * nw
  const boxH = (box.height / 100) * nh
  const side = Math.min(Math.max(boxW, boxH, 1) * THUMB_PADDING, nw, nh)
  const centerX = (box.x / 100) * nw + boxW / 2
  const centerY = (box.y / 100) * nh + boxH / 2
  const sx = Math.min(Math.max(centerX - side / 2, 0), nw - side)
  const sy = Math.min(Math.max(centerY - side / 2, 0), nh - side)

  const canvas = document.createElement('canvas')
  canvas.width = THUMB_SIZE
  canvas.height = THUMB_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, sx, sy, side, side, 0, 0, THUMB_SIZE, THUMB_SIZE)
  return canvas.toDataURL('image/jpeg', 0.88)
}

export async function analyzePills(file: Blob, imageSrc: string): Promise<ScanResult> {
  const body = new FormData()
  body.append('file', file, file instanceof File ? file.name : 'pill.jpg')
  body.append('conf', CONFIDENCE_THRESHOLD)

  const base = getApiBase()
  if (!base) throw new Error('Pill API address is not set')
  const res = await fetch(`${base}/predict`, { method: 'POST', body, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  if (!res.ok) throw new Error(`Pill API responded with ${res.status}`)

  const data = (await res.json()) as Record<string, unknown>
  const predictions = Array.isArray(data.predictions) ? (data.predictions as RawPrediction[]) : []
  const scanId = Date.now().toString(36)
  const img = predictions.length > 0 ? await loadImage(imageSrc).catch(() => null) : null
  const size = img ? { width: img.naturalWidth, height: img.naturalHeight } : null

  const drugs = predictions.map((p, i): Drug => {
    const bbox = toBBox(p.bbox, size)
    const confidence = Math.min(1, Math.max(0, num(p.confidence)))
    let image = imageSrc
    if (img && bbox) {
      try {
        image = cropThumbnail(img, bbox)
      } catch {
        image = imageSrc
      }
    }
    return {
      id: `scan-${scanId}-${i}`,
      code: text(p.code) || undefined,
      name: text(p.name, '이름을 알 수 없는 약'),
      match: Math.round(confidence * 1000) / 10,
      brand: text(p.brandHint),
      image,
      apiStatus: text(p.apiStatus) || undefined,
      lowConfidence: p.low_confidence_warning === true || confidence < LOW_CONFIDENCE_RATIO,
      imprint: text(p.imprint) || undefined,
      color: text(p.color) || undefined,
      shape: text(p.shape) || undefined,
      bbox,
      ingredients: toInfoItems(p.ingredients),
      efficacy: toInfoItems(p.efficacy),
      dosage: toInfoItems(p.dosage),
      cautions: toInfoItems(p.precautions),
    }
  })

  return {
    source: 'api',
    inferenceTimeMs: num(data.inference_time_ms ?? data.inferenceTimeMs),
    device: text(data.device) || undefined,
    count: typeof data.count === 'number' ? data.count : drugs.length,
    multiPillWarning: typeof data.multi_pill_warning === 'boolean' ? data.multi_pill_warning : drugs.length >= 2,
    drugs,
  }
}

export async function fetchDrugInfo(code: string, retry: boolean, signal: AbortSignal): Promise<Pick<Drug, 'ingredients' | 'efficacy' | 'dosage' | 'cautions' | 'apiStatus'>> {
  const base = getApiBase()
  if (!base) throw new Error('Pill API address is not set')
  const res = await fetch(`${base}/drug-info/${encodeURIComponent(code)}${retry ? '?retry=true' : ''}`, { signal })
  if (!res.ok) throw new Error('Drug information request failed')
  const data = (await res.json()) as Record<string, unknown>
  return {
    ingredients: toInfoItems(data['성분']),
    efficacy: toInfoItems(data['효능']),
    dosage: toInfoItems(data['복용법']),
    cautions: toInfoItems(data['주의사항']),
    apiStatus: text(data.api_status) || undefined,
  }
}

export async function demoScanResult(imageSrc = '/images/sample-pills.png'): Promise<ScanResult> {
  const img = await loadImage(imageSrc).catch(() => null)
  const drugs = DEMO_SCAN_DRUGS.map((drug) => {
    const bbox = DEMO_BOXES[drug.id]
    let image = drug.image
    if (img && bbox) {
      try {
        image = cropThumbnail(img, bbox)
      } catch {
        image = drug.image
      }
    }
    return { ...drug, match: 0, bbox, image } // no model ran, so there is no score
  })

  return {
    source: 'demo',
    inferenceTimeMs: 0,
    count: drugs.length,
    multiPillWarning: true,
    drugs,
  }
}
