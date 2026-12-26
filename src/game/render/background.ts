import { GROUND_Y, TOWER_X, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'

interface Cloud {
  x: number
  y: number
  size: number
  speed: number
}

const CLOUDS: readonly Cloud[] = [
  { x: 150, y: 140, size: 1.5, speed: 9 },
  { x: 590, y: 290, size: 0.8, speed: 5 },
  { x: 1060, y: 110, size: 1.2, speed: 7 },
  { x: 1410, y: 330, size: 1.6, speed: 11 },
]

const HORIZON_Y = 694

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.fillStyle = 'rgba(12, 14, 24, 0.55)'
  ctx.beginPath()
  ctx.ellipse(x, y, 62 * size, 22 * size, 0, 0, Math.PI * 2)
  ctx.ellipse(x - 30 * size, y - 10 * size, 30 * size, 22 * size, 0, 0, Math.PI * 2)
  ctx.ellipse(x + 14 * size, y - 18 * size, 36 * size, 28 * size, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawMoon(ctx: CanvasRenderingContext2D) {
  const x = 1270
  const y = 200
  const glow = ctx.createRadialGradient(x, y, 30, x, y, 150)
  glow.addColorStop(0, 'rgba(214, 120, 90, 0.35)')
  glow.addColorStop(1, 'rgba(214, 120, 90, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(x - 150, y - 150, 300, 300)

  ctx.fillStyle = '#c98a6c'
  ctx.beginPath()
  ctx.arc(x, y, 38, 0, Math.PI * 2)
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

/** Night sky over a burnt horizon, layered hills and a perspective ground. */
export function drawBackground(ctx: CanvasRenderingContext2D, time: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y)
  sky.addColorStop(0, '#070a14')
  sky.addColorStop(0.55, '#1c2340')
  sky.addColorStop(0.85, '#4a2c3c')
  sky.addColorStop(1, '#8a4630')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

  drawMoon(ctx)

  const span = WORLD_WIDTH + 300
  for (const cloud of CLOUDS) {
    const x = ((cloud.x + time * cloud.speed) % span) - 150
    drawCloud(ctx, x, cloud.y, cloud.size)
  }

  drawHills(ctx, 638, 34, 0.0068, 1.2, '#241f33')
  drawHills(ctx, 681, 24, 0.0105, 4.1, '#151a22')

  const ground = ctx.createLinearGradient(0, HORIZON_Y, 0, WORLD_HEIGHT)
  ground.addColorStop(0, '#2b3022')
  ground.addColorStop(1, '#0b0d09')
  ctx.fillStyle = ground
  ctx.fillRect(0, HORIZON_Y, WORLD_WIDTH, WORLD_HEIGHT - HORIZON_Y)

  // Furrows converging on a vanishing point behind the tower.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)'
  ctx.lineWidth = 2
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath()
    ctx.moveTo(TOWER_X + i * 26, HORIZON_Y)
    ctx.lineTo(TOWER_X + i * 190, WORLD_HEIGHT)
    ctx.stroke()
  }
}
