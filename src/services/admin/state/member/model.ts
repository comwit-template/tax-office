import { model, query } from '@comwit/state'
import { adminMember, type AdminMember } from '@/services/admin/api/member'
import type { AdminMemberState } from './types'

export const member = model<AdminMemberState>({
  members: query<AdminMember[]>({ initialData: [], queryFn: () => adminMember.findAll() }),
  busy: false,
})
