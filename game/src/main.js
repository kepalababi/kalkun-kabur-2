// Kalkun Kabur — state, input, loop, sounds and screenshot poses.
// Drawing lives in render.js, tuning in config.js; this file only runs the game.
import { CFG, OBSTACLE_KINDS, speedFor, clamp, rand, pick } from './config.js';
import * as R from './render.js';

function readShot() {
  try {
    if (typeof window !== 'undefined') {
      if (window.SHOT) return String(window.SHOT);
      const q = new URLSearchParams(window.location.search).get('shot');
      if (q) return q;
    }
  } catch { /* headless or file://: no shot */ }
  return null;
}

export function newState() {
  return {
    phase: 'title', // title | playing | caught | escaped
    time: 0,
    scrollX: 0,
    distance: 0,
    score: 0,
    lives: CFG.START_LIVES,
    farmerGap: CFG.FARMER_GAP0,
    cornEaten: 0,
    milestones: 0,
    nextMilestone: CFG.MILESTONE_EVERY_M,
    turkey: { y: CFG.GROUND_Y - CFG.TURKEY_H, vy: 0, ducking: false, onGround: true, coyote: 0 },
    obstacles: [],
    corns: [],
    spawnIn: 1.1,
    invuln: 0,
    runPhase: 0,
  };
}

// Fixed poses for the three screenshot pages (also ?shot= on index.html).
function poseShot(s, shot) {
  const t = s.turkey;
  if (shot === 'title') {
    s.phase = 'title';
    s.obstacles = [
      { kind: 'oven', x: 980, w: 92, h: 150, hit: false },
      { kind: 'hay', x: 1150, w: 104, h: 84, hit: false },
    ];
    s.corns = [{ x: 620, y: CFG.GROUND_Y - 130, phase: 0 }];
  } else if (shot === 'run') {
    s.phase = 'playing';
    s.distance = 642;
    s.cornEaten = 12;
    s.milestones = 2;
    s.nextMilestone = 750;
    s.farmerGap = 150;
    t.y = CFG.GROUND_Y - 190;
    t.vy = -120;
    t.onGround = false;
    s.obstacles = [
      { kind: 'oven', x: 830, w: 92, h: 150, hit: false },
      { kind: 'sign', x: 1040, w: 130, h: 150, hit: false },
      { kind: 'knife', x: 1210, w: 54, h: 118, hit: false },
    ];
    s.corns = [
      { x: 540, y: CFG.GROUND_Y - 170, phase: 0 },
      { x: 590, y: CFG.GROUND_Y - 200, phase: 1 },
      { x: 640, y: CFG.GROUND_Y - 200, phase: 2 },
      { x: 690, y: CFG.GROUND_Y - 170, phase: 3 },
    ];
    s.score = Math.floor(s.distance) + s.cornEaten * CFG.CORN_POINTS + s.milestones * CFG.MILESTONE_BONUS;
  } else if (shot === 'escape') {
    s.phase = 'escaped';
    s.distance = CFG.GOAL_M;
    s.cornEaten = 31;
    s.milestones = 6;
    s.farmerGap = CFG.FARMER_GAP_MAX;
    s.obstacles = [];
    s.corns = [];
    s.score = Math.floor(s.distance) + s.cornEaten * CFG.CORN_POINTS + s.milestones * CFG.MILESTONE_BONUS;
  }
}

function spawnObstacle(s, kind) {
  const spec = CFG.OBSTACLES[kind];
  s.obstacles.push({ kind, x: CFG.W + 60, w: spec.w, h: spec.h, hit: false });
}

function spawnCornLine(s, y) {
  for (let i = 0; i < 4; i++) {
    s.corns.push({ x: CFG.W + 60 + i * 56, y, phase: rand(0, 6) });
  }
}

