// How everything is painted: one material for all the things, and the light they stand in.
import * as THREE from 'three';
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
import { PLATES } from './things.js';
import { TEXT } from './type.js';
let words, plain, paper; const text = () => words ||= canvas(1024, 1024, (x, w) => { // left half: the plates; right half: a watermark
  x.fillStyle = '#000'; x.fillRect(0, 0, w, w); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; PLATES.forEach((p, i) => { x.font = `700 96px ${TEXT}`; const k = Math.min(1, 470 / x.measureText(p).width); x.save(); x.translate(256, i * 128 + 66); x.scale(k, 1); x.fillText(p, 0, 0); x.restore(); });
  x.font = `700 104px ${TEXT}`; x.save(); x.translate(768, 66); x.scale(Math.min(1, 420 / x.measureText('SAMPLE').width), 1); x.fillText('SAMPLE', 0, 0); x.restore(); });
const none = () => plain ||= canvas(2, 2, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); });
export const SEEN = new THREE.DataTexture(new Uint8Array(48 * 24), 48, 24, THREE.RedFormat); SEEN.wrapS = THREE.RepeatWrapping; SEEN.magFilter = SEEN.minFilter = THREE.LinearFilter; // your looks at one thing, as a small map of all directions
export function gaze(f) { const a = SEEN.image.data, d = new THREE.Vector3(); for (let y = 0; y < 24; y++) for (let x = 0; x < 48; x++) { const u = ((x + .5) / 48 - .5) * 2 * Math.PI, v = ((y + .5) / 24 - .5) * Math.PI; d.set(Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)); a[y * 48 + x] = Math.round(255 * Math.min(1, Math.max(0, f(d)))); } SEEN.needsUpdate = true; }
export function surface() { // colour, roughness and metal come with every corner; the paint number says what else is on it
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.BackSide, envMapIntensity: 1 });
  m.userData.u = { uBite: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uGlow: { value: new THREE.Vector4(0, 0, 0, 0) }, uTime: { value: 0 }, uWords: { value: text() }, uPicA: { value: none() }, uPicB: { value: none() }, uSeen: { value: SEEN }, uDim: { value: 0 } }; m.userData.none = none();
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 surf; attribute vec2 pic; varying vec3 vSurf; varying vec3 vObj; varying vec3 vObjN; centroid varying vec2 vPic;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf; vObj = position; vObjN = normal; vPic = pic;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSurf; varying vec3 vObj; varying vec3 vObjN; centroid varying vec2 vPic; uniform sampler2D uWords, uPicA, uPicB, uSeen; uniform float uDim; float rimS; uniform vec4 uBite[3]; uniform vec4 uGlow; uniform float uTime;
      vec3 inkOn(vec3 c) { return mix(vec3(.97), vec3(.09, .11, .15), smoothstep(.42, .5, dot(c, vec3(.3, .59, .11)))); }
      float chk(vec3 p) { vec3 q = p * 6.5, w = max(fwidth(q), vec3(1e-4)), i = 2. * (abs(fract((q - .5 * w) * .5) - .5) - abs(fract((q + .5 * w) * .5) - .5)) / w; return .5 - .5 * i.x * i.y * i.z; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      for (int i = 0; i < 3; i++) if (uBite[i].w > 0. && distance(vObj, uBite[i].xyz) < uBite[i].w) discard;
      float paintN = floor(vSurf.z + .5), inner = gl_FrontFacing ? 0. : 1., blank = paintN == 1. || paintN == 8. ? 1. : 0., gloss = 0.;
      vec3 picA = texture2D(uPicA, vPic).rgb, picB = texture2D(uPicB, vPic).rgb; float plateT = texture2D(uWords, vec2(vPic.x * .5, vPic.y)).r, markT; { vec2 q = vec2(-.9 * vObj.x + .42 * vObj.y, .42 * vObj.x + .9 * vObj.y) * vec2(.8, 2.6), dx = dFdx(q), dy = dFdy(q); float row = floor(q.y); vec2 c = vec2(fract(q.x + .5 * mod(row, 2.)), fract(q.y)), k = vec2(.5, .125); markT = textureGrad(uWords, vec2(.5, .875) + c * k, dx * k, dy * k).r; }
      if (paintN == 5.) diffuseColor.rgb = picA; else if (paintN == 6.) diffuseColor.rgb = picB;
      else if (paintN == 3.) diffuseColor.rgb = mix(diffuseColor.rgb, inkOn(diffuseColor.rgb), markT * .66);
      else if (paintN == 7.) diffuseColor.rgb = mix(picA, inkOn(picA), markT * .66);
      else if (paintN == 4.) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06, .045, .03), plateT * .92);
      else if (paintN == 2. || paintN == 9.) { float f = dot(normalize(vNormal), normalize(vViewPosition)), w = max(fwidth(f), .004), shut = paintN == 2. ? step(.965, fract(uTime * .19 + vPic.x)) : step(.36, fract(uTime * .3 + vPic.x)); vec3 e = mix(vec3(.97, .95, .9), vec3(.78, .27, .06) * (.7 + .5 * smoothstep(.8, .93, f)), smoothstep(.775 - w, .775 + w, f)); e = mix(e, vec3(.02), smoothstep(.915 - w, .915 + w, f)); diffuseColor.rgb = mix(e, diffuseColor.rgb, shut); gloss = 1. - shut; }
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.5, .52, .55), vec3(.93, .94, .95), chk((vObj + 3.01) * (paintN == 8. ? 4.3 : 1.))), blank);
      vec3 g = abs(fract(vObj * 5.) - .5); float line = smoothstep(.46, .49, max(g.x, max(g.y, g.z)));
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.62, .52, .4), vec3(.34, .42, .52), line * .55), inner * (1. - blank)); rimS = 0.;
       if (uDim > 0.) { vec3 q = normalize(normalize(vObj) + .7 * normalize(vObjN)); float s = textureLod(uSeen, vec2(atan(q.x, q.z) / 6.2831853 + .5, asin(clamp(q.y, -1., 1.)) / 3.1415927 + .5), 0.).r /* a fixed level: only then does the card skip all this when nothing is dark */, hole = uGlow.w > 0. ? smoothstep(uGlow.w * .8, uGlow.w * 1.2, distance(vObj, uGlow.xyz)) : 1., k = uDim * hole; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .055 + vec3(.007, .016, .06), k * (1. - smoothstep(.22, .4, s))); rimS = k * (1. - smoothstep(.0, .05, abs(s - .42))); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(max(vSurf.x, .05), .07, gloss), .8, max(blank, inner));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y * .84 * (1. - max(blank, inner));')
      .replace('#include <lights_fragment_begin>', '#define receiveShadow gl_FrontFacing\n#include <lights_fragment_begin>\n#undef receiveShadow') // the inside casts the shadow itself, so it must not also catch it
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= 1. - .5 * inner; reflectedLight.indirectDiffuse *= 1. - .2 * inner;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
       totalEmissiveRadiance += vec3(1., .5, .08) * rimS * .8;
      if (uGlow.w > 0.) { float d = distance(vObj, uGlow.xyz); totalEmissiveRadiance += vec3(1., .16, .05) * smoothstep(uGlow.w, uGlow.w * .5, d) * (.35 + .25 * sin(uTime * 18.)); }`);
  }; return m;
}
export function surroundings(renderer) { // what the enamel and brass reflect: a warm lamp, a cool window strip, a dark room
  const s = new THREE.Scene(); s.background = new THREE.Color('#17191a'); const p = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(5, 3.2, 1.2, 7, 3.4, '#ffe3bd', 15); p(1.3, 7, -8, 2.4, 3, '#a9d3ff', 6); p(1, 6, 8.5, 2, -1.5, '#ffd9b0', 3.4); p(12, 2, 0, 3.4, -9, '#87b9ad', 1.5); p(18, 18, 0, -6, 0, '#5a4a3c', 1); p(14, 5, 0, 1, 11, '#7d857c', 1.1);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .025).texture; g.dispose(); return t;
}
