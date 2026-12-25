import { siteConfig } from '@/lib/seo/site-config'
import { cn } from '@/lib/utils/cn'

/** 로고 글자. 장부 표지의 이름 칸에 적는 작은 세리프다. 그림 로고는 없다. */
export function BrandMark({ name = siteConfig.wordmark, className }: { name?: string; className?: string }) {
  return <span className={cn('inline-block font-name leading-none font-normal tracking-[0.01em] whitespace-nowrap', className)}>{name}</span>
}
