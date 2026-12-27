import { useEffect, useState } from 'react'
import {
  activeProgress,
  addRewards,
  buy,
  loadoutFrom,
  loadSave,
  resetSave,
  setDevMode,
  storeSave,
} from './game/progress/progress'
import { LevelScreen } from './game/screens/LevelScreen'
import { StartScreen } from './game/screens/StartScreen'
import { UpgradeScreen } from './game/screens/UpgradeScreen'

type Screen = 'start' | 'upgrades' | 'level'

export function App() {
  const [screen, setScreen] = useState<Screen>('start')
  /** Changing this remounts the level, which starts it over. */
  const [attempt, setAttempt] = useState(0)
  const [save, setSave] = useState(loadSave)

  useEffect(() => storeSave(save), [save])

  const progress = activeProgress(save)
  const loadout = loadoutFrom(progress)

  return (
    <div className="stage">
      {screen === 'start' && (
        <StartScreen
          progress={progress}
          towerLevel={loadout.towerLevel}
          devMode={save.dev !== null}
          onStart={() => setScreen('level')}
          onUpgrades={() => setScreen('upgrades')}
          onDevMode={(on) => setSave((current) => setDevMode(current, on))}
          onReset={() => setSave(resetSave)}
        />
      )}
      {screen === 'upgrades' && (
        <UpgradeScreen
          progress={progress}
          onBuy={(id) => setSave((current) => buy(current, id))}
          onBack={() => setScreen('start')}
        />
      )}
      {screen === 'level' && (
        <LevelScreen
          key={attempt}
          loadout={loadout}
          onReward={(xp, gold) => setSave((current) => addRewards(current, xp, gold))}
          onRetry={() => setAttempt((n) => n + 1)}
          onExit={() => setScreen('start')}
        />
      )}
    </div>
  )
}
