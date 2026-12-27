import { WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { LEVEL_1 } from '../logic/config'
import type { World } from '../logic/types'

const FONT = "Bahnschrift, 'Segoe UI', system-ui, sans-serif"
const SLOT_WIDTH = 108
const SLOT_HEIGHT = 58
const SLOT_GAP = 10
/** The HUD is laid out on a smaller canvas so it does not shrink with the world. */
const HUD_SCALE = 1.25
const HUD_WIDTH = WORLD_WIDTH / HUD_SCALE
const HUD_HEIGHT = WORLD_HEIGHT / HUD_SCALE

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const cut = 10
  ctx.fillStyle = 'rgba(8, 14, 26, 0.78)'
  ctx.beginPath()
  ctx.moveTo(x + cut, y)
  ctx.lineTo(x + w, y)
  ctx.lineTo(x + w, y + h - cut)
  ctx.lineTo(x + w - cut, y + h)
  ctx.lineTo(x, y + h)
  ctx.lineTo(x, y + cut)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(79, 227, 240, 0.55)'
  ctx.lineWidth = 1.5
  ctx.stroke()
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

function drawHealth(ctx: CanvasRenderingContext2D, health: number, maxHealth: number) {
  panel(ctx, 16, 16, 300, 44)
  text(ctx, 'Tower', 30, 39, 18)

  const ratio = health / maxHealth
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(96, 29, 160, 18)
  ctx.fillStyle = ratio > 0.5 ? '#7fd15a' : ratio > 0.25 ? '#ffb23f' : '#ef5a43'
  ctx.fillRect(96, 29, 160 * ratio, 18)
  text(ctx, String(health), 300, 39, 18, '#fff', 'right')
}

function drawScore(ctx: CanvasRenderingContext2D, world: World) {
  panel(ctx, HUD_WIDTH - 376, 16, 360, 44)
  // Still to arrive plus still in the air.
  const planesLeft = LEVEL_1.planes.length - world.planesSpawned + world.planes.length
  text(ctx, `Planes left ${planesLeft}`, HUD_WIDTH - 360, 39, 18)
  text(ctx, `XP ${world.xp}`, HUD_WIDTH - 130, 39, 18, '#9fd8ff', 'right')
  text(ctx, `Gold ${world.gold}`, HUD_WIDTH - 32, 39, 18, '#ffd06a', 'right')
}

function drawSlots(ctx: CanvasRenderingContext2D, world: World) {
  const slots = [
    { name: 'Cannon', remaining: world.cooldowns.cannon, cooldown: world.loadout.cannonCooldown },
    { name: 'Blast', remaining: world.cooldowns.blast, cooldown: world.loadout.blastCooldown },
    null,
    null,
  ]
  const left = (HUD_WIDTH - slots.length * SLOT_WIDTH - (slots.length - 1) * SLOT_GAP) / 2
  const top = HUD_HEIGHT - SLOT_HEIGHT - 14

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
    if (slot && slot.remaining > 0 && slot.cooldown > 2) {
      text(ctx, `${Math.ceil(slot.remaining)}s`, x + SLOT_WIDTH - 10, top + 18, 16, '#fff', 'right')
    }
  })
}

export function drawHud(ctx: CanvasRenderingContext2D, world: World) {
  ctx.save()
  ctx.scale(HUD_SCALE, HUD_SCALE)
  drawHealth(ctx, world.health, world.loadout.towerHealth)
  drawScore(ctx, world)
  drawSlots(ctx, world)
  ctx.restore()
}
