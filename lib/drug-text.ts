// Keep the source wording while restoring boundaries lost in older cached records.
export function drugParagraphs(text: string): string[] {
  const normalized = text.replace(/\r\n?/g, '\n')
    .replace(/([^\S\n])(?=(?:\d{1,2}\.(?=\s)|\d{1,2}\)|[가-하][.)](?=\s)))/g, '\n')
  const lines = normalized.split(/\n+/).map((line) => line.trim()).filter(Boolean)
  return lines.flatMap((line) => line.length > 250 && !/^\d{1,2}[.)]/.test(line)
    ? line.split(/(?<=[.!?。])\s+(?=[가-힣A-Z])/).map((part) => part.trim()).filter(Boolean)
    : [line])
}

const priorityHeading = /^(?:\d{1,2}[.)]\s*)?(?:경고(?:\s|[.:：]|$)|금기(?:사항)?(?:\s|[.:：]|$)|다음 (?:환자|경우).{0,35}(?:투여|복용|사용)하지 말)/
const explicitProhibition = /(?:투여|복용|사용)하지 (?:말|않)|(?:투여|복용|사용)\s*금지/

export function cautionPreview(paragraphs: string[]): { paragraphs: string[]; highlighted: boolean } {
  const heading = paragraphs.findIndex((line) => priorityHeading.test(line))
  if (heading < 0) {
    const prohibitions = paragraphs.filter((line) => explicitProhibition.test(line))
    return prohibitions.length
      ? { paragraphs: prohibitions.slice(0, 3), highlighted: true }
      : { paragraphs: paragraphs.slice(0, 3), highlighted: false }
  }
  const selected = [paragraphs[heading]]
  for (let i = heading + 1; i < paragraphs.length && selected.length < 3; i++) {
    if (/^\d{1,2}\.\s/.test(paragraphs[i]) || /^(?:주의사항|일반적 주의|이상반응|상호작용)\s*$/.test(paragraphs[i])) break
    selected.push(paragraphs[i])
  }
  return { paragraphs: selected, highlighted: true }
}

export const isMissingDrugText = (text: string) => !text.trim() || text.trim() === '정보가 등록되지 않았어요.'
