import { TOWER_X } from '../constants'
import type { Controls } from '../input'
import type { Status, Trooper, World } from '../logic/types'
import { step } from '../logic/world'
import { drawBackground } from '../render/background'
import { drawEffect, drawShell } from '../render/combat'
import { drawHud } from '../render/hud'
import { drawTower } from '../render/tower'
import { drawFallingTrooper, drawParatrooper, drawPlane, drawSoldier } from '../render/units'

/** Longest simulated step, so a stalled tab does not teleport everything. */
const MAX_STEP = 0.05

function drawTrooper(ctx: CanvasRenderingContext2D, trooper: Trooper, time: number) {
  const { x, y, state, id } = trooper
  if (state === 'chute') {
    drawParatrooper(ctx, x, y, Math.sin(time * 1.6 + id) * 0.06)
  } else if (state === 'falling') {
    drawFallingTrooper(ctx, x, y, time * 9)
  } else {
    const bob = state === 'walking' ? Math.sin(time * 10 + id) : 0
    drawSoldier(ctx, x, y, Math.sign(TOWER_X - x), bob)
  }
}

/** Returns the per-frame function that advances the world and draws it. */
export function createLevelScene(
  world: World,
  controls: Controls,
  isPaused: () => boolean,
  onEnd: (status: Status) => void,
) {
  let lastTime: number | null = null
  let reported = false

  return (ctx: CanvasRenderingContext2D, time: number) => {
    const dt = lastTime === null ? 0 : Math.min(time - lastTime, MAX_STEP)
    lastTime = time
    // Redraws caused by resizing have no elapsed time and must not consume input.
    if (dt > 0) {
      // Read even while paused, so keys tapped in the menu do not fire on resume.
      const input = controls.read()
      if (!isPaused()) step(world, input, dt)
    }

    drawBackground(ctx, world.time)
    for (const plane of world.planes) {
      drawPlane(ctx, plane.x, plane.y, plane.direction, world.time)
    }
    drawTower(ctx, world.angle)
    for (const trooper of world.troopers) drawTrooper(ctx, trooper, world.time)
    for (const shell of world.shells) drawShell(ctx, shell)
    for (const effect of world.effects) drawEffect(ctx, effect)
    drawHud(ctx, world)

    if (!reported && world.status !== 'playing') {
      reported = true
      onEnd(world.status)
    }
  }
}
