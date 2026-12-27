import { TOWER_X } from '../constants'
import type { Controls } from '../input'
import { TROOPER } from '../logic/config'
import type { Status, Trooper, World } from '../logic/types'
import { step } from '../logic/world'
import { drawBackground } from '../render/background'
import { drawEffect, drawShell } from '../render/combat'
import { drawHud } from '../render/hud'
import { drawPixelated } from '../render/pixel'
import { drawTower } from '../render/tower'
import {
  drawCarrier,
  drawFallingTrooper,
  drawParatrooper,
  drawPlane,
  drawSoldier,
} from '../render/units'

/** Longest simulated step, so a stalled tab does not teleport everything. */
const MAX_STEP = 0.05

function drawTrooper(ctx: CanvasRenderingContext2D, trooper: Trooper, time: number) {
  const { x, y, state, id } = trooper
  if (state === 'chute') {
    drawParatrooper(ctx, x, y, Math.sin(time * 1.6 + id) * 0.06)
  } else if (state === 'falling') {
    drawFallingTrooper(ctx, x, y, time * 9)
  } else {
    const step = state === 'walking' ? time * 7 + id : null
    // The shot timer has just been reset when the rifle goes off.
    const firing = state === 'shooting' && trooper.shotTimer > TROOPER.shotInterval - 0.09
    drawSoldier(ctx, x, y, Math.sign(TOWER_X - x), step, firing)
  }
}

/** Kick of the cannon: 1 as it fires, back to 0 a quarter of the reload later. */
function recoil(world: World) {
  return Math.max(0, (world.cooldowns.cannon / world.loadout.cannonCooldown - 0.75) * 4)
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

    drawPixelated(ctx, (art) => {
      drawBackground(art, world.time)
      for (const plane of world.planes) {
        if (plane.kind === 'heavy') drawCarrier(art, plane, world.time)
        else drawPlane(art, plane.x, plane.y, plane.direction, world.time)
      }
      drawTower(art, world.angle, recoil(world), world.loadout.towerLevel)
      for (const trooper of world.troopers) drawTrooper(art, trooper, world.time)
      for (const shell of world.shells) drawShell(art, shell)
      for (const effect of world.effects) drawEffect(art, effect)
    })
    // Drawn afterwards at full resolution so the text stays crisp.
    drawHud(ctx, world)

    if (!reported && world.status !== 'playing') {
      reported = true
      onEnd(world.status)
    }
  }
}
