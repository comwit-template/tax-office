import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import People from '../../../src/services/app/page/people'

const meta = {
  id: 'app-people',
  title: '사용자/세무사',
  component: People,
  parameters: { nextjs: { navigation: { pathname: '/people' } } },
} satisfies Meta<typeof People>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
