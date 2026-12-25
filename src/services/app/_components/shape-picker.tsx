'use client'

import { CheckIcon } from '@comwit/ui/icons'
import type { Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import type { Ledger, Shape } from '@/lib/ledger'
import { cn } from '@/lib/utils'
import { useShape } from '@/services/app/state/shape'

type Choice = { label: string; on: boolean; off?: boolean; change: Partial<Shape> }
const choicesOf = ({ who, vat, staff }: Shape): { title: string; choices: Choice[] }[] => [
  { title: '사업', choices: [{ label: '개인', on: who === 'person', change: { who: 'person' } }, { label: '법인', on: who === 'corp', change: { who: 'corp' } }] },
  { title: '과세', choices: [{ label: '일반', on: vat === 'general', change: { vat: 'general' } }, { label: '간이', on: vat === 'simple', off: who === 'corp', change: { vat: 'simple' } }] },
  { title: '직원', choices: [{ label: '있음', on: staff, change: { staff: true } }, { label: '없음', on: !staff, change: { staff: false } }] },
]

/** 내 사업의 모양. 회계사가 칸 옆에 치는 확인 표시로 고른 것을 알린다. */
export function ShapePicker({ ledger, today, wide = false, dense = false, className }: { ledger: Ledger; today: Day; /** 세 칸을 옆으로 늘어놓는다. */ wide?: boolean; /** 낮은 화면에서 줄을 좁힌다. */ dense?: boolean; className?: string }) {
  const { shape, actions } = useShape((state) => ({ shape: state.shape, actions: state.actions }))
  return (
    <div className={cn(wide ? 'grid grid-cols-3 divide-x divide-rule border-y border-rule' : 'divide-y divide-border border-y border-rule', className)}>
      {choicesOf(shape).map(({ title, choices }) => (
        <div key={title} role="radiogroup" aria-label={title} className={cn(wide ? 'pt-1.5' : 'grid grid-cols-[3rem_1fr_1fr] items-stretch')}>
          <span aria-hidden="true" className={cn('text-caption text-muted-foreground', wide ? 'block text-center' : 'self-center')}>{title}</span>
          <div className={cn(wide ? 'grid grid-cols-2' : 'contents')}>
            {choices.map(({ label, on, off, change }) => (
              <Button
                key={label}
                type="button"
                variant="plain"
                size="none"
                role="radio"
                aria-checked={on}
                disabled={off}
                onClick={() => actions.change(change, ledger, today)}
                className={cn('min-h-11 gap-1 text-body disabled:opacity-35', dense && 'short:min-h-8.5', wide ? 'text-label sm:text-body' : 'justify-start', on ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {wide ? null : <CheckIcon className={cn('size-4', on ? 'opacity-100' : 'opacity-0')} />}
                <span className={cn(on && 'underline decoration-foreground decoration-[1.5px] underline-offset-[6px]')}>{label}</span>
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
