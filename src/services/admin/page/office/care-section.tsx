'use client'

import { Chip } from '@/lib/components/ui/chip'
import type { Office, Task } from '@/lib/office'
import { AdminSection, ImageField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const lines = (value: string) => value.split('\n')

/** 맡는 일과 수임료. 첫 화면, 맡는 일, 상담 신청이 모두 이 목록을 쓴다. */
export function CareSection({ office, onChange }: { office: Office; onChange(change: Partial<Office>): void }) {
  const { tasks, fees, feeText, feeBlank, ledger } = office
  return (
    <>
      <AdminSection title="맡는 일" description="상담 시간만큼 상담표를 비워요. 맨 앞은 처음 오시는 분의 상담으로 두세요. 첫 화면의 ‘가까운 상담 시간’이 이것을 써요.">
        <RowsEditor rows={tasks} noun="맡는 일" blank={(): Task => ({ id: newId(), name: '', summary: '', minutes: 30, when: '', does: [], papers: [], ruleIds: [], image: null })} onChange={(rows) => onChange({ tasks: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <NumberInput label="상담 시간" unit="분, 10분 단위" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <TextInput label="한 줄 설명" value={row.summary} onChange={(summary) => change({ summary })} />
              <TextInput label="어떤 분께" multiline value={row.when} onChange={(when) => change({ when })} />
              <TextInput label="하는 일" multiline helperText="한 줄에 하나씩, 여덟 줄까지 적어 주세요." value={row.does.join('\n')} onChange={(value) => change({ does: lines(value) })} />
              <TextInput label="상담에 가져올 것" multiline helperText="한 줄에 하나씩, 여섯 줄까지 적어 주세요." value={row.papers.join('\n')} onChange={(value) => change({ papers: lines(value) })} />
              <div role="group" aria-label="챙기는 신고일" className="space-y-2 sm:col-span-2">
                <p className="text-label font-semibold">챙기는 신고일</p>
                <div className="flex flex-wrap gap-2">
                  {ledger.rules.map(({ id, title }) => {
                    const on = row.ruleIds.includes(id)
                    return <Chip key={id} variant="outline" selected={on} aria-pressed={on} onClick={() => change({ ruleIds: on ? row.ruleIds.filter((item) => item !== id) : [...row.ruleIds, id] })} className="h-10 px-4">{title || '이름 없는 신고일'}</Chip>
                  })}
                </div>
              </div>
              <ImageField label="책상 사진 (가로 3:2, 없어도 돼요)" image={row.image} removable onChange={(image) => change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="수임료 안내" description="우리 사무소의 수임료만 적어 주세요. 다른 사무소와 견주거나, 근거 없이 무료나 최저가라고 적으면 세무사 광고 기준에 걸려요.">
        <TextInput label="수임료를 정하는 방법" multiline value={feeText} onChange={(value) => onChange({ feeText: value })} />
        <TextInput label="금액을 비웠을 때 적을 말" value={feeBlank} onChange={(value) => onChange({ feeBlank: value })} />
        <RowsEditor rows={fees} noun="항목" blank={() => ({ name: '', price: '', basis: '' })} onChange={(rows) => onChange({ fees: rows })}>
          {(row, change) => (
            <>
              <TextInput label="항목" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="금액" value={row.price} placeholder="비워 두어도 돼요" onChange={(price) => change({ price })} />
              <div className="sm:col-span-2"><TextInput label="무엇을 보고 정하는지" value={row.basis} onChange={(basis) => change({ basis })} /></div>
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
