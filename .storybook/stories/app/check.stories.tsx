import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import Check from '../../../src/services/app/page/check'

const meta = {
  id: 'app-check',
  title: '사용자/신청 확인',
  component: Check,
  parameters: { nextjs: { navigation: { pathname: '/check' } } },
} satisfies Meta<typeof Check>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const NotFound: Story = {
  name: '맞는 신청이 없음',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(await canvas.findByLabelText(/신청번호/), 'ABCD2345')
    await userEvent.type(canvas.getByLabelText(/전화번호/), '01000000000')
    await userEvent.click(canvas.getByRole('button', { name: '신청 찾기' }))
    await expect(await canvas.findByText(/맞는 신청이 없어요/)).toBeVisible()
  },
}
