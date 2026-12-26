import { WORLD_HEIGHT, WORLD_WIDTH } from './constants'
import type { Input, Point } from './logic/types'

const SLOT_KEYS: Readonly<Record<string, number>> = {
  Digit1: 1,
  Digit2: 2,
  Digit3: 3,
  Digit4: 4,
  Numpad1: 1,
  Numpad2: 2,
  Numpad3: 3,
  Numpad4: 4,
}

export interface ControlTargets {
  /** The element showing the world, used to translate mouse positions. */
  view: HTMLElement
  onPause: () => void
}

export interface Controls {
  /** Starts listening and returns the function that stops it. */
  attach: (targets: ControlTargets) => () => void
  /** Mouse aim, plus weapon keys held now or tapped since the previous read. */
  read: () => Input
}

export function createControls(): Controls {
  const held = new Set<string>()
  const tapped = new Set<number>()
  let aim: Point | null = null

  const onKeyUp = (event: KeyboardEvent) => held.delete(event.code)
  // Keys released while the window is unfocused never send keyup.
  const onBlur = () => held.clear()

  return {
    attach({ view, onPause }) {
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        if (event.code === 'Escape') {
          if (!event.repeat) onPause()
          return
        }
        held.add(event.code)
        const slot = SLOT_KEYS[event.code]
        if (slot) tapped.add(slot)
      }
      const onPointerMove = (event: PointerEvent) => {
        const bounds = view.getBoundingClientRect()
        aim = {
          x: ((event.clientX - bounds.left) / bounds.width) * WORLD_WIDTH,
          y: ((event.clientY - bounds.top) / bounds.height) * WORLD_HEIGHT,
        }
      }

      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('keyup', onKeyUp)
      window.addEventListener('blur', onBlur)
      window.addEventListener('pointermove', onPointerMove)
      return () => {
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('keyup', onKeyUp)
        window.removeEventListener('blur', onBlur)
        window.removeEventListener('pointermove', onPointerMove)
        held.clear()
        tapped.clear()
      }
    },

    read() {
      const slots = new Set(tapped)
      tapped.clear()
      for (const code of held) {
        const slot = SLOT_KEYS[code]
        if (slot) slots.add(slot)
      }
      return { aim, slots }
    },
  }
}
