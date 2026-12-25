'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminOffice } from '@/services/admin/state/office'
import { OfficeForm } from './office-form'

export default function AdminOffice() {
  const office = useAdminOffice((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = office.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="사무소 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <OfficeForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={office.busy} onSave={office.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
