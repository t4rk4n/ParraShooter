import { describe, expect, it } from 'vitest'
import {
  activeProgress,
  addRewards,
  buy,
  DEV_FUNDS,
  freshSave,
  loadoutFrom,
  nextCost,
  parseSave,
  resetSave,
  setDevMode,
  UPGRADES,
} from './progress'

const rich = () => addRewards(freshSave(), 5000, 5000)

describe('buying upgrades', () => {
  it('spends XP on a weapon and improves it', () => {
    const before = rich()
    const after = buy(before, 'cannonDamage')

    expect(activeProgress(after).xp).toBe(5000 - UPGRADES.cannonDamage.costs[0])
    expect(activeProgress(after).gold).toBe(5000)
    expect(loadoutFrom(activeProgress(after)).cannonDamage).toBe(2)
    expect(activeProgress(before).xp).toBe(5000)
  })

  it('spends gold on the tower, which gains health and a new look', () => {
    const after = buy(rich(), 'tower')
    const loadout = loadoutFrom(activeProgress(after))

    expect(activeProgress(after).gold).toBe(5000 - UPGRADES.tower.costs[0])
    expect(loadout.towerLevel).toBe(2)
    expect(loadout.towerHealth).toBeGreaterThan(loadoutFrom(activeProgress(rich())).towerHealth)
  })

  it('shortens cooldowns', () => {
    const base = loadoutFrom(activeProgress(rich()))
    const better = loadoutFrom(activeProgress(buy(buy(rich(), 'cannonCooldown'), 'blastCooldown')))

    expect(better.cannonCooldown).toBeLessThan(base.cannonCooldown)
    expect(better.blastCooldown).toBeLessThan(base.blastCooldown)
  })

  it('changes nothing when the player cannot afford it', () => {
    const save = freshSave()

    expect(buy(save, 'cannonDamage')).toBe(save)
  })

  it('stops at the highest level', () => {
    let save = rich()
    for (let i = 0; i < 10; i++) save = buy(save, 'blastRadius')

    expect(nextCost(activeProgress(save), 'blastRadius')).toBeNull()
    expect(activeProgress(save).levels.blastRadius).toBe(UPGRADES.blastRadius.values.length - 1)
  })
})

describe('dev mode', () => {
  it('lends a test wallet and gives back the real progress when switched off', () => {
    const real = addRewards(freshSave(), 40, 20)
    const dev = setDevMode(real, true)

    expect(activeProgress(dev).xp).toBe(DEV_FUNDS)
    expect(activeProgress(dev).gold).toBe(DEV_FUNDS)

    const back = setDevMode(buy(dev, 'tower'), false)
    expect(activeProgress(back)).toEqual(activeProgress(real))
  })

  it('does not refill when switched on twice', () => {
    const spent = buy(setDevMode(freshSave(), true), 'tower')

    expect(setDevMode(spent, true)).toBe(spent)
  })
})

describe('reset', () => {
  it('clears XP, gold and upgrades', () => {
    expect(resetSave(buy(rich(), 'tower'))).toEqual(freshSave())
  })

  it('keeps dev mode on with a full test wallet', () => {
    const reset = resetSave(buy(setDevMode(rich(), true), 'tower'))

    expect(reset).toEqual(setDevMode(freshSave(), true))
  })
})

describe('loading a save', () => {
  it('reads back what was stored', () => {
    const save = buy(setDevMode(rich(), true), 'cannonDamage')

    expect(parseSave(JSON.stringify(save))).toEqual(save)
  })

  it.each([null, '', 'not json', '42', '{"normal":null}'])('starts fresh from %s', (raw) => {
    expect(parseSave(raw)).toEqual(freshSave())
  })

  it('repairs values that are out of range', () => {
    const raw = JSON.stringify({ normal: { xp: -5, gold: 'lots', levels: { tower: 99 } } })
    const { xp, gold, levels } = activeProgress(parseSave(raw))

    expect([xp, gold]).toEqual([0, 0])
    expect(levels.tower).toBe(UPGRADES.tower.values.length - 1)
    expect(levels.cannonDamage).toBe(0)
  })
})
