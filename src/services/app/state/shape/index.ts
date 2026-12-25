'use client'

export * from './types'

import { create } from '@comwit/state'
import { pickActions } from './actions/pick'
import { shape } from './model'
import type { ShapeActions, ShapeState } from './types'

export const useShape = create<ShapeState, ShapeActions>(shape, { actions: [pickActions] })
