import { action } from '@comwit/state'
import { office } from '../model'
import type { OfficeActions } from '../types'

export const loadActions = action<OfficeActions>(({ state }) => {
  class LoadActions {
    private model = state(office)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
