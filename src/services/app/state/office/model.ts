import { model, query } from '@comwit/state'
import type { OfficeView } from '@/lib/office'
import { officeApi } from '../source'
import type { OfficeState } from './types'

export const office = model<OfficeState>({
  view: query<OfficeView | null>({ initialData: null, queryFn: () => officeApi.find() }),
})
