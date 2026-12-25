import { cn } from '@/lib/utils'
import { marginCell, pageCell, pageTitle, sectionTitle, sheet } from './styles'

/** 장부의 한 묶음. 왼쪽 여백 칸에 제목을, 오른쪽 칸에 내용을 둔다. 아래에 굵은 줄을 친다. */
export function SheetSection({ title, text, aside, first, id, className, children }: { title: string; text?: React.ReactNode; aside?: React.ReactNode; /** 화면의 맨 위 제목 */ first?: boolean; id?: string; className?: string; children: React.ReactNode }) {
  const Title = first ? 'h1' : 'h2'
  return (
    <section id={id} className={cn(sheet, 'scroll-mt-15 border-b border-rule', first && 'grow')}>
      <div className={cn(marginCell, first ? 'pt-10 lg:pt-16' : 'pt-12 lg:pt-16', 'lg:pb-16')}>
        <div className="lg:sticky lg:top-31">
          <Title className={first ? pageTitle : sectionTitle}>{title}</Title>
          {text ? <p className="mt-3 max-w-md text-body text-pretty text-soft-foreground">{text}</p> : null}
          {aside}
        </div>
      </div>
      <div className={cn(pageCell, 'pt-8 pb-16 lg:pt-16 lg:pb-24', className)}>{children}</div>
    </section>
  )
}
