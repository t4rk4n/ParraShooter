export interface Point {
  x: number
  y: number
}

export interface Input {
  /** Mouse position in world coordinates, or null before the mouse has moved. */
  aim: Point | null
  /** Weapon slots (1-4) the player is triggering. */
  slots: ReadonlySet<number>
}

export type PlaneKind = 'light' | 'heavy'

export interface Plane {
  id: number
  kind: PlaneKind
  /** A shielded plane takes no damage. The shield lowers at its first drop. */
  shielded: boolean
  x: number
  y: number
  direction: 1 | -1
  hp: number
  /** Remaining drop positions, in the order the plane reaches them. */
  drops: number[]
}

export type TrooperState = 'chute' | 'falling' | 'walking' | 'shooting'

export interface Trooper {
  id: number
  x: number
  y: number
  state: TrooperState
  fallSpeed: number
  shotTimer: number
}

export interface Shell {
  x: number
  y: number
  vx: number
  vy: number
}

interface EffectBase {
  x: number
  y: number
  age: number
  duration: number
}

export type Effect =
  | (EffectBase & { kind: 'burst'; radius: number })
  | (EffectBase & { kind: 'ring'; radius: number })
  | (EffectBase & { kind: 'shield'; radius: number })
  | (EffectBase & { kind: 'tracer'; toX: number; toY: number })

/** The player's upgraded stats for one level attempt. */
export interface Loadout {
  towerLevel: number
  towerHealth: number
  cannonDamage: number
  cannonCooldown: number
  blastCooldown: number
  blastRadius: number
}

export type Status = 'playing' | 'won' | 'lost'

export interface World {
  loadout: Loadout
  status: Status
  time: number
  /** Cannon direction in radians: -PI is left, -PI/2 up, 0 right. */
  angle: number
  health: number
  xp: number
  gold: number
  cooldowns: { cannon: number; blast: number }
  planes: Plane[]
  troopers: Trooper[]
  shells: Shell[]
  effects: Effect[]
  planesSpawned: number
  spawnTimer: number
  nextId: number
  random: () => number
}
