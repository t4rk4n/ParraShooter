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

  ctx.fillStyle = '#56663f'
  ctx.beginPath()
  ctx.ellipse(0, 0, 62, 17, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(-48, -4)
  ctx.lineTo(-68, -34)
  ctx.lineTo(-44, -30)
  ctx.lineTo(-26, -8)
  ctx.fill()

  ctx.fillStyle = '#3f4b2e'
  ctx.beginPath()
  ctx.moveTo(-6, 2)
  ctx.lineTo(-26, 26)
  ctx.lineTo(-2, 26)
  ctx.lineTo(24, 2)
  ctx.fill()

  ctx.fillStyle = '#bfe4f5'
  ctx.beginPath()
  ctx.ellipse(28, -9, 14, 8, 0, 0, Math.PI * 2)
  ctx.fill()

  // Spinning propeller seen edge-on.
  ctx.fillStyle = 'rgba(30, 30, 30, 0.55)'
  ctx.beginPath()
  ctx.ellipse(64, 0, 3, 8 + 18 * Math.abs(Math.sin(time * 30)), 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

/** The person, with hands at the origin and feet 28 below. */
function drawBody(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = '#2d3524'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, 2)
  ctx.lineTo(0, 16)
  ctx.moveTo(0, 6)
  ctx.lineTo(-7, 0)
  ctx.moveTo(0, 6)
  ctx.lineTo(7, 0)
  ctx.moveTo(0, 16)
  ctx.lineTo(-5, 26)
  ctx.moveTo(0, 16)
  ctx.lineTo(5, 26)
  ctx.stroke()

  ctx.fillStyle = '#2d3524'
  ctx.beginPath()
  ctx.arc(0, -2, 6, 0, Math.PI * 2)
  ctx.fill()
}

/** A trooper whose parachute is gone. */
export function drawFallingTrooper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spin: number,
) {
  ctx.save()
  ctx.translate(x, y + 12)
  ctx.rotate(spin)
  ctx.translate(0, -12)
  drawBody(ctx)
  ctx.restore()
}

/** @param facing 1 when the tower is to the right, -1 when it is to the left. */
export function drawSoldier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  bob: number,
) {
  ctx.save()
  ctx.translate(x, y - Math.abs(bob) * 3)
  drawBody(ctx)
  ctx.strokeStyle = '#1c1c1c'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-3 * facing, 9)
  ctx.lineTo(16 * facing, 5)
  ctx.stroke()
  ctx.restore()
}

export function drawParatrooper(ctx: CanvasRenderingContext2D, x: number, y: number, sway: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(sway)

  ctx.strokeStyle = 'rgba(40, 40, 40, 0.8)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (const cordX of [-28, -10, 10, 28]) {
    ctx.moveTo(cordX, -34)
    ctx.lineTo(0, 0)
  }
  ctx.stroke()

  ctx.fillStyle = '#d9573f'
  ctx.beginPath()
  ctx.ellipse(0, -34, 30, 24, 0, Math.PI, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f4e3c1'
  ctx.beginPath()
  ctx.ellipse(0, -34, 11, 24, 0, Math.PI, Math.PI * 2)
  ctx.fill()

  drawBody(ctx)
  ctx.restore()
}
