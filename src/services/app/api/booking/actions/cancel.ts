'use server'

import { formatPhone } from '@/lib/booking'
import { readCode } from '@/lib/office'
import { ActionError, createAction } from '@/lib/utils'
import { bookingRepository } from '@/server/repository'
import { presentBooking, officeAction } from '@/server/office'
import type { BookingAPI } from '../types'

const _cancel: BookingAPI['cancel'] = (code, phone) =>
  officeAction(async () => {
    const row = await bookingRepository.findByCode(readCode(String(code)), formatPhone(String(phone)))
    if (!row) throw new ActionError('신청을 찾지 못했어요.')
    if (row.status !== 'requested' || !(await bookingRepository.setStatus(row, 'time', 'cancelled')))
      throw new ActionError('이미 확정된 상담은 전화로 취소해 주세요.')
    return { ...presentBooking({ ...row, status: 'cancelled' }), shape: null }
  })

export const cancel = createAction(_cancel)
