import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminOffice from '../../../src/services/admin/page/office'

const meta = {
  id: 'admin-office',
  title: '어드민/사무소 정보',
  component: AdminOffice,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.office } } },
} satisfies Meta<typeof AdminOffice>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
