import type { Alarm } from './whatspill-data'

const pad = (n: number) => String(n).padStart(2, '0')

const escapeText = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

export function buildAlarmCalendar(alarms: Alarm[]): string {
  const now = new Date()
  const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(
    now.getUTCHours(),
  )}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`

  const events = alarms.flatMap((alarm) => {
    const [hh, mm] = alarm.time.split(':')
    return [
      'BEGIN:VEVENT',
      `UID:${alarm.id}@whatspill`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date}T${hh}${mm}00`,
      'DURATION:PT10M',
      'RRULE:FREQ=DAILY',
      `SUMMARY:${escapeText(`복약 알림 · ${alarm.drugName}`)}`,
      `DESCRIPTION:${escapeText(`매일 ${alarm.slotLabel} ${alarm.time}에 ${alarm.drugName}을(를) 복용하세요.`)}`,
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeText(`${alarm.drugName} 복용 시간이에요`)}`,
      'END:VALARM',
      'END:VEVENT',
    ]
  })

  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WhatsPill//KO', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join(
    '\r\n',
  )
}

export function downloadCalendar(alarms: Alarm[]) {
  const blob = new Blob([buildAlarmCalendar(alarms)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'whatspill-alarms.ics'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
