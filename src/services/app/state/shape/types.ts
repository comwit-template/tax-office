import type { Day } from '@/lib/booking'
import type { Ledger, Shape } from '@/lib/ledger'
import type { Carried } from '@/lib/office'

export type ShapeState = {
  /** 장부에서 고른 사업 모양과 표시한 날 */
  shape: Carried
  /** 손님이 직접 고르거나 표시했는지. 처음 보이는 모양은 고른 것이 아니다. */
  touched: boolean
}

export type ShapeActions = {
  /** 모양을 바꾼다. 새 모양에 없는 신고일의 표시는 지운다. */
  change(change: Partial<Shape>, ledger: Ledger, today: Day): void
  /** 신고일에 표시를 하거나 지운다. */
  mark(id: string): void
  clear(): void
}
