'use client'

import Link from 'next/link'
import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { shapeLines, type Booking, type Member, type Office } from '@/lib/office'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { figure, marginCell, pageCell, pageTitle, Photo, sheet } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '상담 신청 접수', text: '아직 예약 확정 전입니다. 신청 내용을 확인한 후 전화나 문자로 확정을 안내합니다.' },
  confirmed: { title: '상담 예약 확정', text: '지금까지 준비한 서류만 가져오셔도 됩니다.' },
  cancelled: { title: '상담 신청 취소', text: '다른 일시로 다시 신청할 수 있습니다.' },
  done: { title: '상담 완료', text: '추가 문의는 전화로 받습니다.' },
}

export function BookingCard({ booking: item, office, member }: { booking: Booking; office: Office; member?: Member }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = sampleSite
    ? {
        title: item.status === 'cancelled' ? '견본 신청 취소' : '견본 신청 내역',
        text: '이 브라우저에만 저장한 내역입니다. 사무소에 접수되지 않았으며 예약 확정이나 연락은 없습니다.',
      }
    : HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['신청번호', item.code],
    ['상담 업무', `${item.task}, 상담 ${item.minutes}분`],
    ['세무사', item.memberName],
    ['신청자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.shape ? [['사업자 정보', shapeLines(item.shape).join('\n')]] : []),
    ['사무소', office.location.address],
  ]
  return (
    <div className={sheet}>
      <div className={cn(marginCell, 'pt-10 lg:pt-16 lg:pb-16')}>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-3 text-body text-pretty text-soft-foreground">{head.text}</p>
        {member ? <Photo image={member.photo} alt={`${member.name} ${member.role}`} sizes="18rem" className="mt-10 aspect-[4/5] w-full max-lg:hidden" /> : null}
      </div>
      <div className={cn(pageCell, 'pt-8 pb-20 lg:pt-14 lg:pb-28')}>
        <p className={cn('text-[2.75rem] leading-[1.15] lg:text-[5rem]', figure, item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{shortDay(item.day)} <span className="font-sans text-title-lg tracking-normal lg:text-[1.75rem]">{WEEKDAYS[weekday(item.day)]}요일 {clockLabel(item.start)}</span></p>
        <dl className="mt-7 border-t border-rule">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line', name === '신청번호' && 'font-semibold tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 bg-transparent px-5" onClick={() => booking.actions.show(null)}>다른 신청 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/consult">다시 신청하기</Link></Button>}
        </div>
        {!sampleSite && item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시간을 바꾸거나 취소하려면 <a href={`tel:${office.contact.phone}`} className="tabular-nums underline underline-offset-4">{office.contact.phone}</a>로 전화해 주세요.</p> : null}
        <h2 className="mt-14 text-title-lg font-semibold">상담 전 자주 묻는 질문</h2>
        <dl className="mt-3 border-t border-rule">
          {office.guides.map(({ title, text }) => (
            <div key={title} className="grid gap-x-6 border-b border-border py-4 md:grid-cols-[14rem_1fr]"><dt className="text-body font-semibold">{title}</dt><dd className="mt-1 text-body text-pretty text-soft-foreground md:mt-0">{text}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  )
}
