import { addDays, weekday, type Day } from '@/lib/booking/day'
import type { Ledger } from './schema'

type Calendar = Pick<Ledger, 'lunar' | 'extraOff'>
const SUNDAY = 0
const SATURDAY = 6

/**
 * 한 해의 공휴일과 대체공휴일. 이름과 함께 준다.
 * 「공휴일에 관한 법률」 제2조와 「관공서의 공휴일에 관한 규정」 제2조·제3조(2026-05-11 시행)를 그대로 옮겼다.
 * 음력 날짜를 아직 넣지 않은 해는 설날, 부처님 오신 날, 추석이 빠진다(`lunarKnown`).
 */
export function holidaysOf(year: number, { lunar, extraOff }: Calendar): Map<Day, string> {
  const at = (monthDay: string): Day => `${year}-${monthDay}`
  const moon = lunar.find((item) => item.year === year)
  const three = (middle: Day, name: string) => [addDays(middle, -1), middle, addDays(middle, 1)].map((day) => ({ day, name }))
  // 설날과 추석 연휴는 일요일과 겹칠 때만, 나머지는 토요일과 겹쳐도 대체공휴일이 생긴다(제3조 제1항).
  const long = moon ? [...three(at(moon.seollal), '설날 연휴'), ...three(at(moon.chuseok), '추석 연휴')] : []
  const short = [
    { day: at('03-01'), name: '삼일절' }, { day: at('05-01'), name: '노동절' }, { day: at('05-05'), name: '어린이날' },
    // 제헌절은 2026년부터 다시 쉰다.
    ...(year >= 2026 ? [{ day: at('07-17'), name: '제헌절' }] : []),
    { day: at('08-15'), name: '광복절' }, { day: at('10-03'), name: '개천절' }, { day: at('10-09'), name: '한글날' }, { day: at('12-25'), name: '성탄절' },
    ...(moon ? [{ day: at(moon.buddha), name: '부처님 오신 날' }] : []),
  ]
  // 1월 1일, 현충일, 선거일과 임시공휴일은 대체공휴일이 없다.
  const plain = [{ day: at('01-01'), name: '새해 첫날' }, { day: at('06-06'), name: '현충일' }, ...extraOff.filter(({ day }) => day.startsWith(`${year}-`))]

  const off = new Map<Day, string>()
  const all = [...long, ...short, ...plain]
  for (const { day, name } of all) off.set(day, off.get(day) ?? name)

  const moved: { day: Day; name: string }[] = []
  for (const { day, name } of short) if ([SUNDAY, SATURDAY].includes(weekday(day))) moved.push({ day, name })
  for (const { day, name } of long) if (weekday(day) === SUNDAY) moved.push({ day, name })
  // 평일에 두 공휴일이 겹치면 하루가 더 생긴다. 겹친 날마다 한 번만 센다.
  const both = [...Map.groupBy(all, ({ day }) => day)].filter(([day, list]) => list.length > 1 && ![SUNDAY, SATURDAY].includes(weekday(day)))
  for (const [day, list] of both) if (list.some((item) => long.includes(item) || short.includes(item))) moved.push({ day, name: list[0].name })

  for (const { day, name } of moved.toSorted((a, b) => (a.day < b.day ? -1 : 1))) {
    let next = addDays(day, 1)
    while (off.has(next) || weekday(next) === SUNDAY || weekday(next) === SATURDAY) next = addDays(next, 1)
    off.set(next, `${name} 대체공휴일`)
  }
  return off
}

/** 그해의 설날, 부처님 오신 날, 추석을 넣어 두었는지 */
export const lunarKnown = (year: number, { lunar }: Pick<Ledger, 'lunar'>): boolean => lunar.some((item) => item.year === year)

/** 신고 기한이 될 수 없는 날의 까닭. 평일이면 null (국세기본법 제5조 제1항) */
export function offReason(day: Day, holidays: Map<Day, string>): string | null {
  const name = holidays.get(day)
  if (name) return name
  return weekday(day) === SUNDAY ? '일요일' : weekday(day) === SATURDAY ? '토요일' : null
}
