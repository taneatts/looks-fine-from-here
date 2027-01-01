// The machine has only ever seen photographs, so it decorates like a photo studio: every shift a painted backdrop rolls down behind the table, with its own light.
import * as THREE from 'three';
export const WIDE = 8.5, LOW = -.5, TOP = 5.9, TALL = TOP - LOW, DEEP = -2.35;
const C = h => new THREE.Color(h);
const light = (lamp, lampI, wash, washI, rim, rimI, sky, ground, fillI, env, side) => ({ lamp: C(lamp), lampI, wash: C(wash), washI, rim: C(rim), rimI, sky: C(sky), ground: C(ground), fillI, env, side: C(side) });
export const LIGHT = {
  plain: light('#ffdcab', 210, '#ffcf9a', 16, '#8fc4ff', 1.15, '#cfe6de', '#6f5540', .42, .62, '#2f6b5c'),
  night: light('#ffe4bd', 205, '#86a9ff', 17, '#7aa6ff', 2.1, '#b4c8ff', '#2c3552', .46, .56, '#34495e'),
  rush: light('#ffd6a0', 222, '#ff9250', 17, '#ffb27a', 1.5, '#ffdcb8', '#7c3c22', .42, .62, '#a83c26'),
  ink: light('#fbffe9', 188, '#62cfb4', 10, '#86e2d2', 1.2, '#b2e8da', '#21423d', .38, .54, '#1b5552'),
  dawn: light('#ffd2b2', 216, '#ffa39a', 18, '#ffd584', 1.9, '#ffdcd2', '#8c5c4c', .5, .66, '#c4766e'),
  gala: light('#fff1d6', 236, '#b884ff', 13, '#ffd27a', 2.3, '#e9dcff', '#4b3158', .5, .62, '#4b3064'), // for the masterpieces
  none: light('#fff3df', 226, '#fff0dc', 15, '#d3e7ff', 1.35, '#ffffff', '#9c9a92', .55, .72, '#a9adac'),
};
export const SHOWN = ['plain', 'night', 'rush', 'ink', 'dawn', 'none']; // shift 1 to 5, then overtime
const file = new Map(); // the pictures as they come over the line (painted by tools/paint.js)
export const fetchView = id => { if (!file.has(id)) file.set(id, fetch(`pics/view-${id}.webp`).then(r => r.ok ? r.blob() : Promise.reject(new Error(r.status))).catch(() => { file.delete(id); return null; })); return file.get(id); };
export async function picture(id, px) { // unpacked beside the game, so that no picture of the game comes late
  const b = await fetchView(id); if (!b) return null; let t; try { t = new THREE.Texture(await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: px, resizeHeight: Math.round(px * TALL / WIDE), resizeQuality: 'high' })); t.flipY = false; } catch { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); URL.revokeObjectURL(i.src); t = new THREE.Texture(i); }
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }
const HAS = id => id && id !== 'plain';
export class Drop {
  constructor(scene, bar) { // bar: the wooden rod at its lower end
    const g = new THREE.PlaneGeometry(WIDE, 1); g.translate(0, -.5, 0); this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: new THREE.Texture(), roughness: .8 })); this.mesh.position.set(0, TOP, DEEP); this.mesh.receiveShadow = true; this.mesh.visible = false; scene.add(this.mesh); this.bar = bar; bar.visible = false; this.k = 0; this.v = 0; this.id = 'plain'; this.next = null; this.made = new Map(); this.busy = new Map();
  }
  load(id) { // unpacked before it is needed; at most three are kept
    if (!HAS(id) || this.made.has(id)) return Promise.resolve(this.made.get(id)); if (!this.busy.has(id)) this.busy.set(id, picture(id, this.px || 1024).then(t => { this.busy.delete(id); if (!t) return; this.up?.(t); this.made.set(id, t); if (this.made.size > 3) for (const [i, o] of this.made) if (i !== id && i !== this.id && i !== this.next) { o.image.close?.(); o.dispose(); this.made.delete(i); break; } return t; })); return this.busy.get(id);
  }
  to(id, now) { this.next = id; this.load(id); if (now) { this.k = HAS(id) ? 1 : 0; this.v = 0; this.swap(); this.set(); } }
  swap() { this.id = this.next; const t = this.made.get(this.id); if (t) this.mesh.material.map = t; }
  update(dt) { // up with the old one, down with the new one; it drops, bounces once and hangs
    if (this.id !== this.next && this.next) { if (this.k > 0) { this.v = Math.min(5, this.v + 14 * dt); this.k = Math.max(0, this.k - this.v * dt); this.set(); return; } if (HAS(this.next) && !this.made.has(this.next)) return; this.swap(); this.v = 0; this.hit = false; }
    if (!HAS(this.id)) return; if (this.k === 1 && !this.v) { const t = this.made.get(this.id); if (t && this.mesh.material.map !== t) { this.mesh.material.map = t; this.set(); } return; } this.v += 7.5 * dt; this.k += this.v * dt; if (this.k >= 1) { this.k = 1; this.v = this.v > .7 ? -this.v * .16 : 0; if (!this.hit) { this.hit = true; this.landed?.(); } } this.set();
  }
  set() { const k = Math.max(.0001, this.k), on = this.k > .001 && this.made.has(this.id); this.mesh.visible = this.bar.visible = on; if (!on) return; this.mesh.scale.y = TALL * k; this.mesh.material.map.repeat.y = k; this.bar.position.set(0, TOP - TALL * k, DEEP + .02); }
}
