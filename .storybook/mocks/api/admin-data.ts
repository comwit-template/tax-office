import { addDays, daysFrom, joinSlots, kstNow, kstToday, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { weekRates, type BookingStatus, type KeptShape } from '../../../src/lib/office'
import { comingEntries, type Shape } from '../../../src/lib/ledger'
import { sampleData, sampleVisits } from '../../../src/lib/sample-office'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminOfficeAPI } from '../../../src/services/admin/api/office'
import type { AdminMember } from '../../../src/services/admin/api/member'

type OfficeContent = Awaited<ReturnType<AdminOfficeAPI['find']>>
type Block = { id: string; memberId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
/** 손님이 장부에서 담아 온 사업 모양 */
const near = (shape: Shape) => comingEntries(sampleData.office.ledger, shape, kstToday()).slice(0, 2).map(({ rule, due }) => ({ title: rule.title, due }))
const [corp, person]: Shape[] = [{ who: 'corp', vat: 'general', staff: true }, { who: 'person', vat: 'simple', staff: false }]
const SHAPES: (KeptShape | null)[] = [{ ...corp, marks: near(corp) }, null, { ...person, marks: [] }, null, null]

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각은 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const members: AdminMember[] = sampleData.members.map(({ slug, ...member }) => ({ ...structuredClone(member), id: slug }))
  const { tasks, hours } = sampleData.office
  const bookings: AdminBooking[] = []
  members.forEach((member, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleVisits(hours, index, day, workSpans(hours, weekRates(member.week), day))) {
        const count = bookings.length
        const fits = tasks.filter((item) => member.taskIds.includes(item.id) && item.minutes <= minutes)
        const task = fits.at(count % 2 ? -1 : count % Math.max(1, fits.length))
        if (!task) continue
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        bookings.push({
          id: `b${count}`, code: `A${String(count % 90 + 10)}N-SUM${2 + (count % 8)}`, memberId: member.id, memberName: member.name, task: task.name,
          day, start, minutes: task.minutes, name: NAMES[count % NAMES.length], phone: '010-0000-0000', shape: SHAPES[count % SHAPES.length],
          answers: [{ label: '어떻게 상담할까요?', value: ['사무실에서', '전화로', '화상으로'][count % 3] }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const office: OfficeContent = structuredClone({ office: sampleData.office, questions: sampleData.questions })
  return { now, members, blocks: [] as Block[], bookings, office }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(member: AdminMember, day: Day): AdminSheet {
  const { hours, booking } = data.office.office
  const visits = data.bookings
    .filter((item) => item.memberId === member.id && item.day === day && item.status !== 'cancelled')
    .map(({ id, start, minutes, name, status, task }) => ({ id, from: start, to: start + minutes + booking.buffer, name, status, task }))
  const blocks = data.blocks.filter((item) => item.memberId === member.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...visits, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(member.week), day), busy: joinSlots(slots), visits, blocks }
}
