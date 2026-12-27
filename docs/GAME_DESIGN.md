# ParraShooter — game design

A 2D browser game with a half-3D look, in the tower defence family. The tone is dark: night sky, burnt horizon, and a world that feels large around a small tower.

Art style: original, futuristic military pixel art with a fine grain, in a neon war-zone city (mood reference: Warped City). Energy shots: cyan for the tower, red for the enemy.

## First levels

- The tower is fixed to the ground in the middle of the screen.
- The cannon points at the mouse. It never dips below horizontal. The pointer is a single dim pixel.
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
- A light dropship takes three cannon hits.
- A heavy carrier is bigger and slower, carries 4 to 6 paratroopers and takes six hits. Its shield stops all shots until its first drop, when the shield lowers and stays down.

## Later (keep in mind, not built yet)

- Every enemy and plane gives XP and gold.
- XP and gold buy new towers, weapons and more.

## Upgrades

Rewards are banked when a level ends, won or lost, and saved in the browser. Leaving or restarting mid-level discards them.

| Upgrade | Paid with | Levels | Costs |
| ------- | --------- | ------ | ----- |
| Cannon damage | XP | 1, 2, 3, 4 | 150, 350, 700 |
| Cannon cooldown (s) | XP | 1, 0.85, 0.7, 0.55 | 100, 250, 500 |
| Blast cooldown (s) | XP | 10, 8.5, 7, 5.5 | 120, 300, 600 |
| Blast radius | XP | 260, 320, 390, 470 | 120, 300, 600 |
| Tower health (and look) | gold | 100, 150, 220 | 200, 500 |

Testing tools on the start screen: dev mode lends 10000 XP and gold on a separate save (switching it off restores the real one), and reset clears all progress.

## Level 1 as built

- Tower health 100. Each enemy shot takes 4.
- 5 planes, 9 seconds apart: dropship, dropship, carrier, dropship, carrier. A dropship carries 3 paratroopers. Each plane drops more on the side it comes from than on the far side.
- Cleared when every plane has come and no enemy is left. Lost at 0 health.
- Paratrooper: 10 XP, 5 gold. Dropship: 50 XP, 30 gold. Carrier: 120 XP, 80 gold.
- Tuning numbers live in `src/game/logic/config.ts`.
