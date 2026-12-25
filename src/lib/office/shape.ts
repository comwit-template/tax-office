import { shapeLabel, tidyShape, yearEntries, type Entry, type Ledger } from '@/lib/ledger'
import { shortDay, type Day } from '@/lib/booking'
import type { Carried, KeptShape, Office, Task } from './types'

/** 처음 열었을 때의 장부. 누르기 전이라 상담에는 담지 않는다. */
export const firstShape: Carried = { who: 'person', vat: 'general', staff: true, marks: [] }

/** 지금 볼 수 있는 신고일. 지난해 것부터 다음 해 것까지다. */
export function knownEntries(ledger: Ledger, shape: Carried, today: Day): Map<string, Entry> {
  const year = Number(today.slice(0, 4))
  return new Map([year - 1, year, year + 1].flatMap((item) => yearEntries(ledger, shape, item)).map((entry) => [entry.id, entry]))
}

/** 모양을 바꾸면 이제 없는 신고일의 표시는 지운다. */
export function changeShape(ledger: Ledger, shape: Carried, change: Partial<Carried>, today: Day): Carried {
  const next = { ...tidyShape({ ...shape, ...change }), marks: change.marks ?? shape.marks }
  const known = knownEntries(ledger, next, today)
  return { ...next, marks: next.marks.filter((id) => known.has(id)) }
}

/** 받은 값을 장부에서 다시 찾아 이름과 날짜로 바꾼다. 화면이 보낸 글을 그대로 저장하지 않으려고 서버와 견본이 함께 쓴다. */
export function readShape({ ledger }: Office, carried: Carried | null, today: Day): { error: string } | { shape: KeptShape | null } {
  if (!carried) return { shape: null }
  const shape = { ...tidyShape(carried), marks: carried.marks }
  const known = knownEntries(ledger, shape, today)
  if (carried.marks.some((id) => !known.has(id))) return { error: '그 사이 신고일이 바뀌었어요. 장부에서 다시 표시해 주세요.' }
  const marks = [...new Set(carried.marks)].map((id) => known.get(id)!).toSorted((a, b) => (a.due < b.due ? -1 : 1))
  return { shape: { ...shape, marks: marks.map(({ rule, due }) => ({ title: rule.title, due })) } }
}

/** 고른 모양과 표시한 날을 한 줄씩 */
export const shapeLines = (shape: KeptShape): string[] => [shapeLabel(shape), ...shape.marks.map(({ title, due }) => `${due.slice(0, 4)}.${shortDay(due)} ${title}`)]

/** 이 신고를 맡는 일. 없으면 첫 상담으로 잇는다. */
export const taskForRule = ({ tasks }: Office, ruleId: string): Task => tasks.find(({ ruleIds }) => ruleIds.includes(ruleId)) ?? tasks[0]
