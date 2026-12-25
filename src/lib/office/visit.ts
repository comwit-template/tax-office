import { dayState, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import type { Office, Member, MemberInput, Task, VisitCalendar } from './types'

/** 고른 것. 세무사을 고르지 않았으면 null 이고 누구든 괜찮다는 뜻이다. */
export type VisitPick = { task: Task | null; member: Member | null }
/** 달력 한 칸. away 는 사무소는 열지만 고른 일이나 세무사으로는 받을 시각이 없는 날이다. */
export type VisitDay = { day: Day; state: DayState | 'away' }

export const DAY_NOTE: Record<VisitDay['state'], string> = { open: '가능', full: '마감', closed: '휴무', away: '자리 없음' }

export const membersFor = (members: Member[], { task, member }: VisitPick): Member[] =>
  (member ? [member] : members).filter(({ taskIds }) => !task || taskIds.includes(task.id))

const shortest = ({ tasks }: Office) => Math.min(...tasks.map(({ minutes }) => minutes))
const sheetOf = (calendar: VisitCalendar, member: Member, day: Day): DaySheet | undefined =>
  calendar.members[member.id]?.find((sheet) => sheet.day === day)

/**
 * 상담 달력이 쓰는 하루하루의 상태.
 * 마감과 휴무는 사무소 전체로만 정하므로 무엇을 골랐든 같은 날은 같은 말이 나온다.
 * 고른 일이나 세무사 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function visitDays(office: Office, members: Member[], calendar: VisitCalendar, pick: VisitPick = { task: null, member: null }): VisitDay[] {
  const days = (calendar.members[members[0]?.id] ?? []).map(({ day }) => day)
  return days.map((day) => {
    const sheets = members.flatMap((member) => sheetOf(calendar, member, day) ?? [])
    const state = dayState(sheets, shortest(office), office.booking, calendar.now)
    const picked = pick.task || pick.member
    return { day, state: state === 'open' && picked && !visitTimes(office, members, calendar, pick, day).length ? 'away' : state }
  })
}

export type VisitTime = { start: Minute; member: Member }
/** 그날 고를 수 있는 시각. 누구든 괜찮으면 그 시각에 비어 있는 첫 세무사을 붙인다. */
export function visitTimes({ booking, ...office }: Office, members: Member[], calendar: VisitCalendar, pick: VisitPick, day: Day): VisitTime[] {
  const minutes = pick.task?.minutes ?? shortest({ booking, ...office })
  const times = new Map<Minute, Member>()
  for (const member of membersFor(members, pick)) {
    const sheet = sheetOf(calendar, member, day)
    if (sheet) for (const start of startsOn(sheet, minutes, booking, calendar.now)) if (!times.has(start)) times.set(start, member)
  }
  return [...times].map(([start, member]) => ({ start, member })).sort((a, b) => a.start - b.start)
}

export type TimeGroup = { name: string; times: VisitTime[] }
const PARTS = [
  { name: '오전', to: 720 },
  { name: '오후', to: 1080 },
  { name: '저녁', to: 1441 },
]
/** 빈 시각을 오전, 오후, 저녁으로 묶는다. 비어 있는 묶음은 뺀다. */
export const groupTimes = (times: VisitTime[]): TimeGroup[] =>
  PARTS.map(({ name, to }, index) => ({ name, times: times.filter(({ start }) => start < to && start >= (PARTS[index - 1]?.to ?? 0)) })).filter(
    (group) => group.times.length,
  )

export type NextVisit = { day: Day; time: VisitTime }
/** 고른 일를 받을 수 있는 가까운 날들과 그날의 첫 시각 */
export function nextVisits(office: Office, members: Member[], calendar: VisitCalendar, task: Task, count = 3): NextVisit[] {
  const pick = { task, member: null }
  const found: NextVisit[] = []
  for (const { day, state } of visitDays(office, members, calendar, pick)) {
    if (state !== 'open') continue
    const [time] = visitTimes(office, members, calendar, pick, day)
    if (time && found.push({ day, time }) === count) break
  }
  return found
}

/** 월 · 화 · 금 처럼 상담하는 요일. 사무소가 쉬는 요일은 뺀다. */
export const workDays = (office: Office, week: MemberInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && office.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 일하는 시간을 표에 넣는 줄로 바꾼다. 시간 예약에는 값이 없어 0 으로 둔다. */
export const weekRates = (week: MemberInput['week']): Rate[] => week.map((hour, day) => ({ ...hour, day: String(day), price: 0 }))

/** 사무소가 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Office): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 600, to: 1140 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
