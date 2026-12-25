'use client'

import { CalendarDaysIcon, HouseIcon, ListIcon, UserRoundCogIcon, UsersIcon } from '@comwit/ui/icons'

import { BrandMark } from '@/lib/components/brand-mark'
import { adminRoutes } from '@/lib/admin-routes'
import { useAdminUser } from '@/services/admin/state/user'
import { AdminShell, type AdminNavGroup } from '@/services/admin/_components'

const navGroups: AdminNavGroup[] = [
  {
    label: '상담',
    items: [
      { label: '상담 신청', href: adminRoutes.dashboard, icon: ListIcon },
      { label: '시간 막기', href: adminRoutes.times, icon: CalendarDaysIcon },
    ],
  },
  {
    label: '사무소',
    items: [
      { label: '세무사와 시간표', href: adminRoutes.members, icon: UsersIcon },
      { label: '사무소 정보', href: adminRoutes.office, icon: HouseIcon },
    ],
  },
  {
    label: '설정',
    items: [{ label: '내 계정', href: adminRoutes.account, icon: UserRoundCogIcon }],
  },
]

const adminBrand = <BrandMark className="text-title-lg text-foreground" />

/** Keep user subscriptions and UI in children of the hydration adapter. */
export function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const adminUser = useAdminUser((state) => ({
    me: state.me.data,
    actions: state.actions,
  }))

  async function handleSignOut() {
    await adminUser.actions.signOut()
  }

  if (!adminUser.me) return null

  return (
    <AdminShell
      brand={adminBrand}
      navGroups={navGroups}
      homeHref={adminRoutes.dashboard}
      onSignOut={handleSignOut}
      breadcrumbRoot="관리"
    >
      {children}
    </AdminShell>
  )
}
