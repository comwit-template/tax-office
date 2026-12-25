import type { MemberInput } from '@/lib/office'

export type AdminMember = MemberInput & { id: string }

export interface AdminMemberAPI {
  /** 숨긴 세무사까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminMember[]>
  /** id 가 null 이면 새 세무사를 맨 뒤에 만든다. */
  save: (id: string | null, member: MemberInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
