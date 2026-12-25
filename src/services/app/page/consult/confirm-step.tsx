'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { readShape, shapeLines, type Carried, type Member, type Office, type Question, type Task } from '@/lib/office'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ office, today, visit, person, shape, questions }: { office: Office; today: Day; visit: { task: Task; member: Member; day: Day; start: number }; person: Person; shape: Carried | null; questions: Question[] }) {
  const { task, member, day, start } = visit
  const read = readShape(office, shape, today)
  const kept = 'shape' in read ? read.shape : null
  const rows = [
    ['맡길 일', `${task.name}, 상담 ${task.minutes}분`],
    ['세무사', member.name],
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['신청자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ['사업 모양', kept ? shapeLines(kept).join('\n') : '담지 않았어요'],
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-8 border-t border-rule">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 text-title-lg font-semibold">신청한 다음에는</h2>
      <p className="mt-2 max-w-2xl text-body text-pretty text-soft-foreground">사무소에서 확인하고 전화나 문자로 확정을 알려 드려요. 상담 전에는 주민등록번호, 홈택스 비밀번호, 인증서를 여쭤보지 않아요.</p>
      {task.papers.length ? (
        <>
          <h2 className="mt-8 text-title-lg font-semibold">가져오시면 좋아요</h2>
          <p className="mt-2 text-body text-soft-foreground">{task.papers.join(', ')}</p>
        </>
      ) : null}
      {sampleSite ? <p className="mt-8 border-t border-border pt-4 text-label text-muted-foreground">연결하기 전이라 신청해도 사무소에 접수되지 않아요.</p> : null}
    </>
  )
}
