import type { RuleDate } from './schema'

const LINE = /^(\d{1,2})-(\d{1,2}|말)\s+(.+?)(?:\s*\((\d{4})부터\))?(?:\s*\((\d{4})까지\))?$/

/** 관리자가 고치는 글. `1-25 지난해 7~12월분`, `2-말 1월 지급분 (2027부터)` 처럼 한 줄에 하루다. */
export const datesText = (dates: RuleDate[]): string =>
  dates.map(({ month, day, covers, since, until }) => `${month}-${day === 31 ? '말' : day} ${covers}${since ? ` (${since}부터)` : ''}${until ? ` (${until}까지)` : ''}`).join('\n')

export function readDates(value: string): { dates: RuleDate[] } | { error: string } {
  const dates: RuleDate[] = []
  for (const line of value.split('\n').map((item) => item.trim()).filter(Boolean)) {
    const found = LINE.exec(line)
    const month = Number(found?.[1])
    const day = found?.[2] === '말' ? 31 : Number(found?.[2])
    if (!found || month < 1 || month > 12 || day < 1 || day > 31) return { error: `‘${line}’을 읽지 못했어요. 1-25 지난해 7~12월분 처럼 적어 주세요.` }
    dates.push({ month, day, covers: found[3], ...(found[4] ? { since: Number(found[4]) } : {}), ...(found[5] ? { until: Number(found[5]) } : {}) })
  }
  return dates.length ? { dates } : { error: '날짜를 한 줄 넘게 적어 주세요.' }
}
