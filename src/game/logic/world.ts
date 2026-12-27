import { updateAim } from './aim'
import { BLAST, CANNON, LEVEL_1, TOWER } from './config'
import { spawnPlanes, updatePlanes, updateTroopers } from './enemies'
import type { Input, Loadout, World } from './types'
import { updateShells, updateWeapons } from './weapons'

export const BASE_LOADOUT: Loadout = {
  towerLevel: 1,
  towerHealth: TOWER.health,
  cannonDamage: 1,
  cannonCooldown: CANNON.cooldown,
  blastCooldown: BLAST.cooldown,
  blastRadius: BLAST.radius,
}

export function createWorld(
  random: () => number = Math.random,
  loadout: Loadout = BASE_LOADOUT,
): World {
  return {
    loadout,
    status: 'playing',
    time: 0,
    angle: -Math.PI / 2,
    health: loadout.towerHealth,
    xp: 0,
    gold: 0,
    cooldowns: { cannon: 0, blast: 0 },
    planes: [],
    troopers: [],
    shells: [],
    effects: [],
    planesSpawned: 0,
    spawnTimer: LEVEL_1.firstPlaneDelay,
    nextId: 1,
    random,
  }
}

function updateEffects(world: World, dt: number) {
  for (const effect of world.effects) effect.age += dt
  world.effects = world.effects.filter((effect) => effect.age < effect.duration)
}

/** Advances the game by `dt` seconds. The world is mutated in place. */
export function step(world: World, input: Input, dt: number) {
  world.time += dt
  updateEffects(world, dt)
  if (world.status !== 'playing') return

  updateAim(world, input)
  updateWeapons(world, input, dt)
  spawnPlanes(world, dt)
  updatePlanes(world, dt)
  updateTroopers(world, dt)
  updateShells(world, dt)

  const cleared =
    world.planesSpawned >= LEVEL_1.planes.length &&
    world.planes.length === 0 &&
    world.troopers.length === 0
  if (world.health <= 0) world.status = 'lost'
  else if (cleared) world.status = 'won'
}
