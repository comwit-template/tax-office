'use client'

import { sampleSite } from '@/lib/site-mode'

import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import type { Carried } from '@/lib/office'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; /** 상담에 담는 사업 모양 */ carried: Carried | null; onNext(): void }

const NEXT: Record<Step, string> = { task: '상담 일시 선택', time: '다음', shape: '다음', person: '확인하기', confirm: sampleSite ? '견본 신청 저장' : '상담 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full text-body" disabled={!ready || busy} onClick={onNext}>
      {busy ? '처리 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. 맡길 일은 누르면 바로 넘어가므로 띠가 없다. */
export function NextBar(props: BarProps) {
  const { task, day, time } = props.draft
  if (props.step === 'task') return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-rule bg-background px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block truncate text-label font-medium tabular-nums">{day ? `${shortDay(day)} ${WEEKDAYS[weekday(day)]}${time ? ` ${clockLabel(time.start)}` : ''}` : '날짜를 골라 주세요'}</span>
        <span className="block truncate text-caption text-muted-foreground">{day && !time ? '시간을 선택해 주세요' : [task?.name, time?.member.name].filter(Boolean).join(', ')}</span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
