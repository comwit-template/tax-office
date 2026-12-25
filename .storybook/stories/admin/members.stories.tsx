import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminMembers from '../../../src/services/admin/page/members'

const meta = {
  id: 'admin-members',
  title: '어드민/세무사와 시간표',
  component: AdminMembers,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.members } } },
} satisfies Meta<typeof AdminMembers>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '고치기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: / 고치기$/ })
    await userEvent.click(first)
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
