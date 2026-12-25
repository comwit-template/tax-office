import { model, query } from '@comwit/state'
import { adminOffice, type OfficeContent } from '@/services/admin/api/office'
import type { AdminOfficeState } from './types'

export const office = model<AdminOfficeState>({
  content: query<OfficeContent | null>({ initialData: null, queryFn: () => adminOffice.find() }),
  busy: false,
})
