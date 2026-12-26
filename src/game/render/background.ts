import { GROUND_Y, TOWER_X, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { ART_HEIGHT, ART_PIXEL, ART_WIDTH, createCanvas, painter, type Paint } from './pixel'

const HORIZON = Math.round(694 / ART_PIXEL)
const GROUND = Math.round(GROUND_Y / ART_PIXEL)

/** Repeatable randomness, so the city looks the same on every visit. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

type Random = () => number
const between = (random: Random, min: number, max: number) =>
  Math.floor(min + random() * (max - min + 1))

function drawSky(ctx: CanvasRenderingContext2D, paint: Paint, random: Random) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON)
  sky.addColorStop(0, '#05060f')
  sky.addColorStop(0.45, '#0f1433')
  sky.addColorStop(0.75, '#2a1c4a')
  sky.addColorStop(0.92, '#5a2650')
  sky.addColorStop(1, '#8f3b48')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, ART_WIDTH, ART_HEIGHT)

  for (let i = 0; i < 160; i++) {
    const alpha = 0.15 + random() * 0.55
    paint(between(random, 0, ART_WIDTH), between(random, 0, 260), 1, 1, `rgba(200,220,255,${alpha})`)
  }

  const moonX = 812
  const moonY = 128
  const glow = ctx.createRadialGradient(moonX, moonY, 20, moonX, moonY, 110)
  glow.addColorStop(0, 'rgba(120, 190, 220, 0.3)')
  glow.addColorStop(1, 'rgba(120, 190, 220, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(moonX - 110, moonY - 110, 220, 220)

  const radius = 27
  for (let y = -radius; y <= radius; y++) {
    const half = Math.round(Math.sqrt(radius * radius - y * y))
    paint(moonX - half, moonY + y, half * 2, 1, '#9fc0cf')
    paint(moonX - half + Math.round(half * 0.7), moonY + y, Math.round(half * 1.3), 1, '#7d9db3')
  }
  for (const [dx, dy, size] of [[-12, -8, 7], [4, 6, 5], [-6, 13, 4]]) {
    paint(moonX + dx, moonY + dy, size, size - 2, '#86a8bb')
  }
}

interface Skyline {
  color: string
  edge: string
  minHeight: number
  maxHeight: number
  windows: readonly string[]
  litShare: number
}

function drawSkyline(paint: Paint, random: Random, style: Skyline) {
  let x = -10
  while (x < ART_WIDTH) {
    const width = between(random, 22, 58)
    const height = between(random, style.minHeight, style.maxHeight)
    const top = HORIZON - height

    paint(x, top, width, height, style.color)
    paint(x, top, 1, height, style.edge)
    paint(x, top, width, 1, style.edge)

    // Stepped roof, antenna or broken top.
    const roof = random()
    if (roof < 0.35) {
      paint(x + 5, top - 8, width - 10, 8, style.color)
      paint(x + 5, top - 8, width - 10, 1, style.edge)
    } else if (roof < 0.55) {
      paint(x + Math.floor(width / 2), top - 22, 1, 22, style.edge)
      paint(x + Math.floor(width / 2) - 3, top - 14, 7, 1, style.edge)
    } else if (roof < 0.7) {
      for (let step = 0; step < 4; step++) paint(x + step * 4, top - 4 * (4 - step), 4, 16, style.color)
    }

    for (let wy = top + 6; wy < HORIZON - 8; wy += 6) {
      for (let wx = x + 4; wx < x + width - 4; wx += 5) {
        if (random() < style.litShare) {
          paint(wx, wy, 2, 2, style.windows[between(random, 0, style.windows.length - 1)])
        }
      }
    }

    // The occasional neon sign down the side of a building.
    if (height > 70 && random() < style.litShare * 1.6) {
      const color = random() < 0.5 ? '#d9438f' : '#35c6d6'
      for (let sy = top + 14; sy < top + 50; sy += 7) paint(x + width - 8, sy, 4, 5, color)
    }

    x += width + between(random, 0, 9)
  }
}

function drawGround(ctx: CanvasRenderingContext2D, paint: Paint, random: Random) {
  const ground = ctx.createLinearGradient(0, HORIZON, 0, ART_HEIGHT)
  ground.addColorStop(0, '#1d2230')
  ground.addColorStop(1, '#07080d')
  ctx.fillStyle = ground
  ctx.fillRect(0, HORIZON, ART_WIDTH, ART_HEIGHT - HORIZON)
  paint(0, HORIZON, ART_WIDTH, 1, '#4b3550')

  // Deck plating in perspective.
  const center = TOWER_X / ART_PIXEL
  ctx.strokeStyle = 'rgba(110, 140, 180, 0.13)'
  ctx.lineWidth = 1
  for (let i = -16; i <= 16; i++) {
    ctx.beginPath()
    ctx.moveTo(center + i * 24, HORIZON)
    ctx.lineTo(center + i * 118, ART_HEIGHT)
    ctx.stroke()
  }
  for (let y = HORIZON + 6, gap = 8; y < ART_HEIGHT; y += gap, gap += 5) {
    paint(0, y, ART_WIDTH, 1, 'rgba(110, 140, 180, 0.12)')
  }

  // Rubble and reflections of the neon.
  for (let i = 0; i < 260; i++) {
    const y = between(random, HORIZON + 3, ART_HEIGHT - 2)
    const shade = random() < 0.5 ? '#2c3343' : '#090b11'
    paint(between(random, 0, ART_WIDTH), y, between(random, 2, 6), between(random, 1, 2), shade)
  }
  for (let i = 0; i < 40; i++) {
    const color = random() < 0.5 ? 'rgba(217,67,143,0.18)' : 'rgba(53,198,214,0.18)'
    paint(between(random, 0, ART_WIDTH), between(random, HORIZON + 4, ART_HEIGHT), between(random, 8, 30), 1, color)
  }

  // Lit strip the tower's defenders stand on.
  paint(0, GROUND + 3, ART_WIDTH, 1, 'rgba(120, 160, 200, 0.16)')
}

let backdrop: HTMLCanvasElement | null = null
let city: HTMLCanvasElement | null = null

/** The still parts of the scene, painted once. */
function getLayers() {
  if (backdrop && city) return { backdrop, city }

  const random = seeded(20261226)
  const sky = createCanvas(ART_WIDTH, ART_HEIGHT)
  drawSky(sky.ctx, painter(sky.ctx), random)

  const front = createCanvas(ART_WIDTH, ART_HEIGHT)
  const paint = painter(front.ctx)
  drawSkyline(paint, random, {
    color: '#1b1c3b', edge: '#2b2d55', minHeight: 40, maxHeight: 170,
    windows: ['#4a5585', '#7a5a8a'], litShare: 0.1,
  })
  drawSkyline(paint, random, {
    color: '#101327', edge: '#23294a', minHeight: 25, maxHeight: 110,
    windows: ['#35c6d6', '#d9438f', '#e0a85a'], litShare: 0.07,
  })
  drawSkyline(paint, random, {
    color: '#090b15', edge: '#181c2e', minHeight: 8, maxHeight: 34,
    windows: ['#e0713a'], litShare: 0.03,
  })
  drawGround(front.ctx, paint, random)

  backdrop = sky.canvas
  city = front.canvas
  return { backdrop, city }
}

function drawSearchlight(ctx: CanvasRenderingContext2D, x: number, angle: number) {
  const length = 640
  const beam = ctx.createLinearGradient(x, 690, x + Math.cos(angle) * length, 690 + Math.sin(angle) * length)
  beam.addColorStop(0, 'rgba(150, 200, 255, 0.2)')
  beam.addColorStop(1, 'rgba(150, 200, 255, 0)')
  ctx.fillStyle = beam
  ctx.beginPath()
  ctx.moveTo(x, 690)
  for (const edge of [angle - 0.045, angle + 0.045]) {
    ctx.lineTo(x + Math.cos(edge) * length, 690 + Math.sin(edge) * length)
  }
  ctx.fill()
}

function drawSmoke(ctx: CanvasRenderingContext2D, time: number) {
  const span = WORLD_WIDTH + 500
  for (const [start, y, size, speed] of [[120, 190, 1.3, 9], [700, 330, 0.8, 6], [1300, 130, 1, 12]]) {
    const x = ((start + time * speed) % span) - 250
    ctx.fillStyle = 'rgba(8, 9, 20, 0.45)'
    for (const [dx, dy, w, h] of [[-90, 0, 180, 18], [-55, -14, 110, 18], [-20, 14, 140, 14]]) {
      ctx.fillRect(x + dx * size, y + dy * size, w * size, h * size)
    }
  }
}

/** A war-torn neon city at night, with the battlefield deck in front. */
export function drawBackground(ctx: CanvasRenderingContext2D, time: number) {
  const layers = getLayers()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(layers.backdrop, 0, 0, WORLD_WIDTH, WORLD_HEIGHT)
  drawSmoke(ctx, time)
  drawSearchlight(ctx, 260, -Math.PI / 2 + Math.sin(time * 0.35) * 0.5)
  drawSearchlight(ctx, 1380, -Math.PI / 2 + Math.sin(time * 0.27 + 2) * 0.55)
  ctx.drawImage(layers.city, 0, 0, WORLD_WIDTH, WORLD_HEIGHT)
}
