import { GameCanvas } from '../GameCanvas'
import { drawStartScene } from './startScene'
import './StartScreen.css'

interface StartScreenProps {
  onStart: () => void
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <>
      <GameCanvas
        draw={drawStartScene}
        label="A cannon tower in a field while a plane flies over and paratroopers drop"
      />
      <main className="start-screen">
        <h1 className="start-title">
          Parra<span>Shooter</span>
        </h1>
        <p className="start-tagline">Hold the tower. Clear the sky.</p>
        <button type="button" className="start-button" onClick={onStart} autoFocus>
          Start game
        </button>
        <ul className="start-controls" aria-label="Controls">
          <li>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> aim
          </li>
          <li>
            <kbd>1</kbd>–<kbd>4</kbd> fire weapons
          </li>
        </ul>
      </main>
    </>
  )
}
