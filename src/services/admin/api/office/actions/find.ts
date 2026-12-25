'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readOffice, officeAction } from '@/server/office'
import type { AdminOfficeAPI } from '../types'

const _find: AdminOfficeAPI['find'] = () =>
  officeAction(async () => {
    await requireAdmin()
    const [office, questions] = await Promise.all([readOffice(), questionRepository.findAll()])
    return { office, questions }
  })

export const find = createAction(_find)
