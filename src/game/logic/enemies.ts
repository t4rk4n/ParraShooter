import { CANNON_PIVOT_Y, GROUND_Y, TOWER_X, WORLD_WIDTH } from '../constants'
import { LEVEL_1, PLANES, TOWER, TROOPER } from './config'
import type { Plane, PlaneKind, Trooper, World } from './types'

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

function createPlane(world: World, kind: PlaneKind): Plane {
  const { random } = world
  const spec = PLANES[kind]
  const direction = random() < 0.5 ? 1 : -1
  const [entry, exit] =
    direction === 1 ? (['left', 'right'] as const) : (['right', 'left'] as const)
  const count = spec.minDrops + Math.floor(random() * (spec.maxDrops - spec.minDrops + 1))
  // Most of the load goes on the side the plane comes from.
  const onExit = Math.floor(count / 2)
  const drops = [
    ...pickDrops(random, entry, count - onExit),
    ...pickDrops(random, exit, onExit),
  ]

  return {
    id: world.nextId++,
    kind,
    shielded: spec.shielded,
    x: direction === 1 ? -spec.margin : WORLD_WIDTH + spec.margin,
    y: spec.minY + random() * (spec.maxY - spec.minY),
    direction,
    hp: spec.hp,
    drops: drops.sort((a, b) => (a - b) * direction),
  }
}

export function spawnPlanes(world: World, dt: number) {
  if (world.planesSpawned >= LEVEL_1.planes.length) return
  world.spawnTimer -= dt
  if (world.spawnTimer > 0) return

  world.planes.push(createPlane(world, LEVEL_1.planes[world.planesSpawned]))
  world.planesSpawned++
  world.spawnTimer = LEVEL_1.planeInterval
}

export function updatePlanes(world: World, dt: number) {
  for (const plane of world.planes) {
    const spec = PLANES[plane.kind]
    plane.x += plane.direction * spec.speed * dt

    while (plane.drops.length > 0 && (plane.x - plane.drops[0]) * plane.direction >= 0) {
      world.troopers.push({
        id: world.nextId++,
        x: plane.drops[0],
        y: plane.y + spec.dropOffsetY,
        state: 'chute',
        fallSpeed: TROOPER.chuteSpeed,
        shotTimer: TROOPER.shotInterval,
      })
      plane.drops.shift()
      plane.shielded = false
    }
  }

  world.planes = world.planes.filter((plane) => {
    const reach = PLANES[plane.kind].margin + 10
    return plane.x >= -reach && plane.x <= WORLD_WIDTH + reach
  })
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
    duration: 0.2,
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
