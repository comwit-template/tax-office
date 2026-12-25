'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/lib/components/brand-mark'
import type { Office } from '@/lib/office'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { menu } from './menu'

/** 장부 맨 위의 줄. 왼쪽 여백 칸이 표지의 이름 칸이고 메뉴는 그 옆 칸에 적는다. */
export function Header({ office }: { office: Office }) {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-sticky border-b border-rule bg-background">
      <div className="flex h-13 items-stretch md:h-15 lg:grid lg:grid-cols-[var(--margin)_1fr]">
        <Link href="/" aria-label={`${office.koreanName} 첫 화면`} className={cn('flex items-center gap-3 px-5 sm:px-8 lg:margin-line lg:px-7', focusRing)}>
          <BrandMark name={office.name} className="text-[1.375rem] lg:text-[1.5rem]" />
          <span className="text-caption text-muted-foreground max-[22rem]:hidden md:max-lg:hidden">{office.koreanName}</span>
        </Link>
        <nav aria-label="주요 메뉴" className="flex flex-1 items-stretch justify-end md:justify-between">
          <ul className="flex items-stretch md:pl-2 lg:pl-5">
            {menu.map(({ href, label }) => (
              <li key={href} className={cn(href !== '/check' && 'max-md:hidden')}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn('flex h-full items-center px-5 text-label underline-offset-8 hover:underline md:px-3 lg:px-5 lg:text-body', focusRing, pathname === href && 'font-semibold underline decoration-[1.5px]')}>{label}</Link>
              </li>
            ))}
          </ul>
          <Link href="/consult" className={cn('flex items-center bg-foreground px-6 text-label font-semibold text-background transition-colors hover:bg-primary-strong max-md:hidden lg:px-10 lg:text-body', focusRing)}>상담 신청</Link>
        </nav>
      </div>
    </header>
  )
}