function turkeyBox(s) {
  const t = s.turkey;
  const h = t.ducking ? CFG.DUCK_H : CFG.TURKEY_H;
  return { x: CFG.TURKEY_X + 12, y: t.y + 6, w: CFG.TURKEY_W - 22, h: h - 8 };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createGame(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  const s = newState();
  const shot = opts.shot || readShot();
  if (shot) poseShot(s, shot);

  // --- sound: tiny WebAudio beeps, no audio files ---
  let audio = null;
  function beep(freq0, freq1, dur, type, vol) {
    try {
      if (typeof window === 'undefined') return;
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq0, audio.currentTime);
      if (freq1) o.frequency.exponentialRampToValueAtTime(freq1, audio.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.12, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + dur);
    } catch { /* silent where audio is unavailable */ }
  }
  const sfx = {
    jump() { beep(280, 560, 0.16, 'square', 0.08); },
    corn() { beep(880, 1320, 0.1, 'sine', 0.1); },
    hit() { beep(160, 60, 0.3, 'sawtooth', 0.14); },
    mile() { beep(660, 660, 0.09, 'sine', 0.1); setTimeout(() => beep(990, 990, 0.12, 'sine', 0.1), 90); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, f, 0.16, 'sine', 0.11), i * 120)); },
    lose() { [400, 300, 200, 120].forEach((f, i) => setTimeout(() => beep(f, f * 0.8, 0.18, 'sawtooth', 0.1), i * 130)); },
  };

  function start() {
    const keepShot = s.phase;
    const fresh = newState();
    Object.assign(s, fresh);
    if (shot === 'run' || shot === 'escape') poseShot(s, shot);
    else s.phase = 'playing';
    if (shot && keepShot === 'title') s.phase = 'playing';
  }

  function restart() { start(); }

  function jump() {
    if (s.phase === 'title' || s.phase === 'caught' || s.phase === 'escaped') { start(); return; }
    const t = s.turkey;
    if (t.onGround || t.coyote > 0) {
      t.vy = CFG.JUMP_V;
      t.onGround = false;
      t.coyote = 0;
      t.ducking = false;
      sfx.jump();
    }
  }

  function setDuck(on) {
    if (s.phase !== 'playing') return;
    const t = s.turkey;
    t.ducking = on && t.onGround;
    if (on && !t.onGround) t.vy = Math.max(t.vy, 320); // slam down fast
  }

  function stumble(ob) {
    ob.hit = true;
    s.lives -= 1;
    s.invuln = 1.1;
    s.farmerGap = Math.max(0, s.farmerGap - CFG.STUMBLE_CLOSE);
    sfx.hit();
    if (s.lives <= 0 || s.farmerGap <= 0) {
      s.phase = 'caught';
      sfx.lose();
    }
  }

  function step(dt) {
    dt = Math.min(dt, 0.033);
    s.time += dt;
    if (s.phase === 'title' || s.phase === 'caught' || s.phase === 'escaped') {
      s.runPhase += dt * 6;
      return;
    }
    const speed = speedFor(s.distance);
    s.scrollX += speed * dt;
    s.distance += (speed * dt) / CFG.PX_PER_M;
    s.runPhase += dt * (6 + speed / 90);
    if (s.invuln > 0) s.invuln -= dt;

    // Milestones push the farmer back and pay a bonus.
    if (s.distance >= s.nextMilestone) {
      s.milestones += 1;
      s.nextMilestone += CFG.MILESTONE_EVERY_M;
      s.farmerGap = Math.min(CFG.FARMER_GAP_MAX, s.farmerGap + CFG.MILESTONE_PUSHBACK);
      sfx.mile();
    }

    // Turkey physics.
    const t = s.turkey;
    const h = t.ducking ? CFG.DUCK_H : CFG.TURKEY_H;
    t.vy += CFG.GRAVITY * dt;
    t.y += t.vy * dt;
    const floor = CFG.GROUND_Y - h;
    if (t.y >= floor) {
      t.y = floor;
      t.vy = 0;
      t.onGround = true;
      t.coyote = CFG.COYOTE_S;
    } else {
      t.onGround = false;
      t.coyote = Math.max(0, t.coyote - dt);
    }

    // Spawning.
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) {
      s.spawnIn = rand(CFG.OBSTACLE_MIN_GAP_S, CFG.OBSTACLE_MAX_GAP_S) * (CFG.SPEED0 / speed);
      spawnObstacle(s, pick(OBSTACLE_KINDS));
      if (Math.random() < CFG.CORN_CHANCE) {
        if (Math.random() < CFG.CORN_ARC_CHANCE) {
          for (let i = 0; i < 5; i++) {
            const arcY = CFG.GROUND_Y - 150 - Math.sin((i / 4) * Math.PI) * 70;
            s.corns.push({ x: CFG.W + 80 + i * 52, y: arcY, phase: rand(0, 6) });
          }
        } else {
          spawnCornLine(s, CFG.GROUND_Y - 70);
        }
      }
    }

    // Move + collide.
    const box = turkeyBox(s);
    for (const ob of s.obstacles) {
      ob.x -= speed * dt;
      if (ob.hit) continue;
      const obBox = { x: ob.x + 6, y: CFG.GROUND_Y - ob.h + 4, w: ob.w - 12, h: ob.h - 4 };
      if (ob.kind === 'sign') {
        // Board hangs at head height: only a standing turkey hits it.
        if (!t.ducking && overlap(box, obBox) && s.invuln <= 0) stumble(ob);
      } else if (overlap(box, obBox) && s.invuln <= 0) {
        stumble(ob);
      }
    }
    s.obstacles = s.obstacles.filter((o) => o.x > -220);
    for (const c of s.corns) {
      c.x -= speed * dt;
      const cb = { x: c.x - 13, y: c.y - 17, w: 26, h: 34 };
      if (overlap(box, cb)) {
        c.eaten = true;
        s.cornEaten += 1;
        s.farmerGap = Math.min(CFG.FARMER_GAP_MAX, s.farmerGap + CFG.CORN_PUSHBACK);
        sfx.corn();
      }
    }
    s.corns = s.corns.filter((c) => !c.eaten && c.x > -40);

    // Score is derived, so it can never drift from distance + corn + bonus.
    s.score = Math.floor(s.distance) + s.cornEaten * CFG.CORN_POINTS + s.milestones * CFG.MILESTONE_BONUS;

    // Win / caught.
    if (s.distance >= CFG.GOAL_M) {
      s.phase = 'escaped';
      sfx.win();
    } else if (s.farmerGap <= 0) {
      s.phase = 'caught';
      sfx.lose();
    }
  }

  function draw() {
    const t = s.turkey;
    const h = t.ducking ? CFG.DUCK_H : CFG.TURKEY_H;
    R.drawBackground(ctx, s.scrollX, s.distance);
    for (const c of s.corns) R.drawCorn(ctx, c, s.time);
    for (const ob of s.obstacles) R.drawObstacle(ctx, ob);
    // Farmer: screen x follows the gap, always visible at the left edge.
    const farmerX = 10 + (s.farmerGap / CFG.FARMER_GAP_MAX) * 130;
    const blink = s.invuln > 0 && Math.floor(s.time * 10) % 2 === 0;
    R.drawFarmer(ctx, farmerX, CFG.GROUND_Y - 132, s.runPhase, s.farmerGap < CFG.DANGER_GAP);
    if (!blink) {
      R.drawTurkey(ctx, CFG.TURKEY_X, t.y, CFG.TURKEY_W, h, t.ducking, s.runPhase, !t.onGround);
    }
    if (s.phase !== 'title') R.drawHUD(ctx, s);
    if (s.phase === 'title') R.drawTitle(ctx, s);
    if (s.phase === 'caught' || s.phase === 'escaped') R.drawEnd(ctx, s);
  }

  function frame(now) {
    const dt = (now - (frame.last || now)) / 1000;
    frame.last = now;
    step(dt);
    draw();
  }

  const game = { state: s, step, draw, start, restart, jump, setDuck, frame, shot };

  // --- input (browser only) ---
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); jump(); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); setDuck(true); }
      else if (e.code === 'Enter') { if (s.phase !== 'playing') start(); }
      else if (e.code === 'KeyR') { restart(); }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') setDuck(false);
    });
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (s.phase !== 'playing') start();
      else jump();
    });
    const loop = (now) => { frame(now); if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(loop); };
    if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(loop);
    else { step(0.016); draw(); }
    window.__kalkun = game;
  }

  return game;
}

// Browser boot: index.html / shot pages load this module.
if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  if (canvas) {
    canvas.width = CFG.W;
    canvas.height = CFG.H;
    createGame(canvas);
  }
}
