import { addDays, addMonths, daysBetween, monthDays, shortDay, type Day } from '@/lib/booking/day'
import { holidaysOf, offReason } from './holidays'
import type { Ledger, Rule, Shape } from './schema'

export type Entry = {
  /** 규칙과 원래 날짜. 같은 신고는 언제 계산해도 같다. */
  id: string
  rule: Rule
  /** 법에 적힌 날 */
  lawful: Day
  /** 실제 기한. 쉬는 날이면 그다음 평일이다. */
  due: Day
  /** 미룬 까닭. 미루지 않았으면 null */
  moved: string | null
  covers: string
}

/** 법인에는 간이과세가 없다. */
export const tidyShape = (shape: Shape): Shape => (shape.who === 'corp' ? { ...shape, vat: 'general' } : shape)

const fits = (rule: Rule, { who, vat, staff }: Shape) =>
  (rule.who === 'all' || rule.who === who) && (rule.vat === 'all' || rule.vat === vat) && (!rule.staff || staff)

/** 쉬는 날이면 다음 평일로 옮긴다. */
export function dueDay(lawful: Day, ledger: Ledger): { due: Day; moved: string | null } {
  const years = new Map<string, Map<Day, string>>()
  const reasonOf = (day: Day) => {
    const year = day.slice(0, 4)
    if (!years.has(year)) years.set(year, holidaysOf(Number(year), ledger))
    return offReason(day, years.get(year)!)
  }
  const moved = reasonOf(lawful)
  let due = lawful
  while (reasonOf(due)) due = addDays(due, 1)
  return { due, moved }
}

/** 한 해 동안 신고할 날. 법에 적힌 날이 그해인 것을 실제 기한 차례로 놓는다. */
export function yearEntries(ledger: Ledger, shape: Shape, year: number): Entry[] {
  const mine = tidyShape(shape)
  return ledger.rules
    .filter((rule) => fits(rule, mine))
    .flatMap((rule) =>
      rule.dates
        .filter(({ since, until }) => (since ?? 0) <= year && year <= (until ?? 9999))
        .map(({ month, day, covers }): Entry => {
          const days = monthDays(`${year}-${String(month).padStart(2, '0')}`)
          const lawful = days[Math.min(day, days.length) - 1]
          return { id: `${rule.id}@${lawful}`, rule, lawful, covers, ...dueDay(lawful, ledger) }
        }),
    )
    .toSorted((a, b) => (a.due === b.due ? ledger.rules.indexOf(a.rule) - ledger.rules.indexOf(b.rule) : a.due < b.due ? -1 : 1))
}

/** 오늘부터 남은 날. 다음 해 것까지 이어서 본다. */
export function comingEntries(ledger: Ledger, shape: Shape, today: Day): Entry[] {
  const year = Number(today.slice(0, 4))
  return [year - 1, year, year + 1].flatMap((item) => yearEntries(ledger, shape, item)).filter(({ due }) => due >= today)
}

/** 장부에 적을 칸. 실제 기한이 그해인 것만 달마다 묶는다(12월 말일이 쉬는 날이면 다음 해 1월 칸에 적힌다). */
export function ledgerMonths(ledger: Ledger, shape: Shape, year: number): Entry[][] {
  const all = [...yearEntries(ledger, shape, year - 1), ...yearEntries(ledger, shape, year)]
  return Array.from({ length: 12 }, (_, index) => all.filter(({ due }) => due.startsWith(`${year}-${String(index + 1).padStart(2, '0')}`)))
}

/** 다가오는 열두 달을 석 달씩. 휴대폰 장부가 쓴다. */
export function quarterPages(ledger: Ledger, shape: Shape, from: Day): { month: string; entries: Entry[] }[][] {
  const year = Number(from.slice(0, 4))
  const all = [year - 1, year, year + 1].flatMap((item) => yearEntries(ledger, shape, item))
  const months = Array.from({ length: 12 }, (_, index) => addMonths(from.slice(0, 7), index))
  return [0, 3, 6, 9].map((start) => months.slice(start, start + 3).map((month) => ({ month, entries: all.filter(({ due }) => due.startsWith(month)) })))
}

/**
 * 한 달 칸에서 줄을 정한다. 줄 하나가 하루라 날짜와 같은 줄에 적고,
 * 같은 줄이 이미 찼으면 아래로 내린다. 맨 아래를 넘으면 위로 밀어 올린다.
 */
export function rowsOf(entries: { due: Day }[], size = 31): number[] {
  const rows: number[] = []
  for (const { due } of entries) rows.push(Math.max(Number(due.slice(8)), (rows.at(-1) ?? 0) + 1))
  let floor = size
  for (let index = rows.length - 1; index >= 0; index--) {
    rows[index] = Math.min(rows[index], floor)
    floor = rows[index] - 1
  }
  return rows
}

/** 오늘까지 남은 날 */
export function leftLabel(due: Day, today: Day): string {
  const left = daysBetween(today, due)
  return left > 0 ? `${left}일 남았어요` : left === 0 ? '오늘까지예요' : '지난 날이에요'
}
/** 원래 날과 미룬 까닭 */
export const movedLabel = ({ lawful, due, moved }: Entry): string | null => (moved ? `${shortDay(lawful)}이 쉬는 날(${moved})이라 ${shortDay(due)}까지예요.` : null)

export const shapeLabel = (shape: Shape): string =>
  [shape.who === 'corp' ? '법인' : '개인', shape.who === 'corp' ? '' : shape.vat === 'simple' ? '간이과세' : '일반과세', shape.staff ? '직원 있음' : '직원 없음'].filter(Boolean).join(' · ')
