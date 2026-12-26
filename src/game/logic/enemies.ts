import { CANNON_PIVOT_Y, GROUND_Y, TOWER_X, WORLD_WIDTH } from '../constants'
import { LEVEL_1, PLANE, TOWER, TROOPER } from './config'
import type { Plane, Trooper, World } from './types'

const GROUND_POSITION = GROUND_Y - TROOPER.feet

export function rewardTrooper(world: World) {
  world.xp += TROOPER.xp
  world.gold += TROOPER.gold
}

/**
 * Picks `count` drop positions on one side of the tower. Each gets its own slice
 * of the side, so two parachutes never open on top of each other.
 */
function pickDrops(random: () => number, side: 'left' | 'right', count: number): number[] {
  const width = TOWER_X - LEVEL_1.dropClearance - LEVEL_1.dropEdge
  const slice = width / count

  return Array.from({ length: count }, (_, index) => {
    const jitter = random() * (slice - TROOPER.chuteHalfWidth * 2)
    const fromEdge = LEVEL_1.dropEdge + index * slice + jitter
    return side === 'left' ? fromEdge : WORLD_WIDTH - fromEdge
  })
}

function createPlane(world: World): Plane {
  const { random } = world
  const direction = random() < 0.5 ? 1 : -1
  const [entry, exit] =
    direction === 1 ? (['left', 'right'] as const) : (['right', 'left'] as const)
  const drops = [
    ...pickDrops(random, entry, PLANE.dropsOnEntry),
    ...pickDrops(random, exit, PLANE.dropsOnExit),
  ]

  return {
    id: world.nextId++,
    x: direction === 1 ? -PLANE.margin : WORLD_WIDTH + PLANE.margin,
    y: PLANE.minY + random() * (PLANE.maxY - PLANE.minY),
    direction,
    hp: PLANE.hp,
    drops: drops.sort((a, b) => (a - b) * direction),
  }
}

export function spawnPlanes(world: World, dt: number) {
  if (world.planesSpawned >= LEVEL_1.planes) return
  world.spawnTimer -= dt
  if (world.spawnTimer > 0) return

  world.planes.push(createPlane(world))
  world.planesSpawned++
  world.spawnTimer = LEVEL_1.planeInterval
}

export function updatePlanes(world: World, dt: number) {
  for (const plane of world.planes) {
    plane.x += plane.direction * PLANE.speed * dt

    while (plane.drops.length > 0 && (plane.x - plane.drops[0]) * plane.direction >= 0) {
      world.troopers.push({
        id: world.nextId++,
        x: plane.drops[0],
        y: plane.y + 30,
        state: 'chute',
        fallSpeed: TROOPER.chuteSpeed,
        shotTimer: TROOPER.shotInterval,
      })
      plane.drops.shift()
    }
  }

  world.planes = world.planes.filter(
    (plane) => plane.x >= -PLANE.margin - 10 && plane.x <= WORLD_WIDTH + PLANE.margin + 10,
  )
}

function shootTower(world: World, trooper: Trooper) {
  world.health = Math.max(0, world.health - TROOPER.damage)
  world.effects.push({
    kind: 'tracer',
    x: trooper.x,
    y: trooper.y + 6,
    toX: TOWER_X + Math.sign(trooper.x - TOWER_X) * 46,
    toY: CANNON_PIVOT_Y + TOWER.muzzleLength,
    age: 0,
    duration: 0.15,
  })
}

/** Moves one trooper. Returns false when the trooper died in this step. */
function updateTrooper(world: World, trooper: Trooper, dt: number): boolean {
  switch (trooper.state) {
    case 'chute':
      trooper.y += TROOPER.chuteSpeed * dt
      if (trooper.y >= GROUND_POSITION) {
        trooper.y = GROUND_POSITION
        trooper.state = 'walking'
      }
      return true

    case 'falling':
      trooper.fallSpeed += TROOPER.gravity * dt
      trooper.y += trooper.fallSpeed * dt
      if (trooper.y < GROUND_POSITION) return true
      rewardTrooper(world)
      world.effects.push({
        kind: 'burst',
        x: trooper.x,
        y: GROUND_Y,
        radius: 26,
        age: 0,
        duration: 0.4,
      })
      return false

    case 'walking': {
      const distance = Math.abs(TOWER_X - trooper.x)
      const stride = TROOPER.walkSpeed * dt
      if (distance - stride > TROOPER.range) {
        trooper.x += Math.sign(TOWER_X - trooper.x) * stride
      } else {
        trooper.state = 'shooting'
      }
      return true
    }

    case 'shooting':
      trooper.shotTimer -= dt
      if (trooper.shotTimer <= 0) {
        shootTower(world, trooper)
        trooper.shotTimer = TROOPER.shotInterval
      }
      return true
  }
}

export function updateTroopers(world: World, dt: number) {
  world.troopers = world.troopers.filter((trooper) => updateTrooper(world, trooper, dt))
}
