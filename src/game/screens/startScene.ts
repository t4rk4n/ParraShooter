import { WORLD_WIDTH } from '../constants'
import { drawBackground } from '../render/background'
import { drawPixelated } from '../render/pixel'
import { drawTower } from '../render/tower'
import { drawParatrooper, drawPlane } from '../render/units'

const PLANE_SPEED = 180
const FALL_SPEED = 34
/** Horizontal drop points, kept clear of the title and tower in the middle. */
const DROPS = [190, 375, 1225, 1410] as const
const DROP_HEIGHT = 240
const FALL_DISTANCE = 410

/** Attract-mode animation behind the start menu. Purely visual, no game logic. */
export function createStartScene(towerLevel: number) {
  return (target: CanvasRenderingContext2D, time: number) => {
    drawPixelated(target, (ctx) => drawScene(ctx, time, towerLevel))
  }
}

function drawScene(ctx: CanvasRenderingContext2D, time: number, towerLevel: number) {
  drawBackground(ctx, time)

  const flight = WORLD_WIDTH + 400
  const planeX = ((time * PLANE_SPEED) % flight) - 200
  drawPlane(ctx, planeX, 150, 1, time)

  DROPS.forEach((dropX, index) => {
    const fallen = (time * FALL_SPEED + index * 85) % FALL_DISTANCE
    const sway = Math.sin(time * 1.6 + index * 2) * 0.12
    ctx.globalAlpha = Math.min(1, fallen / 30, (FALL_DISTANCE - fallen) / 40)
    drawParatrooper(ctx, dropX, DROP_HEIGHT + fallen, sway)
    ctx.globalAlpha = 1
  })

  // Sweep the cannon across the sky; it never dips below horizontal.
  const angle = -Math.PI / 2 + Math.sin(time * 0.6) * 1.25
  drawTower(ctx, angle, 0, towerLevel)
}
