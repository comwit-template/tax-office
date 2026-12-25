import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import Home from '../../../src/services/app/page/home'

const meta = {
  id: 'app-home',
  title: '사용자/홈',
  component: Home,
  parameters: { nextjs: { navigation: { pathname: '/' } } },
} satisfies Meta<typeof Home>

export default meta
type Story = StoryObj<typeof meta>
/** 넓은 화면과 휴대폰의 장부가 함께 들어 있어 보이는 것만 고른다. */
const shown = (list: HTMLElement[]) => list.find((item) => item.offsetParent !== null)!

export const Default: Story = { name: '기본' }
export const Corporation: Story = {
  name: '법인을 고른 장부',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(shown(await canvas.findAllByRole('radio', { name: '법인' })))
    await expect(shown(canvas.getAllByRole('radio', { name: '간이' }))).toBeDisabled()
    await waitFor(() => expect(canvas.queryAllByRole('button', { name: /종합소득세/ })).toHaveLength(0))
    await expect(canvas.getAllByRole('button', { name: /법인 부가가치세/ }).length).toBeGreaterThan(0)
  },
}
export const Simple: Story = {
  name: '간이과세에 직원이 없는 장부',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(shown(await canvas.findAllByRole('radio', { name: '간이' })))
    await userEvent.click(shown(canvas.getAllByRole('radio', { name: '없음' })))
    await waitFor(() => expect(canvas.queryAllByRole('button', { name: /원천세/ })).toHaveLength(0))
    await expect(canvas.getAllByRole('button', { name: /예정부과/ }).length).toBeGreaterThan(0)
  },
}
