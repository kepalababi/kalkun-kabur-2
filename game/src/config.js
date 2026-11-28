// Kalkun Kabur — tuning & constants. One job: every number the game
// balances on, in one place, so the loop in main.js stays readable.
export const CFG = {
  W: 1280,
  H: 720,
  GROUND_Y: 600,
  GOAL_M: 1500,
  START_LIVES: 3,

  // Turkey physics (pixels, seconds).
  TURKEY_X: 260,
  TURKEY_W: 96,
  TURKEY_H: 84,
  DUCK_H: 52,
  GRAVITY: 2500,
  JUMP_V: -920,
  COYOTE_S: 0.09,

  // World speed (px/s) and how it ramps with distance.
  SPEED0: 330,
  SPEED_PER_100M: 14,
  SPEED_MAX: 640,
  // Metres gained per pixel travelled (so 1500 m feels like a real run).
  PX_PER_M: 9,

  // Spawning.
  OBSTACLE_MIN_GAP_S: 0.85,
  OBSTACLE_MAX_GAP_S: 1.55,
  CORN_CHANCE: 0.55,
  CORN_ARC_CHANCE: 0.4,

  // The farmer chase, in pixels of gap behind the turkey.
  FARMER_GAP0: 230,
  FARMER_GAP_MAX: 260,
  STUMBLE_CLOSE: 62,
  CORN_PUSHBACK: 9,
  MILESTONE_PUSHBACK: 34,
  MILESTONE_EVERY_M: 250,
  MILESTONE_BONUS: 50,
  DANGER_GAP: 95,

  // Scoring.
  CORN_POINTS: 10,
  DIST_POINTS_PER_M: 1,

  // Obstacle sizes (w x h, feet on the ground unless noted).
  OBSTACLES: {
    oven: { w: 92, h: 150 },
    knife: { w: 54, h: 118 },
    fence: { w: 110, h: 62 },
    hay: { w: 104, h: 84 },
    sign: { w: 130, h: 150, hang: true },
  },
  CORN_R: 13,

  PALETTE: {
    skyTop: '#2e1a4e',
    skyMid: '#c65a3c',
    skyLow: '#f2a65e',
    sun: '#ffd97a',
    hillFar: '#5a3a5e',
    hillNear: '#3c2a44',
    barn: '#8e2f26',
    barnRoof: '#5e1d18',
    dirt: '#7a4a28',
    dirtDark: '#5f3719',
    grass: '#4d7a2e',
    turkeyBody: '#8a5a2b',
    turkeyBelly: '#d9a066',
    turkeyHead: '#c98a4a',
    farmerShirt: '#3f6fb5',
    farmerOveralls: '#2c4a7a',
    farmerSkin: '#e8b98a',
    corn: '#ffd23e',
    oven: '#3a3a42',
    knifeBlade: '#dfe6ee',
    hay: '#e0aa3e',
    signBoard: '#f4e3c2',
  },
};

// The five obstacle kinds, with the verb the player needs.
export const OBSTACLE_KINDS = ['oven', 'knife', 'fence', 'hay', 'sign'];

export function speedFor(distanceM) {
  const s = CFG.SPEED0 + (distanceM / 100) * CFG.SPEED_PER_100M;
  return Math.min(CFG.SPEED_MAX, s);
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function rand(lo, hi) {
  return lo + Math.random() * (hi - lo);
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
