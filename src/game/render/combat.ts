import type { Effect, Shell } from '../logic/types'

/** A bright bar along a path: soft glow, coloured body and white-hot core. */
function bolt(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  glow: string,
  color: string,
) {
  ctx.lineCap = 'butt'
  for (const [width, style] of [[14, glow], [6, color], [2, '#ffffff']] as const) {
    ctx.strokeStyle = style
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(fromX, fromY)
    ctx.lineTo(toX, toY)
    ctx.stroke()
  }
}

/** The player's plasma round. */
export function drawShell(ctx: CanvasRenderingContext2D, { x, y, vx, vy }: Shell) {
  const tail = 0.03
  bolt(ctx, x - vx * tail, y - vy * tail, x, y, 'rgba(79, 227, 240, 0.3)', '#4fe3f0')
  ctx.fillStyle = '#eaffff'
  ctx.fillRect(x - 5, y - 5, 10, 10)
}

/** Square fragments thrown outwards. The same effect always scatters the same way. */
function debris(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, progress: number) {
  const pieces = 9 + Math.round(radius / 6)
  for (let i = 0; i < pieces; i++) {
    const angle = i * 2.4 + x
    const reach = radius * (0.5 + ((i * 37) % 10) / 9) * progress
    const size = Math.max(2, (1 - progress) * (4 + radius / 16))
    ctx.fillStyle = i % 3 === 0 ? '#ffe9b0' : i % 3 === 1 ? '#ff8a2a' : '#8b95a8'
    ctx.fillRect(
      x + Math.cos(angle) * reach - size / 2,
      y + Math.sin(angle) * reach + progress * progress * radius * 0.6 - size / 2,
      size,
      size,
    )
  }
}

export function drawEffect(ctx: CanvasRenderingContext2D, effect: Effect) {
  const progress = effect.age / effect.duration
  ctx.save()
  ctx.globalAlpha = Math.max(0, 1 - progress)

  switch (effect.kind) {
    case 'burst': {
      const { x, y, radius } = effect
      ctx.fillStyle = 'rgba(20, 20, 28, 0.6)'
      ctx.beginPath()
      ctx.arc(x, y - progress * radius * 0.6, radius * (0.5 + progress * 0.6), 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ff7a1f'
      ctx.beginPath()
      ctx.arc(x, y, radius * (0.35 + 0.55 * progress) * (1 - progress * 0.5), 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff1c4'
      ctx.beginPath()
      ctx.arc(x, y, radius * 0.45 * (1 - progress), 0, Math.PI * 2)
      ctx.fill()
      debris(ctx, x, y, radius, progress)
      break
    }

    case 'shield': {
      // Ripple where the shield stopped a round.
      ctx.strokeStyle = '#eaffff'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(effect.x, effect.y, effect.radius * progress + 4, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = 'rgba(79, 227, 240, 0.5)'
      ctx.beginPath()
      ctx.arc(effect.x, effect.y, effect.radius * 0.5 * (1 - progress), 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'ring': {
      // An energy shockwave with arcs crackling along its edge.
      const radius = effect.radius * progress
      for (const [width, color] of [[24, 'rgba(79,227,240,0.3)'], [7, '#4fe3f0'], [2, '#ffffff']] as const) {
        ctx.strokeStyle = color
        ctx.lineWidth = width * (1 - progress) + 1
        ctx.beginPath()
        ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.fillStyle = '#eaffff'
      for (let i = 0; i < 36; i++) {
        const angle = (i / 36) * Math.PI * 2
        const reach = radius + ((i * 53) % 23) - 11
        ctx.fillRect(effect.x + Math.cos(angle) * reach, effect.y + Math.sin(angle) * reach, 5, 5)
      }
      break
    }

    case 'tracer': {
      // A red bolt travelling from the rifle to the tower.
      ctx.globalAlpha = 1
      const at = (t: number) => ({
        x: effect.x + (effect.toX - effect.x) * t,
        y: effect.y + (effect.toY - effect.y) * t,
      })
      const tail = at(Math.max(0, progress - 0.25))
      const head = at(Math.min(1, progress + 0.1))
      bolt(ctx, tail.x, tail.y, head.x, head.y, 'rgba(255, 77, 94, 0.35)', '#ff4d5e')
      break
    }
  }

  ctx.restore()
}
