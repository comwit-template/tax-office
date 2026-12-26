'use client'

import { sampleSite } from '@/lib/site-mode'

import { formatPhone } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import type { Question } from '@/lib/office'
import { pageTitle } from '@/services/app/_components'

export type Person = { name: string; phone: string; answers: Record<string, string>; agreed: boolean }
export type PersonErrors = { name?: string; phone?: string; answers?: string; agreed?: string }
export const emptyPerson: Person = { name: '', phone: '', answers: {}, agreed: false }

export function PersonStep({ person, questions, errors, onChange }: { person: Person; questions: Question[]; errors: PersonErrors; onChange(change: Partial<Person>): void }) {
  const answer = (id: string, value: string) => onChange({ answers: { ...person.answers, [id]: value } })
  return (
    <>
      <h1 className={pageTitle}>신청자 정보</h1>
      {sampleSite ? <p className="mt-3 text-body text-soft-foreground">견본 신청은 이 브라우저에만 저장하며 사무소에 보내지 않습니다. 실제 개인정보는 입력하지 마세요.</p> : null}
      <div className="mt-8 max-w-xl space-y-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div id="person-name">
            <TextField label="이름" required error={errors.name}>
              <Input value={person.name} maxLength={20} autoComplete={sampleSite ? 'off' : 'name'} onChange={(event) => onChange({ name: event.target.value })} className="h-13 bg-card text-body" />
            </TextField>
          </div>
          <div id="person-phone">
            <TextField label="전화번호" required error={errors.phone}>
              <Input type="tel" inputMode="tel" autoComplete={sampleSite ? 'off' : 'tel'} placeholder="010-0000-0000" value={person.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
            </TextField>
          </div>
        </div>
        <div id="person-answers" className="space-y-7">
          {questions.map((question) =>
            question.kind === 'choice' ? (
              <div key={question.id} role="radiogroup" aria-label={question.label}>
                <p className="text-label font-semibold">{question.label}{question.required ? <span aria-hidden="true" className="text-destructive"> *</span> : null}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {question.options.map((option) => {
                    const on = person.answers[question.id] === option
                    return (
                      <Chip key={option} variant={on ? 'solid' : 'outline'} role="radio" aria-checked={on} onClick={() => answer(question.id, on && !question.required ? '' : option)} className="h-12 bg-card px-4 text-body data-[on=true]:bg-foreground" data-on={on}>
                        {option}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            ) : (
              <TextField key={question.id} label={question.label} required={question.required} helperText="주민등록번호, 홈택스 비밀번호, 인증서는 적지 마세요.">
                <Textarea value={person.answers[question.id] ?? ''} maxLength={200} onChange={(event) => answer(question.id, event.target.value)} className="min-h-24 bg-card text-body" />
              </TextField>
            ),
          )}
          {errors.answers ? <p role="alert" className="text-label text-destructive">{errors.answers}</p> : null}
        </div>
        <div className="space-y-5 border-t border-rule pt-6">
          <Agree id="agreed" on={person.agreed} error={errors.agreed} onChange={(agreed) => onChange({ agreed })} title={sampleSite ? '견본 신청 내역을 이 브라우저에 저장하는 데 동의합니다' : '개인정보 수집·이용에 동의합니다'}
            text={sampleSite ? '이 브라우저에서 최근 10건을 조회할 수 있습니다. 공용 기기에서는 저장에 주의해 주세요.' : '사무소는 상담 준비와 연락을 위해 이름, 전화번호, 답변, 상담 일시와 선택한 사업자 정보를 수집합니다. 상담 종료 1년 후 삭제합니다. 동의를 거부할 수 있으며, 거부 시 신청할 수 없습니다.'} />
        </div>
      </div>
    </>
  )
}

function Agree({ id, on, title, text, error, onChange }: { id: string; on: boolean; title: string; text: string; error?: string; onChange(on: boolean): void }) {
  return (
    <div id={`person-${id}`}>
      <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
        <Checkbox checked={on} onCheckedChange={(next) => onChange(next === true)} className="size-5" />
        {title}
      </Label>
      <p className="pl-8 text-label text-pretty text-muted-foreground">{text}</p>
      {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
    </div>
  )
}
