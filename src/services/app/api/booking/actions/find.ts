'use server'

import { formatPhone } from '@/lib/booking'
import { readCode } from '@/lib/office'
import { createAction } from '@/lib/utils'
import { bookingRepository } from '@/server/repository'
import { presentBooking, officeAction } from '@/server/office'
import type { BookingAPI } from '../types'

const _find: BookingAPI['find'] = (code, phone) =>
  officeAction(async () => {
    const row = await bookingRepository.findByCode(readCode(String(code)), formatPhone(String(phone)))
    return row ? presentBooking(row) : null
  })

export const find = createAction(_find)
