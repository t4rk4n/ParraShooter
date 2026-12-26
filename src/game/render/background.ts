import { GROUND_Y, TOWER_X, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'

interface Cloud {
  x: number
  y: number
  size: number
  speed: number
}

const CLOUDS: readonly Cloud[] = [
  { x: 120, y: 110, size: 1.1, speed: 9 },
  { x: 470, y: 230, size: 0.7, speed: 5 },
  { x: 850, y: 90, size: 0.9, speed: 7 },
  { x: 1130, y: 260, size: 1.3, speed: 11 },
]

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
  ctx.beginPath()
  ctx.ellipse(x, y, 62 * size, 22 * size, 0, 0, Math.PI * 2)
  ctx.ellipse(x - 30 * size, y - 10 * size, 30 * size, 22 * size, 0, 0, Math.PI * 2)
  ctx.ellipse(x + 14 * size, y - 18 * size, 36 * size, 28 * size, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawHills(
  ctx: CanvasRenderingContext2D,
  baseY: number,
  amplitude: number,
  frequency: number,
  phase: number,
  color: string,
) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, WORLD_HEIGHT)
  for (let x = 0; x <= WORLD_WIDTH; x += 16) {
    const wave = Math.sin(x * frequency + phase) + 0.5 * Math.sin(x * frequency * 2.3 + phase * 2)
    ctx.lineTo(x, baseY - wave * amplitude)
  }
  ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT)
  ctx.fill()
}

/** Sky, clouds, layered hills and a perspective ground: the "half 3D" depth cues. */
export function drawBackground(ctx: CanvasRenderingContext2D, time: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y)
  sky.addColorStop(0, '#2b4a7f')
  sky.addColorStop(0.6, '#6fa8d6')
  sky.addColorStop(1, '#f6d8a8')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

  const span = WORLD_WIDTH + 240
  for (const cloud of CLOUDS) {
    const x = ((cloud.x + time * cloud.speed) % span) - 120
    drawCloud(ctx, x, cloud.y, cloud.size)
  }

  drawHills(ctx, 510, 34, 0.0068, 1.2, '#7d93ab')
  drawHills(ctx, 545, 24, 0.0105, 4.1, '#5c7f6e')

  const horizonY = 555
  const ground = ctx.createLinearGradient(0, horizonY, 0, WORLD_HEIGHT)
  ground.addColorStop(0, '#6f8f4a')
  ground.addColorStop(1, '#3d5129')
  ctx.fillStyle = ground
  ctx.fillRect(0, horizonY, WORLD_WIDTH, WORLD_HEIGHT - horizonY)

  // Furrows converging on a vanishing point behind the tower.
  ctx.strokeStyle = 'rgba(30, 40, 18, 0.22)'
  ctx.lineWidth = 2
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath()
    ctx.moveTo(TOWER_X + i * 26, horizonY)
    ctx.lineTo(TOWER_X + i * 190, WORLD_HEIGHT)
    ctx.stroke()
  }
}
