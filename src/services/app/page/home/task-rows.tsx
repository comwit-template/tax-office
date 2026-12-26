'use client'

import Link from 'next/link'
import { ArrowRightIcon } from '@comwit/ui/icons'
import type { Task } from '@/lib/office'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { SheetSection } from '@/services/app/_components'

/** 맡는 일. 장부의 줄처럼 한 줄에 하나씩 적는다. */
export function TaskRows({ tasks }: { tasks: Task[] }) {
  return (
    <SheetSection title="맡는 일" text="업무별 상담 시간과 준비 서류를 확인할 수 있습니다." className="lg:pt-0 lg:pb-0 lg:pr-0 lg:pl-0 xl:pl-0 xl:pr-0 max-sm:px-0">
      <ul className="border-rule max-lg:border-t">
        {tasks.map(({ id, name, summary }) => (
          <li key={id} className="border-b border-border last:border-b-0">
            <Link href={`/work#${id}`} className={cn('group grid min-h-19 grid-cols-[1fr_auto] items-center gap-x-6 px-5 py-4 transition-colors hover:bg-secondary lg:min-h-23 lg:grid-cols-[minmax(12rem,2fr)_3fr_auto] lg:px-12 xl:px-16', focusRing)}>
              <span className="text-title-lg font-semibold tracking-[-0.025em] lg:text-[1.625rem]">{name}</span>
              <span className="text-label text-soft-foreground max-lg:col-start-1 lg:text-body">{summary}</span>
              <ArrowRightIcon aria-hidden="true" className="size-5 transition-transform group-hover:translate-x-1 max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1" />
            </Link>
          </li>
        ))}
      </ul>
    </SheetSection>
  )
}
