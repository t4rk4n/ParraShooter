import type { Input } from './logic/types'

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

export interface Keyboard {
  /** Starts listening and returns the function that stops it. */
  attach: () => () => void
  /** Keys held now, plus weapon keys tapped since the previous read. */
  read: () => Input
}

export function createKeyboard(): Keyboard {
  const held = new Set<string>()
  const tapped = new Set<number>()

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    held.add(event.code)
    const slot = SLOT_KEYS[event.code]
    if (slot) tapped.add(slot)
  }
  const onKeyUp = (event: KeyboardEvent) => held.delete(event.code)
  // Keys released while the window is unfocused never send keyup.
  const onBlur = () => held.clear()

  return {
    attach() {
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('keyup', onKeyUp)
      window.addEventListener('blur', onBlur)
      return () => {
        window.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('keyup', onKeyUp)
        window.removeEventListener('blur', onBlur)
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
      return {
        left: held.has('KeyA'),
        right: held.has('KeyD'),
        up: held.has('KeyW'),
        down: held.has('KeyS'),
        slots,
      }
    },
  }
}
