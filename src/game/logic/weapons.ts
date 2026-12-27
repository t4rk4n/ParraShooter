import { CANNON_PIVOT_Y, TOWER_X, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { CANNON, PLANES, SHIELD_PADDING, TOWER, TROOPER } from './config'
import { rewardTrooper } from './enemies'
import type { Input, Plane, Shell, World } from './types'

/** Longest distance a shell moves between hit checks, so it cannot skip a target. */
const HIT_CHECK_SPACING = 6

function burst(world: World, x: number, y: number, radius: number) {
  world.effects.push({ kind: 'burst', x, y, radius, age: 0, duration: 0.35 })
}

function fireCannon(world: World) {
  const cos = Math.cos(world.angle)
  const sin = Math.sin(world.angle)
  world.shells.push({
    x: TOWER_X + cos * TOWER.muzzleLength,
    y: CANNON_PIVOT_Y + sin * TOWER.muzzleLength,
    vx: cos * CANNON.shellSpeed,
    vy: sin * CANNON.shellSpeed,
  })
  world.cooldowns.cannon = world.loadout.cannonCooldown
}

function fireBlast(world: World) {
  world.troopers = world.troopers.filter((trooper) => {
    const distance = Math.hypot(trooper.x - TOWER_X, trooper.y - CANNON_PIVOT_Y)
    if (distance > world.loadout.blastRadius) return true
    rewardTrooper(world)
    burst(world, trooper.x, trooper.y + TROOPER.bodyOffsetY, 24)
    return false
  })
  world.effects.push({
    kind: 'ring',
    x: TOWER_X,
    y: CANNON_PIVOT_Y,
    radius: world.loadout.blastRadius,
    age: 0,
    duration: 0.5,
  })
  world.cooldowns.blast = world.loadout.blastCooldown
}

export function updateWeapons(world: World, input: Input, dt: number) {
  const { cooldowns } = world
  cooldowns.cannon = Math.max(0, cooldowns.cannon - dt)
  cooldowns.blast = Math.max(0, cooldowns.blast - dt)

  if (input.slots.has(1) && cooldowns.cannon === 0) fireCannon(world)
  if (input.slots.has(2) && cooldowns.blast === 0) fireBlast(world)
}

/** Whether a shell at this point touches the plane, or its shield while raised. */
function touchesPlane(plane: Plane, x: number, y: number): boolean {
  const { halfWidth, halfHeight } = PLANES[plane.kind]
  const dx = Math.abs(plane.x - x)
  const dy = Math.abs(plane.y - y)

  if (!plane.shielded) {
    return dx <= halfWidth + CANNON.shellRadius && dy <= halfHeight + CANNON.shellRadius
  }
  return Math.hypot(dx / (halfWidth + SHIELD_PADDING.x), dy / (halfHeight + SHIELD_PADDING.y)) <= 1
}

/** Applies a hit at the shell's position. Returns true if the shell was used up. */
function hitSomething(world: World, shell: Shell): boolean {
  const { x, y } = shell

  const plane = world.planes.find((p) => touchesPlane(p, x, y))
  if (plane) {
    if (plane.shielded) {
      world.effects.push({ kind: 'shield', x, y, radius: 34, age: 0, duration: 0.3 })
      return true
    }
    plane.hp -= world.loadout.cannonDamage
    burst(world, x, y, 20)
    if (plane.hp <= 0) {
      world.planes = world.planes.filter((p) => p !== plane)
      world.xp += PLANES[plane.kind].xp
      world.gold += PLANES[plane.kind].gold
      burst(world, plane.x, plane.y, 80)
    }
    return true
  }

  for (const trooper of world.troopers) {
    const bodyDistance = Math.hypot(trooper.x - x, trooper.y + TROOPER.bodyOffsetY - y)
    if (bodyDistance <= TROOPER.bodyRadius + CANNON.shellRadius) {
      world.troopers = world.troopers.filter((t) => t !== trooper)
      rewardTrooper(world)
      burst(world, x, y, 24)
      return true
    }

    const hitsChute =
      trooper.state === 'chute' &&
      Math.abs(trooper.x - x) <= TROOPER.chuteHalfWidth &&
      Math.abs(trooper.y + TROOPER.chuteOffsetY - y) <= TROOPER.chuteHalfHeight
    if (hitsChute) {
      trooper.state = 'falling'
      burst(world, x, y, 18)
      return true
    }
  }

  return false
}

/** Moves a shell. Returns false once it hit something or left the screen. */
function updateShell(world: World, shell: Shell, dt: number): boolean {
  const checks = Math.max(1, Math.ceil((CANNON.shellSpeed * dt) / HIT_CHECK_SPACING))
  for (let i = 0; i < checks; i++) {
    shell.x += (shell.vx * dt) / checks
    shell.y += (shell.vy * dt) / checks
    if (hitSomething(world, shell)) return false
  }
  return shell.x > 0 && shell.x < WORLD_WIDTH && shell.y > 0 && shell.y < WORLD_HEIGHT
}

export function updateShells(world: World, dt: number) {
  world.shells = world.shells.filter((shell) => updateShell(world, shell, dt))
}
