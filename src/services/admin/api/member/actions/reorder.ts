'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, officeAction } from '@/server/office'
import type { AdminMemberAPI } from '../types'

const _reorder: AdminMemberAPI['reorder'] = (ids) =>
  officeAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
