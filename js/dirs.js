// 42 ways to look at a thing.
import * as THREE from '../vendor/three/three.core.js';
export const DIRS = (() => { const g = new THREE.IcosahedronGeometry(1, 1), s = new Map(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); s.set(v.toArray().map(x => Math.round(x * 50)).join(), v); } return [...s.values()]; })();
