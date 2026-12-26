import { TOWER } from './config'
import type { Input, World } from './types'

const LEFT = -Math.PI
const UP = -Math.PI / 2
const RIGHT = 0

/** A/D turn the cannon; W raises it toward straight up, S lowers it to the side it leans. */
export function updateAim(world: World, input: Input, dt: number) {
  const turn = TOWER.turnSpeed * dt
  let angle = world.angle

  if (input.left) angle -= turn
  if (input.right) angle += turn
  if (input.up) {
    angle = angle < UP ? Math.min(angle + turn, UP) : Math.max(angle - turn, UP)
  }
  if (input.down) {
    angle += angle < UP ? -turn : turn
  }

  world.angle = Math.min(RIGHT, Math.max(LEFT, angle))
}
