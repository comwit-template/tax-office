'use client'

import { useState } from 'react'
import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { memberSchema, type MemberInput } from '@/lib/office'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, TextInput } from '@/services/admin/_components'
import { useAdminOffice } from '@/services/admin/state/office'
import { useAdminMember } from '@/services/admin/state/member'

const lines = (value: string) => value.split('\n')
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function MemberForm({ id, initial, onClose }: { id: string | null; initial: MemberInput; onClose(): void }) {
  const admin = useAdminMember((state) => ({ busy: state.busy, actions: state.actions }))
  const office = useAdminOffice((state) => ({ content: state.content.load() }))
  const tasks = office.content.data?.office.tasks ?? []
  const [member, setMember] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<MemberInput>) => {
    setErrors({})
    setMember((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!member.photo.url) return setErrors({ photo: '사진을 골라 주세요.' })
    // 사무소 정보에서 지운 일은 저장할 때 함께 뺀다.
    const known = tasks.length ? member.taskIds.filter((item) => tasks.some((task) => task.id === item)) : member.taskIds
    const value = { ...member, career: filled(member.career), taskIds: known }
    const found = fieldErrors(memberSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <ImageField label="사진 (세로 4:5)" image={member.photo.url ? member.photo : null} onChange={(photo) => photo && set({ photo })} error={errors.photo} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={member.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="직함" value={member.role} onChange={(role) => set({ role })} error={errors.role} />
          <div className="sm:col-span-2"><TextInput label="세무사 등록번호" value={member.license} helperText="등록한 세무사만 넣어 주세요. 다른 직원은 사무소 정보의 직원 칸에 적어요." onChange={(license) => set({ license })} error={errors.license} /></div>
          <div className="sm:col-span-2"><TextInput label="한 줄 소개" value={member.line} onChange={(line) => set({ line })} error={errors.line} /></div>
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={member.intro} onChange={(intro) => set({ intro })} error={errors.intro} /></div>
          <div className="sm:col-span-2"><TextInput label="자격과 약력" multiline helperText="한 줄에 하나씩, 확인한 것만 적어 주세요. ‘상속 전문’처럼 법에 없는 자격은 쓸 수 없어요." value={member.career.join('\n')} onChange={(value) => set({ career: lines(value) })} error={errors.career} /></div>
        </div>
        <div role="group" aria-label="맡는 일" className="space-y-2.5">
          <p className="text-label font-semibold">맡는 일</p>
          <div className="flex flex-wrap gap-2">
            {tasks.map((task) => {
              const on = member.taskIds.includes(task.id)
              return (
                <Chip key={task.id} variant="outline" selected={on} aria-pressed={on} onClick={() => set({ taskIds: on ? member.taskIds.filter((item) => item !== task.id) : [...member.taskIds, task.id] })} className="h-10 px-4">
                  {task.name}
                </Chip>
              )
            })}
          </div>
          {errors.taskIds ? <p role="alert" className="text-caption text-destructive">{errors.taskIds}</p> : null}
        </div>
        <fieldset>
          <legend className="text-label font-semibold">일하는 시간</legend>
          <p className="mt-1 text-body-sm text-muted-foreground">점심시간과 사무소가 쉬는 날은 저절로 빠져요. 하루만 쉴 때는 시간 막기에서 정해 주세요.</p>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => {
              const hour = member.week[day]
              const change = (next: Partial<typeof hour>) => set({ week: member.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
              return (
                <li key={day} className="grid min-h-15 grid-cols-[5.5rem_1fr] items-center gap-3 py-2">
                  <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
                  {hour.open ? (
                    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                      <span aria-hidden="true">–</span>
                      <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                    </span>
                  ) : (
                    <span className="text-label text-muted-foreground">쉬는 날</span>
                  )}
                </li>
              )
            })}
          </ul>
          {errors.week ? <p role="alert" className="mt-2 text-caption text-destructive">{errors.week}</p> : null}
        </fieldset>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 상담 받기
          <Switch checked={member.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
