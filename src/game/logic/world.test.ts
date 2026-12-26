import { describe, expect, it } from 'vitest'
import { GROUND_Y, TOWER_X } from '../constants'
import { LEVEL_1, PLANE, TOWER, TROOPER } from './config'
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
  return { left: false, right: false, up: false, down: false, slots: new Set(), ...overrides }
}

const fire = (slot: number) => input({ slots: new Set([slot]) })

function run(world: World, seconds: number, held: Input = input()) {
  for (let elapsed = 0; elapsed < seconds; elapsed += FRAME) step(world, held, FRAME)
}

function trooper(overrides: Partial<Trooper> = {}): Trooper {
  return { id: 1, x: 200, y: 200, state: 'chute', fallSpeed: 0, shotTimer: 1, ...overrides }
}

function plane(overrides: Partial<Plane> = {}): Plane {
  return { id: 2, x: TOWER_X, y: 120, direction: 1, hp: PLANE.hp, drops: [], ...overrides }
}

describe('aiming', () => {
  it('turns left with A and right with D', () => {
    const world = quietWorld()
    const start = world.angle

    run(world, 0.2, input({ left: true }))
    expect(world.angle).toBeLessThan(start)

    run(world, 0.4, input({ right: true }))
    expect(world.angle).toBeGreaterThan(start)
  })

  it('never aims below horizontal', () => {
    const world = quietWorld()

    run(world, 5, input({ left: true }))
    expect(world.angle).toBe(-Math.PI)

    run(world, 5, input({ right: true }))
    expect(world.angle).toBe(0)
  })

  it('raises toward straight up with W and lowers toward the leaning side with S', () => {
    const world = quietWorld()
    world.angle = -0.5

    run(world, 3, input({ up: true }))
    expect(world.angle).toBeCloseTo(-Math.PI / 2)

    world.angle = -2.5
    run(world, 3, input({ down: true }))
    expect(world.angle).toBe(-Math.PI)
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

    expect(world.xp).toBe(PLANE.xp)
    expect(world.gold).toBe(PLANE.gold)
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
    world.planesSpawned = LEVEL_1.planes

    step(world, input(), FRAME)

    expect(world.status).toBe('won')
  })
})
