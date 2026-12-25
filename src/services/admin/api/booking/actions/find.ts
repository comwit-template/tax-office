'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { presentBooking, recordId, officeAction } from '@/server/office'
import type { AdminBookingAPI } from '../types'

const _find: AdminBookingAPI['find'] = (id) =>
  officeAction(async () => {
    await requireAdmin()
    const row = await bookingRepository.findById(recordId.parse(id))
    return row ? { ...presentBooking(row), note: row.note } : null
  })

export const find = createAction(_find)
