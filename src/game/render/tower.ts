import { CANNON_PIVOT_Y, GROUND_Y, TOWER_X } from '../constants'
import { ART_PIXEL, drawSprite, sprite, type Paint } from './pixel'

const AIM_LINE_START = 82
const AIM_LINE_END = 250

const OUTLINE = '#0a0c12'
const DARK = '#232a39'
const MID = '#3b465c'
const LIGHT = '#5d6c88'
const SHINE = '#93a6c4'
const GLOW = '#4fe3f0'

/** A sloped, outlined slab of armour, centred on `center`. */
function slab(paint: Paint, center: number, top: number, height: number, topHalf: number, bottomHalf: number) {
  for (let row = 0; row < height; row++) {
    const half = Math.round(topHalf + ((bottomHalf - topHalf) * row) / height)
    const y = top + row
    paint(center - half, y, half * 2, 1, OUTLINE)
    if (row === 0 || row === height - 1) continue
    // Three shades across the face make the flat slab read as solid.
    paint(center - half + 1, y, half * 2 - 2, 1, MID)
    paint(center - half + 3, y, Math.round(half * 0.45), 1, LIGHT)
    paint(center + Math.round(half * 0.35), y, Math.round(half * 0.65) - 1, 1, DARK)
  }
  paint(center - topHalf + 1, top + 1, topHalf * 2 - 2, 1, SHINE)
}

const BASE_HEIGHT = 80
const base = sprite(100, BASE_HEIGHT, 50, BASE_HEIGHT, (paint) => {
  slab(paint, 50, 66, 14, 40, 48)
  slab(paint, 50, 34, 33, 30, 38)
  slab(paint, 50, 8, 27, 24, 29)
  slab(paint, 50, 0, 9, 31, 29)

  // Hazard stripes on the foot.
  for (let x = 16; x < 84; x += 8) {
    for (let row = 0; row < 4; row++) paint(x + row, 71 + row, 4, 1, '#c9962f')
  }

  // Vents, rivets and power conduits.
  for (let y = 14; y < 28; y += 4) paint(56, y, 14, 2, OUTLINE)
  for (const x of [30, 36, 64, 70]) paint(x, 38, 2, 2, SHINE)
  paint(25, 44, 2, 20, GLOW)
  paint(73, 44, 2, 20, GLOW)
  paint(34, 22, 12, 3, GLOW)

  // Blast door.
  paint(40, 44, 20, 23, OUTLINE)
  paint(42, 46, 16, 21, DARK)
  paint(49, 46, 2, 21, OUTLINE)
  paint(44, 50, 4, 2, '#ff9a3c')
  paint(52, 50, 4, 2, '#ff9a3c')
})

const turret = sprite(36, 28, 18, 14, (paint) => {
  const rows = [8, 11, 13, 15, 16, 17, 17, 18, 18, 18, 18, 18, 17, 17, 16, 15]
  rows.forEach((half, row) => {
    const y = 5 + row
    paint(18 - half, y, half * 2, 1, OUTLINE)
    if (row > 0 && row < rows.length - 1) {
      paint(19 - half, y, half * 2 - 2, 1, row < 7 ? LIGHT : MID)
      paint(20, y, half - 3, 1, row < 7 ? MID : DARK)
    }
  })
  paint(12, 7, 9, 1, SHINE)
  // Sensor mast.
  paint(7, 0, 1, 7, LIGHT)
  paint(6, 0, 3, 2, '#ff4d5e')
  // Pivot core.
  paint(13, 9, 10, 10, OUTLINE)
  paint(15, 11, 6, 6, GLOW)
  paint(16, 12, 3, 3, '#e8feff')
})

/** A twin-rail cannon, pointing right from the pivot. */
const barrel = sprite(48, 18, 0, 9, (paint) => {
  paint(4, 3, 24, 12, OUTLINE)
  paint(5, 4, 22, 10, MID)
  paint(5, 4, 22, 2, SHINE)
  paint(5, 11, 22, 3, DARK)
  for (const y of [2, 12]) {
    paint(26, y, 20, 4, OUTLINE)
    paint(27, y + 1, 18, 2, LIGHT)
  }
  paint(28, 7, 16, 4, DARK)
  for (let x = 29; x < 43; x += 4) paint(x, 6, 2, 6, GLOW)
  paint(42, 1, 6, 16, OUTLINE)
  paint(43, 2, 4, 5, MID)
  paint(43, 11, 4, 5, MID)
})

