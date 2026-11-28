// Kalkun Kabur — every pixel the game draws. One job: canvas drawing only.
// Game logic lives in main.js; this file never mutates state, it only reads it.
import { CFG } from './config.js';

const P = CFG.PALETTE;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- background: dusk farm, parallax hills, barn, fence, dirt track ---
export function drawBackground(ctx, scrollX, distanceM) {
  const { W, H, GROUND_Y } = CFG;
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.45, P.skyMid);
  g.addColorStop(1, P.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND_Y + 2);

  // Low sun with glow.
  ctx.fillStyle = P.sun;
  circle(ctx, 1020, 170, 54);
  ctx.fillStyle = 'rgba(255, 217, 122, 0.25)';
  circle(ctx, 1020, 170, 86);

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 225, 200, 0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 + 120 - scrollX * 0.12) % (W + 260) + (W + 260)) % (W + 260) - 130;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 62, 18);
    ellipse(ctx, cx + 44, cy + 8, 44, 14);
    ellipse(ctx, cx - 46, cy + 9, 40, 13);
  }

  // Far hills, then near hills.
  ctx.fillStyle = P.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 80) {
    const hx = x - ((scrollX * 0.25) % 160);
    ctx.lineTo(hx, GROUND_Y - 120 - Math.sin((x + scrollX * 0.25) * 0.008) * 46);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = P.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 80) {
    ctx.lineTo(x, GROUND_Y - 52 - Math.sin((x + scrollX * 0.5) * 0.012 + 2) * 26);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Barn on the far hill, sliding slowly with the world.
  const barnX = W - 260 - ((scrollX * 0.35) % (W + 500));
  ctx.fillStyle = P.barn;
  ctx.fillRect(barnX, GROUND_Y - 150, 150, 108);
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 148);
  ctx.lineTo(barnX + 75, GROUND_Y - 196);
  ctx.lineTo(barnX + 162, GROUND_Y - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  ctx.fillRect(barnX + 58, GROUND_Y - 96, 34, 54);
  ctx.strokeStyle = '#5e1d18';
  ctx.lineWidth = 3;
  ctx.strokeRect(barnX + 58, GROUND_Y - 96, 34, 54);
  ctx.beginPath();
  ctx.moveTo(barnX + 58, GROUND_Y - 96);
  ctx.lineTo(barnX + 92, GROUND_Y - 42);
  ctx.moveTo(barnX + 92, GROUND_Y - 96);
  ctx.lineTo(barnX + 58, GROUND_Y - 42);
  ctx.stroke();

  // Grass strip, then the dirt track the turkey runs on.
  ctx.fillStyle = P.grass;
  ctx.fillRect(0, GROUND_Y, W, 16);
  ctx.fillStyle = P.dirt;
  ctx.fillRect(0, GROUND_Y + 16, W, H - GROUND_Y - 16);
  ctx.fillStyle = P.dirtDark;
  for (let i = 0; i < 26; i++) {
    const px = ((i * 97 - scrollX * 1.0) % (W + 120) + (W + 120)) % (W + 120) - 60;
    const py = GROUND_Y + 34 + ((i * 53) % 66);
    ellipse(ctx, px, py, 14 + (i % 3) * 5, 4);
  }

  // Picket fence along the back of the track.
  ctx.fillStyle = '#c9a06a';
  for (let x = -((scrollX) % 64); x < W + 64; x += 64) {
    ctx.fillRect(x, GROUND_Y - 34, 10, 36);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 34);
    ctx.lineTo(x + 5, GROUND_Y - 44);
    ctx.lineTo(x + 10, GROUND_Y - 34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, GROUND_Y - 26, W, 6);
}

