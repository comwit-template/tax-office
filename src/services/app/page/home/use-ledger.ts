'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { kstToday, type Day } from '@/lib/booking'
import { comingEntries, ledgerMonths, lunarKnown, quarterPages, type Entry } from '@/lib/ledger'
import { knownEntries, type Office } from '@/lib/office'
import { useShape } from '@/services/app/state/shape'

/** 창을 켜 둔 채 자정을 넘기면 오늘 자리를 옮긴다. 서버가 그린 화면을 이어받을 때는 서버의 오늘을 쓴다. */
const eachMinute = (tell: () => void) => {
  const timer = setInterval(tell, 60_000)
  return () => clearInterval(timer)
}
const useToday = (served: Day): Day => useSyncExternalStore(eachMinute, () => kstToday(), () => served)

/** 장부 한 장에 적을 것. 넓은 화면의 열두 칸과 휴대폰의 석 달이 같은 값을 쓴다. */
export function useLedger({ ledger }: Office, served: Day) {
  const { shape, actions } = useShape((state) => ({ shape: state.shape, actions: state.actions }))
  const today = useToday(served)
  const [turned, setTurned] = useState<number | null>(null)
  const [pickedId, setPickedId] = useState<string | null>(null)

  const { who, vat, staff } = shape
  const coming = useMemo(() => comingEntries(ledger, { who, vat, staff }, today), [ledger, who, vat, staff, today])
  const nearest: Entry | undefined = coming[0]
  const thisYear = Number(today.slice(0, 4))
  // 연말이라 가까운 신고일이 내년이면 내년 장을 펴 둔다.
  const year = turned ?? Number((nearest?.due ?? today).slice(0, 4))
  const months = useMemo(() => ledgerMonths(ledger, { who, vat, staff }, year), [ledger, who, vat, staff, year])
  const pages = useMemo(() => quarterPages(ledger, { who, vat, staff }, nearest?.due ?? today), [ledger, who, vat, staff, nearest?.due, today])
  const picked = (pickedId ? knownEntries(ledger, shape, today).get(pickedId) : undefined) ?? nearest

  return {
    today, thisYear, year, months, pages, coming, nearest, picked, shape,
    /** 해마다 바뀌는 쉬는 날을 넣어 둔 해인지 */
    sure: lunarKnown(year, ledger),
    /** 장부를 다시 쓰는 움직임의 열쇠. 모양이나 해가 바뀔 때만 달라진다. */
    ink: [year, who, vat, staff].join('-'),
    turn: (to: number) => {
      setTurned(to)
      setPickedId(null)
    },
    pick: (entry: Entry) => setPickedId(entry.id),
    mark: actions.mark,
  }
}
export type LedgerView = ReturnType<typeof useLedger>
