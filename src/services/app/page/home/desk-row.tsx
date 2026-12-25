'use client'

import type { Office } from '@/lib/office'
import { Picture } from '@/services/app/_components'

/** 책상 사진 한 장과 한 줄. 사진에는 글자를 얹지 않는다. */
export function DeskRow({ desk }: { desk: Office['desk'] }) {
  return (
    <section className="grid border-b border-rule md:grid-cols-[1fr_minmax(0,2fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <p className="flex items-end px-5 py-12 text-[1.625rem] leading-[1.45] font-semibold tracking-[-0.03em] whitespace-pre-line sm:px-8 md:margin-line lg:px-7 lg:py-14 lg:text-[2.25rem] lg:leading-[1.4]">{desk.text}</p>
      <Picture image={desk.image} mobileImage={desk.mobileImage} alt="" className="aspect-[4/5] w-full md:aspect-[3/2]" />
    </section>
  )
}
