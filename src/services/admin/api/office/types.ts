import type { QuestionInput, Office } from '@/lib/office'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type OfficeContent = { office: Office; questions: EditedQuestion[] }

export interface AdminOfficeAPI {
  find: () => Promise<OfficeContent>
  save: (content: OfficeContent) => Promise<void>
}
