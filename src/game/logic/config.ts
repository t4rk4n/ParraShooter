/** All tuning numbers. Distances are world pixels, times are seconds. */

export const TOWER = {
  health: 100,
  muzzleLength: 68,
} as const

export const CANNON = { cooldown: 1, shellSpeed: 1150, shellRadius: 5 } as const

export const BLAST = { cooldown: 10, radius: 260 } as const

export const PLANES = {
  /** Light dropship: fast and unprotected. */
  light: {
    hp: 3,
    speed: 265,
    minY: 130,
    maxY: 220,
    /** How far outside the screen it appears and disappears. */
    margin: 100,
    halfWidth: 66,
    halfHeight: 22,
    /** Paratroopers carried; a random number in this range. */
    minDrops: 3,
    maxDrops: 3,
    dropOffsetY: 30,
    shielded: false,
    xp: 50,
    gold: 30,
  },
  /** Heavy carrier: slow and big, shielded until it starts dropping. */
  heavy: {
    hp: 6,
    speed: 135,
    minY: 155,
    maxY: 215,
    margin: 140,
    halfWidth: 112,
    halfHeight: 34,
    minDrops: 4,
    maxDrops: 6,
    dropOffsetY: 62,
    shielded: true,
    xp: 120,
    gold: 80,
  },
} as const

/** Size of the shield bubble beyond a plane's hull. */
export const SHIELD_PADDING = { x: 16, y: 22 } as const

export const TROOPER = {
  chuteSpeed: 42,
  gravity: 600,
  walkSpeed: 55,
  /** Distance from the tower's centre where a soldier stops to shoot. */
  range: 130,
  shotInterval: 1.5,
  damage: 4,
  /** Distance from the hands (the trooper's position) down to the feet. */
  feet: 28,
  bodyOffsetY: 10,
  bodyRadius: 14,
  chuteOffsetY: -44,
  chuteHalfWidth: 30,
  chuteHalfHeight: 14,
  xp: 10,
  gold: 5,
} as const

export const LEVEL_1 = {
  /** The planes of the level, in arrival order. */
  planes: ['light', 'light', 'heavy', 'light', 'heavy'],
  firstPlaneDelay: 1.5,
  planeInterval: 9,
  /** Troopers are never dropped closer than this to the tower's centre. */
  dropClearance: 210,
  dropEdge: 110,
} as const
