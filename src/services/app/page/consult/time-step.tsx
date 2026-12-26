'use client'

import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { DAY_NOTE, groupTimes, type VisitTime } from '@/lib/office'
import { cn } from '@/lib/utils'
import { figure, pageTitle, Photo, VisitCalendar } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function TimeStep({ draft }: { draft: Draft }) {
  const { task, member, able, days, askedDay, day, times, time, go } = draft
  const groups = groupTimes(times)
  return (
    <>
      <h1 className={pageTitle}>상담 일시 선택</h1>
      {able.length > 1 ? (
        <div role="radiogroup" aria-label="세무사" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-8 lg:px-0">
          {[null, ...able].map((item) => {
            const on = item?.id === member?.id
            return (
              <Button
                key={item?.id ?? 'any'}
                type="button"
                variant="plain"
                size="none"
                role="radio"
                aria-checked={on}
                onClick={() => go({ member: item?.slug ?? null, at: null })}
                className={cn('flex h-16 shrink-0 items-center gap-3 rounded-control border pr-5 text-left', on ? 'border-foreground bg-primary text-primary-foreground' : 'border-input hover:bg-secondary', !item && 'pl-5')}
              >
                {item ? <Photo image={item.photo} alt="" sizes="64px" className="h-full w-13 object-[50%_20%]" /> : null}
                <span>
                  <span className="block text-body font-medium">{item?.name ?? '세무사 미지정'}</span>
                  <span className="block text-caption font-normal opacity-80">{item?.role ?? '전체 일정'}</span>
                </span>
              </Button>
            )
          })}
        </div>
      ) : null}
      <div className="mt-9 grid gap-10 xl:grid-cols-[1.25fr_1fr] xl:gap-12">
        {days ? <VisitCalendar key={task?.id} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day ? (
            <>
              <h2 className="flex h-11 items-center text-title-lg font-bold">{dayLabel(day)}</h2>
              {groups.map((group) => <Times key={group.name} {...group} picked={time} onPick={(start) => go({ at: start })} />)}
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay ? `${dayLabel(askedDay.day)} · ${askedDay.state === 'away' ? '해당 업무의 상담 시간이 없습니다' : `${DAY_NOTE[askedDay.state]}입니다`}. 다른 날을 골라 주세요.` : '날짜를 선택하면 가능한 시간을 확인할 수 있습니다.'}
            </p>
          )}
        </div>
      </div>
    </>
  )
}

function Times({ name, times, picked, onPick }: { name: string; times: VisitTime[]; picked: VisitTime | null; onPick(start: number): void }) {
  if (!times.length) return null
  return (
    <section className="mt-3">
      <h3 className="text-label text-muted-foreground">{name}</h3>
      <ul className="mt-2 mb-6 grid grid-cols-4 gap-2 xl:grid-cols-3">
        {times.map(({ start }) => {
          const on = picked?.start === start
          return (
            <li key={start}>
              <Button type="button" variant="outline" aria-pressed={on} onClick={() => onPick(start)} className={cn(figure, 'relative h-13 w-full px-0 text-title-md font-normal', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'border-input bg-transparent')}>
                {clock(start)}
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
