'use client'

import { sampleSite } from '@/lib/site-mode'

import { SheetSection } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useOffice } from '@/services/app/state/office'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function Check() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!office.view.data) return null
  const { office: info, members } = office.view.data
  if (booking.shown) return <BookingCard booking={booking.shown} office={info} member={members.find(({ id }) => id === booking.shown!.memberId)} />
  return (
    <SheetSection first title="신청 확인" text={sampleSite ? '이 브라우저에 저장한 견본만 조회할 수 있습니다. 견본 신청번호와 입력했던 전화번호를 사용해 주세요.' : '신청번호와 신청할 때 입력한 전화번호로 조회할 수 있습니다.'}>
      <FindForm />
      <RecentList />
    </SheetSection>
  )
}
