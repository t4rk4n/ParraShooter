import { describe, expect, it } from 'vitest'
import { CANNON_PIVOT_Y, GROUND_Y, TOWER_X } from '../constants'
import { LEVEL_1, PLANES, TOWER, TROOPER } from './config'
import type { Input, Plane, Trooper, World } from './types'
import { createWorld, step } from './world'

const FRAME = 1 / 60

/** A world where no planes arrive on their own. */
function quietWorld(): World {
  const world = createWorld(() => 0.5)
  world.spawnTimer = Number.POSITIVE_INFINITY
  return world
}

function input(overrides: Partial<Input> = {}): Input {
  return { aim: null, slots: new Set(), ...overrides }
}

const fire = (slot: number) => input({ slots: new Set([slot]) })

function run(world: World, seconds: number, held: Input = input()) {
  for (let elapsed = 0; elapsed < seconds; elapsed += FRAME) step(world, held, FRAME)
}

function trooper(overrides: Partial<Trooper> = {}): Trooper {
  return { id: 1, x: 200, y: 200, state: 'chute', fallSpeed: 0, shotTimer: 1, ...overrides }
}

function plane(overrides: Partial<Plane> = {}): Plane {
  return {
    id: 2,
    kind: 'light',
    shielded: false,
    x: TOWER_X,
    y: 120,
    direction: 1,
    hp: PLANES.light.hp,
    drops: [],
    ...overrides,
  }
}

describe('aiming', () => {
  it('points the cannon at the mouse', () => {
    const world = quietWorld()

    step(world, input({ aim: { x: TOWER_X + 100, y: CANNON_PIVOT_Y - 100 } }), FRAME)
    expect(world.angle).toBeCloseTo(-Math.PI / 4)

    step(world, input({ aim: { x: TOWER_X - 100, y: CANNON_PIVOT_Y - 100 } }), FRAME)
    expect(world.angle).toBeCloseTo((-3 * Math.PI) / 4)
  })

  it('stays horizontal when the mouse is below the cannon', () => {
    const world = quietWorld()

    step(world, input({ aim: { x: TOWER_X - 200, y: GROUND_Y } }), FRAME)
    expect(world.angle).toBe(-Math.PI)

    step(world, input({ aim: { x: TOWER_X + 200, y: GROUND_Y } }), FRAME)
    expect(world.angle).toBe(0)
  })

  it('keeps its angle until the mouse has moved', () => {
    const world = quietWorld()

    step(world, input(), FRAME)

    expect(world.angle).toBe(-Math.PI / 2)
  })
})

describe('cannon', () => {
  it('fires at most once per second', () => {
    const world = quietWorld()

    step(world, fire(1), FRAME)
    step(world, fire(1), FRAME)
    expect(world.shells).toHaveLength(1)

    // The first shell has left the screen by now; the cannon is still reloading.
    run(world, 0.9)
    step(world, fire(1), FRAME)
    expect(world.shells).toHaveLength(0)

    run(world, 0.1)
    step(world, fire(1), FRAME)
    expect(world.shells).toHaveLength(1)
  })

  it('kills a paratrooper with one body hit and rewards XP and gold', () => {
    const world = quietWorld()
    world.angle = -Math.PI / 2
    world.troopers.push(trooper({ x: TOWER_X, y: 200 }))

    step(world, fire(1), FRAME)
    run(world, 0.6)

    expect(world.troopers).toHaveLength(0)
    expect(world.xp).toBe(TROOPER.xp)
    expect(world.gold).toBe(TROOPER.gold)
  })

  it('drops a paratrooper to the ground when the parachute is hit', () => {
    const world = quietWorld()
    world.angle = -Math.PI / 2
    // Off to the side so the shell clips the canopy and misses the body.
    world.troopers.push(trooper({ x: TOWER_X + 24, y: 200 }))

    step(world, fire(1), FRAME)
    run(world, 0.4)
    expect(world.troopers[0]?.state).toBe('falling')

    run(world, 3)
    expect(world.troopers).toHaveLength(0)
    expect(world.xp).toBe(TROOPER.xp)
  })

  it('needs three hits to destroy a plane', () => {
    const world = quietWorld()
    world.angle = -Math.PI / 2
    const target = plane()
    world.planes.push(target)

    for (let shot = 1; shot <= 3; shot++) {
      world.cooldowns.cannon = 0
      step(world, fire(1), FRAME)
      for (let i = 0; i < 40; i++) {
        target.x = TOWER_X
        step(world, input(), FRAME)
      }
      expect(world.planes).toHaveLength(shot < 3 ? 1 : 0)
    }

    expect(world.xp).toBe(PLANES.light.xp)
    expect(world.gold).toBe(PLANES.light.gold)
  })
})

