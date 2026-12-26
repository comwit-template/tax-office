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
    ['상담 업무', `${task.name}, 상담 ${task.minutes}분`],
    ['세무사', member.name],
    ['상담 일시', `${dayLabel(day)} ${clockLabel(start)}`],
    ['신청자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ['사업자 정보', kept ? shapeLines(kept).join('\n') : '미포함'],
  ]
  return (
    <>
      <h1 className={pageTitle}>신청 내용 확인</h1>
      {sampleSite ? <p className="mt-3 text-body text-soft-foreground">이 브라우저에만 견본 신청을 저장합니다. 사무소에 접수되지 않으며 예약 확정이나 연락은 없습니다.</p> : null}
      <dl className="mt-8 border-t border-rule">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 text-title-lg font-semibold">상담 전 안내</h2>
      <p className="mt-2 max-w-2xl text-body text-pretty text-soft-foreground">{sampleSite ? null : '사무소에서 신청 내용을 확인한 후 전화나 문자로 예약 확정을 안내합니다. '}상담 전에는 주민등록번호, 홈택스 비밀번호, 인증서를 요청하지 않습니다.</p>
      {task.papers.length ? (
        <>
          <h2 className="mt-8 text-title-lg font-semibold">상담 준비 서류</h2>
          <p className="mt-2 text-body text-soft-foreground">{task.papers.join(', ')}</p>
        </>
      ) : null}
    </>
  )
}
