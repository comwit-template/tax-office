import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/office'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { adProblems, changeShape, DAY_NOTE, firstShape, groupTimes, holdsSecret, memberSchema, nextVisits, officeSchema, questionSchema, readShape, taskForRule, visitDays, visitTimes, type VisitPick } from '@/lib/office'
import { comingEntries } from '@/lib/ledger'
import { keptBookings, sampleBooking, sampleCalendar, sampleOfficeApi, sampleData } from '@/lib/sample-office'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { office, members, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(officeSchema.safeParse(office).error).toBeUndefined()
    for (const { slug, ...member } of members) expect(memberSchema.safeParse(member).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('일마다 맡는 세무사가 있고, 세무사는 있는 일만 맡는다', () => {
    const ids = office.tasks.map(({ id }) => id)
    for (const id of ids) expect(members.some(({ taskIds }) => taskIds.includes(id)), id).toBe(true)
    for (const { slug, taskIds } of members) expect(taskIds.filter((id) => !ids.includes(id)), slug).toEqual([])
  })
  it('세무사 광고 기준에 걸리는 말이 없다', () => {
    // 세무사법 제12조의7, 시행령 제33조, 국세청 고시. 장부의 세금 이름과 화면의 글도 함께 본다.
    expect(adProblems([office, members, questions])).toEqual([])
    const screens = ['home/index.tsx', 'home/member-row.tsx', 'home/near-days.tsx', 'home/task-rows.tsx', 'work/index.tsx', 'people/index.tsx', 'fees/index.tsx', 'consult/task-step.tsx', 'consult/confirm-step.tsx', 'check/booking-card.tsx', 'layout/footer.tsx']
    for (const file of screens) {
      const source = readFileSync(`src/services/app/page/${file}`, 'utf8').replaceAll(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
      expect(adProblems(source.match(/[가-힣][^<>{}'"`\n]*/g) ?? []), file).toEqual([])
    }
    expect(adProblems(readFileSync('src/lib/seo/site-config.ts', 'utf8'))).toEqual([])
  })
  it('모든 화면의 맨 아래에 사무소 이름과 등록한 세무사의 이름, 등록번호가 나온다', () => {
    const footer = readFileSync('src/services/app/page/layout/footer.tsx', 'utf8')
    for (const part of ['office.koreanName', 'contact.owner', 'contact.licenseNumber']) expect(footer).toContain(part)
    expect(members.map(({ name }) => name)).toContain(office.contact.owner)
    expect(members.every(({ license }) => license.length > 0)).toBe(true)
  })
  it('세무사가 아닌 직원에게 세무사라는 말을 붙이면 저장하지 않는다', () => {
    const save = (role: string) => officeSchema.safeParse({ ...office, staff: [{ name: '노아린', role }] }).success
    expect(save('장부 정리')).toBe(true)
    for (const role of ['세무사 보조', '수습 회계사', '세무사']) expect(save(role), role).toBe(false)
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { members: views } = await sampleOfficeApi.find()
    for (const now of openings) {
      const states = visitDays(office, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(3)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.members))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.members[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 상담 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴무은 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { members: views } = await sampleOfficeApi.find()
    const picks: VisitPick[] = [null, ...office.tasks].flatMap((task) => [null, ...views].map((member) => ({ task, member })))
    for (const now of openings.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(office, views, calendar)
      for (const pick of picks) {
        const page = visitDays(office, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(office, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('하루의 상태를 visitDays 로만 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    expect(read('page/consult/use-draft.ts')).toContain('visitDays(office, members, calendar')
    expect(read('page/home/near-days.tsx')).toContain('nextVisits(office, members, calendar')
    for (const file of ['page/home/near-days.tsx', 'page/consult/use-draft.ts', '_components/visit-calendar.tsx', 'page/consult/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴무'/)
  })
})

describe('가장 가까운 날', () => {
  it('언제 열어도 첫 상담의 세 날이 차례로 나오고, 신청에서 그대로 고를 수 있다', async () => {
    const { members: views } = await sampleOfficeApi.find()
    const [first] = office.tasks
    for (const now of openings.flatMap((at) => [0, 6, 12].map((hours) => new Date(at.getTime() + hours * 3_600_000)))) {
      const calendar = sampleCalendar(now)
      const next = nextVisits(office, views, calendar, first)
      expect(next, now.toISOString()).toHaveLength(3)
      expect(next.map(({ day }) => day)).toEqual(next.map(({ day }) => day).toSorted())
      for (const { day, time } of next) expect(visitTimes(office, views, calendar, { task: first, member: null }, day)[0]).toEqual(time)
    }
  })
  it('시각을 빠뜨리거나 두 번 넣지 않고 오전, 오후, 저녁으로 묶는다', () => {
    const member = { ...members[0], id: 'a' }
    const groups = groupTimes([600, 710, 720, 1070, 1080, 1230].map((start) => ({ start, member })))
    expect(groups.map(({ name, times }) => [name, times.map(({ start }) => start)])).toEqual([['오전', [600, 710]], ['오후', [720, 1070]], ['저녁', [1080, 1230]]])
    expect(groupTimes([{ start: 1100, member }]).map(({ name }) => name)).toEqual(['저녁'])
  })
})

describe('장부에서 고르기', () => {
  const today = '2026-12-25'
  it('모양을 바꾸면 새 모양에 없는 신고일의 표시만 지운다', () => {
    const entries = comingEntries(office.ledger, firstShape, today)
    const [vat, pay] = ['vat', 'pay'].map((id) => entries.find(({ rule }) => rule.id === id)!.id)
    const marked = { ...firstShape, marks: [vat, pay] }
    expect(changeShape(office.ledger, marked, { who: 'corp' }, today)).toEqual({ who: 'corp', vat: 'general', staff: true, marks: [pay] })
    expect(changeShape(office.ledger, marked, { staff: false }, today).marks).toEqual([vat])
  })
  it('간이과세를 고른 뒤 법인으로 바꾸면 일반과세가 된다', () => {
    const simple = changeShape(office.ledger, firstShape, { vat: 'simple' }, today)
    expect(changeShape(office.ledger, simple, { who: 'corp' }, today).vat).toBe('general')
  })
  it('담지 않으면 null 이고, 담으면 표시한 날이 가까운 차례로 남는다', () => {
    const marks = comingEntries(office.ledger, firstShape, today).slice(0, 3).map(({ id }) => id)
    expect(readShape(office, null, today)).toEqual({ shape: null })
    const read = readShape(office, { ...firstShape, marks: marks.toReversed() }, today)
    expect('shape' in read && read.shape!.marks.map(({ due }) => due)).toEqual(['2027-01-11', '2027-01-25', '2027-02-01'])
  })
  it('장부의 신고는 모두 맡는 일이 있다', () => {
    for (const { id, title } of office.ledger.rules) expect(taskForRule(office, id).ruleIds, title).toContain(id)
  })
  it('고른 것을 주소, 브라우저 저장소, 기록에 남기지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['state/shape/model.ts', 'state/shape/actions/pick.ts', '_components/shape-picker.tsx', 'page/home/use-ledger.ts', 'page/home/ledger-sheet.tsx', 'page/home/ledger-slip.tsx', 'page/home/ledger-pocket.tsx', 'page/consult/shape-step.tsx'])
      expect(read(file), file).not.toMatch(/localStorage|sessionStorage|URLSearchParams|console\.|fetch\(/)
  })
})

describe('받지 않는 것', () => {
  it('주민등록번호와 비밀번호를 알아보고, 전화번호와 사업자번호는 지나간다', () => {
    for (const value of ['900101-1234567', '9001011234567', '010203 - 3123456', '비밀번호는 qwer1234']) expect(holdsSecret(value), value).toBe(true)
    for (const value of ['010-1234-5678', '000-00-00000', '비밀번호는 언제 드려요?', '매출 12000000원', '2026-12-25']) expect(holdsSecret(value), value).toBe(false)
  })
  it('주민등록번호, 비밀번호, 인증서를 묻는 질문은 저장하지 않는다', () => {
    const save = (label: string) => questionSchema.safeParse({ label, kind: 'text', options: [], required: false }).success
    expect(save('미리 알려 주실 것')).toBe(true)
    for (const label of ['주민등록번호', '홈택스 비밀번호', '공동인증서 번호', '주민번호 앞자리']) expect(save(label), label).toBe(false)
  })
  it('광고에서 조심할 말을 까닭과 함께 찾는다', () => {
    const found = (value: string) => adProblems(value).map(({ reason }) => reason)
    for (const value of ['국내 최고', '환급률 1위', '평균 환급액 200만원', '다른 세무사보다 저렴', '무료 상담', '상속 전문 세무사', '환급을 보장', '세무조사 막아 드려요', '국세청 출신']) expect(found(value).length, value).toBeGreaterThan(0)
    for (const value of ['부가가치세 확정신고', '환급이 있으면 알려 드려요', '최근 석 달', '한 달에 한 번']) expect(found(value), value).toEqual([])
  })
})

describe('견본 상담', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { office: info, members: views, questions: asked } = await sampleOfficeApi.find()
    const task = info.tasks.at(-1)!
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { task, member: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { task, member: null }, day) }
    }
    const before = await times()
    const [{ start, member }] = before.times
    const input = {
      memberId: member.id, taskId: task.id, day: before.day, start, minutes: task.minutes, name: '김결', phone: '01000000000', shape: null,
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ memberName: member.name, task: task.name, status: 'requested', phone: '010-0000-0000', minutes: task.minutes })
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 찬')
    // 상담과 정리 시간이 끝나는 시각까지 그 세무사의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).members[member.id].find(({ day }) => day === before.day)!
    const until = start + task.minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 상담, 바뀐 시간, 동의하지 않은 신청, 장부에 없는 신고일을 받지 않는다', async () => {
    const [member] = members
    const [task] = office.tasks
    const other = office.tasks.find(({ id }) => !member.taskIds.includes(id))!
    const input = {
      memberId: member.slug, taskId: task.id, day: addDays('2026-12-24', 3), start: 600, minutes: task.minutes, name: '김결', phone: '01000000000', shape: null,
      answers: {}, agreed: true as const,
    }
    await expect(sampleBooking.create({ ...input, taskId: other.id, minutes: other.minutes })).rejects.toThrow('받지 않는 상담')
    await expect(sampleBooking.create({ ...input, minutes: 10 })).rejects.toThrow('시간이 바뀌었어요')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
    await expect(sampleBooking.create({ ...input, shape: { ...firstShape, marks: ['없는 신고@2027-01-01'] } })).rejects.toThrow()
  })
  it('신청하기 전에는 아무것도 남지 않고, 신청하면 담은 모양과 신고일이 신청에 남는다', async () => {
    const { office: info, members: views, questions: asked, today } = await sampleOfficeApi.find()
    const [task] = info.tasks
    const [{ day, time }] = nextVisits(info, views, await sampleBooking.calendar(), task)
    const [near] = comingEntries(info.ledger, firstShape, today)
    expect(JSON.stringify(keptBookings())).not.toContain(near.rule.title)
    const made = await sampleBooking.create({
      memberId: time.member.id, taskId: task.id, day, start: time.start, minutes: task.minutes, name: '김결', phone: '01000000000',
      shape: { ...firstShape, marks: [near.id] }, answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true,
    })
    expect(made.shape).toEqual({ who: 'person', vat: 'general', staff: true, marks: [{ title: near.rule.title, due: near.due }] })
    expect(await sampleBooking.find(made.code, made.phone)).toEqual(made)
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleOfficeApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
