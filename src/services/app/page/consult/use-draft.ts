'use client'

import { useSearchParams } from 'next/navigation'
import { clock, isDay, minuteOf, type Day } from '@/lib/booking'
import { visitDays, visitTimes, type OfficeView, type VisitCalendar } from '@/lib/office'

export const STEPS = ['task', 'time', 'shape', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { task: '업무', time: '상담 일시', shape: '사업자 정보', person: '신청자', confirm: '확인' }

type Change = { task?: string | null; member?: string | null; day?: Day | null; at?: number | null; step?: Step }

/**
 * 고르는 중인 상담을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호, 사업 모양은 주소에 넣지 않는다.
 */
export function useDraft({ office, members }: OfficeView, calendar: VisitCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const task = office.tasks.find(({ id }) => id === params.get('task')) ?? null
  const able = task ? members.filter(({ taskIds }) => taskIds.includes(task.id)) : members
  /** 고른 세무사. null 이면 누구든 괜찮다. */
  const member = able.find(({ slug }) => slug === params.get('member')) ?? null
  const pick = { task, member }
  const days = calendar ? visitDays(office, members, calendar, pick) : null
  const asked = params.get('day')
  const askedDay = asked && isDay(asked) ? (days?.find((item) => item.day === asked) ?? null) : null
  const day = askedDay?.state === 'open' ? askedDay.day : null
  const times = calendar && day ? visitTimes(office, members, calendar, pick, day) : []
  const at = params.get('at')
  const asking = at && /^\d{2}:\d{2}$/.test(at) ? times.find(({ start }) => start === minuteOf(at)) : undefined
  const time = task && asking ? asking : null

  const wanted = Math.max(0, STEPS.indexOf((params.get('step') ?? (task ? 'time' : 'task')) as Step))
  const reachable = !task ? 0 : !time ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(wanted, reachable)]

  function go({ at: start, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const next = new URLSearchParams(window.location.search)
    const entries = Object.entries({ ...change, ...(start === undefined ? {} : { at: start === null ? null : clock(start) }) })
    for (const [key, value] of entries) {
      if (value === null || value === undefined) next.delete(key)
      else next.set(key, value)
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${next}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { task, member, able, days, askedDay, day, times, time, step, go }
}
export type Draft = ReturnType<typeof useDraft>
