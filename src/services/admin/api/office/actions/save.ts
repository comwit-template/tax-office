'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { officeSchema, questionsSchema } from '@/lib/office'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, officeAction, readOffice } from '@/server/office'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminOfficeAPI } from '../types'

const _save: AdminOfficeAPI['save'] = (content) =>
  officeAction(async () => {
    await requireAdmin()
    const [office, questions] = [officeSchema.parse(content.office), questionsSchema.parse(content.questions)]
    assertUploaded(office)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readOffice(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(office.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(office)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
