import type { Query } from '@comwit/state'
import type { MemberInput } from '@/lib/office'
import type { AdminMember } from '@/services/admin/api/member'

export type { AdminMember } from '@/services/admin/api/member'
export type AdminMemberState = { members: Query<AdminMember[]>; busy: boolean }
export type AdminMemberActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, member: MemberInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