// --- the turkey ---
export function drawTurkey(ctx, x, y, w, h, ducking, phase, airborne) {
  const feetY = y + h;
  const legSwing = airborne ? 0.5 : Math.sin(phase) * 0.55;
  // Tail feather fan.
  ctx.fillStyle = '#6e421e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(x + 8, y + h * 0.42);
    ctx.rotate(i * 0.34);
    ellipse(ctx, -26, 0, 26, 9);
    ctx.restore();
  }
  ctx.fillStyle = '#a86a35';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(x + 10, y + h * 0.42);
    ctx.rotate(i * 0.3);
    ellipse(ctx, -20, 0, 20, 8);
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.42, feetY - 8);
  ctx.lineTo(x + w * 0.42 + legSwing * 16, feetY);
  ctx.moveTo(x + w * 0.62, feetY - 8);
  ctx.lineTo(x + w * 0.62 - legSwing * 16, feetY);
  ctx.stroke();
  // Body.
  ctx.fillStyle = P.turkeyBody;
  ellipse(ctx, x + w * 0.48, y + h * 0.55, w * 0.46, h * (ducking ? 0.42 : 0.44));
  ctx.fillStyle = P.turkeyBelly;
  ellipse(ctx, x + w * 0.55, y + h * 0.62, w * 0.3, h * 0.28);
  // Wing.
  ctx.fillStyle = '#6e421e';
  ctx.save();
  ctx.translate(x + w * 0.46, y + h * 0.5);
  ctx.rotate(airborne ? -0.5 : Math.sin(phase) * 0.12);
  ellipse(ctx, 0, 0, w * 0.26, h * 0.16);
  ctx.restore();
  // Head + beak + wattle.
  const hx = x + w * 0.86;
  const hy = ducking ? y + h * 0.34 : y + h * 0.16;
  ctx.fillStyle = P.turkeyHead;
  circle(ctx, hx, hy, 15);
  ctx.fillStyle = '#f2b13c';
  ctx.beginPath();
  ctx.moveTo(hx + 10, hy - 2);
  ctx.lineTo(hx + 30, hy + 4);
  ctx.lineTo(hx + 10, hy + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d63c2f';
  ellipse(ctx, hx + 12, hy + 13, 5, 9);
  ctx.fillStyle = '#222';
  circle(ctx, hx + 5, hy - 4, 2.6);
  // Little comb.
  ctx.fillStyle = '#d63c2f';
  circle(ctx, hx - 2, hy - 14, 4);
  circle(ctx, hx + 4, hy - 15, 4);
}

// --- the farmer, chasing from the left ---
export function drawFarmer(ctx, x, y, phase, close) {
  const h = 132;
  const feetY = y + h;
  const swing = Math.sin(phase) * 0.6;
  // Legs (running).
  ctx.strokeStyle = P.farmerOveralls;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 78);
  ctx.lineTo(x + 26 + swing * 22, feetY);
  ctx.moveTo(x + 44, y + 78);
  ctx.lineTo(x + 44 - swing * 22, feetY);
  ctx.stroke();
  // Body: overalls + shirt.
  ctx.fillStyle = P.farmerShirt;
  rr(ctx, x + 8, y + 34, 58, 48, 10);
  ctx.fill();
  ctx.fillStyle = P.farmerOveralls;
  ctx.fillRect(x + 12, y + 62, 50, 22);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x + 20, y + 40, 6, 6);
  ctx.fillRect(x + 48, y + 40, 6, 6);
  // Arms pumping, one gripping a pitchfork.
  ctx.strokeStyle = P.farmerSkin;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 44);
  ctx.lineTo(x - 8 + swing * 10, y + 66);
  ctx.moveTo(x + 62, y + 44);
  ctx.lineTo(x + 84, y + 30);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a8f98';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 84, y + 30);
  ctx.lineTo(x + 104, y - 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 98, y - 8);
  ctx.lineTo(x + 108, y - 26);
  ctx.moveTo(x + 104, y - 10);
  ctx.lineTo(x + 114, y - 28);
  ctx.moveTo(x + 110, y - 12);
  ctx.lineTo(x + 120, y - 30);
  ctx.stroke();
  // Head + straw hat + angry brows when close.
  ctx.fillStyle = P.farmerSkin;
  circle(ctx, x + 37, y + 18, 17);
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x + 37, y + 6, 30, 7);
  ellipse(ctx, x + 37, y + 1, 17, 8);
  ctx.fillStyle = '#5e3a1a';
  ctx.fillRect(x + 22, y + 8, 30, 4);
  ctx.fillStyle = '#222';
  if (close) {
    ctx.fillRect(x + 26, y + 12, 8, 3);
    ctx.fillRect(x + 40, y + 12, 8, 3);
  } else {
    circle(ctx, x + 29, y + 15, 2.4);
    circle(ctx, x + 43, y + 15, 2.4);
  }
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(x + 24, y + 30, 26, 5);
}

