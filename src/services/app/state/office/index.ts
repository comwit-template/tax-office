'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { office } from './model'
import type { OfficeActions, OfficeState } from './types'

export const useOffice = create<OfficeState, OfficeActions>(office, { actions: [loadActions] })
