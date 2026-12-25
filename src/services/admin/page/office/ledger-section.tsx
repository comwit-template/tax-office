'use client'

import { useState } from 'react'
import { kstToday, shortDay } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { DateInput } from '@/lib/components/ui/date-input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { datesText, dueDay, lunarKnown, readDates, RULE_KINDS, yearEntries, type Ledger, type Rule, type RuleDate, type Shape } from '@/lib/ledger'
import type { Office } from '@/lib/office'
import { AdminSection, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const WHO = { all: '모두', person: '개인', corp: '법인' } as const
const VAT = { all: '모두', general: '일반과세', simple: '간이과세' } as const
const keyOf = <T extends string>(names: Record<T, string>, name: string) => (Object.keys(names) as T[]).find((key) => names[key] === name)!
const newId = () => crypto.randomUUID().slice(0, 8)

/** 장부의 신고일 규칙과 쉬는 날. 날짜를 고치면 첫 화면, 맡는 일, 상담 신청이 함께 바뀐다. */
export function LedgerSection({ office, onChange }: { office: Office; onChange(change: Partial<Office>): void }) {
  const { ledger, tasks } = office
  const put = (change: Partial<Ledger>) => onChange({ ledger: { ...ledger, ...change } })
  const year = Number(kstToday().slice(0, 4))
  const missing = [year, year + 1].filter((item) => !lunarKnown(item, ledger))
  return (
    <>
      <AdminSection title="장부의 신고일" description="국세청 세무일정이나 법 조문에서 확인한 날짜만 적어 주세요. 쉬는 날과 겹치면 다음 평일로 저절로 옮겨요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="마지막으로 확인한 날" helperText="첫 화면 장부 아래에 나와요."><DateInput value={ledger.checkedOn} onChange={(event) => put({ checkedOn: event.target.value })} className="h-11 bg-card" /></TextField>
          <TextInput label="장부 아래 글" multiline value={ledger.note} onChange={(note) => put({ note })} />
        </div>
        <RowsEditor
          rows={ledger.rules}
          noun="신고일"
          blank={(): Rule => ({ id: newId(), name: '', title: '', kind: 'file', who: 'all', vat: 'all', staff: false, dates: [], papers: [], note: '', basis: '' })}
          onChange={(rules) => {
            // 없앤 신고일은 맡는 일에서도 뺀다.
            const ids = new Set(rules.map(({ id }) => id))
            onChange({ ledger: { ...ledger, rules }, tasks: tasks.map((task) => ({ ...task, ruleIds: task.ruleIds.filter((id) => ids.has(id)) })) })
          }}
        >
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.title} onChange={(title) => change({ title })} />
              <TextInput label="장부에 적는 이름" value={row.name} helperText="칸이 좁아 네 글자까지예요." onChange={(name) => change({ name })} />
              <PickChips label="사업" options={Object.values(WHO)} value={WHO[row.who]} onChange={(name) => change({ who: keyOf(WHO, name) })} />
              <PickChips label="과세" options={Object.values(VAT)} value={VAT[row.vat]} onChange={(name) => change({ vat: keyOf(VAT, name) })} />
              <PickChips label="내는 방법" options={Object.values(RULE_KINDS)} value={RULE_KINDS[row.kind]} onChange={(name) => change({ kind: keyOf(RULE_KINDS, name) })} />
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={row.staff} onCheckedChange={(staff) => change({ staff: staff === true })} /> 직원이 있을 때만</Label>
              <DatesField key={row.id} rule={row} ledger={ledger} onChange={(dates) => change({ dates })} />
              <TextInput label="모아 둘 것" multiline helperText="한 줄에 하나씩, 여섯 줄까지 적어 주세요." value={row.papers.join('\n')} onChange={(value) => change({ papers: value.split('\n') })} />
              <TextInput label="덧붙일 말" multiline value={row.note} onChange={(note) => change({ note })} />
              <TextInput label="근거" value={row.basis} placeholder="부가가치세법 제49조" onChange={(basis) => change({ basis })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="해마다 바뀌는 쉬는 날" description="양력 공휴일과 대체공휴일은 저절로 계산해요. 설날, 부처님 오신 날, 추석은 우주항공청이 여름에 내는 다음 해 월력요항에서 옮겨 적어 주세요.">
        {missing.length ? <p role="status" className="border-l-2 border-destructive pl-3 text-label">{missing.join('년, ')}년이 아직 없어요. 넣기 전에는 날짜가 하루이틀 다를 수 있다고 장부 아래에 적혀요.</p> : null}
        <RowsEditor rows={ledger.lunar} noun="해" blank={() => ({ year: year + 1, seollal: '', buddha: '', chuseok: '' })} onChange={(lunar) => put({ lunar })}>
          {(row, change) => (
            <>
              <TextInput label="해" value={String(row.year)} onChange={(value) => change({ year: Number(value.replaceAll(/\D/g, '').slice(0, 4)) })} />
              <TextInput label="설날" value={row.seollal} placeholder="02-07" onChange={(seollal) => change({ seollal })} />
              <TextInput label="부처님 오신 날" value={row.buddha} placeholder="05-13" onChange={(buddha) => change({ buddha })} />
              <TextInput label="추석" value={row.chuseok} placeholder="09-15" onChange={(chuseok) => change({ chuseok })} />
            </>
          )}
        </RowsEditor>
        <div>
          <p className="mb-4 text-label font-semibold">선거일과 임시공휴일</p>
          <RowsEditor rows={ledger.extraOff} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={(extraOff) => put({ extraOff })}>
            {(row, change) => (
              <>
                <TextInput label="날짜" value={row.day} placeholder="2027-02-10" onChange={(day) => change({ day })} />
                <TextInput label="까닭" value={row.name} onChange={(name) => change({ name })} />
              </>
            )}
          </RowsEditor>
        </div>
      </AdminSection>
    </>
  )
}

const SHAPES: Shape[] = [{ who: 'person', vat: 'general', staff: true }, { who: 'person', vat: 'simple', staff: true }, { who: 'corp', vat: 'general', staff: true }]

/** 한 줄에 하루씩 적는 날짜. 아래에 올해와 내년의 실제 기한을 바로 계산해 보여 준다. */
function DatesField({ rule, ledger, onChange }: { rule: Rule; ledger: Ledger; onChange(dates: RuleDate[]): void }) {
  const [text, setText] = useState(() => datesText(rule.dates))
  const read = readDates(text)
  const year = Number(kstToday().slice(0, 4)) + 1
  const shape = SHAPES.find((item) => (rule.who === 'all' || item.who === rule.who) && (rule.vat === 'all' || item.vat === rule.vat))
  const dues = shape && 'dates' in read ? yearEntries({ ...ledger, rules: [{ ...rule, dates: read.dates }] }, shape, year).map(({ lawful }) => shortDay(dueDay(lawful, ledger).due)) : []
  return (
    <TextInput
      label="날짜"
      multiline
      value={text}
      error={text && 'error' in read ? read.error : undefined}
      helperText={dues.length ? `${year}년 기한: ${dues.join(', ')}` : '한 줄에 하루씩. 1-25 지난해 7~12월분, 3-말 2월 지급분 (2027부터)'}
      onChange={(value) => {
        setText(value)
        const next = readDates(value)
        onChange('dates' in next ? next.dates : [])
      }}
    />
  )
}
