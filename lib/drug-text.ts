// Format source text without changing its medical wording.
export function drugParagraphs(text: string): string[] {
  const normalized = text.replace(/\r\n?/g, '\n')
    .replace(/([^\S\n])(?=(?:\d{1,2}\.\s|\d{1,2}\)\s|\(\d{1,2}\)\s|[가나다라마바사아자차카타파하][.)]\s))/g, '\n')
  return normalized.split(/\n+/).map((line) => line.trim()).filter(Boolean)
}

export function ingredientLines(text: string): string[] {
  return text.split(/[|\n]+/).map((part) => part.trim().replace(/^\[M\d+\]\s*/i, '')).filter(Boolean)
}

export function doseLines(text: string): string[] {
  return text.replace(/\r\n?/g, '\n')
    .replace(/\s+(?=(?:성인|소아|어린이|고령자|노인)\s*:)/g, '\n')
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[○◯●•·▪▫]+\s*/, '').trim())
    .filter(Boolean)
    .flatMap((line) => {
      if (line.length <= 240) return [line]
      return line.replace(/\s+-\s+(?=[가-힣])/g, '\n').split('\n').flatMap((part) =>
        part.split(/(?<=[다요함됨]\.)\s+(?=[가-힣A-Z])/).map((s) => s.trim()).filter(Boolean))
    })
}

export type CautionSection = { heading?: string; paragraphs: string[] }

export function cautionSections(text: string): CautionSection[] {
  const sections: CautionSection[] = []
  for (const line of drugParagraphs(text)) {
    const numbered = /^\d{1,2}[.)]\s+/.test(line)
    const label = /^(?:경고|금기|주의사항|일반적 주의|이상반응|상호작용)$/.test(line)
    if (label || (numbered && line.length <= 120)) {
      sections.push({ heading: line, paragraphs: [] })
    } else if (numbered) {
      const [first, ...rest] = splitSentences(line)
      sections.push({ paragraphs: [first, ...rest] })
    } else {
      if (!sections.length) sections.push({ paragraphs: [] })
      sections[sections.length - 1].paragraphs.push(...splitSentences(line))
    }
  }
  return sections
}

function splitSentences(line: string): string[] {
  // Keep a leading section number attached to its first sentence.
  const prefix = line.match(/^\d{1,2}\.\s+/)?.[0] ?? ''
  const rest = line.slice(prefix.length).split(/(?<=[.!?。])\s+(?=[가-힣A-Z])/).filter(Boolean)
  return rest.length ? [prefix + rest[0], ...rest.slice(1)] : []
}

export function cautionPreview(sections: CautionSection[]): { sections: CautionSection[]; truncated: boolean } {
  const preview: CautionSection[] = []
  let remaining = 850
  let used = 0
  const total = sections.reduce((n, section) => n + (section.heading ? 1 : 0) + section.paragraphs.length, 0)
  for (const section of sections) {
    if (preview.length >= 6 || (remaining <= 0 && preview.length)) break
    const next: CautionSection = { heading: section.heading, paragraphs: [] }
    if (section.heading) { remaining -= section.heading.length; used++ }
    for (const paragraph of section.paragraphs) {
      if (remaining < paragraph.length && next.paragraphs.length) break
      if (remaining <= 0 && preview.length) break
      next.paragraphs.push(paragraph)
      remaining -= paragraph.length
      used++
    }
    if (next.heading || next.paragraphs.length) preview.push(next)
    if (next.paragraphs.length < section.paragraphs.length) break
  }
  return { sections: preview, truncated: used < total }
}

export const isMissingDrugText = (text: string) => !text.trim() || text.trim() === '정보가 등록되지 않았어요.'
