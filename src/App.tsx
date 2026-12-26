import { useState } from 'react'
import { LevelScreen } from './game/screens/LevelScreen'
import { StartScreen } from './game/screens/StartScreen'

type Screen = 'start' | 'level'

export function App() {
  const [screen, setScreen] = useState<Screen>('start')
  /** Changing this remounts the level, which starts it over. */
  const [attempt, setAttempt] = useState(0)

  return (
    <div className="stage">
      {screen === 'start' ? (
        <StartScreen onStart={() => setScreen('level')} />
      ) : (
        <LevelScreen
          key={attempt}
          onRetry={() => setAttempt((n) => n + 1)}
          onExit={() => setScreen('start')}
        />
      )}
    </div>
  )
}
