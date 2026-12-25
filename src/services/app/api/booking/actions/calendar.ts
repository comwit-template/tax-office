'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, officeAction, publicSheets, readOffice, readSheets } from '@/server/office'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  officeAction(async () => {
    const [office, members] = await Promise.all([readOffice(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(office)
    const sheets = await readSheets(office, members.map(({ id }) => id), now.day, until)
    return { now, members: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
