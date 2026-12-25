'use server'

import { kstToday } from '@/lib/booking'
import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentMember, readOffice, officeAction } from '@/server/office'
import type { OfficeAPI } from '../types'

const _find: OfficeAPI['find'] = () =>
  officeAction(async () => {
    const [office, rows, questions] = await Promise.all([
      readOffice(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { office, members: rows.map((row) => presentMember(row, rates.get(row.id)!)), questions, today: kstToday() }
  })

export const find = createAction(_find)
