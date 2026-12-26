'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { shortDay } from '@/lib/booking'
import { yearEntries, type Ledger, type Shape } from '@/lib/ledger'
import type { Member, Office, Task } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure, Photo, SheetSection } from '@/services/app/_components'
import { useOffice } from '@/services/app/state/office'

export default function Work() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  if (!office.view.data) return null
  const { office: info, members, today } = office.view.data
  return (
    <>
      <h1 className="sr-only">맡는 일</h1>
      {info.tasks.map((task) => <TaskSheet key={task.id} office={info} task={task} members={members.filter(({ taskIds }) => taskIds.includes(task.id))} year={Number(today.slice(0, 4)) + (today.slice(5) >= '12-01' ? 1 : 0)} />)}
    </>
  )
}

const EVERY: Shape[] = [{ who: 'person', vat: 'general', staff: true }, { who: 'person', vat: 'simple', staff: true }, { who: 'corp', vat: 'general', staff: true }]
/** 이 일을 맡기면 챙기는 신고일. 매월 있는 것은 첫 날만 적는다. */
function daysOf(ledger: Ledger, { ruleIds }: Task, year: number) {
  const all = new Map(EVERY.flatMap((shape) => yearEntries(ledger, shape, year)).map((entry) => [entry.id, entry]))
  return ledger.rules.filter(({ id }) => ruleIds.includes(id)).map((rule) => ({ rule, days: [...all.values()].filter((entry) => entry.rule.id === rule.id).map(({ due }) => shortDay(due)) })).filter(({ days }) => days.length)
}

/** 맡는 일 하나. 하는 일, 챙기는 날, 상담에 가져올 것을 장부처럼 줄마다 적는다. */
function TaskSheet({ office, task, members, year }: { office: Office; task: Task; members: Member[]; year: number }) {
  const { id, name, summary, minutes, when, does, papers, image } = task
  const days = daysOf(office.ledger, task, year)
  return (
    <SheetSection
      id={id}
      title={name}
      text={summary}
      aside={
        <div className="mt-6 max-lg:hidden">
          <Button asChild className="h-12 px-7 text-body"><Link href={`/consult?task=${id}`}>상담 일시 선택</Link></Button>
          <p className="mt-3 text-label text-muted-foreground">상담 {minutes}분{members.length ? ` · ${members.map((member) => member.name).join(', ')}` : ''}</p>
        </div>
      }
    >
      <div className={cn('grid gap-x-12 gap-y-10', image && 'xl:grid-cols-[1fr_minmax(0,26rem)]')}>
        <div>
          <p className="max-w-2xl text-title-lg leading-relaxed font-medium tracking-[-0.02em] text-pretty">{when}</p>
          <ul className="mt-8 border-t border-rule text-body">
            {does.map((line) => <li key={line} className="border-b border-border py-3">{line}</li>)}
          </ul>
        </div>
        {image ? <Photo image={image} alt="" sizes="(min-width: 1280px) 26rem, 100vw" className="aspect-[3/2] w-full self-start" /> : null}
      </div>
      <div className={cn('mt-10 grid gap-x-12 gap-y-9', days.length > 0 && papers.length > 0 && 'md:grid-cols-[3fr_2fr]')}>
        {days.length ? (
          <div>
            <h3 className="text-label font-semibold">신고·납부 일정 <span className={cn('font-normal text-muted-foreground', figure)}>{year}</span></h3>
            <dl className="mt-2.5 border-t border-rule">
              {days.map(({ rule, days: list }) => (
                <div key={rule.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border py-3">
                  <dt className="text-body">{rule.title}</dt>
                  <dd className={cn('text-title-md', figure)}>{list.length > 4 ? <><span className="font-sans text-label">매월 </span>{list[0]}, {list[1]} …</> : list.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
        {papers.length ? (
          <div>
            <h3 className="text-label font-semibold">상담 준비 서류</h3>
            <ul className="mt-2.5 border-t border-rule text-body">
              {papers.map((paper) => <li key={paper} className="border-b border-border py-3">{paper}</li>)}
            </ul>
          </div>
        ) : null}
      </div>
      <p className="mt-6 text-label text-muted-foreground lg:hidden">상담 {minutes}분{members.length ? ` · ${members.map((member) => member.name).join(', ')}` : ''}</p>
      <Button asChild className="mt-3 h-13 w-full text-body lg:hidden"><Link href={`/consult?task=${id}`}>상담 일시 선택</Link></Button>
    </SheetSection>
  )
}
