import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { clock } from '../../../src/lib/booking'
import { nextVisits, type Member } from '../../../src/lib/office'
import { sampleCalendar, sampleData } from '../../../src/lib/sample-office'
import Consult from '../../../src/services/app/page/consult'

const [first] = sampleData.office.tasks
const members: Member[] = sampleData.members.map((member) => ({ ...member, id: member.slug }))
/** 첫 화면에서 누른 것과 같은 가장 가까운 날 */
const [near] = nextVisits(sampleData.office, members, sampleCalendar(), first)
const chosen = { task: first.id, day: near.day, at: clock(near.time.start) }

const meta = {
  id: 'app-consult',
  title: '사용자/상담 신청',
  component: Consult,
  parameters: { nextjs: { navigation: { pathname: '/consult' } } },
} satisfies Meta<typeof Consult>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '맡길 일 고르기' }
export const Time: Story = {
  name: '세무사와 상담 일시 선택',
  parameters: { nextjs: { navigation: { pathname: '/consult', query: { task: first.id } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [day] = await canvas.findAllByRole('button', { name: /월 .*일.*가능/ })
    await expect(day).toBeEnabled()
  },
}
export const Picking: Story = {
  name: '맡길 일 누르기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: new RegExp(first.name) }))
  },
}
export const Shape: Story = {
  name: '사업자 정보 선택',
  parameters: { nextjs: { navigation: { pathname: '/consult', query: { ...chosen, step: 'shape' } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const carry = await canvas.findByRole('checkbox', { name: '사업자 유형과 신고일 포함(선택)' })
    await expect(carry).not.toBeChecked()
    await userEvent.click(canvas.getByRole('radio', { name: '법인' }))
    await expect(carry).toBeChecked()
  },
}
export const Person: Story = {
  name: '주민등록번호를 적었을 때',
  parameters: { nextjs: { navigation: { pathname: '/consult', query: { ...chosen, step: 'person' } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(await canvas.findByLabelText(/이름/), '김가온')
    await userEvent.type(canvas.getByLabelText(/전화번호/), '01000000000')
    await userEvent.click(canvas.getByRole('radio', { name: '전화로' }))
    await userEvent.type(canvas.getByLabelText(/미리 알려/), '900101-1234567')
    await userEvent.click(canvas.getAllByRole('button', { name: '확인하기' })[0])
    await expect(await canvas.findByText(/주민등록번호와 비밀번호는 적지/)).toBeVisible()
  },
}
