import { addDays } from '@/lib/booking/day'
import { movedLabel, type Entry } from './entries'

const escape = (value: string) => value.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,').replaceAll('\n', '\\n')

/** 한 줄은 75바이트까지다(RFC 5545). 한글이 가운데에서 끊기지 않게 글자 단위로 접는다. */
function fold(line: string): string {
  const parts: string[] = []
  let now = ''
  for (const letter of line) {
    if (new TextEncoder().encode(now + letter).length > (parts.length ? 74 : 75)) {
      parts.push(now)
      now = ''
    }
    now += letter
  }
  return [...parts, now].join('\r\n ')
}

/**
 * 휴대폰 달력에 넣는 파일. 하루짜리 일정으로 넣고 사흘 전 아침 아홉 시에 알린다.
 * 고른 사업 모양이나 이름은 넣지 않는다. 다른 사람에게 파일을 보내도 개인정보가 나가지 않는다.
 */
export function calendarFile(entries: Entry[], now = new Date()): string {
  const stamp = now.toISOString().replaceAll(/[-:]|\.\d+/g, '')
  const events = entries.flatMap((entry) => {
    const { id, rule, due, covers } = entry
    const text = [covers, movedLabel(entry), `모아 둘 것: ${rule.papers.join(', ')}`].filter(Boolean).join('\n')
    return [
      'BEGIN:VEVENT', `UID:${id}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${due.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${addDays(due, 1).replaceAll('-', '')}`,
      `SUMMARY:${escape(rule.title)}`, `DESCRIPTION:${escape(text)}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escape(rule.title)}`, 'TRIGGER:-P2DT15H', 'END:VALARM', 'END:VEVENT',
    ]
  })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ledger//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...events, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}
