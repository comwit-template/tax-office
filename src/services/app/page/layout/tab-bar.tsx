'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '장부' },
  { href: '/work', label: '맡는 일' },
  { href: '/consult', label: '상담' },
  { href: '/fees', label: '수임료' },
  { href: '/location', label: '오시는 길' },
]

/** 휴대폰의 아래 막대. 장부의 마지막 줄이다. 상담을 신청하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/consult') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.375rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-rule bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid h-13.5 grid-cols-5 divide-x divide-border">
          {tabs.map(({ href, label }) => {
            const on = pathname === href
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? 'page' : undefined} className={cn('flex h-full items-center justify-center text-label whitespace-nowrap', on ? 'font-semibold' : 'text-soft-foreground')}>
                  <span className={cn(on && 'underline decoration-[1.5px] underline-offset-[7px]')}>{label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
