'use client'

import { sampleSite } from '@/lib/site-mode'

import Link from 'next/link'
import { clockLabel, dayLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { nextVisits, type Member, type Office } from '@/lib/office'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { figure, SheetSection, useVisits } from '@/services/app/_components'

/** 첫 상담을 받을 수 있는 가까운 세 날. 장부에서 고른 것은 그대로 가지고 간다. */
export function NearDays({ office, members }: { office: Office; members: Member[] }) {
  const { calendar, failed } = useVisits()
  const [first] = office.tasks
  const next = calendar ? nextVisits(office, members, calendar, first) : null
  return (
    <SheetSection
      title="첫 상담 가능 시간"
      text="상담 신청 시 사업자 유형과 표시한 신고일을 포함할 수 있습니다."
      aside={<Button asChild className="mt-6 h-13 px-8 text-body max-lg:hidden"><Link href="/consult">상담 신청</Link></Button>}
      className="lg:pt-0 lg:pb-0 lg:pr-0 lg:pl-0 xl:pl-0 xl:pr-0"
    >
      {failed || next?.length === 0 ? (
        <p className="text-body text-pretty lg:p-16">{failed ?? '현재 선택할 수 있는 시간이 없습니다.'} {sampleSite ? null : <a href={`tel:${office.contact.phone}`} className="tabular-nums underline underline-offset-4">전화 문의 {office.contact.phone}</a>}</p>
      ) : (
        <ul className="grid border-rule max-lg:border-y md:grid-cols-3 lg:h-full">
          {(next ?? [null, null, null]).map((item, index) => (
            <li key={item?.day ?? index} className="border-border max-md:not-first:border-t md:not-first:border-l">
              {item ? (
                <Link
                  href={`/consult?task=${first.id}&day=${item.day}`}
                  aria-label={`${dayLabel(item.day)} ${clockLabel(item.time.start)}부터 상담 신청`}
                  className={cn('flex h-full items-center justify-between gap-4 px-1 py-5 transition-colors hover:bg-foreground hover:text-background md:flex-col md:items-start md:px-8 md:py-10 xl:px-12', focusRing)}
                >
                  <span className={cn('text-[2.75rem] leading-none whitespace-nowrap lg:text-[clamp(3.5rem,6vw,5.75rem)]', figure)}>{shortDay(item.day)}</span>
                  <span className="text-right text-body md:mt-10 md:flex md:w-full md:justify-between">
                    <span className="mr-3 md:mr-0">{WEEKDAYS[weekday(item.day)]}요일</span>
                    <span className="tabular-nums">{clockLabel(item.time.start)}부터</span>
                  </span>
                </Link>
              ) : (
                <div aria-hidden="true" className="px-5 py-5 md:px-8 md:py-10"><Skeleton className="h-10 w-full md:h-30" /></div>
              )}
            </li>
          ))}
        </ul>
      )}
    </SheetSection>
  )
}
