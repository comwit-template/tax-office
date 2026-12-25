import { fn } from 'storybook/test'
import type { AdminMemberAPI } from '../../../src/services/admin/api/member'
import { data } from './admin-data'

export const adminMember = {
  findAll: fn<AdminMemberAPI['findAll']>(async () => structuredClone(data.members)),
  save: fn<AdminMemberAPI['save']>(async (id, member) => {
    if (id) data.members = data.members.map((item) => (item.id === id ? { ...member, id } : item))
    else data.members.push({ ...member, id: `member-${data.members.length}` })
  }),
  reorder: fn<AdminMemberAPI['reorder']>(async (ids) => {
    data.members.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminMemberAPI
