'use client'

import { Button } from '@/lib/components/ui/button'
import { shapeLabel } from '@/lib/ledger'
import type { Office } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure, pageTitle } from '@/services/app/_components'
import { useShape } from '@/services/app/state/shape'
import type { Draft } from './use-draft'

/** 줄을 누르면 바로 다음으로 간다. 장부에서 고른 것이 있으면 함께 가고 있다고 알린다. */
export function TaskStep({ office, draft: { task: picked, go } }: { office: Office; draft: Draft }) {
  const { shape, touched } = useShape((state) => ({ shape: state.shape, touched: state.touched }))
  return (
    <>
      <div className="lg:px-12 xl:px-16">
        <h1 className={pageTitle}>무엇을 맡기고 싶으세요?</h1>
        <p className="mt-3 text-body text-pretty text-soft-foreground">잘 모르겠으면 맨 앞을 골라 주세요. 만나서 함께 정해요.</p>
        {touched ? <p className="mt-2 text-label text-muted-foreground">장부에서 고른 {shapeLabel(shape)}{shape.marks.length ? `, 표시한 ${shape.marks.length}일` : ''}을 가지고 있어요.</p> : null}
      </div>
      <ul className="-mx-5 mt-8 border-t border-rule sm:-mx-8 lg:mx-0 lg:mt-10">
        {office.tasks.map(({ id, name, summary, minutes }) => (
          <li key={id} className="border-b border-border">
            <Button
              type="button"
              variant="plain"
              size="none"
              aria-pressed={picked?.id === id}
              onClick={() => go({ task: id, at: null, step: 'time' }, 'push')}
              className="grid min-h-20 w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-5 py-4 text-left whitespace-normal hover:bg-secondary sm:px-8 lg:min-h-22 lg:grid-cols-[minmax(12rem,2fr)_3fr_auto] lg:px-12 xl:px-16"
            >
              <span className="text-title-lg font-semibold tracking-[-0.025em] lg:text-[1.5rem]">{name}</span>
              <span className="text-label leading-normal text-soft-foreground max-lg:order-last max-lg:col-span-2 lg:text-body">{summary}</span>
              <span className="text-body whitespace-nowrap"><span className={cn('text-title-lg', figure)}>{minutes}</span>분</span>
            </Button>
          </li>
        ))}
      </ul>
    </>
  )
}
