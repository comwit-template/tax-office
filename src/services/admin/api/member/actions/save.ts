'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { memberSchema } from '@/lib/office'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, officeAction, readOffice, recordId, toResource } from '@/server/office'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminMemberAPI } from '../types'

const _save: AdminMemberAPI['save'] = (id, member) =>
  officeAction(async () => {
    await requireAdmin()
    const parsed = memberSchema.parse(member)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const memberId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), memberId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 세무사예요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readOffice()
      const before = (await resourceRepository.findRates([memberId])).get(memberId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(memberId, input, rates))) throw new ActionError('세무사를 찾지 못했어요.')
  })

export const save = createAction(_save)
