import 'server-only'
import type { MemberInput, Office } from '../../src/lib/office'
import { sampleData } from '../../src/lib/sample-office'
import { questionRepository, resourceRepository, siteRepository } from '../../src/server/repository'
import { toResource } from '../../src/server/office'

const LOCAL = '/office/'

/** 견본이 쓰는 사진 주소(`/office/...`)를 모두 찾는다. 작은 사진까지 포함한다. */
export function sampleFiles(value: unknown = sampleData): string[] {
  const found = new Set<string>()
  const walk = (child: unknown) => {
    if (typeof child === 'string' && child.startsWith(LOCAL)) found.add(child)
    else if (child && typeof child === 'object') Object.values(child).forEach(walk)
  }
  walk(value)
  return [...found]
}

/** 견본 주소를 저장소 주소로 바꾼 사본을 만든다. */
function withUploads<T>(value: T, uploads: Record<string, string>): T {
  return JSON.parse(JSON.stringify(value), (_key, child: unknown) => {
    if (typeof child !== 'string' || !child.startsWith(LOCAL)) return child
    const url = uploads[child]
    if (!url) throw new Error(`아직 올리지 않은 견본 사진이 있습니다: ${child}`)
    return url
  }) as T
}

/**
 * 견본 사무소 정보와 신고일, 세무사와 시간표, 신청할 때 묻는 것을 DB 로 옮긴다.
 * 다시 실행하면 없는 것만 채우고 관리자가 고치거나 지운 것은 건드리지 않는다.
 * 견본 상담 현황은 가짜이므로 옮기지 않는다. 옮긴 뒤에는 모든 시각이 비어 있다.
 */
export async function seedOffice(uploads: Record<string, string>, data: typeof sampleData = sampleData) {
  const { office, members, questions } = withUploads(data, uploads)
  let added = 0
  for (const { slug, ...member } of members) {
    const { input, rates } = toResource(member satisfies MemberInput)
    if (await resourceRepository.create(input, rates, { key: `member:${slug}`, slug })) added += 1
  }
  for (const [index, { id, ...question }] of questions.entries())
    if (await questionRepository.seed(`question:${id}`, index + 1, question)) added += 1

  const officeKept = (await siteRepository.find()) !== null
  if (!officeKept) await siteRepository.save(office satisfies Office)
  return { added, officeKept }
}
