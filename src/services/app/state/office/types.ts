import type { Query } from '@comwit/state'
import type { OfficeView } from '@/lib/office'

export type OfficeState = { view: Query<OfficeView | null> }
export type OfficeActions = { refresh(): Promise<void> }
