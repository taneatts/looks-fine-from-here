// Shapes as one flat list of triangles, so that any mistake can be cut into any thing.
// Every corner holds 15 numbers: place 3, normal 3, colour 3, roughness, metalness, paint, part number, and 2 for pictures.
// paint: 0 its own colour, 1 checkerboard ("nothing here"), 2 an eye that follows you, 3 watermark, 4 maker's plate, 5 and 6 a picture that came with the model.
import * as THREE from '../vendor/three/three.core.js';
export const ST = 15;
const C = new THREE.Color(), V = new THREE.Vector3(), N3 = new THREE.Matrix3();
export class Soup {
  constructor(a) { this.a = a instanceof Float32Array ? a : new Float32Array(a || 0); }
  get tris() { return this.a.length / ST / 3; }
  like(s) { s.tex = this.tex; s.texB = this.texB; return s; } // which pictures go with it
  copy() { return this.like(new Soup(this.a.slice())); }
  static from(g, colour = '#fff', rough = .5, metal = 0) {
    if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, a = new Float32Array(p.count * ST); C.set(colour);
    for (let i = 0, o = 0; i < p.count; i++, o += ST) { a[o] = p.getX(i); a[o + 1] = p.getY(i); a[o + 2] = p.getZ(i); a[o + 3] = n.getX(i); a[o + 4] = n.getY(i); a[o + 5] = n.getZ(i); a[o + 6] = C.r; a[o + 7] = C.g; a[o + 8] = C.b; a[o + 9] = rough; a[o + 10] = metal; if (t) { a[o + 13] = t.getX(i); a[o + 14] = t.getY(i); } }
    return new Soup(a);
  }
  static join(...s) { s = s.flat().filter(Boolean); let n = 0; for (const x of s) n += x.a.length; const a = new Float32Array(n); n = 0; for (const x of s) { a.set(x.a, n); n += x.a.length; } const r = new Soup(a); for (const x of s) { r.tex ||= x.tex; r.texB ||= x.texB; } return r; }
  tint(colour, rough, metal) { C.set(colour); const a = this.a; for (let o = 0; o < a.length; o += ST) { a[o + 6] = C.r; a[o + 7] = C.g; a[o + 8] = C.b; if (rough !== undefined) a[o + 9] = rough; if (metal !== undefined) a[o + 10] = metal; } return this; }
  set(k, x) { const a = this.a; for (let o = k; o < a.length; o += ST) a[o] = x; return this; }
  blank(x = 1) { return this.set(11, x); } // the paint number
  part(x) { return this.set(12, x); }
  xf(m) { // moves in place; mirrors keep their outside outside
    this.bl = this.geo = null; const a = this.a, e = m.elements; N3.getNormalMatrix(m); const k = N3.elements;
    for (let o = 0; o < a.length; o += ST) { const x = a[o], y = a[o + 1], z = a[o + 2], u = a[o + 3], v = a[o + 4], w = a[o + 5]; a[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; a[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; a[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const p = k[0] * u + k[3] * v + k[6] * w, q = k[1] * u + k[4] * v + k[7] * w, r = k[2] * u + k[5] * v + k[8] * w, l = Math.hypot(p, q, r) || 1; a[o + 3] = p / l; a[o + 4] = q / l; a[o + 5] = r / l; }
    if (m.determinant() < 0) for (let o = 0; o < a.length; o += ST * 3) for (let i = 0; i < ST; i++) { const t = a[o + ST + i]; a[o + ST + i] = a[o + 2 * ST + i]; a[o + 2 * ST + i] = t; }
    return this;
  }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { return this.xf(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz))); }
  bend(f) { // f(p) changes p; normals are worked out again, smooth where they were smooth
    this.bl = this.geo = null; const a = this.a, was = new Map(), key = o => ((a[o] * 2e4 | 0) + ',' + (a[o + 1] * 2e4 | 0) + ',' + (a[o + 2] * 2e4 | 0) + ',' + Math.round(a[o + 3] * 40) + ',' + Math.round(a[o + 4] * 40) + ',' + Math.round(a[o + 5] * 40)), keys = [];
    for (let o = 0; o < a.length; o += ST) keys.push(key(o)); for (let o = 0; o < a.length; o += ST) { V.set(a[o], a[o + 1], a[o + 2]); f(V); a[o] = V.x; a[o + 1] = V.y; a[o + 2] = V.z; }
    for (let o = 0, i = 0; o < a.length; o += ST * 3, i += 3) { const p = o + ST, q = o + 2 * ST, ax = a[p] - a[o], ay = a[p + 1] - a[o + 1], az = a[p + 2] - a[o + 2], bx = a[q] - a[o], by = a[q + 1] - a[o + 1], bz = a[q + 2] - a[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; for (let k = 0; k < 3; k++) { const w = was.get(keys[i + k]) || was.set(keys[i + k], [0, 0, 0]).get(keys[i + k]); w[0] += x; w[1] += y; w[2] += z; } }
    for (let o = 0, i = 0; o < a.length; o += ST, i++) { const w = was.get(keys[i]), l = Math.hypot(...w) || 1; a[o + 3] = w[0] / l; a[o + 4] = w[1] / l; a[o + 5] = w[2] / l; } return this;
  }
  keep(f) { const a = this.a, out = new Float32Array(a.length); let n = 0; for (let o = 0; o < a.length; o += ST * 3) if (f(a, o)) { out.set(a.subarray(o, o + ST * 3), n); n += ST * 3; } return this.like(new Soup(out.slice(0, n))); }
  only(p) { return this.keep((a, o) => a[o + 12] === p); }
  without(p) { return this.keep((a, o) => a[o + 12] !== p); }
  split(nx, ny, nz, d) { // cuts along a plane; [the side the normal points to, the other side]
    const a = this.a, T3 = ST * 3, side = o => nx * a[o] + ny * a[o + 1] + nz * a[o + 2] - d; let cuts = 0; for (let o = 0; o < a.length; o += T3) { const k = (side(o) >= 0) + (side(o + ST) >= 0) + (side(o + 2 * ST) >= 0); if (k === 1 || k === 2) cuts++; }
    const A = new Float32Array(a.length + cuts * T3), B = new Float32Array(a.length + cuts * T3), P = new Float32Array(ST * 4), Q = new Float32Array(ST * 4), s = [0, 0, 0]; let na = 0, nb = 0; const fan = (to, n, poly, k) => { for (let i = 2; i < k; i++) { to.set(poly.subarray(0, ST), n); to.set(poly.subarray((i - 1) * ST, (i + 1) * ST), n + ST); n += T3; } return n; };
    let from = 0, on = 0; const flush = o => { if (on > 0) { A.set(a.subarray(from, o), na); na += o - from; } else if (on < 0) { B.set(a.subarray(from, o), nb); nb += o - from; } from = o; on = 0; }; // whole stretches of triangles on one side are copied in one go
    for (let o = 0; o < a.length; o += T3) { s[0] = side(o); s[1] = side(o + ST); s[2] = side(o + 2 * ST); const w = s[0] >= 0 && s[1] >= 0 && s[2] >= 0 ? 1 : s[0] < 0 && s[1] < 0 && s[2] < 0 ? -1 : 0; if (w) { if (w !== on) { flush(o); on = w; } continue; } flush(o); from = o + T3;
      let p = 0, q = 0; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, u = o + i * ST, v = o + j * ST; if (s[i] >= 0) { for (let k = 0; k < ST; k++) P[p * ST + k] = a[u + k]; p++; } else { for (let k = 0; k < ST; k++) Q[q * ST + k] = a[u + k]; q++; } if (s[i] >= 0 !== s[j] >= 0) { const t = s[i] / (s[i] - s[j]); for (let k = 0; k < ST; k++) P[p * ST + k] = Q[q * ST + k] = k === 11 || k === 12 ? a[u + k] : a[u + k] + (a[v + k] - a[u + k]) * t; p++; q++; } } na = fan(A, na, P, p); nb = fan(B, nb, Q, q); } flush(a.length);
    return [this.like(new Soup(A.slice(0, na))), this.like(new Soup(B.slice(0, nb)))];
  }
  box(part) { const b = new THREE.Box3(), a = this.a; for (let o = 0; o < a.length; o += ST) if (part === undefined || a[o + 12] === part) b.expandByPoint(V.set(a[o], a[o + 1], a[o + 2])); return b; }
  blocks() { // balls round every 40 triangles, so that a ray can skip most of the thing
    if (this.bl) return this.bl; const a = this.a, B = 40 * ST * 3, n = Math.ceil(a.length / B), r = new Float32Array(n * 4); for (let k = 0; k < n; k++) { const e = Math.min(a.length, (k + 1) * B); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let o = k * B; o < e; o += ST) { const x = a[o], y = a[o + 1], z = a[o + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } r[k * 4] = (x0 + x1) / 2; r[k * 4 + 1] = (y0 + y1) / 2; r[k * 4 + 2] = (z0 + z1) / 2; r[k * 4 + 3] = ((x1 - x0) ** 2 + (y1 - y0) ** 2 + (z1 - z0) ** 2) / 4 + 1e-6; } return this.bl = { r, B, n };
  }
  ray(o0, d, max = 1e9) { // nearest triangle, both sides
    const a = this.a, T3 = ST * 3; let best = null, bt = max; const ox = o0.x, oy = o0.y, oz = o0.z, dx = d.x, dy = d.y, dz = d.z;
    const { r: bb, B, n: nb } = this.blocks(), dd = dx * dx + dy * dy + dz * dz;
    for (let k = 0; k < nb; k++) { const cx = bb[k * 4] - ox, cy = bb[k * 4 + 1] - oy, cz = bb[k * 4 + 2] - oz, al = cx * dx + cy * dy + cz * dz; if (cx * cx + cy * cy + cz * cz - al * al / dd > bb[k * 4 + 3]) continue; const e = Math.min(a.length, (k + 1) * B);
    for (let o = k * B; o < e; o += T3) { const p = o + ST, q = p + ST, x = a[o], y = a[o + 1], z = a[o + 2], e1x = a[p] - x, e1y = a[p + 1] - y, e1z = a[p + 2] - z, e2x = a[q] - x, e2y = a[q + 1] - y, e2z = a[q + 2] - z, px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-12 && det < 1e-12) continue; const inv = 1 / det, tx = ox - x, ty = oy - y, tz = oz - z, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 1e-5 && t < bt) { bt = t; best = [o, u, v, det]; } } }
    if (!best) return null; const [o, u, v, det] = best, w = 1 - u - v, g = k => a[o + k] * w + a[o + ST + k] * u + a[o + 2 * ST + k] * v, n = new THREE.Vector3(g(3), g(4), g(5)).normalize(), inside = det < 0; if (inside) n.negate();
    return { t: bt, p: new THREE.Vector3(ox + dx * bt, oy + dy * bt, oz + dz * bt), n, inside, part: a[o + 12], blank: Math.round(a[o + 11]) === 1, rgb: [g(6), g(7), g(8)], rough: a[o + 9], metal: a[o + 10] };
  }
  geometry() { const b = new THREE.InterleavedBuffer(this.a, ST), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 0)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(b, 3, 3)); g.setAttribute('color', new THREE.InterleavedBufferAttribute(b, 3, 6)); g.setAttribute('surf', new THREE.InterleavedBufferAttribute(b, 3, 9)); g.setAttribute('pic', new THREE.InterleavedBufferAttribute(b, 2, 13)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2.4); return g; }
}
// ---- simple shapes ----
const fil = (pts, k = 5) => { // a line of [r, y, rounding] corners, with the corners rounded off
  const out = []; pts.forEach((p, i) => { const r = p[2] || 0, a = pts[i - 1], b = pts[i + 1]; if (!r || !a || !b) { out.push([p[0], p[1]]); return; } const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), q = Math.min(r, la * .49, lb * .49), A = [p[0] + (a[0] - p[0]) / la * q, p[1] + (a[1] - p[1]) / la * q], B = [p[0] + (b[0] - p[0]) / lb * q, p[1] + (b[1] - p[1]) / lb * q]; for (let j = 0; j <= k; j++) { const t = j / k, u = 1 - t; out.push([A[0] * u * u + 2 * p[0] * u * t + B[0] * t * t, A[1] * u * u + 2 * p[1] * u * t + B[1] * t * t]); } }); return out; };
