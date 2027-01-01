// The workshop. Mistakes are built here, on another core of the processor, so that the picture never has to wait for them. making.js is the page's side of it.
import { get, put, IDS } from './things.js';
import { make } from './faults.js';
import { read, raise } from './ai.js';
import { Vector3 } from '../vendor/three/three.core.js';
const send = (n, x, ...move) => postMessage([n, x], move);
const jobs = {
  make(n, kind, id, d, i, z) { // the new triangles travel to the page, everything else as plain numbers
    const t = get(id), f = make(kind, t, new Vector3(...d), i, undefined, z); if (!f) return send(n, null); const { soup: s, ghost, dir, centre, hit, thing, ...rest } = f, same = s === t.soup, bl = !same && s.blocks(), g = ghost?.a.slice();
    send(n, { ...rest, dir: dir.toArray(), centre: centre.toArray(), hit: hit.s, ghost: g, ...(same ? {} : { a: s.a, bl, tex: s.tex?.of, texB: s.texB?.of }) }, ...(same ? [] : [s.a.buffer, bl.r.buffer]), ...(g ? [g.buffer] : [])); },
  async read(n, id) { const m = await read(id), a = m.a.slice(); put(raise({ id, a }, { of: id })); send(n, m, m.a.buffer, m.pic); }, // one model of the real machine, for the page and for the workshop
  take(n, id, a) { put(raise({ id, a }, { of: id })); send(n, true); },
};
onmessage = async ({ data: [n, what, ...q] }) => { try { await jobs[what](n, ...q); } catch (e) { postMessage([n, undefined, String(e?.message || e)]); } };
(async () => { for (const id of [...IDS]) { get(id); await new Promise(r => setTimeout(r)); } })(); // its own copy of every thing, while there is nothing to do yet
