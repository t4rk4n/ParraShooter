import { drawSprite, sprite, type Paint } from './pixel'

const OUTLINE = '#07090d'

const HULL = '#4a5368'
const HULL_DARK = '#2b3142'
const HULL_LIGHT = '#8391ad'

/** A military dropship, nose to the right. */
const dropship = sprite(92, 34, 46, 16, (paint) => {
  // Tail fin.
  for (let row = 0; row < 10; row++) {
    paint(6 + row, 2 + row, 14, 1, OUTLINE)
    paint(8 + row, 2 + row, 10, 1, HULL)
  }
  // Fuselage: [row, from, to]
  const rows: [number, number, number][] = [
    [10, 20, 66], [11, 12, 72], [12, 6, 77], [13, 5, 81], [14, 5, 84], [15, 5, 87],
    [16, 5, 89], [17, 5, 90], [18, 6, 88], [19, 8, 84], [20, 14, 76], [21, 22, 66],
  ]
  for (const [y, from, to] of rows) {
    paint(from - 1, y, to - from + 2, 1, OUTLINE)
    paint(from, y, to - from, 1, y < 13 ? HULL_LIGHT : y < 18 ? HULL : HULL_DARK)
  }
  paint(20, 9, 46, 1, OUTLINE)
  paint(22, 22, 44, 1, OUTLINE)
  // Panel lines, troop door and markings.
  for (const x of [28, 52, 66]) paint(x, 12, 1, 9, HULL_DARK)
  paint(34, 13, 14, 8, OUTLINE)
  paint(36, 14, 10, 6, '#161b27')
  paint(37, 14, 2, 2, '#ff4d5e')
  paint(56, 16, 8, 2, '#c9962f')
  // Cockpit glass.
  paint(70, 12, 8, 3, '#4fe3f0')
  paint(74, 15, 9, 2, '#2a93a8')
  paint(71, 12, 3, 1, '#e8feff')
  // Stub wing and the two engine pods.
  paint(30, 7, 26, 3, OUTLINE)
  paint(32, 8, 22, 1, HULL_LIGHT)
  for (const x of [16, 56]) {
    paint(x, 21, 18, 8, OUTLINE)
    paint(x + 1, 22, 16, 3, HULL)
    paint(x + 1, 25, 16, 3, HULL_DARK)
    paint(x + 3, 29, 12, 2, OUTLINE)
  }
  // Rear exhaust.
  paint(1, 13, 5, 7, OUTLINE)
  paint(2, 14, 3, 5, '#ff9a3c')
})

/** @param direction 1 when flying right, -1 when flying left. */
export function drawPlane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  direction: 1 | -1,
  time: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(direction, 1)

  // Flickering thrusters under the pods and behind the hull.
  const flicker = 1 + Math.sin(time * 40) * 0.25
  for (const flameX of [-33, 29]) {
    ctx.fillStyle = 'rgba(79, 227, 240, 0.4)'
    ctx.fillRect(flameX - 9, 22, 18, 20 * flicker)
    ctx.fillStyle = '#d8fcff'
    ctx.fillRect(flameX - 4, 22, 8, 10 * flicker)
  }
  ctx.fillStyle = 'rgba(255, 154, 60, 0.55)'
  ctx.fillRect(-70 - 22 * flicker, -3, 22 * flicker, 9)

  drawSprite(ctx, dropship(), 0, 0)

  if (Math.sin(time * 6) > 0) {
    ctx.fillStyle = '#ff4d5e'
    ctx.fillRect(-60, -24, 5, 5)
    ctx.fillStyle = '#7dff9a'
    ctx.fillRect(66, 4, 5, 5)
  }
  ctx.restore()
}

const ARMOUR = '#59655c'
const ARMOUR_LIGHT = '#8b9b8c'
const FATIGUES = '#3c463f'
const GUN = '#9aa3b4'
const VISOR = '#ff4d5e'

