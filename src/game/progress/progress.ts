import { BLAST, CANNON, TOWER } from '../logic/config'
import type { Loadout } from '../logic/types'

export type UpgradeId =
  | 'cannonDamage'
  | 'cannonCooldown'
  | 'blastCooldown'
  | 'blastRadius'
  | 'tower'

interface Upgrade {
  currency: 'xp' | 'gold'
  /** The stat at each level; the first entry is what everyone starts with. */
  values: readonly number[]
  /** Price of going from each level to the next. */
  costs: readonly number[]
}

export const UPGRADES: Readonly<Record<UpgradeId, Upgrade>> = {
  cannonDamage: { currency: 'xp', values: [1, 2, 3, 4], costs: [150, 350, 700] },
  cannonCooldown: {
    currency: 'xp',
    values: [CANNON.cooldown, 0.85, 0.7, 0.55],
    costs: [100, 250, 500],
  },
  blastCooldown: { currency: 'xp', values: [BLAST.cooldown, 8.5, 7, 5.5], costs: [120, 300, 600] },
  blastRadius: { currency: 'xp', values: [BLAST.radius, 320, 390, 470], costs: [120, 300, 600] },
  tower: { currency: 'gold', values: [TOWER.health, 150, 220], costs: [200, 500] },
}

export interface Progress {
  xp: number
  gold: number
  levels: Record<UpgradeId, number>
}

export interface Save {
  normal: Progress
  /** A throwaway copy used while dev mode is on, so testing never touches `normal`. */
  dev: Progress | null
}

export const DEV_FUNDS = 10000
const STORAGE_KEY = 'parrashooter.save'
const UPGRADE_IDS = Object.keys(UPGRADES) as UpgradeId[]

function freshProgress(): Progress {
  return {
    xp: 0,
    gold: 0,
    levels: { cannonDamage: 0, cannonCooldown: 0, blastCooldown: 0, blastRadius: 0, tower: 0 },
  }
}

export const freshSave = (): Save => ({ normal: freshProgress(), dev: null })

export const activeProgress = (save: Save): Progress => save.dev ?? save.normal

function withProgress(save: Save, progress: Progress): Save {
  return save.dev ? { ...save, dev: progress } : { ...save, normal: progress }
}

/** Price of the next level, or null when the upgrade is maxed out. */
export function nextCost(progress: Progress, id: UpgradeId): number | null {
  return UPGRADES[id].costs[progress.levels[id]] ?? null
}

/** Returns the save unchanged when the upgrade is maxed out or too expensive. */
export function buy(save: Save, id: UpgradeId): Save {
  const progress = activeProgress(save)
  const { currency } = UPGRADES[id]
  const cost = nextCost(progress, id)
  if (cost === null || progress[currency] < cost) return save

  return withProgress(save, {
    ...progress,
    [currency]: progress[currency] - cost,
    levels: { ...progress.levels, [id]: progress.levels[id] + 1 },
  })
}

export function addRewards(save: Save, xp: number, gold: number): Save {
  const progress = activeProgress(save)
  return withProgress(save, { ...progress, xp: progress.xp + xp, gold: progress.gold + gold })
}

const devWallet = (progress: Progress): Progress => ({
  ...progress,
  xp: DEV_FUNDS,
  gold: DEV_FUNDS,
})

export function setDevMode(save: Save, on: boolean): Save {
  if (on === (save.dev !== null)) return save
  return { ...save, dev: on ? devWallet(save.normal) : null }
}

export function resetSave(save: Save): Save {
  const fresh = freshSave()
  return save.dev ? setDevMode(fresh, true) : fresh
}

export function loadoutFrom({ levels }: Progress): Loadout {
  const value = (id: UpgradeId) => UPGRADES[id].values[levels[id]]
  return {
    towerLevel: levels.tower + 1,
    towerHealth: value('tower'),
    cannonDamage: value('cannonDamage'),
    cannonCooldown: value('cannonCooldown'),
    blastCooldown: value('blastCooldown'),
    blastRadius: value('blastRadius'),
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** A whole number from 0 up to `max`; anything else becomes 0. */
const count = (value: unknown, max = Number.MAX_SAFE_INTEGER) =>
  typeof value === 'number' && value > 0 ? Math.min(Math.floor(value), max) : 0

function parseProgress(value: unknown): Progress | null {
  if (!isRecord(value)) return null
  const stored = isRecord(value.levels) ? value.levels : {}
  const progress = freshProgress()
  for (const id of UPGRADE_IDS) {
    progress.levels[id] = count(stored[id], UPGRADES[id].values.length - 1)
  }
  return { ...progress, xp: count(value.xp), gold: count(value.gold) }
}

/** Reads a stored save, falling back to a fresh one for anything unreadable. */
export function parseSave(raw: string | null): Save {
  try {
    const value: unknown = JSON.parse(raw ?? 'null')
    const normal = isRecord(value) ? parseProgress(value.normal) : null
    if (!isRecord(value) || !normal) return freshSave()
    return { normal, dev: parseProgress(value.dev) }
  } catch {
    return freshSave()
  }
}

// Storage can be unavailable (private browsing, blocked cookies); the game still runs.
export function loadSave(): Save {
  try {
    return parseSave(window.localStorage.getItem(STORAGE_KEY))
  } catch (error) {
    console.warn('Could not load saved progress', error)
    return freshSave()
  }
}

export function storeSave(save: Save) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save))
  } catch (error) {
    console.warn('Could not save progress', error)
  }
}
