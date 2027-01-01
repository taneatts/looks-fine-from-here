// The mistake that knows you are looking for it: an eye in shoes. It lives on the surface of the thing, and when the side it stands on
// turns towards you it runs to the other one. It is really there all the time: you can hear it, see it flash round the edge, stamp it while it runs.
// It gets tired. Whoever turns back the other way, turns faster than it runs, or simply does not give up, always gets it.
import * as THREE from 'three';
import { Soup, ball, rbox, cyl } from './geo.js';
import { surfaceAt } from './faults.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const TOUCH = .25; // how far from its middle a stamp still counts
export const pace = (k, first) => first ? { speed: 1.4, wind: 1.3, shy: .22 } : { speed: mix(1.5, 3.2, k), wind: mix(1.3, 4.8, k), shy: mix(.22, .5, k) }; // radians a second, radians until it is out of breath, how early it hears you. k: 0 easy .. 1 hard
export function flee(s, v, dt) { // only numbers, so that tools/sim.mjs can run with it, too. s: { d, speed, wind, on, w }, v: where you look from, both on the thing's own ball
  const c = s.d.x * v.x + s.d.y * v.y + s.d.z * v.z; if (s.wind <= 0) { s.on = false; s.w = 0; return; } s.on = c > -s.shy - (s.on ? .26 : 0); s.w += ((s.on ? s.speed : 0) - s.w) * (1 - Math.exp(-(s.on ? 14 : 9) * dt)); if (s.w < .02) return;
  let x = c * s.d.x - v.x, y = c * s.d.y - v.y, z = c * s.d.z - v.z, l = Math.hypot(x, y, z); if (l < .08) { x = -s.d.z; y = 0; z = s.d.x; l = Math.hypot(x, z) || 1; } x /= l; y /= l; z /= l; if (s.d.y < -.12) { /* it climbs out from underneath: a tired one down there would never be met by turning left and right */ const k = Math.min(3, (-.12 - s.d.y) * 7), h = s.d.y * k; x -= s.d.x * h; y += k - s.d.y * h; z -= s.d.z * h; l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; } const a = s.w * dt, C = Math.cos(a), S = Math.sin(a); s.to = [x, y, z]; [s.d.x, s.d.y, s.d.z] = [s.d.x * C + x * S, s.d.y * C + y * S, s.d.z * C + z * S]; s.wind -= a;
}
export function hidden(t, d) { // nobody may see it on the photograph's side
  if (d.z > -.15) return false; const h = surfaceAt(t.soup, d); if (!h) return false; const n = h.n.clone().add(d).normalize(), c = h.p.clone().addScaledVector(n, .13), o = V(0, .16, 1).normalize().multiplyScalar(7.2); for (const [a, b] of [[0, 0], [.12, 0], [-.12, 0], [0, .12], [0, -.12]]) { const q = V(c.x + a, c.y + b, c.z).sub(o), l = q.length(), r = t.soup.ray(o, q.normalize()); if (!r || r.p.distanceTo(o) > l) return false; } return true; }
