import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Work from '../../../src/services/app/page/work'

const meta = {
  id: 'app-work',
  title: '사용자/맡는 일',
  component: Work,
  parameters: { nextjs: { navigation: { pathname: '/work' } } },
} satisfies Meta<typeof Work>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
