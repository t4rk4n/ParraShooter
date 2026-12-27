import { useMemo, useState } from 'react'
import { GameCanvas } from '../GameCanvas'
import type { Progress } from '../progress/progress'
import { createStartScene } from './startScene'
import './StartScreen.css'

interface StartScreenProps {
  progress: Progress
  towerLevel: number
  devMode: boolean
  onStart: () => void
  onUpgrades: () => void
  onDevMode: (on: boolean) => void
  onReset: () => void
}

export function StartScreen({
  progress,
  towerLevel,
  devMode,
  onStart,
  onUpgrades,
  onDevMode,
  onReset,
}: StartScreenProps) {
  const draw = useMemo(() => createStartScene(towerLevel), [towerLevel])
  /** Resetting takes two clicks, so progress is not lost by accident. */
  const [confirmingReset, setConfirmingReset] = useState(false)

  return (
    <>
      <GameCanvas
        draw={draw}
        label="A cannon tower in a neon city while a dropship flies over and paratroopers drop"
      />
      <main className="start-screen">
        <p className="start-wallet">
          <span>XP {progress.xp}</span>
          <span>Gold {progress.gold}</span>
        </p>
        <div className="start-testing">
          <button
            type="button"
            role="switch"
            aria-checked={devMode}
            onClick={() => onDevMode(!devMode)}
          >
            Dev mode: {devMode ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirmingReset) onReset()
              setConfirmingReset(!confirmingReset)
            }}
            onBlur={() => setConfirmingReset(false)}
          >
            {confirmingReset ? 'Click again to reset' : 'Reset progress'}
          </button>
        </div>
        <h1 className="start-title">
          Parra<span>Shooter</span>
        </h1>
        <p className="start-tagline">Hold the tower. Clear the sky.</p>
        <div className="start-actions">
          <button type="button" className="start-button" onClick={onStart} autoFocus>
            Start game
          </button>
          <button type="button" className="start-button" onClick={onUpgrades}>
            Upgrades
          </button>
        </div>
        <ul className="start-controls" aria-label="Controls">
          <li>
            <kbd>Mouse</kbd> aim
          </li>
          <li>
            <kbd>1</kbd>–<kbd>4</kbd> fire weapons
          </li>
          <li>
            <kbd>Esc</kbd> pause
          </li>
        </ul>
      </main>
    </>
  )
}
