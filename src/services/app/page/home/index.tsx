'use client'

import { useOffice } from '@/services/app/state/office'
import { DeskRow } from './desk-row'
import { LedgerPocket } from './ledger-pocket'
import { LedgerSheet } from './ledger-sheet'
import { MemberRow } from './member-row'
import { NearDays } from './near-days'
import { TaskRows } from './task-rows'
import { useLedger } from './use-ledger'
import type { OfficeView } from '@/lib/office'

export default function Home() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  return office.view.data ? <HomeSheets view={office.view.data as OfficeView} /> : null
}

function HomeSheets({ view: { office, members, today } }: { view: OfficeView }) {
  const view = useLedger(office, today)
  return (
    <>
      <LedgerSheet office={office} view={view} className="max-md:hidden" />
      <LedgerPocket office={office} view={view} className="md:hidden" />
      <TaskRows tasks={office.tasks} />
      <DeskRow desk={office.desk} />
      <MemberRow members={members} staff={office.staff} />
      <NearDays office={office} members={members} />
    </>
  )
}
