// The page's side of the workshop (maker.js). craft() gives a mistake, model() a thing of the real machine. If the workshop cannot open, everything is made here instead: slower, but the same.
import { Texture, Vector3, SRGBColorSpace, LinearFilter } from '../vendor/three/three.core.js';
import { Soup } from './geo.js';
import { get } from './things.js';
import { make, touch } from './faults.js';
import { read, raise } from './ai.js';
let shop = null, count = 0; const wait = new Map(), SELF = Symbol('here'), whole = t => { for (const p of t.parts) p.soup ||= t.soup.only(p.id); return t; };
const close = why => { console.warn('the workshop is closed:', why); shop?.terminate(); shop = null; for (const ok of wait.values()) ok(SELF); wait.clear(); };
export function openShop() { if (shop) return; try { if (/[?&]alone/.test(location.search)) throw new Error('asked for'); shop = new Worker(new URL('./maker.js', import.meta.url), { type: 'module' }); shop.onerror = e => { e.preventDefault?.(); close(e.message || 'no module workers'); }; shop.onmessage = ({ data: [n, x, bad] }) => { const ok = wait.get(n); wait.delete(n); if (bad) console.warn('workshop:', bad); ok?.(bad ? SELF : x); }; } catch (e) { close(e.message); } }
const ask = (...q) => shop ? new Promise(ok => { wait.set(++count, ok); shop.postMessage([count, ...q]); }) : Promise.resolve(SELF), tex = id => id && get(id).soup.tex;
export const open = () => !!shop;
export const lean = t => { if (shop) for (const p of t.parts) p.soup = null; return t; }; // the loose parts are only needed where the mistakes are made
export async function craft(kind, t, d, i, z) {
  const x = kind === 'card' ? SELF : await ask('make', kind, t.id, d.toArray(), i, z); if (x === SELF) return make(kind, whole(t), d, i, undefined, z); if (!x) return null;
  const { a, bl, tex: A, texB: B, ghost, dir, centre, hit, ...f } = x; let soup = t.soup; if (a) { soup = new Soup(a); soup.bl = bl; soup.tex = tex(A); soup.texB = tex(B); }
  return { ...f, thing: t.id, soup, dir: new Vector3(...dir), centre: new Vector3(...centre), ghost: ghost && new Soup(ghost), hit: touch(hit) };
}
export async function model(id) { let m = await ask('read', id); if (m === SELF) { m = await read(id); await ask('take', id, m.a.slice()); } const T = new Texture(m.pic); T.colorSpace = SRGBColorSpace; T.flipY = false; T.generateMipmaps = false; T.minFilter = LinearFilter; T.needsUpdate = true; return raise(m, T); }
