'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { holdsSecret, phoneSchema, readAnswers, SECRET_NOTE, type OfficeView } from '@/lib/office'
import { cn } from '@/lib/utils'
import { marginCell, pageCell, sheet, useVisits } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useOffice } from '@/services/app/state/office'
import { useShape } from '@/services/app/state/shape'
import { ConfirmStep } from './confirm-step'
import { NextBar } from './next-bar'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { ShapeStep } from './shape-step'
import { Steps } from './steps'
import { Summary } from './summary'
import { TaskStep } from './task-step'
import { TimeStep } from './time-step'
import { STEPS, useDraft } from './use-draft'

export default function Consult() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  return office.view.data ? <ConsultSteps view={office.view.data as OfficeView} /> : null
}

/** 맡길 일 → 세무사와 시각 → 사업 → 신청자 → 확인. 고른 일과 시각은 주소에, 신청자 정보와 사업 모양은 이 창에만 둔다. */
function ConsultSteps({ view }: { view: OfficeView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const { shape, touched, actions } = useShape((state) => ({ shape: state.shape, touched: state.touched, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useVisits()
  const draft = useDraft(view, calendar)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  // 장부에서 직접 고른 분만 미리 담아 둔다. 처음 보이는 모양을 고른 것으로 치지 않는다.
  const [carry, setCarry] = useState<boolean | null>(null)
  const carrying = carry ?? touched
  const carried = carrying ? shape : null
  const { task, day, time, step, go } = draft

  function checkPerson(): boolean {
    const phone = phoneSchema.safeParse(person.phone)
    const read = readAnswers(view.questions, person.answers)
    const found: PersonErrors = {
      name: !person.name.trim() ? '이름을 적어 주세요.' : holdsSecret(person.name) ? SECRET_NOTE : undefined,
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : '필수 동의 항목을 확인해 주세요.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function next() {
    if (step === 'person' && !checkPerson()) return
    if (step !== 'confirm') return go({ step: STEPS[STEPS.indexOf(step) + 1] }, 'push')
    if (!task || !day || !time) return
    // 새로 고치면 적은 것만 비므로 그 단계로 돌려보낸다.
    if (!person.agreed || !checkPerson()) return go({ step: 'person' }, 'push')
    const sent = await booking.actions.request({ ...person, memberId: time.member.id, taskId: task.id, day, start: time.start, minutes: task.minutes, agreed: true, shape: carried })
    if (!sent) return
    actions.clear()
    router.push('/check')
  }

  const bar = { step, ready: step === 'task' ? task !== null : step === 'time' ? time !== null : true, busy: booking.busy, draft, carried, onNext: next }
  return (
    <div className={cn(sheet, 'flex-1 lg:min-h-[calc(100svh-3.75rem)]')}>
      <div className={cn(marginCell, 'max-lg:border-b max-lg:border-rule')}>
        <div className="lg:sticky lg:top-15 lg:pt-14 lg:pb-10">
          <Steps draft={draft} />
          {step === 'task' ? null : <Summary {...bar} />}
        </div>
      </div>
      <div className={cn(pageCell, 'pt-8 pb-36 lg:pt-14 lg:pb-24', step === 'task' && 'lg:pr-0 lg:pl-0 xl:pr-0 xl:pl-0')}>
        {failed ? <p role="alert" className="mb-5 text-body text-destructive">{failed}</p> : null}
        {step === 'task' ? <TaskStep office={view.office} draft={draft} /> : null}
        {step === 'time' ? <TimeStep draft={draft} /> : null}
        {step === 'shape' ? <ShapeStep office={view.office} today={view.today} shape={shape} carry={carrying} onCarry={setCarry} onMark={actions.mark} /> : null}
        {step === 'person' ? (
          <PersonStep
            person={person}
            questions={view.questions}
            errors={errors}
            onChange={(change) => {
              setErrors({})
              setPerson((now) => ({ ...now, ...change }))
            }}
          />
        ) : null}
        {step === 'confirm' && task && day && time ? (
          <ConfirmStep office={view.office} today={view.today} visit={{ task, member: time.member, day, start: time.start }} person={person} shape={carried} questions={view.questions} />
        ) : null}
      </div>
      <NextBar {...bar} />
    </div>
  )
}
