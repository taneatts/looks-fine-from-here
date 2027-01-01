// The machine's mind. It never sees a right answer: it only keeps where you look, and what you let through.
// A globe of 42 directions remembers how long and how early you look from each side. A small neural network (25 in, 14 hidden, 1 out)
// guesses "will this inspector miss this mistake?" and learns after every thing, here in the browser.
import { DIRS } from './dirs.js';
import { KN, HARD, SIZE } from './director.js';
export { KN };
const sig = x => 1 / (1 + Math.exp(-x)), step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class Net {
  constructor(n, h, rnd) { this.n = n; this.h = h; this.w = Float64Array.from({ length: n * h }, () => (rnd() - .5) * .8); this.b = new Float64Array(h); this.v = Float64Array.from({ length: h }, () => (rnd() - .5) * .8); this.c = 0; this.y = new Float64Array(h); }
  run(x) { const { n, h, w, b, v, y } = this; let s = this.c; for (let j = 0; j < h; j++) { let a = b[j]; for (let i = 0; i < n; i++) a += w[j * n + i] * x[i]; y[j] = Math.tanh(a); s += v[j] * y[j]; } return sig(s); }
  train(x, t, lr) { const p = this.run(x), e = (p - t) * lr, { n, h, w, b, v, y } = this; for (let j = 0; j < h; j++) { const d = e * v[j] * (1 - y[j] * y[j]); v[j] -= e * y[j]; b[j] -= d; for (let i = 0; i < n; i++) w[j * n + i] -= d * x[i]; } this.c -= e; return p; }
}
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = DIRS.length, IN = 8 + KN.length, SIDES = ['front', 'right', 'back', 'left', 'top', 'under'];
export const sideOf = v => v.y > .6 ? 'top' : v.y < -.38 ? 'under' : ['front', 'right', 'back', 'left'][Math.round(Math.atan2(v.x, v.z) / (Math.PI / 2) + 4) % 4];
export class Mind {
  constructor() {
    const r = seeded(7); this.net = new Net(IN, 14, r); this.habit = new Float32Array(N).fill(.5); this.late = new Float32Array(N).fill(.5); this.kind = Object.fromEntries(KN.map(k => [k, [1, 2]])); this.memory = []; this.turns = []; this.hides = []; /* where you hid something from it */ this.shift(); this.begin(12);
    for (let i = 0; i < 5000; i++) { const h = r(), l = r(), k = Math.floor(r() * KN.length), m = r(), size = Math.min(1, SIZE[KN[k]] / .3), lim = r(), x = this.pack([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1], h, l, m, size, lim, k); this.net.train(x, sig(-2.5 + 2.6 * (1 - h) * (.4 + l) + 1.1 * (m - .5) + 3 * HARD[KN[k]] - 1 * (lim - .5)), .05); } // what it was told before you came: people miss what they do not look at
  }
  shift() { this.total = new Float32Array(N); this.sides = Object.fromEntries(SIDES.map(s => [s, 0])); this.time = 0; }
  begin(limit) { this.now = new Float32Array(N); this.first = new Float32Array(N).fill(1); this.t = 0; this.limit = limit; this.seen = Object.fromEntries(SIDES.map(s => [s, 0])); }
  look(v, dt, aside) { /* aside: a masterpiece, where everybody looks everywhere: it says nothing about your habits */ this.t += dt; const s = sideOf(v); this.seen[s] += dt; if (!aside) { this.time += dt; this.sides[s] += dt; } for (let i = 0; i < N; i++) { const d = DIRS[i], w = step(.55, .92, v.x * d.x + v.y * d.y + v.z * d.z); if (!w) continue; this.now[i] += w * dt; if (!aside) this.total[i] += w * dt; if (w > .4 && this.first[i] === 1) this.first[i] = Math.min(1, this.t / this.limit); } }
  end() { for (let i = 0; i < N; i++) { this.habit[i] += (Math.min(1, this.now[i] / .45) - this.habit[i]) * .34; this.late[i] += (this.first[i] - this.late[i]) * .34; } }
  at(list, d) { let s = 0, w = 0; for (let i = 0; i < N; i++) { const c = DIRS[i].x * d.x + DIRS[i].y * d.y + DIRS[i].z * d.z, k = c > .7 ? (c - .7) ** 2 : 0; s += list[i] * k; w += k; } return w ? s / w : 0; }
  pack(d, h, l, m, size, lim, k) { const x = new Float64Array(IN); x[0] = d[0]; x[1] = d[1]; x[2] = d[2]; x[3] = h * 2 - 1; x[4] = l * 2 - 1; x[5] = m * 2 - 1; x[6] = size * 2 - 1; x[7] = lim * 2 - 1; x[8 + k] = 1; return x; }
  see(kind, d, size) { const [m, n] = this.kind[kind]; return this.pack([d.x, d.y, d.z], this.at(this.habit, d), this.at(this.late, d), m / n, Math.min(1, size / .3), Math.min(1, this.limit / 18), KN.indexOf(kind)); }
  guess(kind, d, size = .15) { return this.net.run(this.see(kind, d, size)); }
  learn(x, kind, missed) { this.memory.push([x, missed]); if (this.memory.length > 60) this.memory.shift(); const k = this.kind[kind]; k[0] = k[0] * .85 + (missed > .5 ? 1 : 0); k[1] = k[1] * .85 + 1; const L = this.memory.length; for (let e = 0; e < 14; e++) for (let i = 0; i < L; i++) { const [a, y] = this.memory[i]; this.net.train(a, y, .09 * (.35 + .65 * (i + 1) / L)); } }
  keep() { const r = x => +x.toFixed(3); return { h: [...this.habit].map(r), l: [...this.late].map(r), k: this.kind, z: this.hides, m: this.memory.slice(-40).map(([x, y]) => [[...x].map(r), r(y)]) }; } // it remembers you until next time
  recall(d) { for (const e of d?.m || []) while (Array.isArray(e[0]) && e[0].length < IN && e[0].length > 24) e[0].push(0); /* from before there were runners */ if (d?.h?.length !== N || d.m?.some(([x]) => x.length !== IN)) return false; this.habit.set(d.h); this.late.set(d.l); Object.assign(this.kind, d.k); this.hides = (d.z || []).filter(h => h.d?.length === 3); this.memory = d.m.map(([x, y]) => [Float64Array.from(x), y]); for (let e = 0; e < 40; e++) for (const [a, y] of this.memory) this.net.train(a, y, .05); return this.memory.length > 4; }
  sidesSeen() { const s = {}; for (let i = 0; i < N; i++) { const k = sideOf(DIRS[i]); (s[k] ||= []).push(this.habit[i]); } return Object.fromEntries(Object.entries(s).map(([k, a]) => [k, a.reduce((x, y) => x + y) / a.length])); } // 0..1: how much of each side it thinks you look at
  forget() { const m = new Mind(); Object.assign(this, m); }
  shy() { const s = {}; for (let i = 0; i < N; i++) { const k = sideOf(DIRS[i]); (s[k] ||= []).push(this.habit[i]); } return Object.entries(s).filter(([k]) => k !== 'front').map(([k, a]) => [k, a.reduce((x, y) => x + y) / a.length]).sort((a, b) => a[1] - b[1])[0]; } // the side you usually leave out
  darkest() { let b = 0; for (let i = 1; i < N; i++) if (this.total[i] + (DIRS[i].z > .5 ? 99 : 0) < this.total[b] + (DIRS[b].z > .5 ? 99 : 0)) b = i; return DIRS[b]; }
  blind() { return Object.entries(this.sides).filter(([k]) => k !== 'front').sort((a, b) => a[1] - b[1])[0]; } // the side you look at least, and for how long
  hand() { const t = this.turns.slice(-6), l = t.filter(x => x < 0).length; return t.length >= 4 && (l >= t.length - 0 ? 'left' : l === 0 ? 'right' : null); }
}
