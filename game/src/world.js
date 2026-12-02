// Lantern Ascent v4 — the night itself: what lives in the sky.
// One clear job: spawn, move and collide every firefly, crow, thundercloud,
// updraft and spark of light, and know when the lantern touches one.

import {
  VIEW_W, VIEW_H, FIREFLY_RIBBON, FIREFLY_SPAWN_EVERY, CROW_LINE,
  CROW_SPAWN_EVERY, CLOUD_SPAWN_EVERY, UPDRAFT_SPAWN_EVERY, FIREFLY_RADIUS,
  CROW_RADIUS, CLOUD_W, CLOUD_H, BASE_CLIMB, UPDRAFT_CLIMB, CLIMB_PER_WAVE,
  WIND_PER_WAVE,
} from './config.js';

function rand(a, b) {
  return a + Math.random() * (b - a);
}

export function makeFirefly(x, y) {
  return {
    kind: 'firefly', x, y, r: FIREFLY_RADIUS,
    phase: rand(0, Math.PI * 2), drift: rand(6, 18), hue: rand(48, 62),
    caught: false, born: 0,
  };
}

export function makeCrow(x, y, dir, speed) {
  return {
    kind: 'crow', x, y, r: CROW_RADIUS, dir, speed,
    flap: rand(0, Math.PI * 2), flapRate: rand(9, 13),
    scattered: 0, call: rand(0, 2),
  };
}

export function makeCloud(x, y, drift) {
  return {
    kind: 'cloud', x, y, w: CLOUD_W, h: CLOUD_H, drift,
    flash: rand(1.5, 4), flashT: 0, puffs: [
      { dx: -58, dy: 6, r: 42 }, { dx: -18, dy: -12, r: 52 },
      { dx: 26, dy: -6, r: 48 }, { dx: 62, dy: 8, r: 38 },
    ],
  };
}

export function makeUpdraft(x) {
  return { kind: 'updraft', x, w: 84, top: -40, bottom: VIEW_H + 40, shimmer: rand(0, Math.PI * 2) };
}

