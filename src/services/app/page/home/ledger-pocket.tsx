'use client'

import { useRef, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { dayLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { BottomSheet, BottomSheetContent, BottomSheetDescription, BottomSheetHeader, BottomSheetTitle } from '@/lib/components/ui/bottom-sheet'
import { Button } from '@/lib/components/ui/button'
import type { Office } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure, ShapePicker } from '@/services/app/_components'
import styles from './ledger.module.css'
import { LedgerSlip } from './ledger-slip'
import type { LedgerView } from './use-ledger'

const monthOf = (month: string) => Number(month.slice(5))

/** 휴대폰의 장부. 가까운 신고일이 있는 달부터 석 달을 세로로 잇고, 옆으로 넘기면 다음 석 달이다. */
export function LedgerPocket({ office, view, className }: { office: Office; view: LedgerView; className?: string }) {
  const { pages, nearest, picked, today } = view
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const first = pages[page][0].month
  const last = pages[page][2].month
  const turn = (to: number) => track.current?.scrollTo({ left: to * track.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  let order = 0

  return (
    <div className={cn('paper border-b border-rule', className)}>
      <h1 className="sr-only">세금 신고 일정</h1>
      <ShapePicker ledger={office.ledger} today={today} wide className="border-t-0" />
      <div className="flex h-12 items-center justify-between pr-2 pl-5">
        <p aria-live="polite" className="flex items-baseline gap-2"><span className={cn('text-[1.375rem] leading-none', figure)}>{first.slice(0, 4)}</span><span className="text-label text-soft-foreground">{monthOf(first)}월부터 {monthOf(last)}월</span></p>
        <div className="flex">
          <Button type="button" variant="plain" size="none" className="size-11" disabled={page === 0} onClick={() => turn(page - 1)} aria-label="앞의 석 달"><ChevronLeftIcon className="size-5" /></Button>
          <Button type="button" variant="plain" size="none" className="size-11" disabled={page === pages.length - 1} onClick={() => turn(page + 1)} aria-label="다음 석 달"><ChevronRightIcon className="size-5" /></Button>
        </div>
      </div>
      <div ref={track} onScroll={({ currentTarget: box }) => setPage(Math.min(pages.length - 1, Math.round(box.scrollLeft / Math.max(1, box.clientWidth))))} className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto border-t border-rule">
        {pages.map((months, index) => (
          <div key={months[0].month} inert={index !== page} className="flex w-full shrink-0 snap-start flex-col">
            {months.map(({ month, entries }) => {
              const closing = nearest ? entries.findLastIndex(({ due }) => due === nearest.due) : -1
              return (
                <section key={month} aria-label={`${monthOf(month)}월`} className="grid min-h-32 grid-cols-[4.5rem_1fr] border-b border-rule last:grow last:border-b-0">
                  <h2 className={cn('margin-line pt-3 pl-5 text-[2.25rem] leading-none tracking-[-0.03em]', figure)}>{monthOf(month)}<span className="sr-only">월</span></h2>
                  <ul>
                    {entries.map((entry, item) => {
                      const { id, rule, due } = entry
                      const marked = view.shape.marks.includes(id)
                      return (
                        <li key={`${view.ink}:${id}`} className="relative border-b border-border last:border-b-0" style={{ '--order': order++ } as React.CSSProperties}>
                          <Button
                            type="button"
                            variant="plain"
                            size="none"
                            aria-label={[dayLabel(due), rule.title, id === nearest?.id && '준비 서류 보기', marked && '달력에 표시함'].filter(Boolean).join(', ')}
                            onClick={() => {
                              view.pick(entry)
                              setOpen(true)
                            }}
                            className={cn(styles.ink, 'grid min-h-11 w-full grid-cols-[2.75rem_1fr_auto] items-center gap-2 pr-3 pl-4 text-left', due < today && 'opacity-55')}
                          >
                            <span className={cn('text-title-lg leading-none font-normal', figure)}>{shortDay(due).split('.')[1]}</span>
                            <span className={cn('truncate text-body tracking-[-0.02em]', rule.dates.length > 6 || rule.kind === 'submit' ? 'text-soft-foreground' : 'font-semibold', marked && 'underline decoration-[1.5px] underline-offset-4')}>{rule.title}{id === nearest?.id ? <span className="block pb-1 text-caption font-medium text-primary">준비 서류 보기</span> : null}</span>
                            <span className="text-label text-muted-foreground">{WEEKDAYS[weekday(due)]}</span>
                          </Button>
                          {item === closing ? <span aria-hidden="true" className={cn(styles.close, 'absolute right-3 -bottom-0.5 left-4 z-raised')} /> : null}
                        </li>
                      )
                    })}
                    {entries.length ? null : <li className="flex min-h-11 items-center pl-4 text-label text-muted-foreground">신고 일정 없음</li>}
                  </ul>
                </section>
              )
            })}
          </div>
        ))}
      </div>
      <p className="border-t border-rule px-5 py-3 text-caption leading-relaxed text-pretty text-muted-foreground">
        {office.ledger.note}{view.sure ? null : ' 설·추석 일정에 따라 기한이 하루 이틀 달라질 수 있습니다.'} {office.ledger.checkedOn.replaceAll('-', '.')} 법령·국세청 안내 기준
      </p>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent className="bg-card">
          <BottomSheetHeader className="sr-only"><BottomSheetTitle>{picked?.rule.title ?? '신고일'}</BottomSheetTitle><BottomSheetDescription>신고 기한과 준비 서류</BottomSheetDescription></BottomSheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {picked ? <LedgerSlip office={office} view={view} entry={picked} /> : null}
          </div>
        </BottomSheetContent>
      </BottomSheet>
    </div>
  )
}
