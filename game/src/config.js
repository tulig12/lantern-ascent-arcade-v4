// Lantern Ascent v4 — tuning and world constants.
// One clear job: every number the game balances on lives here, so a reader
// can see the whole difficulty curve without opening the simulation.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The lantern's home column: it hovers near the lower third and the sky
// scrolls past it as it climbs.
export const LANTERN_HOME_Y = 470;
export const LANTERN_RADIUS = 26;
export const LANTERN_MIN_X = 60;
export const LANTERN_MAX_X = VIEW_W - 60;
export const LANTERN_MIN_Y = 90;
export const LANTERN_MAX_Y = 640;

// Steering feel: brisk sideways, gentle vertical nudges.
export const STEER_X = 340;
export const STEER_Y = 230;
export const MOUSE_LEAN = 0.12;
export const DRIFT_X = 26;

// The sky itself: how fast the town slides by, and how the night deepens.
export const BASE_CLIMB = 46;
export const UPDRAFT_CLIMB = 150;
export const CLIMB_PER_WAVE = 9;
export const WIND_PER_WAVE = 14;

// A wave ends when the flame's ring fills: this many fireflies per wave.
export const FIREFLIES_PER_WAVE = 9;
export const FIREFLY_BASE_POINTS = 10;
export const UPDRAFT_DOUBLE = 2;
export const COMBO_STEP = 4;
export const COMBO_MAX = 5;

// Flare: a bright burst that scatters nearby crows. Cooldown in seconds.
export const FLARE_RADIUS = 150;
export const FLARE_COOLDOWN = 3.0;
export const FLARE_SCATTER = 260;

// Lives and the golden shield a fresh lantern rises with.
export const START_LANTERNS = 3;
export const RESPAWN_SHIELD = 2.5;
export const HIT_FLASH = 0.55;

// Spawning: ribbons of fireflies, ragged lines of crows, heavy clouds.
export const FIREFLY_RIBBON = 5;
export const FIREFLY_SPAWN_EVERY = 1.15;
export const CROW_LINE = 3;
export const CROW_SPAWN_EVERY = 2.6;
export const CLOUD_SPAWN_EVERY = 4.2;
export const UPDRAFT_SPAWN_EVERY = 5.0;
export const FIREFLY_RADIUS = 11;
export const CROW_RADIUS = 24;
export const CLOUD_W = 190;
export const CLOUD_H = 64;

// Wave names the banner speaks when the night turns.
export const WAVE_NAMES = [
  'the festival wakes',
  'the wind rises',
  'the crows gather',
  'the storm leans in',
  'the dark deepens',
  'the sky holds its breath',
  'the last light climbs',
];

// How long the wave banner lingers, and how long a lost lantern spills light.
export const BANNER_TIME = 2.6;
export const TEAR_TIME = 0.9;