// --- obstacles ---
export function drawObstacle(ctx, ob) {
  const { GROUND_Y } = CFG;
  const x = ob.x;
  const top = GROUND_Y - ob.h;
  if (ob.kind === 'oven') {
    ctx.fillStyle = '#23232b';
    rr(ctx, x, top, ob.w, ob.h, 8);
    ctx.fill();
    ctx.fillStyle = P.oven;
    ctx.fillRect(x + 6, top + 8, ob.w - 12, 22);
    ctx.fillStyle = '#ff9a3c';
    ctx.fillRect(x + 14, top + 34, ob.w - 28, 44);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(x + 22, top + 44, ob.w - 44, 24);
    ctx.fillStyle = '#111';
    ctx.fillRect(x + 10, top + 92, ob.w - 20, 44);
    ctx.fillStyle = '#888';
    ctx.fillRect(x + 12, top + 96, ob.w - 24, 5);
    ctx.fillStyle = '#c65a3c';
    ctx.fillRect(x + ob.w / 2 - 14, top - 22, 28, 24);
    ctx.fillStyle = '#5e1d18';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', x + ob.w / 2, top + 128);
  } else if (ob.kind === 'knife') {
    ctx.fillStyle = '#5e3a1a';
    rr(ctx, x + 8, GROUND_Y - 42, 38, 42, 6);
    ctx.fill();
    ctx.fillStyle = P.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x + 4, GROUND_Y - 40);
    ctx.lineTo(x + 27, top);
    ctx.lineTo(x + 50, GROUND_Y - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(x + 24, top + 12);
    ctx.lineTo(x + 30, top + 34);
    ctx.lineTo(x + 24, top + 60);
    ctx.closePath();
    ctx.fill();
  } else if (ob.kind === 'fence') {
    ctx.fillStyle = '#a9763f';
    ctx.fillRect(x, GROUND_Y - ob.h, 12, ob.h);
    ctx.fillRect(x + ob.w - 12, GROUND_Y - ob.h, 12, ob.h);
    ctx.fillRect(x, GROUND_Y - ob.h + 8, ob.w, 12);
    ctx.fillRect(x, GROUND_Y - 26, ob.w, 12);
    ctx.fillStyle = '#c9a06a';
    for (let px = x + 16; px < x + ob.w - 8; px += 18) ctx.fillRect(px, GROUND_Y - ob.h + 2, 6, ob.h - 2);
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = P.hay;
    ellipse(ctx, x + ob.w / 2, GROUND_Y - ob.h / 2 + 8, ob.w / 2, ob.h / 2);
    ctx.strokeStyle = '#b9821f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + ob.w / 2, GROUND_Y - ob.h / 2 + 8, ob.w / 2 - 12, ob.h / 2 - 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 18, GROUND_Y - 18);
    ctx.quadraticCurveTo(x + ob.w / 2, GROUND_Y - ob.h - 6, x + ob.w - 18, GROUND_Y - 18);
    ctx.stroke();
  } else if (ob.kind === 'sign') {
    // Hanging board at head height: duck under it.
    ctx.fillStyle = '#7a4a28';
    ctx.fillRect(x + 6, GROUND_Y - ob.h, 10, ob.h);
    ctx.fillRect(x + ob.w - 16, GROUND_Y - ob.h, 10, ob.h);
    ctx.fillStyle = P.signBoard;
    rr(ctx, x, GROUND_Y - 148, ob.w, 66, 8);
    ctx.fill();
    ctx.strokeStyle = '#7a4a28';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 3, GROUND_Y - 145, ob.w - 6, 60);
    ctx.fillStyle = '#a11d1d';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DINNER!', x + ob.w / 2, GROUND_Y - 104);
    ctx.fillStyle = '#7a4a28';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('▼ TUNDUK! ▼', x + ob.w / 2, GROUND_Y - 86);
  }
}

