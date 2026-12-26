import { WORLD_HEIGHT, WORLD_WIDTH } from '../constants'

/**
 * The world is drawn into a smaller buffer and scaled up without smoothing,
 * which gives everything a fine pixel-art grain.
 */
export const ART_WIDTH = 1024
export const ART_HEIGHT = 576
/** World units covered by one art pixel. */
export const ART_PIXEL = WORLD_WIDTH / ART_WIDTH

export type Paint = (x: number, y: number, width: number, height: number, color: string) => void

export interface Sprite {
  image: HTMLCanvasElement
  /** The point, in art pixels, that lands on the sprite's world position. */
  anchorX: number
  anchorY: number
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not available')
  return { canvas, ctx }
}

export function painter(ctx: CanvasRenderingContext2D): Paint {
  return (x, y, width, height, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, height)
  }
}

/** Builds a sprite once, on first use, from rectangles given in art pixels. */
export function sprite(
  width: number,
  height: number,
  anchorX: number,
  anchorY: number,
  draw: (paint: Paint) => void,
): () => Sprite {
  let cached: Sprite | null = null
  return () => {
    if (cached) return cached
    const { canvas, ctx } = createCanvas(width, height)
    draw(painter(ctx))
    cached = { image: canvas, anchorX, anchorY }
    return cached
  }
}

/** Draws a sprite at a world position, one sprite pixel per art pixel. */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  { image, anchorX, anchorY }: Sprite,
  x: number,
  y: number,
  { angle = 0, mirrored = false } = {},
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(mirrored ? -ART_PIXEL : ART_PIXEL, ART_PIXEL)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(image, -anchorX, -anchorY)
  ctx.restore()
}

let buffer: ReturnType<typeof createCanvas> | null = null

/** Runs `draw` (in world coordinates) through the low-resolution buffer. */
export function drawPixelated(
  target: CanvasRenderingContext2D,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  buffer ??= createCanvas(ART_WIDTH, ART_HEIGHT)
  const { canvas, ctx } = buffer
  ctx.setTransform(1 / ART_PIXEL, 0, 0, 1 / ART_PIXEL, 0, 0)
  draw(ctx)

  target.save()
  target.imageSmoothingEnabled = false
  target.drawImage(canvas, 0, 0, WORLD_WIDTH, WORLD_HEIGHT)
  target.restore()
}
