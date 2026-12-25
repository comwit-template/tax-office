'use client'

import { clockLabel, dayLabel } from '@/lib/booking'
import { shapeLabel } from '@/lib/ledger'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 여백 칸. 고른 것을 차례로 채운다. */
export function Summary(props: BarProps) {
  const { draft: { task, member, day, time }, carried, step } = props
  const who = time?.member ?? member
  if (!task) return null
  const late = step === 'person' || step === 'confirm'
  return (
    <aside aria-label="고른 상담" className="mt-8 hidden border-t border-rule pt-5 lg:block">
      <p className="text-title-lg font-semibold tracking-[-0.02em]">{task.name}</p>
      <dl className="mt-3 border-t border-border text-label">
        {[
          ['시간', `${task.minutes}분`],
          ['세무사', who ? who.name : '누구든 좋아요'],
          ['날짜', day ? dayLabel(day) : '–'],
          ['시각', time ? clockLabel(time.start) : '–'],
          ...(carried ? [['사업', shapeLabel(carried)], ...(carried.marks.length ? [['신고일', `${carried.marks.length}일 표시`]] : [])] : late ? [['사업', '담지 않음']] : []),
        ].map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 border-b border-border py-2.5"><dt className="shrink-0 text-muted-foreground">{name}</dt><dd className="text-right font-medium tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-5"><NextButton {...props} /></div>
    </aside>
  )
}