// --- corn collectible ---
export function drawCorn(ctx, corn, t) {
  const bob = Math.sin(t * 4 + corn.phase) * 4;
  const x = corn.x;
  const y = corn.y + bob;
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 4);
  ctx.lineTo(x - 26, y + 20);
  ctx.lineTo(x - 8, y + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.corn;
  ellipse(ctx, x, y, 11, 17);
  ctx.fillStyle = '#e8a91c';
  for (let ky = -10; ky <= 10; ky += 7) {
    circle(ctx, x - 5, y + ky, 1.8);
    circle(ctx, x + 5, y + ky, 1.8);
  }
}

// --- HUD ---
export function drawHUD(ctx, s) {
  const { W, GOAL_M } = CFG;
  ctx.fillStyle = 'rgba(20, 10, 30, 0.55)';
  rr(ctx, 16, 14, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SKOR ' + s.score, 32, 40);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(s.distance.toFixed(0) + ' m', 32, 64);

  // Progress bar to freedom.
  const bx = 340;
  const bw = W - 680;
  ctx.fillStyle = 'rgba(20, 10, 30, 0.55)';
  rr(ctx, bx, 14, bw, 64, 12);
  ctx.fill();
  const frac = Math.min(1, s.distance / GOAL_M);
  ctx.fillStyle = '#3a2a4a';
  rr(ctx, bx + 14, 30, bw - 28, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#58c96b';
  if (frac > 0) {
    rr(ctx, bx + 14, 30, Math.max(14, (bw - 28) * frac), 14, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOLOS di ' + GOAL_M + ' m  —  ' + Math.round(frac * 100) + '%', bx + bw / 2, 64);

  // Hearts.
  ctx.fillStyle = 'rgba(20, 10, 30, 0.55)';
  rr(ctx, W - 196, 14, 180, 64, 12);
  ctx.fill();
  ctx.font = '28px sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < CFG.START_LIVES; i++) {
    ctx.fillStyle = i < s.lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♥', W - 160 + i * 52, 52);
  }

  // Danger warning when the farmer is close.
  if (s.farmerGap < CFG.DANGER_GAP && s.phase === 'playing') {
    const blink = Math.floor(s.time * 6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ff3b30';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ PETANI MENDEKAT! AMBIL JAGUNG! ⚠', W / 2, 132);
    }
  }
}

// --- title & end screens ---
export function drawTitle(ctx, s) {
  const { W, H } = CFG;
  ctx.fillStyle = 'rgba(20, 8, 30, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KALKUN KABUR', W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Kabur dari makan malam Thanksgiving!', W / 2, 244);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Lari sejauh 1500 m sebelum petani menangkapmu.', W / 2, 286);
  ctx.fillText('Lompati oven, pisau, pagar & jerami — tunduk di bawah papan DINNER!', W / 2, 318);
  ctx.fillText('Jagung +10 poin & menjauhkan petani. Tiap 250 m: +50 poin.', W / 2, 350);
  ctx.fillStyle = '#58c96b';
  ctx.font = 'bold 26px sans-serif';
  const pulse = 0.75 + Math.sin(s.time * 3) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText('Tekan ENTER atau KLIK untuk mulai', W / 2, 448);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = '19px sans-serif';
  ctx.fillText('Spasi / ↑ / W / klik = lompat    •    ↓ / S = tunduk    •    R = ulang', W / 2, 500);
}

export function drawEnd(ctx, s) {
  const { W, H } = CFG;
  const escaped = s.phase === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(10, 50, 20, 0.62)' : 'rgba(60, 8, 10, 0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#7dffa0' : '#ff6b5e';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(escaped ? 'LOLOS!' : 'KETANGKEP!', W / 2, 220);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(
    escaped
      ? 'Kalkun selamat! 1500 m ditempuh, petani ditinggal jauh di belakang.'
      : 'Petani berhasil menangkap kalkun… jadi makan malam Thanksgiving.',
    W / 2, 282,
  );
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(
    'Skor ' + s.score + '   •   Jarak ' + s.distance.toFixed(0) + ' m   •   Jagung ' + s.cornEaten,
    W / 2, 340,
  );
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Tekan R atau KLIK untuk lari lagi', W / 2, 420);
}
