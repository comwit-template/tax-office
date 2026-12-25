'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { office } from './model'
import type { AdminOfficeActions, AdminOfficeState } from './types'

export const useAdminOffice = create<AdminOfficeState, AdminOfficeActions>(office, { actions: [saveActions] })
