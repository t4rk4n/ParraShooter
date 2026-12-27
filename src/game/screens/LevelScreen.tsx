import { useEffect, useRef, useState } from 'react'
import { GameCanvas } from '../GameCanvas'
import { createControls } from '../input'
import type { Loadout, Status } from '../logic/types'
import { createWorld } from '../logic/world'
import { createLevelScene } from './levelScene'
import './LevelScreen.css'

interface LevelScreenProps {
  loadout: Loadout
  /** Called once when the level ends, with what was earned in it. */
  onReward: (xp: number, gold: number) => void
  onRetry: () => void
  onExit: () => void
}

function createSession(
  loadout: Loadout,
  onEnd: (status: Status, xp: number, gold: number) => void,
) {
  const world = createWorld(Math.random, loadout)
  const controls = createControls()
  // Plain flag so the animation loop sees a change on its very next frame.
  const pause = { active: false }
  const draw = createLevelScene(world, controls, () => pause.active, (status) => {
    onEnd(status, world.xp, world.gold)
  })
  return { world, controls, pause, draw }
}

export function LevelScreen({ loadout, onReward, onRetry, onExit }: LevelScreenProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('playing')
  const [paused, setPaused] = useState(false)
  const [{ world, controls, pause, draw }] = useState(() =>
    createSession(loadout, (result, xp, gold) => {
      setStatus(result)
      onReward(xp, gold)
    }),
  )

  const changePause = (active: boolean) => {
    pause.active = active
    setPaused(active)
  }

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    return controls.attach({
      view,
      onPause: () => {
        if (world.status !== 'playing') return
        pause.active = !pause.active
        setPaused(pause.active)
      },
    })
  }, [controls, pause, world])

  const ended = status !== 'playing'

  return (
    <div ref={viewRef} className="level">
      <GameCanvas draw={draw} label="Level 1: defend the tower" alwaysAnimate />
      {(paused || ended) && (
        <main className="level-menu" aria-live="polite">
          <h1>
            {paused ? 'Paused' : status === 'won' ? 'Level cleared' : 'The tower has fallen'}
          </h1>
          {ended && (
            <p>
              XP {world.xp} · Gold {world.gold}
            </p>
          )}
          <div>
            {paused && (
              <button type="button" onClick={() => changePause(false)} autoFocus>
                Resume
              </button>
            )}
            <button type="button" onClick={onRetry} autoFocus={ended}>
              {ended ? 'Play again' : 'Restart'}
            </button>
            <button type="button" onClick={onExit}>
              Main menu
            </button>
          </div>
        </main>
      )}
    </div>
  )
}
