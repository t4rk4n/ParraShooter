/** All tuning numbers. Distances are world pixels, times are seconds. */

export const TOWER = {
  health: 100,
  turnSpeed: 1.8,
  muzzleLength: 68,
} as const

export const CANNON = { cooldown: 1, shellSpeed: 900, shellRadius: 5 } as const

export const BLAST = { cooldown: 10, radius: 260 } as const

export const PLANE = {
  hp: 3,
  speed: 120,
  minY: 100,
  maxY: 160,
  /** How far outside the screen a plane appears and disappears. */
  margin: 100,
  halfWidth: 66,
  halfHeight: 22,
  minDrops: 3,
  maxDrops: 4,
  xp: 50,
  gold: 30,
} as const

export const TROOPER = {
  chuteSpeed: 42,
  gravity: 600,
  walkSpeed: 45,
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
  planes: 5,
  firstPlaneDelay: 1.5,
  planeInterval: 9,
  /** Troopers are never dropped closer than this to the tower's centre. */
  dropClearance: 170,
  dropEdge: 90,
} as const
