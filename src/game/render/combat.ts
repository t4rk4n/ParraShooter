import { CANNON } from '../logic/config'
import type { Effect, Shell } from '../logic/types'

export function drawShell(ctx: CanvasRenderingContext2D, shell: Shell) {
  ctx.strokeStyle = 'rgba(255, 214, 120, 0.6)'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(shell.x, shell.y)
  ctx.lineTo(shell.x - shell.vx * 0.022, shell.y - shell.vy * 0.022)
  ctx.stroke()

  ctx.fillStyle = '#23272e'
  ctx.beginPath()
  ctx.arc(shell.x, shell.y, CANNON.shellRadius, 0, Math.PI * 2)
  ctx.fill()
}

export function drawEffect(ctx: CanvasRenderingContext2D, effect: Effect) {
  const progress = effect.age / effect.duration
  ctx.save()
  ctx.globalAlpha = Math.max(0, 1 - progress)

  switch (effect.kind) {
    case 'burst':
      ctx.fillStyle = '#ff8a2a'
      ctx.beginPath()
      ctx.arc(effect.x, effect.y, effect.radius * (0.4 + 0.6 * progress), 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffe08a'
      ctx.beginPath()
      ctx.arc(effect.x, effect.y, effect.radius * 0.5 * (1 - progress), 0, Math.PI * 2)
      ctx.fill()
      break

    case 'ring':
      ctx.strokeStyle = '#ffe08a'
      ctx.lineWidth = 18 * (1 - progress) + 2
      ctx.beginPath()
      ctx.arc(effect.x, effect.y, effect.radius * progress, 0, Math.PI * 2)
      ctx.stroke()
      break

    case 'tracer':
      ctx.strokeStyle = '#fff2b0'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(effect.x, effect.y)
      ctx.lineTo(effect.toX, effect.toY)
      ctx.stroke()
      break
  }

  ctx.restore()
}
