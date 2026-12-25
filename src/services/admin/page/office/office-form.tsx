'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { adProblems, officeSchema, questionsSchema, type Office } from '@/lib/office'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { OfficeContent, EditedQuestion } from '@/services/admin/state/office'
import { CareSection } from './care-section'
import { BookingSection, HoursSection } from './hours-section'
import { LedgerSection } from './ledger-section'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '이름', koreanName: '이름', ledger: '장부', tasks: '맡는 일', fees: '수임료 안내', feeText: '수임료 안내', feeBlank: '수임료 안내', staff: '함께 일하는 직원', rooms: '사무실 사진', desk: '첫 화면의 책상',
  hours: '상담 시간과 쉬는 날', booking: '상담 받기', guides: '상담 전에', location: '오시는 길', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function OfficeForm({ initial, busy, onSave }: { initial: OfficeContent; busy: boolean; onSave(content: OfficeContent): Promise<void> }) {
  const [office, setOffice] = useState(initial.office)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Office>) => {
    setError(null)
    setOffice((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'desk' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Office[K]>) => {
    setError(null)
    setOffice((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  // 장부의 규칙은 세금 이름이라 빼고 본다.
  const careful = adProblems({ ...office, ledger: null })

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = officeSchema.safeParse({
      ...office,
      ledger: { ...office.ledger, rules: office.ledger.rules.map((rule) => ({ ...rule, papers: filled(rule.papers) })) },
      tasks: office.tasks.map((task) => ({ ...task, does: filled(task.does), papers: filled(task.papers) })),
    })
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`상담을 신청할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ office: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="이름">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={office.name} helperText="장부 표지의 이름 칸에 나와요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={office.koreanName} onChange={(koreanName) => put({ koreanName })} />
        </div>
      </AdminSection>

      <LedgerSection office={office} onChange={put} />
      <HoursSection hours={office.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={office.booking} onChange={(change) => set('booking', change)} />
      <CareSection office={office} onChange={put} />

      <AdminSection title="상담을 신청할 때 묻는 것" description="이름과 전화번호는 늘 물어요. 주민등록번호, 홈택스 비밀번호, 인증서를 묻는 질문은 넣을 수 없어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="첫 화면의 책상">
        <TextInput label="글" multiline value={office.desk.text} onChange={(text) => set('desk', { text })} />
        <div className="flex flex-wrap gap-6">
          <ImageField label="사진 (가로 3:2)" image={office.desk.image} onChange={(image) => image && set('desk', { image })} />
          <ImageField label="휴대폰 사진 (세로 4:5)" image={office.desk.mobileImage} onChange={(mobileImage) => mobileImage && set('desk', { mobileImage })} />
        </div>
      </AdminSection>

      <AdminSection title="사무실 사진">
        <RowsEditor rows={office.rooms} noun="사진" blank={(): Office['rooms'][number] => ({ name: '', text: '', image: office.rooms[0]?.image ?? office.desk.image })} onChange={(rooms) => put({ rooms })}>
          {(room, change) => (
            <>
              <TextInput label="이름" value={room.name} onChange={(name) => change({ name })} />
              <TextInput label="글" multiline value={room.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (가로 3:2)" image={room.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="함께 일하는 직원" description="세무사 등록을 하지 않은 직원을 적어요. 손님이 세무사로 알지 않게 하는 일을 적어 주세요.">
        <RowsEditor rows={office.staff} noun="직원" blank={() => ({ name: '', role: '' })} onChange={(staff) => put({ staff })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="하는 일" value={row.role} placeholder="장부 정리" onChange={(role) => change({ role })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="상담 전에">
        <Guides rows={office.guides} noun="안내" onChange={(guides) => put({ guides })} />
      </AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={office.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={office.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <RowsEditor rows={office.location.steps} noun="지나는 곳" blank={() => ({ place: '', left: '' })} onChange={(steps) => set('location', { steps })}>
          {(step, change) => (
            <>
              <TextInput label="지나는 곳" value={step.place} helperText="먼 곳부터 적어 주세요." onChange={(place) => change({ place })} />
              <TextInput label="남은 거리" value={step.left} placeholder="300m" onChange={(left) => change({ left })} />
            </>
          )}
        </RowsEditor>
        <Guides rows={office.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 사무소 정보" description="홈페이지에는 사무소 이름과 등록한 세무사의 이름을 함께 적어야 해요. 모든 화면의 맨 아래에 나와요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="대표 세무사" value={office.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="세무사 등록번호" value={office.contact.licenseNumber} onChange={(licenseNumber) => set('contact', { licenseNumber })} />
          <TextInput label="전화" value={office.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={office.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="사업자등록번호" value={office.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {careful.length ? (
          <p role="status" className="mb-3 text-label text-soft-foreground">
            세무사 광고 기준에 걸릴 수 있는 말이 있어요. {careful.slice(0, 4).map(({ word, reason }) => `‘${word}’ (${reason})`).join(', ')}. 근거 자료가 없으면 고쳐 주세요.
          </p>
        ) : null}
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Office['guides']; noun: string; onChange(rows: Office['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
