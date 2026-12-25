'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { officeAction } from '@/server/office'
import type { AdminBookingAPI } from '../types'

const _counts: AdminBookingAPI['counts'] = () =>
  officeAction(async () => {
    await requireAdmin()
    return bookingRepository.countByStatus()
  })

export const counts = createAction(_counts)
