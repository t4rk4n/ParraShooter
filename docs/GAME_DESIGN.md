# ParraShooter — game design

A 2D browser game with a half-3D look, in the tower defence family. The tone is dark: night sky, burnt horizon, and a world that feels large around a small tower.

Art style: original, futuristic military pixel art with a fine grain, in a neon war-zone city (mood reference: Warped City). Energy shots: cyan for the tower, red for the enemy.

## First levels

- The tower is fixed to the ground in the middle of the screen.
- The cannon points at the mouse. It never dips below horizontal.
- `1`–`4` fire weapons.
- `Esc` opens the pause menu (resume, restart, main menu).
- At most four weapons can be equipped at a time.
- The cannon shows a short aim line that fades out.

## Weapons at the start

| Slot | Weapon | Cooldown | Behaviour |
| ---- | ------ | -------- | --------- |
| 1 | Cannon | about 1 s | Cannot aim into the ground. |
| 2 | Blast | about 10 s | Kills all enemies around the tower. |

## Enemies

- A plane enters from the left or right (random) and drops paratroopers.
- A paratrooper who lands walks to the tower and shoots at it.
- One cannon hit kills a paratrooper. Hitting the parachute instead makes them fall to the ground.
- A plane takes three cannon hits.

## Later (keep in mind, not built yet)

- Every enemy and plane gives XP and gold.
- XP and gold buy new towers, weapons and more.

## Level 1 as built

- Tower health 100. Each enemy shot takes 4.
- 5 planes, 9 seconds apart, each dropping 3 paratroopers: two on the side it comes from, one on the far side before it leaves.
- Cleared when every plane has come and no enemy is left. Lost at 0 health.
- Paratrooper: 10 XP, 5 gold. Plane: 50 XP, 30 gold.
- Tuning numbers live in `src/game/logic/config.ts`.
