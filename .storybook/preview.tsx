import type { Preview } from '@storybook/nextjs-vite'
import { RootLayoutClient } from '../src/lib/layout/client'
import '@fontsource/old-standard-tt/latin-400.css'
import '@fontsource/old-standard-tt/latin-700.css'
import '../src/app/globals.css'
import './preview.css'
import { withPageShell } from './stories/shell'
import { adminUser } from './mocks/api/admin-user'
import { resetData } from './mocks/api/admin-data'
import { initialUserForPage } from './mocks/session'

const preview: Preview = {
  beforeEach(context) {
    resetData()
    localStorage.removeItem('evensum:sample-bookings')
    adminUser.getMe.mockReset().mockImplementation(async () =>
      initialUserForPage(context.title, context.parameters.nextjs?.navigation?.pathname),
    )
  },
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true },
    options: {
      storySort: {
        order: ['디자인 시스템', '사용자', '어드민', ['상담 신청', '시간 막기', '세무사와 시간표', '사무소 정보', '내 계정', '로그인'], '*'],
      },
    },
  },
  decorators: [
    withPageShell,
    (Story, context) => (
      <RootLayoutClient key={context.id}>
        <Story />
      </RootLayoutClient>
    ),
  ],
}

export default preview
