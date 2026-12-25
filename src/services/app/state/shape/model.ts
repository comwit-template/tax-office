import { model } from '@comwit/state'
import { firstShape } from '@/lib/office'
import type { ShapeState } from './types'

/** 상담을 신청하기 전에 고른 것. 이 창에만 두고 주소, 브라우저 저장소, 기록에 남기지 않는다. */
export const shape = model<ShapeState>({ shape: firstShape, touched: false })
