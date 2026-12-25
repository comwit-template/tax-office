'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { presentMemberInput, officeAction } from '@/server/office'
import type { AdminMemberAPI } from '../types'

const _findAll: AdminMemberAPI['findAll'] = () =>
  officeAction(async () => {
    await requireAdmin()
    const rows = await resourceRepository.findAll()
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return rows.map((row) => ({ ...presentMemberInput(row, rates.get(row.id)!), id: row.id }))
  })

export const findAll = createAction(_findAll)
