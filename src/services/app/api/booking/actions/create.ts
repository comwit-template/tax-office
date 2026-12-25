'use server'

import { addDays, momentOf, startProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, readAnswers, readShape } from '@/lib/office'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, officeAction, presentBooking, presentMemberInput, readOffice, readSheets, visitLines } from '@/server/office'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  officeAction(async () => {
    const { memberId, taskId, day, start, minutes, agreed: _agreed, answers, shape, ...person } = bookingSchema.parse(request)
    const [office, resource, questions] = await Promise.all([
      readOffice(),
      resourceRepository.findById(memberId),
      questionRepository.findAll(),
    ])
    const task = office.tasks.find(({ id }) => id === taskId)
    if (!resource?.active || resource.unit !== 'time' || !task || !presentMemberInput(resource, []).taskIds.includes(taskId))
      throw new ActionError('지금은 받지 않는 상담이에요. 다시 골라 주세요.')
    if (task.minutes !== minutes) throw new ActionError('그 사이 상담 시간이 바뀌었어요. 시각을 다시 골라 주세요.')

    const { now, until } = bookableRange(office)
    const sheet = day >= now.day && day < until ? (await readSheets(office, [memberId], day, addDays(day, 1))).get(memberId)![0] : undefined
    const problem = startProblem(sheet, start, minutes, office.booking, now)
    if (problem) throw new ActionError(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)
    const seen = readShape(office, shape, now.day)
    if ('error' in seen) throw new ActionError(seen.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const id = await bookingRepository.create('time', {
      ...person,
      code: bookingCode(),
      resourceId: memberId,
      startsAt: momentOf(day, start),
      endsAt: momentOf(day, start + minutes + office.booking.buffer),
      people: 1,
      answers: JSON.stringify(read.answers),
      memo: seen.shape ? JSON.stringify(seen.shape) : '',
      lines: visitLines(task),
      total: 0,
    })
    if (!id) throw new ActionError('방금 다른 분이 같은 시각을 신청했어요. 다른 시각을 골라 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
