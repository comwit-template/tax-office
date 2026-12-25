import type { Query } from '@comwit/state'
import type { OfficeContent } from '@/services/admin/api/office'

export type { EditedQuestion, OfficeContent } from '@/services/admin/api/office'
export type AdminOfficeState = { content: Query<OfficeContent | null>; busy: boolean }
export type AdminOfficeActions = { save(content: OfficeContent): Promise<void> }
