// Lantern Ascent v4 — everything the eye sees.
// One clear job: paint the night on one canvas in a flat painterly style —
// the gradient sky, the moon, the sleeping town, the lantern and its flame,
// every creature of the sky, and the screens that frame the game.

import { VIEW_W, VIEW_H, WAVE_NAMES } from './config.js';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// The sky darkens from indigo to near-black as the waves deepen.
export function skyColors(wave) {
  const t = clamp((wave - 1) / 6, 0, 1);
  return {
    top: [lerp(26, 8, t), lerp(32, 10, t), lerp(74, 22, t)],
    mid: [lerp(58, 18, t), lerp(52, 20, t), lerp(110, 44, t)],
    low: [lerp(122, 40, t), lerp(78, 36, t), lerp(120, 66, t)],
  };
}

export class LanternRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.townSeed = [];
    let x = 0;
    while (x < VIEW_W + 80) {
      const w = 60 + Math.random() * 90;
      const h = 34 + Math.random() * 66;
      const windows = [];
      const rows = Math.floor(h / 26);
      const cols = Math.floor(w / 26);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < 0.55) windows.push({ dx: 12 + c * 26, dy: 12 + r * 26, warm: Math.random() < 0.8 });
        }
      }
      this.townSeed.push({ x, w, h, windows, chimney: Math.random() < 0.6 });
      x += w + 4;
    }
  }

  drawSky(world, wave, time) {
    const ctx = this.ctx;
    const c = skyColors(wave);
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, `rgb(${c.top[0]},${c.top[1]},${c.top[2]})`);
    g.addColorStop(0.55, `rgb(${c.mid[0]},${c.mid[1]},${c.mid[2]})`);
    g.addColorStop(1, `rgb(${c.low[0]},${c.low[1]},${c.low[2]})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    for (const s of world.stars) {
      const a = 0.35 + 0.55 * Math.abs(Math.sin(time * s.rate + s.tw));
      ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // A pale moon, low and watchful — kept clear of the lanterns panel.
    const mx = VIEW_W - 270;
    const my = 150;
    const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 90);
    mg.addColorStop(0, 'rgba(255, 246, 220, 0.55)');
    mg.addColorStop(0.4, 'rgba(255, 246, 220, 0.14)');
    mg.addColorStop(1, 'rgba(255, 246, 220, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7efcf';
    ctx.beginPath();
    ctx.arc(mx, my, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 200, 160, 0.5)';
    ctx.beginPath();
    ctx.arc(mx - 12, my - 8, 8, 0, Math.PI * 2);
    ctx.arc(mx + 14, my + 12, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawTown(scroll) {
    const ctx = this.ctx;
    const base = VIEW_H - 8;
    ctx.fillStyle = '#0d0a1e';
    ctx.fillRect(0, base - 4, VIEW_W, 12);
    for (const b of this.townSeed) {
      const sx = ((b.x - scroll * 0.25) % (VIEW_W + 90) + VIEW_W + 90) % (VIEW_W + 90) - 45;
      const top = base - b.h;
      ctx.fillStyle = '#14102a';
      ctx.fillRect(sx, top, b.w, b.h);
      ctx.fillStyle = '#1b1535';
      ctx.beginPath();
      ctx.moveTo(sx - 4, top);
      ctx.lineTo(sx + b.w / 2, top - 16);
      ctx.lineTo(sx + b.w + 4, top);
      ctx.closePath();
      ctx.fill();
      if (b.chimney) {
        ctx.fillStyle = '#14102a';
        ctx.fillRect(sx + b.w - 20, top - 26, 10, 26);
      }
      for (const wn of b.windows) {
        ctx.fillStyle = wn.warm ? 'rgba(255, 190, 90, 0.9)' : 'rgba(160, 190, 255, 0.5)';
        ctx.fillRect(sx + wn.dx, top + wn.dy, 12, 14);
      }
    }
  }

  drawUpdraft(u, time) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, VIEW_H, 0, 0);
    grad.addColorStop(0, 'rgba(255, 214, 120, 0.30)');
    grad.addColorStop(1, 'rgba(255, 214, 120, 0.02)');
    ctx.fillStyle = grad;
    ctx.fillRect(u.x - u.w / 2, 0, u.w, VIEW_H);
    ctx.strokeStyle = 'rgba(255, 224, 150, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(u.x - u.w / 2, VIEW_H);
    ctx.lineTo(u.x - u.w / 2, 0);
    ctx.moveTo(u.x + u.w / 2, VIEW_H);
    ctx.lineTo(u.x + u.w / 2, 0);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const p = (time * 0.5 + i / 6) % 1;
      const y = VIEW_H - p * VIEW_H;
      const a = 0.5 * (1 - p);
      ctx.fillStyle = `rgba(255, 226, 150, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(u.x + Math.sin(u.shimmer + i * 2.1) * u.w * 0.28, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFirefly(f, time) {
    const ctx = this.ctx;
    const glow = 0.65 + 0.35 * Math.sin(time * 3 + f.phase);
    const g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, 26);
    g.addColorStop(0, `hsla(${f.hue}, 95%, 72%, ${0.85 * glow})`);
    g.addColorStop(0.35, `hsla(${f.hue}, 95%, 62%, ${0.35 * glow})`);
    g.addColorStop(1, `hsla(${f.hue}, 95%, 62%, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `hsl(${f.hue}, 95%, 82%)`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(40, 30, 10, 0.85)';
    ctx.beginPath();
    ctx.arc(f.x + 3.4, f.y - 1, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCrow(c) {
    const ctx = this.ctx;
    const flap = Math.sin(c.flap);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.dir, 1);
    ctx.fillStyle = c.scattered > 0 ? '#3a3348' : '#191423';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -2);
    ctx.lineTo(30, -6);
    ctx.lineTo(30, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(24, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#221b31';
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.quadraticCurveTo(-26, -26 - flap * 16, -46, -10 - flap * 12);
    ctx.quadraticCurveTo(-24, -2, -4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-24, 22 + flap * 10, -42, 12 + flap * 8);
    ctx.quadraticCurveTo(-22, 6, -4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawCloud(cl, time) {
    const ctx = this.ctx;
    const flashing = cl.flash > 0;
    ctx.save();
    ctx.translate(cl.x, cl.y);
    if (flashing) {
      const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, 150);
      fg.addColorStop(0, 'rgba(190, 210, 255, 0.5)');
      fg.addColorStop(1, 'rgba(190, 210, 255, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = flashing ? '#5a5f7e' : '#2c3049';
    for (const p of cl.puffs) {
      ctx.beginPath();
      ctx.arc(p.dx, p.dy, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = flashing ? '#6d7390' : '#232739';
    ctx.beginPath();
    ctx.ellipse(0, 14, 96, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    if (flashing) {
      ctx.strokeStyle = 'rgba(235, 242, 255, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(-18, 22);
      ctx.lineTo(-6, 22);
      ctx.lineTo(-16, 48);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawSparks(world) {
    const ctx = this.ctx;
    for (const s of world.sparks) {
      const a = 1 - s.t / s.life;
      ctx.fillStyle = `hsla(${s.hue}, 95%, 70%, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.6 * a + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawLantern(lantern, time, combo) {
    const ctx = this.ctx;
    const flick = 0.85 + 0.15 * Math.sin(time * 11) * Math.sin(time * 5.3 + 1.7);
    const glowR = 86 + combo * 10;
    const g = ctx.createRadialGradient(lantern.x, lantern.y, 6, lantern.x, lantern.y, glowR);
    g.addColorStop(0, `rgba(255, 196, 90, ${0.5 * flick})`);
    g.addColorStop(0.45, `rgba(255, 170, 70, ${0.18 * flick})`);
    g.addColorStop(1, 'rgba(255, 170, 70, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(lantern.x, lantern.y);
    ctx.rotate(lantern.tilt);
    if (lantern.shield > 0) {
      ctx.strokeStyle = `rgba(255, 214, 120, ${0.55 + 0.3 * Math.sin(time * 8)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Paper body: warm orange, ribbed like a festival lantern.
    ctx.fillStyle = '#f6a83c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 70, 10, 0.55)';
    ctx.lineWidth = 1.5;
    for (const dy of [-14, -7, 0, 7, 14]) {
      ctx.beginPath();
      ctx.ellipse(0, dy, 24 * Math.cos((dy / 24) * 1.1), 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a4d12';
    ctx.fillRect(-10, -30, 20, 7);
    ctx.fillRect(-8, 23, 16, 6);
    // The living flame inside.
    const fh = 13 * flick;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(0, -fh - 4);
    ctx.quadraticCurveTo(7, -2, 4, 7);
    ctx.quadraticCurveTo(0, 11, -4, 7);
    ctx.quadraticCurveTo(-7, -2, 0, -fh - 4);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // The string and the little tassel below.
    ctx.strokeStyle = 'rgba(240, 200, 130, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lantern.x, lantern.y + 29);
    ctx.lineTo(lantern.x + Math.sin(time * 2.4) * 4, lantern.y + 46);
    ctx.stroke();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath();
    ctx.arc(lantern.x + Math.sin(time * 2.4) * 4, lantern.y + 50, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFlare(x, y, r, t) {
    const ctx = this.ctx;
    const a = 1 - t;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, `rgba(255, 240, 190, ${0.85 * a})`);
    g.addColorStop(0.5, `rgba(255, 200, 90, ${0.35 * a})`);
    g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 240, 200, ${0.7 * a})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r * (0.55 + 0.45 * t), 0, Math.PI * 2);
    ctx.stroke();
  }

  drawTear(x, y, t) {
    const ctx = this.ctx;
    const a = 1 - t;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 320 * t + 40);
    g.addColorStop(0, `rgba(255, 220, 130, ${0.6 * a})`);
    g.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 320 * t + 40, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- HUD: score at the top, wave beside it, lanterns in a corner ----

  drawHud(game) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(10, 8, 26, 0.45)';
    this._roundRect(VIEW_W / 2 - 150, 14, 300, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText(String(game.score).padStart(6, '0'), VIEW_W / 2, 38);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.75)';
    ctx.font = '600 12px Georgia, serif';
    ctx.fillText('S C O R E', VIEW_W / 2, 64);

    // The flame ring: how close the wave is to turning.
    const px = VIEW_W / 2 + 168;
    const py = 46;
    ctx.strokeStyle = 'rgba(255, 233, 176, 0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, py, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffc95e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, py, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * game.waveProgress);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText(String(game.waveLight), px, py + 1);

    // Wave number, top left.
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10, 8, 26, 0.45)';
    this._roundRect(18, 14, 168, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText(`Wave ${game.wave}`, 36, 36);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.75)';
    ctx.font = '600 12px Georgia, serif';
    ctx.fillText('of the long night', 36, 60);

    // Lanterns left, top right, as small lantern icons.
    ctx.fillStyle = 'rgba(10, 8, 26, 0.45)';
    this._roundRect(VIEW_W - 196, 14, 178, 64, 14);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const lx = VIEW_W - 168 + i * 46;
      const lit = i < game.lanterns;
      ctx.fillStyle = lit ? '#f6a83c' : 'rgba(120, 110, 130, 0.35)';
      ctx.beginPath();
      ctx.ellipse(lx, 40, 13, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      if (lit) {
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.arc(lx, 40, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a4d12';
      ctx.fillRect(lx - 5, 26, 10, 4);
    }
    ctx.fillStyle = 'rgba(255, 233, 176, 0.75)';
    ctx.font = '600 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('L A N T E R N S', VIEW_W - 107, 64);

    // Combo glow: the warmer the flame, the hotter the multiplier.
    if (game.combo > 1) {
      const cx = VIEW_W / 2;
      const cy = 96;
      ctx.fillStyle = '#ffb347';
      ctx.font = '700 22px Georgia, serif';
      ctx.fillText(`COMBO x${game.combo}`, cx, cy);
      ctx.fillStyle = 'rgba(255, 179, 71, 0.7)';
      ctx.font = '600 12px Georgia, serif';
      ctx.fillText('catch fireflies in a row', cx, cy + 18);
    }

    // Flare readiness, bottom left — a solid pill, so it reads over the town.
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10, 8, 26, 0.72)';
    this._roundRect(18, VIEW_H - 46, 210, 30, 10);
    ctx.fill();
    ctx.fillStyle = game.flareReady ? '#ffe9b0' : 'rgba(255, 233, 176, 0.45)';
    ctx.font = '600 13px Georgia, serif';
    ctx.fillText(game.flareReady ? 'FLARE ready — click / Space' : 'FLARE rekindling…', 30, VIEW_H - 30);

    // Quiet hint, bottom right — a solid pill too.
    ctx.fillStyle = 'rgba(10, 8, 26, 0.72)';
    this._roundRect(VIEW_W - 188, VIEW_H - 46, 170, 30, 10);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 233, 176, 0.85)';
    ctx.font = '600 12px Georgia, serif';
    ctx.fillText('P pause · M sound', VIEW_W - 103, VIEW_H - 30);
  }

  drawBanner(text, sub, t) {
    const ctx = this.ctx;
    const a = t < 0.3 ? t / 0.3 : t > 0.75 ? (1 - t) / 0.25 : 1;
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(10, 8, 26, 0.5)';
    this._roundRect(VIEW_W / 2 - 330, 250, 660, 110, 18);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText(text, VIEW_W / 2, 288);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.8)';
    ctx.font = 'italic 600 19px Georgia, serif';
    ctx.fillText(sub, VIEW_W / 2, 328);
    ctx.restore();
  }

  drawTitle(game, time) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(8, 6, 22, 0.42)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 74px Georgia, serif';
    ctx.fillText('Lantern Ascent', VIEW_W / 2, 218);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'italic 600 24px Georgia, serif';
    ctx.fillText('the last light of the lantern festival', VIEW_W / 2, 268);
    ctx.fillStyle = 'rgba(255, 244, 214, 0.92)';
    ctx.font = '600 19px Georgia, serif';
    ctx.fillText('Steer with arrows or WASD — or lean toward the mouse.', VIEW_W / 2, 340);
    ctx.fillText('Catch fireflies to feed the flame. Dodge the crows and the storm.', VIEW_W / 2, 368);
    ctx.fillText('Click or press Space to flare and scatter the crows.', VIEW_W / 2, 396);
    const pulse = 0.82 + 0.18 * Math.sin(time * 3.2);
    ctx.fillStyle = `rgba(255, 233, 176, ${pulse.toFixed(3)})`;
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText('— press any key to fly —', VIEW_W / 2, 548);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.6)';
    ctx.font = '600 14px Georgia, serif';
    ctx.fillText('three lanterns · endless night · P pauses · M silences the sound', VIEW_W / 2, 592);
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(8, 6, 22, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 52px Georgia, serif';
    ctx.fillText('Paused', VIEW_W / 2, 330);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.8)';
    ctx.font = '600 19px Georgia, serif';
    ctx.fillText('the lantern waits — press P to fly on', VIEW_W / 2, 380);
  }

  drawGameOver(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(6, 4, 18, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '700 60px Georgia, serif';
    ctx.fillText('The sky goes still', VIEW_W / 2, 190);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.85)';
    ctx.font = 'italic 600 21px Georgia, serif';
    ctx.fillText('the last lantern has gone out — but the town remembers its light', VIEW_W / 2, 238);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 84px Georgia, serif';
    ctx.fillText(String(game.score), VIEW_W / 2, 330);
    ctx.fillStyle = 'rgba(255, 233, 176, 0.75)';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText('F I N A L   S C O R E', VIEW_W / 2, 386);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(`Wave ${game.wave}  ·  ${game.firefliesCaught} fireflies gathered  ·  best combo x${game.bestCombo}`, VIEW_W / 2, 436);
    const pulse = 0.82 + 0.18 * Math.sin(game.overTime * 3.2);
    ctx.fillStyle = `rgba(255, 233, 176, ${pulse.toFixed(3)})`;
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText('— press R or click to fly again —', VIEW_W / 2, 500);
  }

  _roundRect(x, y, w, h, r) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