const GOLD = '#d9a93c'

/** Level 2: armoured bastions with their own lamps and antennae. */
const bastions = sprite(150, 66, 75, 66, (paint) => {
  for (const center of [26, 124]) {
    slab(paint, center, 40, 26, 13, 18)
    slab(paint, center, 30, 11, 9, 11)
    paint(center - 2, 46, 4, 14, GLOW)
    paint(center - 6, 33, 12, 3, OUTLINE)
    paint(center, 16, 1, 14, LIGHT)
    paint(center - 1, 14, 3, 3, '#ff4d5e')
  }
  // Braces tying the bastions to the keep.
  for (const x of [38, 94]) {
    paint(x, 50, 18, 5, OUTLINE)
    paint(x, 51, 18, 3, MID)
  }
})

/** Level 3: shield pylons and gold trim. */
const pylons = sprite(176, 92, 88, 92, (paint) => {
  for (const center of [10, 166]) {
    slab(paint, center, 66, 26, 6, 10)
    paint(center - 3, 24, 6, 44, OUTLINE)
    paint(center - 2, 25, 4, 42, MID)
    for (let y = 32; y < 64; y += 10) paint(center - 5, y, 10, 3, GOLD)
    paint(center - 5, 14, 10, 11, OUTLINE)
    paint(center - 3, 16, 6, 7, GLOW)
    paint(center - 2, 17, 2, 2, '#e8feff')
  }
})

const trim = sprite(64, 40, 32, 40, (paint) => {
  paint(2, 0, 60, 2, GOLD)
  paint(8, 9, 48, 2, GOLD)
  for (const x of [6, 56]) paint(x, 3, 2, 5, GOLD)
})

/** Targeting beam that fades out away from the muzzle. Drawn in cannon-local space. */
function drawAimLine(ctx: CanvasRenderingContext2D) {
  const fade = ctx.createLinearGradient(AIM_LINE_START, 0, AIM_LINE_END, 0)
  fade.addColorStop(0, 'rgba(120, 240, 255, 0.85)')
  fade.addColorStop(1, 'rgba(120, 240, 255, 0)')
  ctx.strokeStyle = fade
  ctx.lineWidth = ART_PIXEL * 1.5
  ctx.setLineDash([9, 9])
  ctx.beginPath()
  ctx.moveTo(AIM_LINE_START, 0)
  ctx.lineTo(AIM_LINE_END, 0)
  ctx.stroke()
  ctx.setLineDash([])
}

/**
 * Draws the tower and its cannon.
 * @param angle barrel direction in radians; 0 points right, -PI/2 straight up.
 * @param recoil 1 at the moment of firing, falling to 0 as the cannon settles.
 */
export function drawTower(ctx: CanvasRenderingContext2D, angle: number, recoil = 0, level = 1) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
  ctx.beginPath()
  ctx.ellipse(TOWER_X + 10, GROUND_Y + 3, 96, 14, 0, 0, Math.PI * 2)
  ctx.fill()

  if (level >= 3) drawSprite(ctx, pylons(), TOWER_X, GROUND_Y + 4)
  drawSprite(ctx, base(), TOWER_X, GROUND_Y + 4)
  if (level >= 2) drawSprite(ctx, bastions(), TOWER_X, GROUND_Y + 4)
  // The trim sits on the collar at the top of the keep.
  if (level >= 3) drawSprite(ctx, trim(), TOWER_X, GROUND_Y - 62)

  ctx.save()
  ctx.translate(TOWER_X, CANNON_PIVOT_Y)
  ctx.rotate(angle)
  drawAimLine(ctx)
  drawSprite(ctx, barrel(), -recoil * 9, 0)

  if (recoil > 0.6) {
    ctx.fillStyle = 'rgba(120, 240, 255, 0.55)'
    ctx.beginPath()
    ctx.arc(78, 0, 15 * recoil, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#eaffff'
    ctx.fillRect(70, -3, 30 * recoil, 6)
  }
  ctx.restore()

  drawSprite(ctx, turret(), TOWER_X, CANNON_PIVOT_Y)
}
