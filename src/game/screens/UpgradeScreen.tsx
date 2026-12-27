import { useCallback } from 'react'
import { GameCanvas } from '../GameCanvas'
import { loadoutFrom, nextCost, UPGRADES, type Progress, type UpgradeId } from '../progress/progress'
import { drawBackground } from '../render/background'
import { drawPixelated } from '../render/pixel'
import { drawTower } from '../render/tower'
import './UpgradeScreen.css'

interface UpgradeScreenProps {
  progress: Progress
  onBuy: (id: UpgradeId) => void
  onBack: () => void
}

interface Row {
  id: UpgradeId
  label: string
  format: (value: number) => string
}

const CARDS: readonly { title: string; rows: readonly Row[] }[] = [
  {
    title: 'Cannon',
    rows: [
      { id: 'cannonDamage', label: 'Damage', format: (v) => `${v}` },
      { id: 'cannonCooldown', label: 'Cooldown', format: (v) => `${v}s` },
    ],
  },
  {
    title: 'Blast',
    rows: [
      { id: 'blastCooldown', label: 'Cooldown', format: (v) => `${v}s` },
      { id: 'blastRadius', label: 'Radius', format: (v) => `${v}` },
    ],
  },
  { title: 'Tower', rows: [{ id: 'tower', label: 'Health', format: (v) => `${v}` }] },
]

function UpgradeRow({
  row,
  progress,
  onBuy,
}: {
  row: Row
  progress: Progress
  onBuy: (id: UpgradeId) => void
}) {
  const { values, currency } = UPGRADES[row.id]
  const level = progress.levels[row.id]
  const cost = nextCost(progress, row.id)
  const unit = currency === 'xp' ? 'XP' : 'gold'

  return (
    <div className="upgrade-row">
      <div>
        <strong>{row.label}</strong>
        <span>
          {row.format(values[level])}
          {cost !== null && ` → ${row.format(values[level + 1])}`}
        </span>
      </div>
      <button
        type="button"
        disabled={cost === null || progress[currency] < cost}
        onClick={() => onBuy(row.id)}
        aria-label={cost === null ? `${row.label} is maxed` : `Upgrade ${row.label} for ${cost} ${unit}`}
      >
        {cost === null ? 'Max' : `${cost} ${unit}`}
      </button>
    </div>
  )
}

export function UpgradeScreen({ progress, onBuy, onBack }: UpgradeScreenProps) {
  const { towerLevel } = loadoutFrom(progress)
  const draw = useCallback(
    (target: CanvasRenderingContext2D, time: number) => {
      drawPixelated(target, (ctx) => {
        drawBackground(ctx, time)
        drawTower(ctx, -Math.PI / 2 + Math.sin(time * 0.6) * 1.25, 0, towerLevel)
      })
    },
    [towerLevel],
  )

  return (
    <>
      <GameCanvas draw={draw} label={`Your tower, level ${towerLevel}`} />
      <main className="upgrades">
        <header>
          <button type="button" onClick={onBack} autoFocus>
            Back
          </button>
          <h1>Upgrades</h1>
          <p aria-live="polite">
            <span className="xp">XP {progress.xp}</span>
            <span className="gold">Gold {progress.gold}</span>
          </p>
        </header>
        <div className="upgrade-cards">
          {CARDS.map((card) => (
            <section key={card.title}>
              <h2>{card.title === 'Tower' ? `Tower · level ${towerLevel}` : card.title}</h2>
              {card.rows.map((row) => (
                <UpgradeRow key={row.id} row={row} progress={progress} onBuy={onBuy} />
              ))}
            </section>
          ))}
        </div>
      </main>
    </>
  )
}
