/**
 * Logical world size. The canvas is scaled to fit the window, so a larger world
 * makes everything in it look smaller.
 */
export const WORLD_WIDTH = 1600
export const WORLD_HEIGHT = 900

/** Where the front edge of the battlefield sits; the tower stands on this line. */
export const GROUND_Y = 762

export const TOWER_X = WORLD_WIDTH / 2
/** Height of the cannon's rotation point. */
export const CANNON_PIVOT_Y = GROUND_Y - 128
