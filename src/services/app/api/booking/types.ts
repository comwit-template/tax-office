import type { Booking, BookingInput, VisitCalendar } from '@/lib/office'

export interface BookingAPI {
  /** 상담을 받는 기간의 세무사마다의 하루. 찬 시간만 주고 누가 신청했는지는 주지 않는다. */
  calendar: () => Promise<VisitCalendar>
  /** 상담을 신청한다. 사무소가 확정하기 전까지는 '신청' 이다. */
  create: (input: BookingInput) => Promise<Booking>
  /** 신청번호와 전화번호가 모두 맞을 때만 준다. */
  find: (code: string, phone: string) => Promise<Booking | null>
  /** 아직 확정되지 않은 신청을 신청한 분이 취소한다. */
  cancel: (code: string, phone: string) => Promise<Booking>
}
