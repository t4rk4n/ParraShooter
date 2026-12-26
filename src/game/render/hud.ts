import { WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { BLAST, CANNON, LEVEL_1, TOWER } from '../logic/config'
import type { World } from '../logic/types'

const FONT = "'Segoe UI', system-ui, sans-serif"
const SLOT_WIDTH = 108
const SLOT_HEIGHT = 58
const SLOT_GAP = 10

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = 'rgba(14, 20, 12, 0.65)'
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 10)
  ctx.fill()
}

function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  size: number,
  color = '#fff',
  align: CanvasTextAlign = 'left',
) {
  ctx.font = `700 ${size}px ${FONT}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(value, x, y)
}

function drawHealth(ctx: CanvasRenderingContext2D, health: number) {
  panel(ctx, 16, 16, 300, 44)
  text(ctx, 'Tower', 30, 39, 18)

  const ratio = health / TOWER.health
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(96, 29, 160, 18)
  ctx.fillStyle = ratio > 0.5 ? '#7fd15a' : ratio > 0.25 ? '#ffb23f' : '#ef5a43'
  ctx.fillRect(96, 29, 160 * ratio, 18)
  text(ctx, String(health), 300, 39, 18, '#fff', 'right')
}

function drawScore(ctx: CanvasRenderingContext2D, world: World) {
  panel(ctx, WORLD_WIDTH - 376, 16, 360, 44)
  // Still to arrive plus still in the air.
  const planesLeft = LEVEL_1.planes - world.planesSpawned + world.planes.length
  text(ctx, `Planes left ${planesLeft}`,WORLD_WIDTH - 360, 39, 18)
  text(ctx, `XP ${world.xp}`, WORLD_WIDTH - 130, 39, 18, '#9fd8ff', 'right')
  text(ctx, `Gold ${world.gold}`, WORLD_WIDTH - 32, 39, 18, '#ffd06a', 'right')
}

function drawSlots(ctx: CanvasRenderingContext2D, world: World) {
  const slots = [
    { name: 'Cannon', remaining: world.cooldowns.cannon, cooldown: CANNON.cooldown },
    { name: 'Blast', remaining: world.cooldowns.blast, cooldown: BLAST.cooldown },
    null,
    null,
  ]
  const left = (WORLD_WIDTH - slots.length * SLOT_WIDTH - (slots.length - 1) * SLOT_GAP) / 2
  const top = WORLD_HEIGHT - SLOT_HEIGHT - 14

  slots.forEach((slot, index) => {
    const x = left + index * (SLOT_WIDTH + SLOT_GAP)
    panel(ctx, x, top, SLOT_WIDTH, SLOT_HEIGHT)

    if (slot && slot.remaining > 0) {
      const height = SLOT_HEIGHT * (slot.remaining / slot.cooldown)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
      ctx.fillRect(x, top + SLOT_HEIGHT - height, SLOT_WIDTH, height)
    }

    const color = slot ? '#fff' : 'rgba(255, 255, 255, 0.4)'
    text(ctx, String(index + 1), x + 12, top + 18, 18, '#ffb23f')
    text(ctx, slot?.name ?? 'Empty', x + SLOT_WIDTH / 2, top + 40, 17, color, 'center')
    if (slot && slot.remaining > 0 && slot.cooldown > 1) {
      text(ctx, `${Math.ceil(slot.remaining)}s`, x + SLOT_WIDTH - 10, top + 18, 16, '#fff', 'right')
    }
  })
}

export function drawHud(ctx: CanvasRenderingContext2D, world: World) {
  drawHealth(ctx, world.health)
  drawScore(ctx, world)
  drawSlots(ctx, world)
}
