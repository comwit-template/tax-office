'use client'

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
    <SheetSection first title="신청 확인" text="신청번호와 신청할 때 적은 전화번호를 넣어 주세요.">
      <FindForm />
      <RecentList />
    </SheetSection>
  )
}
