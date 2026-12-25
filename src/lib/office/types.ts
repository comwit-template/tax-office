import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Office = z.infer<typeof schema.officeSchema>
export type Task = z.infer<typeof schema.taskSchema>
/** 상담에 담아 보내는 사업 모양 */
export type Carried = z.infer<typeof schema.carriedSchema>
/** 신청에 남은 사업 모양 */
export type KeptShape = z.infer<typeof schema.keptShapeSchema>
export type MemberInput = z.infer<typeof schema.memberSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 세무사 */
export type Member = Omit<MemberInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 세무사가 몇 명 안 돼 한 번에 읽는다. today 는 읽은 때의 한국 날짜라 서버와 브라우저가 같은 장부를 그린다. */
export type OfficeView = { office: Office; members: Member[]; questions: Question[]; today: Day }

/** 상담을 받는 날까지 세무사마다의 하루. 누가 신청했는지는 담지 않는다. */
export type VisitCalendar = { now: Now; members: Record<string, DaySheet[]> }

export type Booking = {
  id: string
  code: string
  memberId: string
  memberName: string
  task: string
  day: Day
  start: Minute
  /** 상담에 걸리는 시간. 정리 시간은 넣지 않는다. */
  minutes: number
  name: string
  phone: string
  /** 장부에서 담아 온 사업 모양 */
  shape: KeptShape | null
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