export class NightWorld {
  constructor() {
    this.fireflies = [];
    this.crows = [];
    this.clouds = [];
    this.updrafts = [];
    this.sparks = [];
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: rand(0, VIEW_W), y: rand(0, VIEW_H * 0.62),
        r: rand(0.6, 1.9), tw: rand(0, Math.PI * 2), rate: rand(0.6, 2.2),
      });
    }
    this.time = 0;
    this.fireflyTimer = 0.4;
    this.crowTimer = 2.0;
    this.cloudTimer = 3.0;
    this.updraftTimer = 2.5;
    this.scroll = 0;
  }

  reset() {
    this.fireflies = [];
    this.crows = [];
    this.clouds = [];
    this.updrafts = [];
    this.sparks = [];
    this.time = 0;
    this.fireflyTimer = 0.4;
    this.crowTimer = 2.0;
    this.cloudTimer = 3.0;
    this.updraftTimer = 2.5;
    this.scroll = 0;
  }

  // A loose ribbon of fireflies drifting across the dark.
  spawnFireflyRibbon(wave) {
    const y = rand(70, VIEW_H - 180);
    const x0 = Math.random() < 0.5 ? rand(-40, 200) : rand(VIEW_W - 200, VIEW_W + 40);
    const dir = x0 < VIEW_W / 2 ? 1 : -1;
    const n = FIREFLY_RIBBON + Math.min(wave - 1, 2);
    for (let i = 0; i < n; i++) {
      const f = makeFirefly(x0 + dir * i * rand(26, 40), y + rand(-34, 34));
      f.vx = dir * rand(14, 26);
      this.fireflies.push(f);
    }
  }

  // A ragged line of storm crows crossing the sky, wings beating.
  spawnCrowLine(wave) {
    const y = rand(110, VIEW_H - 220);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const x0 = dir === 1 ? -60 : VIEW_W + 60;
    const speed = rand(95, 135) + wave * 12;
    const n = CROW_LINE + (wave >= 3 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const c = makeCrow(x0 - dir * i * rand(52, 74), y + rand(-26, 26), dir, speed * rand(0.9, 1.15));
      this.crows.push(c);
    }
  }

  spawnCloud(wave) {
    const x = rand(140, VIEW_W - 140);
    const y = rand(80, 260);
    this.clouds.push(makeCloud(x, y, rand(-14, 14) - (wave - 1) * 2));
  }

  spawnUpdraft() {
    this.updrafts.push(makeUpdraft(rand(120, VIEW_W - 120)));
  }

  // Golden sparks that burst when a firefly joins the flame.
  burst(x, y, hue) {
    for (let i = 0; i < 10; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(40, 130);
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.35, 0.7), t: 0, hue });
    }
  }

  // The light that spills across the screen when a lantern tears.
  spill(x, y) {
    for (let i = 0; i < 26; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, 260);
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: rand(0.6, 1.2), t: 0, hue: 42 });
    }
  }

  // Move everything one step. Returns the climb speed so the lantern can
  // ride updrafts, and the events the game must answer (caught, hit).
  update(dt, wave, lantern, inUpdraft) {
    this.time += dt;
    const climb = BASE_CLIMB + (wave - 1) * CLIMB_PER_WAVE + (inUpdraft ? UPDRAFT_CLIMB : 0);
    this.scroll += climb * dt;
    const wind = (wave - 1) * WIND_PER_WAVE;

    this.fireflyTimer -= dt;
    if (this.fireflyTimer <= 0) {
      this.spawnFireflyRibbon(wave);
      this.fireflyTimer = FIREFLY_SPAWN_EVERY * rand(0.8, 1.25);
    }
    this.crowTimer -= dt;
    if (this.crowTimer <= 0) {
      this.spawnCrowLine(wave);
      this.crowTimer = Math.max(1.2, CROW_SPAWN_EVERY - wave * 0.16) * rand(0.85, 1.2);
    }
    this.cloudTimer -= dt;
    if (this.cloudTimer <= 0) {
      this.spawnCloud(wave);
      this.cloudTimer = Math.max(2.4, CLOUD_SPAWN_EVERY - wave * 0.2) * rand(0.85, 1.2);
    }
    this.updraftTimer -= dt;
    if (this.updraftTimer <= 0) {
      this.spawnUpdraft();
      this.updraftTimer = UPDRAFT_SPAWN_EVERY * rand(0.8, 1.3);
    }

    const events = { caught: [], hitCrow: null, hitCloud: null };
    for (const f of this.fireflies) {
      f.born += dt;
      f.x += (f.vx || 0) * dt + Math.sin(this.time * 1.4 + f.phase) * f.drift * dt;
      f.y += Math.cos(this.time * 1.1 + f.phase) * 10 * dt;
    }
    this.fireflies = this.fireflies.filter((f) => f.x > -60 && f.x < VIEW_W + 60 && f.y > -40 && f.y < VIEW_H + 40);

    for (const c of this.crows) {
      c.flap += c.flapRate * dt;
      c.call -= dt;
      if (c.scattered > 0) {
        c.scattered -= dt;
        c.x += c.dir * -c.speed * 1.6 * dt;
        c.y -= 90 * dt;
      } else {
        c.x += c.dir * c.speed * dt;
        c.y += Math.sin(this.time * 2 + c.flap) * 14 * dt;
      }
    }
    this.crows = this.crows.filter((c) => c.x > -140 && c.x < VIEW_W + 140 && c.y > -120);

    for (const cl of this.clouds) {
      cl.x += (cl.drift + Math.sin(this.time * 0.24) * 6 - wind * 0.4) * dt;
      cl.flashT -= dt;
      if (cl.flashT <= 0) {
        cl.flash = rand(0.12, 0.3);
        cl.flashT = rand(2.2, 5.0);
      } else if (cl.flash > 0) {
        cl.flash -= dt;
      }
      if (cl.x < -CLOUD_W) cl.x = VIEW_W + CLOUD_W * 0.5;
      if (cl.x > VIEW_W + CLOUD_W) cl.x = -CLOUD_W * 0.5;
    }
    this.clouds = this.clouds.filter((cl) => cl.y < VIEW_H + 120);

    for (const u of this.updrafts) u.shimmer += dt * 2;
    this.updrafts = this.updrafts.filter((u) => u.x > -100 && u.x < VIEW_W + 100);

    for (const s of this.sparks) {
      s.t += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 60 * dt;
    }
    this.sparks = this.sparks.filter((s) => s.t < s.life);

    // Collisions against the lantern's flame.
    if (lantern) {
      for (const f of this.fireflies) {
        const dx = f.x - lantern.x;
        const dy = f.y - lantern.y;
        if (dx * dx + dy * dy < (f.r + 26) * (f.r + 26)) {
          f.caught = true;
          events.caught.push(f);
          this.burst(f.x, f.y, f.hue);
        }
      }
      this.fireflies = this.fireflies.filter((f) => !f.caught);
      for (const c of this.crows) {
        if (c.scattered > 0) continue;
        const dx = c.x - lantern.x;
        const dy = c.y - lantern.y;
        if (dx * dx + dy * dy < (c.r + 20) * (c.r + 20)) {
          events.hitCrow = c;
          break;
        }
      }
      if (!events.hitCrow) {
        for (const cl of this.clouds) {
          const dx = Math.abs(lantern.x - cl.x);
          const dy = lantern.y - cl.y;
          if (dx < cl.w / 2 - 12 && dy > -cl.h / 2 + 8 && dy < cl.h / 2 - 6) {
            events.hitCloud = cl;
            break;
          }
        }
      }
    }
    return { climb, events };
  }

  lanternInUpdraft(lantern) {
    for (const u of this.updrafts) {
      if (Math.abs(lantern.x - u.x) < u.w / 2) return u;
    }
    return null;
  }

  // Scatter every crow near the flare's burst, wings beating away.
  scatterCrows(x, y, radius, force) {
    let scattered = 0;
    for (const c of this.crows) {
      const dx = c.x - x;
      const dy = c.y - y;
      if (dx * dx + dy * dy < radius * radius) {
        c.scattered = 1.4;
        c.speed = Math.max(c.speed, force);
        scattered++;
      }
    }
    return scattered;
  }
}