export const lathe = (pts, colour, rough, metal, seg = 48, k) => Soup.from(new THREE.LatheGeometry(fil(pts, k).map(p => new THREE.Vector2(Math.max(0, p[0]), p[1])), seg), colour, rough, metal);
export const ball = (r, colour, rough, metal, seg = 28) => { const s = Soup.from(new THREE.SphereGeometry(1, seg, Math.round(seg * .7)), colour, rough, metal), q = Array.isArray(r) ? r : [r, r, r]; return s.at(0, 0, 0, 0, 0, 0, ...q); };
export const rbox = (w, h, d, r, colour, rough, metal, k = 3) => { const s = k * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, hs = .5 / s; r = Math.min(r, w / 2, h / 2, d / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); V.set(x - Math.sign(x) * hs, y - Math.sign(y) * hs, z - Math.sign(z) * hs).normalize(); p.setXYZ(i, (w / 2 - r) * Math.sign(x) + V.x * r, (h / 2 - r) * Math.sign(y) + V.y * r, (d / 2 - r) * Math.sign(z) + V.z * r); n.setXYZ(i, V.x, V.y, V.z); } return Soup.from(g, colour, rough, metal); };
export const cyl = (r1, r2, h, round, colour, rough, metal, seg = 40) => lathe([[0, -h / 2], [r1, -h / 2, round], [r2, h / 2, round], [0, h / 2]], colour, rough, metal, seg, 3); // r1 below, r2 above
export function tube(pts, r, colour, rough, metal, o = {}) { // r: number, or [start, end], or a function of 0..1; round ends
  const n = o.n || 30, m = o.m || 14, curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!o.closed, 'centripetal'), F = curve.computeFrenetFrames(n, !!o.closed), R = typeof r === 'function' ? r : Array.isArray(r) ? t => r[0] + (r[1] - r[0]) * t : () => r, rings = [];
  const ring = (c, i, rad, along, slope) => { const q = []; for (let j = 0; j <= m; j++) { const a = j / m * Math.PI * 2, s = Math.sin(a), k = Math.cos(a), d = new THREE.Vector3().addScaledVector(F.normals[i], k).addScaledVector(F.binormals[i], s); q.push([c.clone().addScaledVector(d, rad), d.clone().multiplyScalar(Math.sqrt(1 - slope * slope)).addScaledVector(F.tangents[i], slope)]); } rings.push(q); };
  const cap = (i, end) => { const c = curve.getPointAt(i / n), rad = R(i / n), K = 4, list = []; for (let k = 0; k <= K; k++) { const a = k / K * Math.PI / 2; list.push([Math.cos(a) * rad, Math.sin(a) * rad * (o.flat ? .12 : 1), Math.sin(a)]); } if (!end) list.reverse(); for (const [q, h, s] of list) ring(c.clone().addScaledVector(F.tangents[i], end ? h : -h), i, Math.max(q, 1e-4), 0, end ? s : -s); };
  if (!o.closed) cap(0, false); for (let i = 0; i <= n; i++) ring(curve.getPointAt(i / n), i, R(i / n), 0, 0); if (!o.closed) cap(n, true);
  const p = [], q = []; for (let i = 1; i < rings.length; i++) for (let j = 1; j <= m; j++) { const a = rings[i - 1][j - 1], b = rings[i][j - 1], c = rings[i][j], d = rings[i - 1][j]; for (const x of [a, d, b, b, d, c]) { p.push(x[0].x, x[0].y, x[0].z); q.push(x[1].x, x[1].y, x[1].z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); return Soup.from(g, colour, rough, metal);
}
export const plate = (shape, depth, bevel, colour, rough, metal) => Soup.from(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 14 }), colour, rough, metal);
export const heart = s => { const h = new THREE.Shape(); h.moveTo(0, -.9 * s); h.bezierCurveTo(-.35 * s, -.55 * s, -1 * s, -.15 * s, -1 * s, .35 * s); h.bezierCurveTo(-1 * s, .95 * s, -.2 * s, 1 * s, 0, .45 * s); h.bezierCurveTo(.2 * s, 1 * s, 1 * s, .95 * s, 1 * s, .35 * s); h.bezierCurveTo(1 * s, -.15 * s, .35 * s, -.55 * s, 0, -.9 * s); return h; };
export const star = (s, k = 5, q = .45) => { const h = new THREE.Shape(); for (let i = 0; i < k * 2; i++) { const a = i / k * Math.PI + Math.PI / 2, r = i % 2 ? s * q : s; i ? h.lineTo(Math.cos(a) * r, Math.sin(a) * r) : h.moveTo(Math.cos(a) * r, Math.sin(a) * r); } h.closePath(); return h; };
