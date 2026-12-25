import type { OfficeView } from '@/lib/office'

export interface OfficeAPI {
  /** 사무소 정보, 세무사, 상담을 신청할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<OfficeView>
}
