import { sampleData } from '@/lib/sample-office'

/** 예약 규칙 테스트가 쓰는 사무소. 견본을 우리 사무소으로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const task = (id: string, minutes: number) => ({ ...sampleData.office.tasks[0], id, name: id, minutes, ruleIds: [] })
const member = (slug: string, name: string, from: number, to: number, taskIds: string[]): (typeof sampleData.members)[number] => ({
  ...sampleData.members[0],
  slug,
  name,
  taskIds,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
/** 날마다 9시부터 18시까지, 점심 13–14시. 가는 종일, 나는 오후만 본다. 긴 상담는 가만 맡는다. */
export const officeFixture: typeof sampleData = {
  office: {
    ...sampleData.office,
    tasks: [task('짧은 상담', 20), task('긴 상담', 60)],
    hours: {
      week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18), lunch: true })),
      lunch: { from: at(13), to: at(14) },
      closures: [],
    },
    booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  },
  members: [member('ga', '가선생', 9, 18, ['짧은 상담', '긴 상담']), member('na', '나선생', 14, 18, ['짧은 상담'])],
  questions: [
    { id: 'first', label: '처음이세요?', kind: 'choice', options: ['네', '아니요'], required: true },
    { id: 'more', label: '미리 알려 주실 것', kind: 'text', options: [], required: false },
  ],
}
