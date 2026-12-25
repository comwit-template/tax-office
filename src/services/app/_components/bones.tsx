import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { marginCell, pageCell, sheet } from './styles'

/** 안쪽 화면을 기다리는 동안의 자리. 여백 칸의 제목과 오른쪽 칸의 줄 순서가 실제 화면과 같다. */
export function PageBones() {
  return (
    <div className={cn(sheet, 'min-h-[70svh]')} aria-hidden="true">
      <div className={cn(marginCell, 'pt-10 lg:pt-16')}><Skeleton className="h-10 w-40" /></div>
      <div className={cn(pageCell, 'space-y-6 pt-10 lg:pt-16')}><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-2/3" /></div>
    </div>
  )
}
