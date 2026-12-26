'use client'

import { shortDay, type Day } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { comingEntries, type Entry } from '@/lib/ledger'
import { knownEntries, type Carried, type Office } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure, pageTitle, ShapePicker } from '@/services/app/_components'

/** 장부에서 고른 사업 모양과 표시한 날을 상담에 담을지 정한다. 담지 않아도 신청할 수 있다. */
export function ShapeStep({ office, today, shape, carry, onCarry, onMark }: { office: Office; today: Day; shape: Carried; carry: boolean; onCarry(on: boolean): void; onMark(id: string): void }) {
  const known = knownEntries(office.ledger, shape, today)
  const near = comingEntries(office.ledger, shape, today).slice(0, 6)
  const rest = shape.marks.flatMap((id) => (near.some((entry) => entry.id === id) ? [] : (known.get(id) ?? [])))
  const list: Entry[] = [...near, ...rest].toSorted((a, b) => (a.due < b.due ? -1 : 1))
  return (
    <>
      <h1 className={pageTitle}>사업자 정보</h1>
      <p className="mt-3 max-w-lg text-body text-pretty text-soft-foreground">사업자 유형과 직원 유무에 따라 신고 일정이 달라집니다. 이 정보는 신청서에서 제외할 수 있습니다.</p>
      <Label className="mt-6 flex min-h-11 items-center gap-3 text-body font-semibold">
        <Checkbox checked={carry} onCheckedChange={(on) => onCarry(on === true)} className="size-5" /> 사업자 유형과 신고일 포함(선택)
      </Label>
      <div className={cn('mt-3 max-w-2xl transition-opacity', !carry && 'opacity-45')} onClickCapture={() => carry || onCarry(true)}>
        <ShapePicker ledger={office.ledger} today={today} wide />
        <h2 className="mt-10 text-title-lg font-semibold">상담할 신고일</h2>
        <ul className="mt-3 border-t border-rule">
          {list.map(({ id, rule, due }) => (
            <li key={id} className="border-b border-border">
              <Label className="grid min-h-13 grid-cols-[1.25rem_3.75rem_1fr] items-center gap-3 text-body font-normal">
                <Checkbox checked={shape.marks.includes(id)} onCheckedChange={() => onMark(id)} className="size-5" />
                <span className={cn('text-title-lg leading-none', figure)}>{shortDay(due)}</span>
                <span>{rule.title}</span>
              </Label>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