describe('blast', () => {
  it('kills enemies around the tower but not far away ones', () => {
    const world = quietWorld()
    world.troopers.push(
      trooper({ id: 1, x: TOWER_X - 120, y: GROUND_Y - 28, state: 'shooting' }),
      trooper({ id: 2, x: 60, y: GROUND_Y - 28, state: 'walking' }),
    )

    step(world, fire(2), FRAME)

    expect(world.troopers.map((t) => t.id)).toEqual([2])
    expect(world.xp).toBe(TROOPER.xp)
  })

  it('has a ten second cooldown', () => {
    const world = quietWorld()

    step(world, fire(2), FRAME)
    run(world, 9)
    world.troopers.push(trooper({ x: TOWER_X - 120, y: GROUND_Y - 28, state: 'shooting' }))
    step(world, fire(2), FRAME)
    expect(world.troopers).toHaveLength(1)

    run(world, 1.1)
    step(world, fire(2), FRAME)
    expect(world.troopers).toHaveLength(0)
  })
})

describe('enemies', () => {
  it('brings in planes from the side chosen at random', () => {
    const fromLeft = createWorld(() => 0.1)
    const fromRight = createWorld(() => 0.9)

    run(fromLeft, LEVEL_1.firstPlaneDelay + 0.1)
    run(fromRight, LEVEL_1.firstPlaneDelay + 0.1)

    expect(fromLeft.planes[0]?.direction).toBe(1)
    expect(fromRight.planes[0]?.direction).toBe(-1)
  })

  it.each([
    ['left', 0.1],
    ['right', 0.9],
  ])('drops two on the entry side and one on the exit side, coming from the %s', (_, roll) => {
    const world = createWorld(() => roll)

    run(world, LEVEL_1.firstPlaneDelay + 0.1)

    const { drops, direction } = world.planes[0]
    // Negative is the half the plane enters from, positive the half it leaves by.
    const sides = drops.map((x) => Math.sign((x - TOWER_X) * direction))
    expect(sides).toEqual([-1, -1, 1])
    expect(Math.abs(drops[1] - drops[0])).toBeGreaterThanOrEqual(TROOPER.chuteHalfWidth * 2)
  })

  it('drops a paratrooper when a plane passes a drop point', () => {
    const world = quietWorld()
    world.planes.push(plane({ x: 190, drops: [200] }))

    run(world, 0.2)

    expect(world.troopers).toHaveLength(1)
    expect(world.planes[0]?.drops).toEqual([])
  })

  it('lands, walks to the tower and damages it', () => {
    const world = quietWorld()
    world.troopers.push(trooper({ x: TOWER_X - 220, y: GROUND_Y - 40 }))

    run(world, 6)

    expect(world.troopers[0]?.state).toBe('shooting')
    expect(world.health).toBeLessThan(TOWER.health)
  })
})

