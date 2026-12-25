'use server'

import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { bookingRepository } from '@/server/repository'
import { recordId, officeAction } from '@/server/office'
import type { AdminBookingAPI } from '../types'

const _remove: AdminBookingAPI['remove'] = (id) =>
  officeAction(async () => {
    await requireAdmin()
    if (!(await bookingRepository.remove(recordId.parse(id))))
      throw new ActionError('취소했거나 상담를 마친 예약만 지울 수 있어요.')
  })

export const remove = createAction(_remove)
