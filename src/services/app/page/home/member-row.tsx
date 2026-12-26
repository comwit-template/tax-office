'use client'

import Link from 'next/link'
import type { Member, Office } from '@/lib/office'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { Photo, SheetSection, textLink } from '@/services/app/_components'

/** 휴대폰에서는 옆으로 넘기고 넓은 화면에서는 세 칸에 나란히 둔다. */
export function MemberRow({ members, staff }: { members: Member[]; staff: Office['staff'] }) {
  if (!members.length) return null
  return (
    <SheetSection title="세무사" text="세무사별 담당 업무와 상담 가능 시간을 확인할 수 있습니다." aside={<Link href="/people" className={cn(textLink, 'mt-3')}>소개와 시간표</Link>}>
      <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {members.map(({ id, slug, name, role, line, photo }) => (
          <li key={id} className="w-36 shrink-0 snap-start md:w-auto">
            <Link href={`/people#${slug}`} className={cn('block', focusRing)}>
              <Photo image={photo} alt={`${name} ${role}`} sizes="(min-width: 768px) 28vw, 144px" className="aspect-[4/5] w-full" />
              <p className="mt-3.5 flex flex-wrap items-baseline gap-x-2"><span className="text-title-lg font-semibold tracking-[-0.02em]">{name}</span><span className="text-label text-muted-foreground">{role}</span></p>
              <p className="mt-1 text-label text-pretty text-soft-foreground">{line}</p>
            </Link>
          </li>
        ))}
      </ul>
      {staff.length ? <p className="mt-8 border-t border-border pt-4 text-label text-muted-foreground">함께 일하는 직원 · {staff.map(({ name, role }) => `${name} (${role})`).join(', ')}</p> : null}
    </SheetSection>
  )
}
