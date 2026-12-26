'use client'

import { sampleSite } from '@/lib/site-mode'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { figure, SheetSection } from '@/services/app/_components'
import { useOffice } from '@/services/app/state/office'

/** 우리 사무소의 수임료만 적는다. 다른 사무소와 견주거나 깎아 준다고 하지 않는다. */
export default function Fees() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  if (!office.view.data) return null
  const { fees, feeText, feeBlank, contact } = office.view.data.office
  return (
    <SheetSection first title="수임료 안내" text={feeText} className="lg:pt-0 lg:pr-0 lg:pl-0 xl:pr-0 xl:pl-0">
      <dl className="border-t border-rule lg:border-t-0">
        {fees.map(({ name, price, basis }) => (
          <div key={name} className="grid gap-x-8 gap-y-1.5 border-b border-border py-5 md:grid-cols-[minmax(11rem,2fr)_3fr_auto] md:items-baseline lg:px-12 lg:py-7 xl:px-16">
            <dt className="text-title-lg font-semibold tracking-[-0.025em] lg:text-[1.5rem]">{name}</dt>
            <dd className="text-body text-pretty text-soft-foreground">{basis}</dd>
            <dd className={cn('text-body md:text-right', price ? cn('text-title-lg', figure) : 'text-muted-foreground')}>{price || feeBlank}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-8 lg:px-12 xl:px-16">
        <Button asChild className="h-13 px-8 text-body"><Link href="/consult">상담 신청</Link></Button>
        {sampleSite ? null : <p className="text-label text-muted-foreground">수임료 문의 <a href={`tel:${contact.phone}`} className="tabular-nums underline underline-offset-4">{contact.phone}</a></p>}
      </div>
    </SheetSection>
  )
}
