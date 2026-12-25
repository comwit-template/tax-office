import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { MemberInput } from '@/lib/office'
import { adminMember } from '@/services/admin/api/member'
import { toastError } from '../../reason'
import { member } from '../model'
import type { AdminMemberActions } from '../types'

export const manageActions = action<AdminMemberActions>(({ state }) => {
  class ManageActions {
    private model = state(member)

    async save(id: string | null, input: MemberInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminMember.save(id, input)
        await this.model.members.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminMember.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.members.refetch()
    }
  }
  return new ManageActions()
})