describe('carrier', () => {
  /** Spawns the third plane of the level, which is the first carrier. */
  function carrierWorld(roll: number) {
    const world = createWorld(() => roll)
    world.planesSpawned = 2
    world.spawnTimer = 0
    step(world, input(), FRAME)
    return world
  }

  it('arrives shielded, and is bigger and slower than the dropship', () => {
    const [carrier] = carrierWorld(0.1).planes

    expect(carrier.kind).toBe('heavy')
    expect(carrier.shielded).toBe(true)
    expect(PLANES.heavy.speed).toBeLessThan(PLANES.light.speed)
    expect(PLANES.heavy.halfWidth).toBeGreaterThan(PLANES.light.halfWidth)
  })

  it.each([
    [0, 4],
    [0.5, 5],
    [0.999, 6],
  ])('carries a random load of four to six (roll %s)', (roll, count) => {
    expect(carrierWorld(roll).planes[0].drops).toHaveLength(count)
  })

  it('takes no damage while its shield is up', () => {
    const world = quietWorld()
    const carrier = plane({ kind: 'heavy', hp: PLANES.heavy.hp, shielded: true })
    world.planes.push(carrier)

    step(world, fire(1), FRAME)
    for (let i = 0; i < 40; i++) {
      carrier.x = TOWER_X
      step(world, input(), FRAME)
    }

    expect(carrier.hp).toBe(PLANES.heavy.hp)
    expect(world.shells).toHaveLength(0)
  })

  it('lowers its shield at the first drop and can then be shot down', () => {
    const world = quietWorld()
    const carrier = plane({ kind: 'heavy', hp: 1, shielded: true, x: 190, drops: [200] })
    world.planes.push(carrier)

    run(world, 0.2)
    expect(carrier.shielded).toBe(false)

    step(world, fire(1), FRAME)
    for (let i = 0; i < 40; i++) {
      carrier.x = TOWER_X
      step(world, input(), FRAME)
    }

    expect(world.planes).toHaveLength(0)
    expect(world.xp).toBe(PLANES.heavy.xp)
    expect(world.gold).toBe(PLANES.heavy.gold)
  })
})

describe('loadout', () => {
  const upgraded = {
    towerLevel: 3,
    towerHealth: 220,
    cannonDamage: 3,
    cannonCooldown: 0.5,
    blastCooldown: 4,
    blastRadius: 800,
  }

  it('gives the upgraded tower its health', () => {
    expect(createWorld(() => 0.5, upgraded).health).toBe(220)
  })

  it('applies cannon damage and cooldown', () => {
    const world = createWorld(() => 0.5, upgraded)
    world.spawnTimer = Number.POSITIVE_INFINITY
    const target = plane()
    world.planes.push(target)

    step(world, fire(1), FRAME)
    expect(world.cooldowns.cannon).toBe(0.5)
    for (let i = 0; i < 40; i++) {
      target.x = TOWER_X
      step(world, input(), FRAME)
    }

    expect(world.planes).toHaveLength(0)
  })

  it('applies blast radius and cooldown', () => {
    const world = createWorld(() => 0.5, upgraded)
    world.spawnTimer = Number.POSITIVE_INFINITY
    world.troopers.push(trooper({ x: 60, y: GROUND_Y - 28, state: 'walking' }))

    step(world, fire(2), FRAME)

    expect(world.troopers).toHaveLength(0)
    expect(world.cooldowns.blast).toBe(4)
  })
})

describe('level end', () => {
  it('is lost when the tower has no health left', () => {
    const world = quietWorld()
    world.health = 1
    world.troopers.push(
      trooper({ x: TOWER_X - 100, y: GROUND_Y - 28, state: 'shooting', shotTimer: 0 }),
    )

    step(world, input(), FRAME)

    expect(world.status).toBe('lost')
    expect(world.health).toBe(0)
  })

  it('is won when every plane has come and no enemy is left', () => {
    const world = createWorld(() => 0.5)
    world.planesSpawned = LEVEL_1.planes.length

    step(world, input(), FRAME)

    expect(world.status).toBe('won')
  })
})
