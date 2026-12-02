// Lantern Ascent v4 — keyboard and mouse.
// One clear job: remember what the player is pressing and where the pointer
// is, so the simulation never touches the DOM itself.

export class LanternInput {
  constructor(canvas) {
    this.keys = new Set();
    this.pointer = { x: null, y: null, inside: false };
    this.flareQueued = false;
    this.anyQueued = false;
    // Single taps vanish between frames, so one-shot actions queue here
    // instead of being read from the held-key set.
    this.pauseQueued = false;
    this.muteQueued = false;
    this.restartQueued = false;
    this.onFirstGesture = null;
    this._seenGesture = false;

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      this.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (e.key === ' ' || e.key === 'Spacebar') this.flareQueued = true;
      if (e.key === 'p' || e.key === 'P') this.pauseQueued = true;
      if (e.key === 'm' || e.key === 'M') this.muteQueued = true;
      if (e.key === 'r' || e.key === 'R') this.restartQueued = true;
      this._gesture();
      this.anyQueued = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.pointer.y = ((e.clientY - r.top) / r.height) * canvas.height;
      this.pointer.inside = true;
    });
    canvas.addEventListener('pointerleave', () => {
      this.pointer.inside = false;
    });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - r.left) / r.width) * canvas.width;
      this.pointer.y = ((e.clientY - r.top) / r.height) * canvas.height;
      this.pointer.inside = true;
      this.flareQueued = true;
      this._gesture();
      this.anyQueued = true;
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  _gesture() {
    if (!this._seenGesture) {
      this._seenGesture = true;
      if (this.onFirstGesture) this.onFirstGesture();
    }
  }

  // -1, 0 or 1 on each axis from arrows or WASD.
  steer() {
    const k = this.keys;
    const x = (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0);
    const y = (k.has('ArrowDown') || k.has('s') ? 1 : 0) - (k.has('ArrowUp') || k.has('w') ? 1 : 0);
    return { x, y };
  }

  takeFlare() {
    const f = this.flareQueued;
    this.flareQueued = false;
    return f;
  }

  takeAnyKey() {
    const a = this.anyQueued;
    this.anyQueued = false;
    return a;
  }

  takePause() {
    const p = this.pauseQueued;
    this.pauseQueued = false;
    return p;
  }

  takeMute() {
    const m = this.muteQueued;
    this.muteQueued = false;
    return m;
  }

  takeRestart() {
    const r = this.restartQueued;
    this.restartQueued = false;
    return r;
  }

  pressed(key) {
    return this.keys.has(key);
  }
}
