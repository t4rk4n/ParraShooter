import { CANNON_PIVOT_Y, GROUND_Y, TOWER_X } from '../constants'

const AIM_LINE_START = 74
const AIM_LINE_END = 230

/** Aim line that fades out away from the muzzle. Drawn in cannon-local space. */
function drawAimLine(ctx: CanvasRenderingContext2D) {
  const fade = ctx.createLinearGradient(AIM_LINE_START, 0, AIM_LINE_END, 0)
  fade.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
  fade.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.strokeStyle = fade
  ctx.lineWidth = 3
  ctx.setLineDash([10, 8])
  ctx.beginPath()
  ctx.moveTo(AIM_LINE_START, 0)
  ctx.lineTo(AIM_LINE_END, 0)
  ctx.stroke()
  ctx.setLineDash([])
}

function drawBody(ctx: CanvasRenderingContext2D) {
  const topY = CANNON_PIVOT_Y + 14

  ctx.fillStyle = 'rgba(20, 28, 10, 0.35)'
  ctx.beginPath()
  ctx.ellipse(TOWER_X + 16, GROUND_Y + 4, 86, 16, 0, 0, Math.PI * 2)
  ctx.fill()

  // Horizontal shading makes the flat shape read as a round tower.
  const stone = ctx.createLinearGradient(TOWER_X - 56, 0, TOWER_X + 56, 0)
  stone.addColorStop(0, '#3b3a40')
  stone.addColorStop(0.35, '#77737a')
  stone.addColorStop(1, '#26252b')
  ctx.fillStyle = stone
  ctx.beginPath()
  ctx.moveTo(TOWER_X - 58, GROUND_Y)
  ctx.lineTo(TOWER_X - 42, topY)
  ctx.lineTo(TOWER_X + 42, topY)
  ctx.lineTo(TOWER_X + 58, GROUND_Y)
  ctx.ellipse(TOWER_X, GROUND_Y, 58, 11, 0, 0, Math.PI)
  ctx.fill()

  ctx.strokeStyle = 'rgba(40, 36, 32, 0.35)'
  ctx.lineWidth = 2
  for (let y = GROUND_Y - 24; y > topY + 8; y -= 24) {
    const half = 42 + (16 * (y - topY)) / (GROUND_Y - topY)
    ctx.beginPath()
    ctx.ellipse(TOWER_X, y, half, 7, 0, 0, Math.PI)
    ctx.stroke()
  }

  // Lamp light behind the door.
  ctx.fillStyle = '#e0913a'
  ctx.beginPath()
  ctx.roundRect(TOWER_X - 12, GROUND_Y - 30, 24, 38, [12, 12, 0, 0])
  ctx.fill()

  ctx.fillStyle = stone
  ctx.beginPath()
  ctx.ellipse(TOWER_X, topY, 52, 13, 0, 0, Math.PI * 2)
  ctx.fill()
}

/**
 * Draws the tower and its cannon.
 * @param angle barrel direction in radians; 0 points right, -PI/2 straight up.
 */
export function drawTower(ctx: CanvasRenderingContext2D, angle: number) {
  drawBody(ctx)

  ctx.save()
  ctx.translate(TOWER_X, CANNON_PIVOT_Y)
  ctx.rotate(angle)

  drawAimLine(ctx)

  const metal = ctx.createLinearGradient(0, -13, 0, 13)
  metal.addColorStop(0, '#666d79')
  metal.addColorStop(1, '#14171d')
  ctx.fillStyle = metal
  ctx.beginPath()
  ctx.roundRect(0, -11, 62, 22, 5)
  ctx.fill()
  ctx.fillRect(56, -14, 12, 28)
  ctx.restore()

  ctx.fillStyle = '#3a3f47'
  ctx.beginPath()
  ctx.arc(TOWER_X, CANNON_PIVOT_Y, 24, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e0a23b'
  ctx.beginPath()
  ctx.arc(TOWER_X, CANNON_PIVOT_Y, 8, 0, Math.PI * 2)
  ctx.fill()
}