/** Helmet, body armour and pack of a soldier facing right. */
function paintTorso(paint: Paint) {
  paint(3, 7, 7, 10, OUTLINE)
  paint(4, 8, 5, 8, '#2e3538')
  paint(5, 9, 1, 2, '#4fe3f0')

  paint(7, 0, 9, 7, OUTLINE)
  paint(8, 1, 7, 2, ARMOUR_LIGHT)
  paint(8, 3, 7, 2, ARMOUR)
  paint(12, 3, 4, 2, VISOR)
  paint(9, 5, 5, 2, FATIGUES)

  paint(7, 7, 10, 10, OUTLINE)
  paint(8, 7, 8, 8, ARMOUR)
  paint(11, 8, 4, 4, ARMOUR_LIGHT)
  paint(8, 14, 8, 1, '#c9962f')
  paint(8, 15, 8, 1, FATIGUES)
}

/** @param stride how far the boots are apart, in pixels. */
function paintLegs(paint: Paint, stride: number) {
  for (const [hip, shift] of [[8, -stride], [12, stride]]) {
    const knee = hip + Math.round(shift / 2)
    paint(knee - 1, 16, 5, 4, OUTLINE)
    paint(knee, 16, 3, 4, FATIGUES)
    paint(hip + shift - 1, 19, 5, 5, OUTLINE)
    paint(hip + shift, 19, 3, 3, FATIGUES)
    paint(hip + shift, 22, 4, 2, ARMOUR_LIGHT)
  }
}

function paintRifle(paint: Paint) {
  paint(10, 9, 14, 4, OUTLINE)
  paint(11, 10, 12, 2, GUN)
  paint(13, 12, 3, 3, OUTLINE)
  paint(19, 9, 2, 1, VISOR)
  paint(9, 9, 4, 3, ARMOUR_LIGHT)
  paint(17, 11, 2, 2, FATIGUES)
}

/** Anchored at the hands: the helmet sits 6 pixels above, the boots 18 below. */
function soldier(stride: number, armed: boolean) {
  return sprite(26, 24, 12, 6, (paint) => {
    paintLegs(paint, stride)
    paintTorso(paint)
    if (armed) paintRifle(paint)
  })
}

const standing = soldier(0, true)
const walkCycle = [soldier(0, true), soldier(3, true), soldier(0, true), soldier(-3, true)]
const unarmed = soldier(1, false)

const CANOPY_WIDTH = 40
/** A military ram-air parachute. */
const canopy = sprite(CANOPY_WIDTH, 14, CANOPY_WIDTH / 2, 0, (paint) => {
  for (let x = 0; x < CANOPY_WIDTH; x++) {
    const arch = Math.round(6 * ((x * 2) / (CANOPY_WIDTH - 1) - 1) ** 2)
    const cell = x % 8
    paint(x, arch, 1, 8, OUTLINE)
    paint(x, arch + 1, 1, 6, cell === 0 ? '#1d2520' : cell < 4 ? '#64735a' : '#4b5946')
    paint(x, arch + 1, 1, 1, '#9aab88')
  }
})

/** A trooper whose parachute is gone. */
export function drawFallingTrooper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spin: number,
) {
  ctx.save()
  ctx.translate(x, y + 10)
  ctx.rotate(spin)
  drawSprite(ctx, unarmed(), 0, -10)
  ctx.restore()
}

/**
 * @param facing 1 when the tower is to the right, -1 when it is to the left.
 * @param step position in the walk cycle, or null when standing to shoot.
 * @param firing true for the instant the rifle goes off.
 */
export function drawSoldier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  step: number | null,
  firing = false,
) {
  const mirrored = facing < 0
  const frame = step === null ? standing : walkCycle[Math.floor(step) % walkCycle.length]
  drawSprite(ctx, frame(), x, y, { mirrored })

  if (firing) {
    ctx.fillStyle = 'rgba(255, 77, 94, 0.6)'
    ctx.fillRect(x + facing * 19 - 7, y + 1, 14, 14)
    ctx.fillStyle = '#ffe3e6'
    ctx.fillRect(x + facing * 19 - 3, y + 5, 6, 6)
  }
}

export function drawParatrooper(ctx: CanvasRenderingContext2D, x: number, y: number, sway: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(sway)

  ctx.strokeStyle = 'rgba(170, 185, 200, 0.55)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (const cordX of [-29, -11, 11, 29]) {
    ctx.moveTo(cordX, -38)
    ctx.lineTo(Math.sign(cordX) * 5, 2)
  }
  ctx.stroke()

  drawSprite(ctx, canopy(), 0, -58)
  drawSprite(ctx, unarmed(), 0, 0)
  ctx.restore()
}
