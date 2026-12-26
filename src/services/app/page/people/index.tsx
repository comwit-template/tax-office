'use client'

import Link from 'next/link'
import { clock, WEEKDAYS, weekday, workSpans, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { weekRates, type Member, type Office } from '@/lib/office'
import { Photo, SheetSection } from '@/services/app/_components'
import { useOffice } from '@/services/app/state/office'

export default function People() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  if (!office.view.data) return null
  const { office: info, members } = office.view.data
  return (
    <>
      <h1 className="sr-only">세무사</h1>
      {members.map((member, index) => (
        <SheetSection key={member.id} id={member.slug} title={member.name} text={<>{member.role}<br /><span className="text-label text-muted-foreground">세무사 등록번호 {member.license}</span></>} aside={<Button asChild className="mt-6 h-12 px-7 text-body max-lg:hidden"><Link href={`/consult?member=${member.slug}`}>{member.name} 상담 신청</Link></Button>}>
          <div className="grid gap-x-14 gap-y-4 md:grid-cols-[minmax(0,25rem)_1fr]">
            <Photo image={member.photo} alt={`${member.name} ${member.role}`} eager={index === 0} sizes="(min-width: 768px) 25rem, 128px" className="aspect-[4/5] w-32 md:w-full" />
            <div>
              <p className="text-[1.375rem] leading-[1.5] font-semibold tracking-[-0.025em] text-pretty lg:text-[1.75rem]">{member.line}</p>
              <p className="mt-4 max-w-lg text-body text-pretty text-soft-foreground">{member.intro}</p>
              {member.career.length ? (
                <ul className="mt-8 border-t border-rule text-body">
                  {member.career.map((line) => <li key={line} className="border-b border-border py-3">{line}</li>)}
                </ul>
              ) : null}
              <h3 className="mt-4 md:mt-8 text-label font-semibold">맡는 일</h3>
              <p className="mt-2 text-body leading-relaxed text-soft-foreground">{info.tasks.filter(({ id }) => member.taskIds.includes(id)).map(({ name }) => name).join(', ')}</p>
              <Button asChild className="mt-5 h-13 w-full text-body lg:hidden"><Link href={`/consult?member=${member.slug}`}>{member.name} 상담 신청</Link></Button>
            </div>
          </div>
        </SheetSection>
      ))}
      <Timetable office={info} members={members} />
    </>
  )
}

/** 세무사마다의 한 주. 점심시간과 사무소가 쉬는 요일은 이미 뺀 시간이다. */
function Timetable({ office, members }: { office: Office; members: Member[] }) {
  // 2028-01-03 은 월요일이다. 공휴일을 빼고 요일의 시간만 보려고 정해 둔 한 주를 쓴다.
  const week: Day[] = Array.from({ length: 5 }, (_, index) => `2028-01-0${index + 3}`)
  const hours = { ...office.hours, closures: [] }
  return (
    <SheetSection title="상담 시간표" text="방문·전화 상담 모두 아래 시간에 가능합니다. 점심시간은 제외했습니다.">
      <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
        <table className="w-full min-w-[42rem] border-t border-rule text-body tabular-nums">
          <thead>
            <tr className="border-b border-border text-label text-muted-foreground">
              <th scope="col" className="sticky left-0 z-raised w-24 bg-background py-3 text-left font-normal">이름</th>
              {week.map((day) => <th key={day} scope="col" className="py-3 text-left font-normal">{WEEKDAYS[weekday(day)]}</th>)}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id} className="border-b border-border align-top">
                <th scope="row" className="sticky left-0 z-raised bg-background py-4 text-left text-title-md font-semibold">{member.name}</th>
                {week.map((day) => {
                  const spans = workSpans(hours, weekRates(member.week), day)
                  return (
                    <td key={day} className="py-4 text-label leading-6 text-soft-foreground">
                      {spans.length ? spans.map(([from, to]) => <span key={from} className="block whitespace-nowrap">{clock(from)}–{clock(to)}</span>) : <span className="text-subtle-foreground">–</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {office.staff.length ? (
        <div className="mt-12">
          <h3 className="text-label font-semibold">함께 일하는 직원</h3>
          <dl className="mt-2.5 max-w-md border-t border-rule text-body">
            {office.staff.map(({ name, role }) => <div key={name} className="flex justify-between gap-6 border-b border-border py-3"><dt>{name}</dt><dd className="text-soft-foreground">{role}</dd></div>)}
          </dl>
          <p className="mt-3 text-label text-muted-foreground">세무사가 상담과 신고 대리를 맡습니다.</p>
        </div>
      ) : null}
    </SheetSection>
  )
}
