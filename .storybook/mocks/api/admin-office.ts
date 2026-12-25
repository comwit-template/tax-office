import { fn } from 'storybook/test'
import type { AdminOfficeAPI } from '../../../src/services/admin/api/office'
import { data } from './admin-data'

export const adminOffice = {
  find: fn<AdminOfficeAPI['find']>(async () => structuredClone(data.office)),
  save: fn<AdminOfficeAPI['save']>(async (content) => {
    data.office = structuredClone(content)
  }),
} satisfies AdminOfficeAPI
