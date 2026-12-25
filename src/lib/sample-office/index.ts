import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, kstToday, momentOf, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, readAnswers, readCode, readShape, weekRates, type Booking, type Member, type VisitCalendar,
} from '@/lib/office'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { OfficeAPI } from '@/services/app/api/office'
import { office, members as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleVisits } from './occupancy'

const members: Member[] = items.filter(({ active }) => active).map(({ active: _active, ...member }) => ({ ...member, id: member.slug }))

/** 테스트, 스토리, `pnpm seed:office` 이 함께 쓰는 견본 내용 */
export const sampleData = { office, members: items, questions }

export const sampleOfficeApi: OfficeAPI = {
  find: async () => ({ ...structuredClone({ office, members, questions }), today: kstToday() }),
}

/** 상담이 차지하는 시간. 상담 뒤에 정리하는 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) =>
  slotsOf('time', momentOf('2000-01-01', start), momentOf('2000-01-01', start + minutes + office.booking.buffer)).map(timeOf)

export function sampleCalendar(at = new Date()): VisitCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, office.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (member: Member, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(office.hours, rates, day)
      const slots = [...sampleVisits(office.hours, index, day, windows), ...mine.filter((booking) => booking.memberId === member.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, members: Object.fromEntries(members.map((member, index) => [member.id, sheets(member, index, weekRates(member.week))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 상담 신청. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { memberId, taskId, day, start, minutes, answers, agreed: _agreed, shape, ...person } = parsed.data
    const member = members.find(({ id }) => id === memberId)
    const task = office.tasks.find(({ id }) => id === taskId)
    if (!member || !task || !member.taskIds.includes(taskId)) throw new Error('지금은 받지 않는 상담이에요. 다시 골라 주세요.')
    if (task.minutes !== minutes) throw new Error('그 사이 상담 시간이 바뀌었어요. 시각을 다시 골라 주세요.')
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.members[memberId].find((sheet) => sheet.day === day), start, minutes, office.booking, calendar.now)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const seen = readShape(office, shape, calendar.now.day)
    if ('error' in seen) throw new Error(seen.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, shape: seen.shape, id: code, code, memberId, memberName: member.name, task: task.name, day, start, minutes,
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('신청을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleVisits } from './occupancy'
