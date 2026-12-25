'use client'

import Link from 'next/link'
import { CalendarDaysIcon, CheckIcon } from '@comwit/ui/icons'
import { WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { calendarFile, leftLabel, movedLabel, RULE_KINDS, type Entry } from '@/lib/ledger'
import { knownEntries, taskForRule, type Office } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure } from '@/services/app/_components'
import type { LedgerView } from './use-ledger'

/** 표시한 날만 담은 달력 파일을 이 기기에 내려받는다. 어디에도 보내지 않는다. */
function saveCalendar(entries: Entry[]) {
  const url = URL.createObjectURL(new Blob([calendarFile(entries)], { type: 'text/calendar;charset=utf-8' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'tax-days.ics' })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** 고른 신고일 한 줄의 전표. 언제 것을 언제까지, 무엇을 모아서 내는지 */
export function LedgerSlip({ office, view, entry, className }: { office: Office; view: LedgerView; entry: Entry; className?: string }) {
  const { rule, due, covers } = entry
  const { shape, today } = view
  const marked = shape.marks.includes(entry.id)
  const known = knownEntries(office.ledger, shape, today)
  const marks = shape.marks.flatMap((id) => known.get(id) ?? []).toSorted((a, b) => (a.due < b.due ? -1 : 1))
  const moved = movedLabel(entry)
  return (
    <section aria-label="고른 신고일" className={cn('flex flex-col', className)}>
      <p className="flex items-baseline justify-between gap-3">
        <span className="flex items-baseline gap-2"><span className={cn('text-[1.875rem] leading-none', figure)}>{Number(due.slice(5, 7))}.{Number(due.slice(8))}</span><span className="text-label">{WEEKDAYS[weekday(due)]}요일</span></span>
        <span className="text-label text-muted-foreground">{leftLabel(due, today)}</span>
      </p>
      <h2 className="mt-2 text-title-md leading-snug font-semibold tracking-[-0.02em]">{rule.title}</h2>
      <p className="mt-0.5 text-label text-soft-foreground">{covers}, {RULE_KINDS[rule.kind]}</p>
      <h3 className="mt-3.5 text-caption short:mt-2 text-muted-foreground">모아 둘 것</h3>
      <ul className="mt-1 text-label">
        {rule.papers.map((paper) => <li key={paper} className="border-b border-border py-1.5 leading-snug short:py-1">{paper}</li>)}
      </ul>
      {moved || rule.note ? <p className="mt-2.5 text-caption leading-relaxed text-pretty text-muted-foreground">{[moved, rule.note].filter(Boolean).join(' ')}</p> : null}
      <p className="mt-1 text-caption text-muted-foreground">{rule.basis}</p>
      <div className="mt-auto pt-3 short:mt-0">
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" aria-pressed={marked} onClick={() => view.mark(entry.id)} className={cn('h-11 border-foreground bg-transparent px-2', marked && 'bg-secondary')}>
            {marked ? <CheckIcon /> : null}{marked ? '표시했어요' : '날짜 표시'}
          </Button>
          <Button asChild className="h-11 px-2"><Link href={`/consult?task=${taskForRule(office, rule.id).id}`}>상담 신청</Link></Button>
        </div>
        {marks.length ? (
          <Button type="button" variant="link" className="mt-1 h-10 w-full px-0 text-foreground underline decoration-rule underline-offset-[6px]" onClick={() => saveCalendar(marks)}>
            <CalendarDaysIcon /> 표시한 {marks.length}일을 휴대폰 달력에 넣기
          </Button>
        ) : null}
      </div>
    </section>
  )
}
