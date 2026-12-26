import { useEffect, useState } from 'react'
import { GameCanvas } from '../GameCanvas'
import { createKeyboard } from '../input'
import type { Status } from '../logic/types'
import { createWorld } from '../logic/world'
import { createLevelScene } from './levelScene'
import './LevelScreen.css'

interface LevelScreenProps {
  onRetry: () => void
  onExit: () => void
}

export function LevelScreen({ onRetry, onExit }: LevelScreenProps) {
  const [status, setStatus] = useState<Status>('playing')
  const [{ world, keyboard, draw }] = useState(() => {
    const world = createWorld()
    const keyboard = createKeyboard()
    return { world, keyboard, draw: createLevelScene(world, keyboard, setStatus) }
  })

  useEffect(() => keyboard.attach(), [keyboard])

  return (
    <>
      <GameCanvas draw={draw} label="Level 1: defend the tower" alwaysAnimate />
      {status !== 'playing' && (
        <main className="level-end" aria-live="polite">
          <h1>{status === 'won' ? 'Level cleared' : 'The tower has fallen'}</h1>
          <p>
            XP {world.xp} · Gold {world.gold}
          </p>
          <div>
            <button type="button" onClick={onRetry} autoFocus>
              Play again
            </button>
            <button type="button" onClick={onExit}>
              Main menu
            </button>
          </div>
        </main>
      )}
    </>
  )
}
