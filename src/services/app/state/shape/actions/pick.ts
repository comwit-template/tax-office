import { action } from '@comwit/state'
import { changeShape, firstShape } from '@/lib/office'
import { shape } from '../model'
import type { ShapeActions } from '../types'

export const pickActions = action<ShapeActions>(({ state }) => {
  class PickActions {
    private model = state(shape)

    change(...[change, ledger, today]: Parameters<ShapeActions['change']>) {
      this.model.shape = changeShape(ledger, this.model.shape, change, today)
      this.model.touched = true
    }
    mark(id: string) {
      const { marks, ...now } = this.model.shape
      this.model.shape = { ...now, marks: marks.includes(id) ? marks.filter((item) => item !== id) : [...marks, id] }
      this.model.touched = true
    }
    clear() {
      this.model.shape = firstShape
      this.model.touched = false
    }
  }
  return new PickActions()
})
