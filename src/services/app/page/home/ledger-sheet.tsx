'use client'

import type { CSSProperties } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { dayLabel, monthDays, shortDay } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { holidaysOf, offReason, rowsOf } from '@/lib/ledger'
import type { Office } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure, ShapePicker } from '@/services/app/_components'
import styles from './ledger.module.css'
import { LedgerSlip } from './ledger-slip'
import type { LedgerView } from './use-ledger'

const ROWS = Array.from({ length: 31 }, (_, index) => index + 1)
const at = (row: number, more: Record<string, string | number> = {}) => ({ '--at': row, ...more }) as CSSProperties

/** 넓은 화면의 장부. 세로 칸이 달, 가로 줄이 날이다. 신고할 날이 그 달의 그 줄에 적힌다. */
export function LedgerSheet({ office, view, className }: { office: Office; view: LedgerView; className?: string }) {
  const { ledger } = office
  const { today, thisYear, year, months, picked, nearest } = view
  const holidays = holidaysOf(year, ledger)
  const total = months.flat().length
  const here = year === thisYear
  let order = 0
  return (
    <div className={cn(styles.sheet, 'paper grid border-b border-rule lg:grid-cols-[var(--margin)_minmax(0,1fr)]', className)}>
      <div className="grid gap-x-10 border-rule max-lg:grid-cols-[17rem_1fr] max-lg:border-b max-lg:px-8 max-lg:py-7 lg:margin-line lg:flex lg:flex-col lg:px-7 lg:pt-5 lg:pb-4 short:pt-3.5 short:pb-3">
        <div>
          <h1 className="text-title-md font-semibold tracking-[-0.02em]">연간 세금 신고 일정</h1>
          <div className="mt-1 flex items-center justify-between">
            <p aria-live="polite" className={cn('text-[4.25rem] leading-none tracking-[-0.02em] short:text-[3.25rem]', figure)}>{year}<span className="sr-only">년 장부</span></p>
            <div className="-mr-2.5 flex">
              <Button type="button" variant="plain" size="none" className="size-11" disabled={year <= thisYear} onClick={() => view.turn(year - 1)} aria-label={`${year - 1}년 장부로 넘기기`}><ChevronLeftIcon className="size-5" /></Button>
              <Button type="button" variant="plain" size="none" className="size-11" disabled={year > thisYear} onClick={() => view.turn(year + 1)} aria-label={`${year + 1}년 장부로 넘기기`}><ChevronRightIcon className="size-5" /></Button>
            </div>
          </div>
          <ShapePicker ledger={ledger} today={today} className="mt-3 short:mt-1.5" dense />
        </div>
        {picked ? <LedgerSlip key={picked.id} office={office} view={view} entry={picked} className="lg:mt-5 lg:flex-1 short:mt-3.5" /> : null}
      </div>

      <div className="@container/ledger relative flex min-w-0 flex-col">
        <div className="grid flex-1 grid-cols-[1.75rem_repeat(12,minmax(0,1fr))]">
          <DayNumbers here={here} today={today} />
          {months.map((entries, index) => {
            const month = `${year}-${String(index + 1).padStart(2, '0')}`
            const days = monthDays(month)
            const rows = rowsOf(entries)
            const now = today.startsWith(month)
            const last = nearest ? entries.findLastIndex(({ due }) => due === nearest.due) : -1
            return (
              <section key={month} aria-label={`${index + 1}월`} className={cn('relative min-w-0 border-border not-last:border-r', index % 3 === 2 && 'not-last:border-rule')}>
                <h2 className={cn('rule-double flex h-(--head) items-baseline gap-0.5 px-2 pt-3', figure)}>
                  <span className="text-[1.625rem] leading-none">{index + 1}</span><span className="font-sans text-caption text-muted-foreground">월</span>
                </h2>
                <div className={styles.days}>
                  {days.map((day, row) => (offReason(day, holidays) ? <span key={day} aria-hidden="true" className={cn(styles.at, styles.off)} style={at(row + 1)} /> : null))}
                  {days.length < 31 ? <span aria-hidden="true" className={cn('absolute inset-x-0 bottom-0 bg-[repeating-linear-gradient(135deg,transparent_0_5px,var(--line)_5px_6px)] opacity-60')} style={{ height: `calc(var(--row) * ${31 - days.length} - 1px)` }} /> : null}
                  <ul>
                    {entries.map((entry, item) => {
                      const { id, rule, due } = entry
                      const on = picked?.id === id
                      const marked = view.shape.marks.includes(id)
                      return (
                        <li key={`${view.ink}:${id}`} className={cn(styles.at, 'inset-x-0')} style={at(rows[item], { '--order': order++ })}>
                          <Button
                            type="button"
                            variant="plain"
                            size="none"
                            aria-pressed={on}
                            aria-label={[dayLabel(due), rule.title, marked && '달력에 표시함'].filter(Boolean).join(', ')}
                            onClick={() => view.pick(entry)}
                            className={cn(styles.ink, 'flex h-full w-full justify-start gap-1.5 pr-1 pl-2 text-left duration-fast', on && 'bg-accent', due < today ? 'text-subtle-foreground' : rule.dates.length > 6 || rule.kind === 'submit' ? 'font-normal text-soft-foreground' : 'font-semibold', !on && 'hover:bg-secondary')}
                          >
                            <span className={cn(styles.numeral, 'text-[1.125rem] leading-none font-normal', figure)}>{Number(due.slice(8))}</span>
                            <span className={cn(styles.name, 'leading-none tracking-[-0.04em]', marked && 'underline decoration-[1.5px] underline-offset-[3px]')}>{rule.name}</span>
                          </Button>
                        </li>
                      )
                    })}
                  </ul>
                  {last >= 0 ? <span key={view.ink} aria-hidden="true" className={cn(styles.close, 'absolute inset-x-1')} style={{ top: `calc(${rows[last]} * var(--row) + 1px)` }} /> : null}
                </div>
                {now ? (
                  <span className={cn(styles.ribbon, 'pointer-events-none absolute top-0 right-0.5 w-2')} style={{ height: `calc(var(--head) + ${Number(today.slice(8))} * var(--row))` }}><span className="sr-only">오늘 {dayLabel(today)}</span></span>
                ) : null}
                <p className={cn('flex h-10 items-center border-t border-rule px-2 text-body', figure)}><span className="sr-only">신고 </span>{entries.length || '–'}<span className="ml-0.5 font-sans text-caption text-muted-foreground">{entries.length ? '번' : ''}</span></p>
              </section>
            )
          })}
        </div>
        <div className="flex min-h-8.5 flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-rule py-2 pr-4 pl-9 text-caption text-muted-foreground">
          <p>{ledger.note}{view.sure ? null : ` ${year}년은 설·추석 일정에 따라 기한이 하루 이틀 달라질 수 있습니다.`}</p>
          <p className="whitespace-nowrap">한 해 <span className={cn('text-body text-foreground', figure)}>{total}</span>번 · {ledger.checkedOn.replaceAll('-', '.')} 법과 국세청 안내로 확인</p>
        </div>
      </div>
    </div>
  )
}

/** 왼쪽 끝의 줄 번호. 오늘이 다른 해라면 책갈피가 여기 맨 앞에 걸린다. */
function DayNumbers({ here, today }: { here: boolean; today: string }) {
  return (
    <div aria-hidden={here} className="relative border-r border-rule">
      <div className="rule-double h-(--head)" />
      <div className={styles.days}>
        {ROWS.map((row) => (
          <span key={row} aria-hidden="true" className={cn(styles.at, 'right-1.5 flex items-center text-[0.6875rem] leading-none', figure, row % 5 === 0 || row === 1 || row === 31 ? 'text-foreground' : 'text-subtle-foreground/70')} style={at(row)}>{row}</span>
        ))}
      </div>
      <div className="h-10 border-t border-rule" />
      {here ? null : (
        <span className={cn(styles.ribbon, 'pointer-events-none absolute top-0 left-1.5 flex h-[calc(var(--head)+var(--row))] w-4.5 items-end justify-center pb-3 text-[0.6875rem] leading-none text-white')}>
          <span className="[writing-mode:vertical-rl]">오늘 {shortDay(today)}</span>
        </span>
      )}
    </div>
  )
}