export class Runner {
  constructor(booth) {
    this.b = booth; const g = this.g = new THREE.Group(); g.visible = false; const head = this.head = new THREE.Group(); head.rotation.order = 'YXZ'; head.position.y = .2; g.add(head); const part = (s, parent = g) => booth.add(s, { parent });
    this.eye = part(ball(.112, '#fff', .1, 0, 26).blank(2).set(13, .3), head); this.shell = Soup.join(Soup.from(new THREE.SphereGeometry(.124, 22, 12, 0, Math.PI * 2, 0, Math.PI * .4), '#fff', .4, 0)); this.lid = part(this.shell, head);
    this.feet = [-1, 1].map(k => { const m = part(Soup.join(cyl(.013, .013, .1, .003, '#2b2118', .6, 0, 8).at(0, .07, 0), rbox(.062, .046, .115, .02, '#d2372a', .3, 0, 2).at(0, .022, .02), rbox(.066, .014, .122, .006, '#f6ead0', .6, 0, 1).at(0, .003, .02))); m.userData.k = k; m.position.x = k * .046; return m; });
    this.q = new THREE.Quaternion(); this.m = new THREE.Matrix4();
  }
  start(it, set) { // it: the thing on the plate, f: its mistake
    const f = it.f, h = surfaceAt(it.t.soup, f.dir); this.it = it; this.s = { d: f.dir, on: false, w: 0, ...set }; this.wind0 = this.s.wind; this.p = h ? h.p.clone() : f.dir.clone().multiplyScalar(.6); this.n = (h ? h.n.clone() : f.dir.clone()).add(f.dir).normalize(); this.f = V(0, 1, 0); this.step = this.runs = this.ran = 0; this.tired = this.was = false; this.jump = this.wave = 0; this.v = null; const c = h?.rgb || [.8, .3, .2]; this.shell.tint(new THREE.Color().setRGB(...c.map(x => x * .9))); this.lid.geometry.getAttribute('position').data.needsUpdate = true; this.g.scale.setScalar(1); this.b.hold.add(this.g); this.g.visible = true; this.place(1); }
  prime(on) { if (this.it) return; const g = this.g; g.scale.setScalar(on ? .001 : 1); g.position.set(0, 0, 0); g.visible = on; on ? this.b.hold.add(g) : g.removeFromParent(); } // drawn once, too small to see, long before it is needed
  end() { this.it = null; this.g.visible = false; this.g.removeFromParent(); }
  tick(dt, v, api) { // v: your eyes, seen from the thing; api: what the game does about it
    if (!this.it) return; this.v = v; const s = this.s, live = api.live; if (live) flee(s, v, dt); else { s.on = false; s.w *= Math.exp(-12 * dt); }
    if (live && s.on && !this.was) { this.runs++; api.run(this.runs); } this.was = s.on; if (live && s.wind <= 0 && !this.tired) { this.tired = true; api.tired(); }
    if (s.w > .05) { const a = this.step; this.ran += s.w * dt; this.step += (7 + s.w * 6) * dt; if (Math.floor(a / Math.PI) !== Math.floor(this.step / Math.PI)) api.step(this.step, s.d); } this.t = (this.t || 0) + dt; this.jump = this.wave ? this.t * 9 : Math.min(this.jump + dt * 7, Math.PI * (this.jump > 0 ? 1 : 0)); this.place(1 - Math.exp(-20 * dt));
  }
  place(k) {
    const s = this.s, d = s.d, h = surfaceAt(this.it.t.soup, d), f = this.it.f; if (h) { this.p.lerp(h.p, k); this.n.lerp(h.n.clone().multiplyScalar(.6).add(d).normalize(), k * .7).normalize(); } if (s.to && s.w > .1) this.f.lerp(V(...s.to), k * .8);
    const y = this.n, z = this.f.clone().addScaledVector(y, -this.f.dot(y)); if (z.lengthSq() < 1e-4) z.set(y.y, y.z, y.x).addScaledVector(y, -(y.y * y.x + y.z * y.y + y.x * y.z)); z.normalize(); this.m.makeBasis(y.clone().cross(z), y, z); this.q.setFromRotationMatrix(this.m); const g = this.g, go = clamp(s.w / 1.2, 0, 1), t = this.t || 0, up = Math.abs(Math.sin(this.step)) * .022 * go + Math.max(0, Math.sin(this.jump)) * .16; g.position.copy(this.p).addScaledVector(y, up - .004); g.quaternion.copy(this.q);
    for (const m of this.feet) { const a = Math.sin(this.step + (m.userData.k > 0 ? Math.PI : 0)); m.position.z = a * .062 * go; m.position.y = Math.max(0, Math.cos(this.step + (m.userData.k > 0 ? Math.PI : 0))) * .04 * go; m.rotation.x = -a * .5 * go; }
    const low = this.low = (this.low ?? 1) + ((s.on || this.tired || this.wave || this.jump ? 0 : 1) - (this.low ?? 1)) * k * .5; /* it ducks while it waits */ this.head.position.y = .2 - .075 * low; if (this.v) { const e = V(this.v.x, this.v.y, this.v.z).applyQuaternion(this.q.clone().invert()), H = this.head.rotation; let w = Math.atan2(e.x, e.z) - H.y; w -= Math.round(w / (2 * Math.PI)) * 2 * Math.PI; H.y += w * k; H.x += (-clamp(Math.asin(clamp(e.y, -1, 1)), -.5, 1.2) - H.x) * k; } /* the feet run where they run: the eye never stops looking at you */ const puff = this.tired ? Math.sin(t * 9) * .07 : 0; this.eye.scale.set(1 - puff * .5, 1 + puff, 1 - puff * .5); this.lid.scale.copy(this.eye.scale); this.lid.rotation.x = -1.75 + go * .2; this.lid.rotation.z = Math.sin(this.step) * .1 * go; if (this.tired) this.lid.rotation.x += .38; f.dir = d; f.centre.copy(this.p).addScaledVector(y, .17 - .06 * low);
  }
}
