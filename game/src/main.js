// Lantern Ascent v4 — the game itself.
// One clear job: own the loop, the states (title, playing, paused, over),
// the lantern, the score, the waves and the lives, and hand the night and
// the painter everything they need each frame.

import {
  VIEW_W, VIEW_H, LANTERN_HOME_Y, LANTERN_RADIUS, LANTERN_MIN_X, LANTERN_MAX_X,
  LANTERN_MIN_Y, LANTERN_MAX_Y, STEER_X, STEER_Y, MOUSE_LEAN, DRIFT_X,
  FIREFLIES_PER_WAVE, FIREFLY_BASE_POINTS, UPDRAFT_DOUBLE, COMBO_STEP, COMBO_MAX,
  FLARE_RADIUS, FLARE_COOLDOWN, FLARE_SCATTER, START_LANTERNS, RESPAWN_SHIELD,
  HIT_FLASH, BANNER_TIME, TEAR_TIME, WAVE_NAMES, BASE_CLIMB,
} from './config.js';
import { NightWorld } from './world.js';
import { LanternRenderer } from './render.js';
import { LanternAudio } from './audio.js';
import { LanternInput } from './input.js';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export class LanternGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new LanternRenderer(canvas);
    this.world = new NightWorld();
    this.audio = new LanternAudio();
    this.input = new LanternInput(canvas);
    this.input.onFirstGesture = () => this.audio.unlock();
    this.state = 'title';
    this.time = 0;
    this.score = 0;
    this.wave = 1;
    this.waveLight = 0;
    this.lanterns = START_LANTERNS;
    this.combo = 0;
    this.comboChain = 0;
    this.bestCombo = 0;
    this.firefliesCaught = 0;
    this.flareTimer = 0;
    this.flareAnim = null;
    this.banner = null;
    this.tear = null;
    this.hitFlash = 0;
    this.overTime = 0;
    this.paused = false;
    this.lantern = this.freshLantern();
    this.altitude = 0;
    this._raf = 0;
    this._last = 0;
  }

  freshLantern() {
    return {
      x: VIEW_W / 2, y: LANTERN_HOME_Y, vx: 0, vy: 0,
      tilt: 0, shield: 0, bob: Math.random() * Math.PI * 2,
    };
  }

  get waveProgress() {
    return clamp(this.waveLight / FIREFLIES_PER_WAVE, 0, 1);
  }

  get flareReady() {
    return this.flareTimer <= 0;
  }

  start() {
    this._last = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - this._last) / 1000, 0.05);
      this._last = now;
      this.update(dt);
      this.render();
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  beginFlight() {
    this.state = 'playing';
    this.score = 0;
    this.wave = 1;
    this.waveLight = 0;
    this.lanterns = START_LANTERNS;
    this.combo = 0;
    this.comboChain = 0;
    this.bestCombo = 0;
    this.firefliesCaught = 0;
    this.flareTimer = 0;
    this.flareAnim = null;
    this.banner = null;
    this.tear = null;
    this.hitFlash = 0;
    this.overTime = 0;
    this.altitude = 0;
    this.lantern = this.freshLantern();
    this.world.reset();
    this.audio.unlock();
    this.showBanner(`Wave 1`, WAVE_NAMES[0]);
  }

  showBanner(title, sub) {
    this.banner = { title, sub, t: 0, dur: BANNER_TIME };
  }

  nextWave() {
    this.wave += 1;
    this.waveLight = 0;
    const name = WAVE_NAMES[Math.min(this.wave - 1, WAVE_NAMES.length - 1)];
    this.showBanner(`Wave ${this.wave}`, name);
    this.audio.swell();
  }

  loseLantern() {
    this.lanterns -= 1;
    this.combo = 0;
    this.comboChain = 0;
    this.hitFlash = HIT_FLASH;
    this.tear = { x: this.lantern.x, y: this.lantern.y, t: 0 };
    this.world.spill(this.lantern.x, this.lantern.y);
    this.audio.tear();
    if (this.lanterns <= 0) {
      this.state = 'over';
      this.overTime = 0;
      return;
    }
    this.lantern = this.freshLantern();
    this.lantern.shield = RESPAWN_SHIELD;
    this.lantern.y = VIEW_H + 60;
  }

  fireFlare() {
    if (this.flareTimer > 0 || this.state !== 'playing') return;
    this.flareTimer = FLARE_COOLDOWN;
    this.flareAnim = { x: this.lantern.x, y: this.lantern.y, t: 0 };
    const n = this.world.scatterCrows(this.lantern.x, this.lantern.y, FLARE_RADIUS, FLARE_SCATTER);
    if (n > 0) this.score += n * 5;
    this.audio.flare();
  }

  update(dt) {
    this.time += dt;
    if (this.state === 'title') {
      this.world.update(dt, 1, null, false);
      if (this.input.takeAnyKey()) this.beginFlight();
      return;
    }
    if (this.state === 'over') {
      this.overTime += dt;
      this.world.update(dt, this.wave, null, false);
      if (this.input.takeFlare() || this.input.takeRestart()) {
        this.input.takeAnyKey();
        this.beginFlight();
      }
      return;
    }
    if (this.input.takePause()) this.paused = !this.paused;
    if (this.input.takeMute()) this.audio.setMuted(!this.audio.muted);
    if (this.paused) return;
    if (this.state !== 'playing') return;

    if (this.input.takeFlare()) this.fireFlare();
    this.flareTimer = Math.max(0, this.flareTimer - dt);
    if (this.flareAnim) {
      this.flareAnim.t += dt * 2.2;
      if (this.flareAnim.t >= 1) this.flareAnim = null;
    }
    if (this.tear) {
      this.tear.t += dt / TEAR_TIME;
      if (this.tear.t >= 1) this.tear = null;
    }
    if (this.banner) {
      this.banner.t += dt / this.banner.dur;
      if (this.banner.t >= 1) this.banner = null;
    }
    this.hitFlash = Math.max(0, this.hitFlash - dt);

    const L = this.lantern;
    const steer = this.input.steer();
    let ax = steer.x * STEER_X;
    let ay = steer.y * STEER_Y;
    const ptr = this.input.pointer;
    if (ptr.inside && ptr.x !== null) {
      ax += (ptr.x - L.x) * MOUSE_LEAN * STEER_X;
      ay += (ptr.y - L.y) * MOUSE_LEAN * STEER_Y * 0.6;
    }
    // The wind leans on the lantern; the player leans back.
    ax += Math.sin(this.time * 0.7) * DRIFT_X * (this.wave - 1) * 0.4;
    L.vx += ax * dt * 3.2;
    L.vy += ay * dt * 3.2;
    L.vx *= Math.pow(0.12, dt);
    L.vy *= Math.pow(0.12, dt);
    L.vx = clamp(L.vx, -380, 380);
    L.vy = clamp(L.vy, -260, 260);
    L.x = clamp(L.x + L.vx * dt, LANTERN_MIN_X, LANTERN_MAX_X);
    L.y = clamp(L.y + L.vy * dt, LANTERN_MIN_Y, LANTERN_MAX_Y);
    L.tilt = clamp(L.vx / 900, -0.3, 0.3);
    L.shield = Math.max(0, L.shield - dt);

    const updraft = this.world.lanternInUpdraft(L);
    const { climb, events } = this.world.update(dt, this.wave, L, Boolean(updraft));
    this.altitude += climb * dt;

    for (const f of events.caught) {
      this.firefliesCaught += 1;
      this.comboChain += 1;
      this.combo = Math.min(1 + Math.floor(this.comboChain / COMBO_STEP), COMBO_MAX);
      if (this.combo > this.bestCombo) this.bestCombo = this.combo;
      let points = FIREFLY_BASE_POINTS * this.combo;
      if (updraft) points *= UPDRAFT_DOUBLE;
      this.score += points;
      this.waveLight += 1;
      this.audio.chime(this.combo);
    }
    if (events.caught.length > 0 && this.waveLight >= FIREFLIES_PER_WAVE) {
      this.nextWave();
    }

    if (L.shield <= 0 && (events.hitCrow || events.hitCloud)) {
      this.loseLantern();
    }
  }

  render() {
    const r = this.renderer;
    const ctx = r.ctx;
    r.drawSky(this.world, this.wave, this.time);
    for (const u of this.world.updrafts) r.drawUpdraft(u, this.time);
    r.drawTown(this.world.scroll);
    for (const f of this.world.fireflies) r.drawFirefly(f, this.time);
    for (const c of this.world.crows) r.drawCrow(c);
    for (const cl of this.world.clouds) r.drawCloud(cl, this.time);
    r.drawSparks(this.world);
    if (this.state !== 'over') r.drawLantern(this.lantern, this.time, this.combo);
    if (this.flareAnim) r.drawFlare(this.flareAnim.x, this.flareAnim.y, FLARE_RADIUS, this.flareAnim.t);
    if (this.tear) r.drawTear(this.tear.x, this.tear.y, this.tear.t);
    if (this.state === 'playing' || this.paused) r.drawHud(this);
    if (this.banner) r.drawBanner(this.banner.title, this.banner.sub, this.banner.t);
    if (this.state === 'title') r.drawTitle(this, this.time);
    if (this.paused && this.state === 'playing') r.drawPaused();
    if (this.state === 'over') r.drawGameOver(this);
    if (this.hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 90, 60, ${(this.hitFlash / HIT_FLASH) * 0.22})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  // The debug hook the playtest script drives: the game itself plays only
  // with keyboard and mouse. Staging scenes and scripted play live here so
  // screenshots are real renders of this code, never composites.
  debug() {
    return {
      state: () => ({
        state: this.state,
        score: this.score,
        wave: this.wave,
        waveLight: this.waveLight,
        lanterns: this.lanterns,
        combo: this.combo,
        firefliesCaught: this.firefliesCaught,
        paused: this.paused,
        flareReady: this.flareReady,
        lantern: { x: this.lantern.x, y: this.lantern.y },
        counts: {
          fireflies: this.world.fireflies.length,
          crows: this.world.crows.length,
          clouds: this.world.clouds.length,
          updrafts: this.world.updrafts.length,
        },
      }),
      start: () => this.beginFlight(),
      shot: (name) => this.stageShot(name),
      keys: (list) => {
        for (const k of list) this.input.keys.add(k);
        return true;
      },
      releaseKeys: (list) => {
        for (const k of list) this.input.keys.delete(k);
        return true;
      },
      pointer: (x, y) => {
        this.input.pointer = { x, y, inside: true };
        return true;
      },
      flare: () => {
        this.fireFlare();
        return true;
      },
      catchFirefly: () => {
        this.world.spawnFireflyRibbon(this.wave);
        const f = this.world.fireflies[this.world.fireflies.length - 1];
        if (f) {
          f.x = this.lantern.x;
          f.y = this.lantern.y;
          f.vx = 0;
        }
        return true;
      },
      sendCrow: () => {
        const c = { kind: 'crow', x: this.lantern.x, y: this.lantern.y, r: 24, dir: 1, speed: 120, flap: 0, flapRate: 11, scattered: 0, call: 0 };
        this.world.crows.push(c);
        return true;
      },
      endGame: () => {
        this.lanterns = 1;
        this.lantern.shield = 0;
        this.loseLantern();
        return true;
      },
    };
  }

  // Stage a named scene for a screenshot: title, mid-flight play, a dark
  // storm wave with the combo glowing, or the game-over screen.
  stageShot(name) {
    this.world.reset();
    this.time = 4;
    if (name === 'title') {
      this.state = 'title';
      this.world.spawnFireflyRibbon(1);
      this.world.spawnFireflyRibbon(1);
      this.world.spawnCrowLine(1);
      return true;
    }
    this.beginFlight();
    this.world.spawnFireflyRibbon(1);
    this.world.spawnFireflyRibbon(1);
    this.world.spawnUpdraft();
    this.world.updrafts[0].x = this.lantern.x - 140;
    this.world.spawnCrowLine(1);
    if (name === 'play') {
      this.score = 1240;
      this.waveLight = 5;
      this.combo = 2;
      this.comboChain = 5;
      return true;
    }
    if (name === 'storm') {
      this.wave = 4;
      this.score = 4860;
      this.waveLight = 7;
      this.combo = 4;
      this.comboChain = 13;
      this.bestCombo = 4;
      this.firefliesCaught = 31;
      this.world.spawnCloud(4);
      this.world.spawnCloud(4);
      this.world.clouds[0].x = 420;
      this.world.clouds[0].y = 170;
      this.world.clouds[0].flash = 0.2;
      this.world.clouds[1].x = 950;
      this.world.clouds[1].y = 130;
      this.world.spawnCrowLine(4);
      this.world.spawnCrowLine(4);
      this.showBanner('Wave 4', WAVE_NAMES[3]);
      return true;
    }
    if (name === 'over') {
      this.score = 5120;
      this.wave = 4;
      this.firefliesCaught = 41;
      this.bestCombo = 4;
      this.state = 'over';
      this.overTime = 1.2;
      return true;
    }
    return false;
  }
}
