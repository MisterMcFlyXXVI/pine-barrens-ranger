/**
 * The tide, as one shared number, so the map runtime can flood tidal ground
 * without knowing about the game (engine/tide.ts keeps it current).
 *
 *   level: -1 dead low ... 0 half tide ... +1 dead high
 *
 * T.FLAT (tidal flats, mud channels, tide pools) is dry below FLAT_DRY and under water above it.
 * T.BAR (sandbars out in the bay) only shows near low water, below BAR_DRY.
 */
export const TIDE = { level: 1 };
export const FLAT_DRY = 0.25;
export const BAR_DRY = -0.35;
