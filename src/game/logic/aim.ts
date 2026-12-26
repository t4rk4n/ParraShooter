import { CANNON_PIVOT_Y, TOWER_X } from '../constants'
import type { Input, World } from './types'

/** Points the cannon at the mouse. It never dips below horizontal. */
export function updateAim(world: World, input: Input) {
  if (!input.aim) return

  const dx = input.aim.x - TOWER_X
  const dy = input.aim.y - CANNON_PIVOT_Y
  if (dy < 0) world.angle = Math.atan2(dy, dx)
  else world.angle = dx < 0 ? -Math.PI : 0
}
