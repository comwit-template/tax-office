'use client'

import { sampleSite } from '@/lib/site-mode'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/lib/components/brand-mark'
import type { Office } from '@/lib/office'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { marginCell, pageCell, sheet } from '@/services/app/_components'
import { menu } from './menu'

/** 사무소 이름과 등록한 세무사의 이름을 늘 함께 적는다(세무사법 시행령 제33조 제1항). */
export function Footer({ office }: { office: Office }) {
  const pathname = usePathname()
  if (pathname === '/consult') return null
  const { contact, location } = office
  return (
    <footer className={cn(sheet, 'mt-auto')}>
      <div className={cn(marginCell, 'pt-12 lg:py-14')}>
        <BrandMark name={office.name} className="text-[2rem]" />
      </div>
      <div className={cn(pageCell, 'grid gap-10 pt-7 pb-14 md:grid-cols-[1fr_auto] lg:py-14')}>
        <address className="space-y-1.5 text-label leading-normal not-italic">
          <p className="font-semibold">{office.koreanName}</p>
          <p>대표 세무사 {contact.owner} · 세무사 등록번호 {contact.licenseNumber}</p>
          <p>{location.address}</p>
          <p>{sampleSite ? contact.phone : <a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a>}{contact.email ? ` · ${contact.email}` : ''}</p>
          {contact.businessNumber ? <p className="text-muted-foreground">사업자등록번호 {contact.businessNumber}</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-8 text-label">
            {menu.map(({ href, label }) => <li key={href}><Link href={href} className={cn('flex min-h-11 items-center underline-offset-4 hover:underline', focusRing)}>{label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
