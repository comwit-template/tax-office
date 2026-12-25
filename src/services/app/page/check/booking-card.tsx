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
  requested: { title: '신청이 들어갔어요', text: '사무소에서 확인하고 있어요. 확정하면 적어 주신 번호로 알려 드려요.' },
  confirmed: { title: '상담이 확정됐어요', text: '모은 서류가 적어도 괜찮아요. 있는 것만 챙겨 주세요.' },
  cancelled: { title: '취소한 신청이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '상담을 마쳤어요', text: '더 궁금한 것이 있으면 전화로 알려 주세요.' },
}

export function BookingCard({ booking: item, office, member }: { booking: Booking; office: Office; member?: Member }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['신청번호', item.code],
    ['맡길 일', `${item.task}, 상담 ${item.minutes}분`],
    ['세무사', item.memberName],
    ['신청자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.shape ? [['사업 모양', shapeLines(item.shape).join('\n')]] : []),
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
        {sampleSite && live ? <p className="mt-4 text-label text-muted-foreground">연결하기 전이라 사무소에 접수되지는 않았어요.</p> : null}
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 bg-transparent px-5" onClick={() => booking.actions.show(null)}>다른 신청 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/consult">다시 신청하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${office.contact.phone}`} className="tabular-nums underline underline-offset-4">{office.contact.phone}</a>로 전화해 주세요.</p> : null}
        <h2 className="mt-14 text-title-lg font-semibold">상담 전에</h2>
        <dl className="mt-3 border-t border-rule">
          {office.guides.map(({ title, text }) => (
            <div key={title} className="grid gap-x-6 border-b border-border py-4 md:grid-cols-[14rem_1fr]"><dt className="text-body font-semibold">{title}</dt><dd className="mt-1 text-body text-pretty text-soft-foreground md:mt-0">{text}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  )
}
