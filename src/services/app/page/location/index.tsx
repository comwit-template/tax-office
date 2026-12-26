'use client'

import { useState } from 'react'
import { sampleSite } from '@/lib/site-mode'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { figure, HoursTable, Photo, SheetSection } from '@/services/app/_components'
import { useOffice } from '@/services/app/state/office'

export default function Location() {
  const office = useOffice((state) => ({ view: state.view.suspend() }))
  if (!office.view.data) return null
  const { location, contact, hours, rooms } = office.view.data.office
  const [front, ...inside] = rooms
  return (
    <>
      <SheetSection
        first
        title="오시는 길"
        text={location.address}
        aside={
          <p className="mt-6 flex flex-wrap gap-2 lg:flex-col lg:items-start">
            <CopyButton text={location.address} />
            {location.mapUrl ? <Button asChild variant="outline" className="h-12 bg-transparent px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button> : null}
            {sampleSite ? null : <Button asChild variant="outline" className="h-12 bg-transparent px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> <span className="tabular-nums">{contact.phone}</span></a></Button>}
          </p>
        }
        className="lg:pt-0 lg:pr-0 lg:pb-0 lg:pl-0 xl:pr-0 xl:pl-0"
      >
        <ol className="border-t border-rule lg:border-t-0">
          {location.steps.map(({ place, left }) => (
            <li key={place} className="flex items-baseline justify-between gap-6 border-b border-border py-5 lg:px-12 lg:py-7 xl:px-16">
              <span className="text-[1.375rem] leading-snug font-semibold tracking-[-0.03em] text-balance lg:text-[2.25rem]">{place}</span>
              <span className={cn('text-title-lg lg:text-[1.75rem]', figure)}>{left}</span>
            </li>
          ))}
        </ol>
        <dl className="grid gap-x-12 pt-8 max-lg:divide-y max-lg:divide-border lg:grid-cols-3 lg:px-12 lg:py-10 xl:px-16">
          {location.guides.map(({ title, text }) => (
            <div key={title} className="max-lg:py-4"><dt className="text-body font-semibold">{title}</dt><dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
      </SheetSection>
      <SheetSection title="상담 시간" text="공휴일에는 쉬어요."><HoursTable hours={hours} className="max-w-2xl" /></SheetSection>
      {front ? (
        <SheetSection title="사무실">
          <figure><Photo image={front.image} alt={front.name} sizes="(min-width: 1024px) 70vw, 100vw" className="aspect-[3/2] w-full" /><Caption {...front} /></figure>
          {inside.length ? (
            <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
              {inside.map((room) => <figure key={room.name}><Photo image={room.image} alt={room.name} sizes="(min-width: 768px) 36vw, 100vw" className="aspect-[3/2] w-full" /><Caption {...room} /></figure>)}
            </div>
          ) : null}
        </SheetSection>
      ) : null}
    </>
  )
}

const Caption = ({ name, text }: { name: string; text: string }) => <figcaption className="mt-3 text-body text-pretty text-soft-foreground"><strong className="mr-2 font-semibold text-foreground">{name}</strong>{text}</figcaption>

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('복사하지 못했어요. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사했어요' : '주소 복사'}
    </Button>
  )
}
