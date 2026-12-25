'use client'

import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { BookingList } from './booking-list'
import { BookingSheet } from './booking-sheet'
import { DayBoard } from './day-board'

export default function AdminBookings() {
  return (
    <AdminPage width="full" className="max-w-[1400px]">
      <AdminPageHeader title="상담 신청" />
      <DayBoard />
      <BookingList />
      <BookingSheet />
    </AdminPage>
  )
}
