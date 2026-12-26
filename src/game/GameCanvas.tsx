import { useEffect, useRef } from 'react'
import { WORLD_HEIGHT, WORLD_WIDTH } from './constants'

interface GameCanvasProps {
  /** Draws one frame in world coordinates. `time` is seconds since mount. */
  draw: (ctx: CanvasRenderingContext2D, time: number) => void
  label: string
  /** Set for gameplay, which cannot work as a still frame. */
  alwaysAnimate?: boolean
}

/** Frame shown to players who prefer reduced motion. */
const STILL_FRAME_TIME = 4

export function GameCanvas({ draw, label, alwaysAnimate = false }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reducedMotion =
      !alwaysAnimate && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let start: number | null = null
    let time = reducedMotion ? STILL_FRAME_TIME : 0

    const render = () => {
      ctx.setTransform(canvas.width / WORLD_WIDTH, 0, 0, canvas.height / WORLD_HEIGHT, 0, 0)
      draw(ctx, time)
    }

    // Match the backing store to the displayed size so it stays sharp.
    const observer = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      render()
    })
    observer.observe(canvas)

    const tick = (now: number) => {
      start ??= now
      time = (now - start) / 1000
      render()
      frame = requestAnimationFrame(tick)
    }
    if (!reducedMotion) frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [draw, alwaysAnimate])

  return <canvas ref={canvasRef} className="game-canvas" role="img" aria-label={label} />
}
