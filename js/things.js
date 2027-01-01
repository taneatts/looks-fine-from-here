// The things the factory makes. Front is +Z. Every thing is a list of named parts, so a part can go missing, double, or be swapped.
import * as THREE from '../vendor/three/three.core.js';
import { Soup, ST, lathe, ball, rbox, cyl, tube, plate, star } from './geo.js';
export const PLATES = ['GOODSIDE', 'GOODSIBE', 'COODSIDE', 'GODOSIDE', 'GOOBSIDE', 'GOOOSIDE', 'GOODSlOE', 'G00DS1DE']; // the maker's plate: the first one is right
const RED = '#d2372a', CREAM = '#f3e6cc', TEAL = '#1f8a8a', MUST = '#eaa91f', NAVY = '#27457c', PINK = '#ee8f9d', WOOD = '#c98a4b', DARK = '#7d4d2b', ORANGE = '#ee7424', LEAF = '#3f9150', TERRA = '#c4613a', BLACK = '#26221f', STEEL = '#c9cdd2', BRASS = '#dba63c', WHITE = '#fbf7ee', GLASS = '#1b2c3f', SKY = '#4f9fd8';
const ring = (R, r, c, rough, metal, m = 12, n = 44) => Soup.from(new THREE.TorusGeometry(R, r, m, n), c, rough, metal);
const cone = (r, h, c, rough, metal = 0, seg = 26) => lathe([[0, 0], [r, 0, r * .15], [r * .08, h, r * .1], [0, h]], c, rough, metal, seg, 4);
const PI = Math.PI;
function thing(id, name, list, make) {
  const parts = []; make((n, soups, o = {}) => parts.push({ name: n, soup: Soup.join(soups), ...o }));
  const all = Soup.join(parts.map(p => p.soup)), box = all.box(), c = box.getCenter(new THREE.Vector3()); let R = 0; for (let o = 0; o < all.a.length; o += ST) R = Math.max(R, Math.hypot(all.a[o] - c.x, all.a[o + 1] - c.y, all.a[o + 2] - c.z));
  const m = new THREE.Matrix4().makeScale(1 / R, 1 / R, 1 / R).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  parts.forEach((p, i) => { p.soup.xf(m).part(i); p.id = i; if (p.root) p.root = new THREE.Vector3(...p.root).applyMatrix4(m); if (p.n) p.n = new THREE.Vector3(...p.n).normalize(); if (p.roots) p.roots = p.roots.map(r => new THREE.Vector3(...r).applyMatrix4(m)); });
  const soup = Soup.join(parts.map(p => p.soup)); return { id, name, list, parts, soup, box: soup.box(), scale: 1 / R };
}
const band = (r, y, h, c) => lathe([[r - .01, y - h / 2], [r + .012, y - h / 2, .008], [r + .012, y + h / 2, .008], [r - .01, y + h / 2]], c, .25);
const seal = (y, r = .1) => cyl(r, r, .02, .005, CREAM, .5).at(0, y, 0);
const maker = w => { const q = Soup.from(new THREE.PlaneGeometry(w, w / 4), '#e3b04a', .34, .7).blank(4), a = q.a; for (let o = 0; o < a.length; o += ST) a[o + 14] = .875 + a[o + 14] / 8; return Soup.join(rbox(w * 1.08, w / 4 * 1.3, .024, .01, '#c08f35', .35, .8), q.at(0, 0, .0135)); }; // the maker's plate, with the name on it

export const THINGS = {
  kettle: () => thing('kettle', ['Kettle', 'กาน้ำ'], [['1 spout', 'พวย 1'], ['1 handle', 'หูจับ 1'], ['1 lid', 'ฝา 1']], add => {
    add('body', [lathe([[0, 0], [.62, 0, .08], [.88, .34, .3], [.68, .9, .2], [.42, 1.02, .04], [0, 1.02]], RED, .17), cyl(.64, .64, .07, .02, BLACK, .6).at(0, .02, 0)]);
    add('lid', [lathe([[0, 1], [.43, 1, .02], [.43, 1.05, .03], [.12, 1.18, .06], [0, 1.19]], RED, .17)]);
    add('knob', [ball(.09, BLACK, .3).at(0, 1.27, 0), cyl(.04, .04, .1, .01, STEEL, .3, 1).at(0, 1.19, 0)], { root: [0, 1.18, 0], n: [0, 1, 0], dupe: 1 });
    add('spout', [tube([[.6, .26, 0], [.94, .4, 0], [1.1, .72, 0], [1.32, .96, 0]], [.18, .085], RED, .17), ball([.075, .075, .02], BLACK, .8).at(0, 0, 0, 0, PI / 2, 0).at(1.375, 1.03, 0, 0, 0, .75)], { root: [.74, .32, 0], n: [1, 0, 0], dupe: 1, big: 1 });
    add('handle', [tube([[-.5, .9, 0], [-.68, 1.3, 0], [-.34, 1.68, 0], [.34, 1.68, 0], [.68, 1.3, 0], [.5, .9, 0]], .04, STEEL, .25, 1, { n: 44 }), tube([[-.36, 1.67, 0], [0, 1.735, 0], [.36, 1.67, 0]], .078, BLACK, .4)], { root: [0, .95, 0], n: [0, 1, 0], dupe: 1, big: 1 });
    add('plate', [maker(.74).at(0, -.022, 0, PI / 2, 0, 0)], { root: [0, -.02, 0], n: [0, -1, 0] });
    add('flower', [...[0, 1, 2, 3, 4, 5].map(i => ball([.055, .11, .022], CREAM, .3, 0, 14).at(0, .115, 0).at(0, .5, .845, -.06, 0, i / 3 * PI)), ball([.065, .065, .04], MUST, .3, 0, 14).at(0, .5, .85)]);
  }),
  mug: () => thing('mug', ['Mug', 'แก้วมัค'], [['1 handle', 'หูจับ 1'], ['1 heart', 'หัวใจ 1'], ['coffee', 'มีกาแฟ']], add => {
    add('body', [lathe([[0, 0], [.56, 0, .08], [.64, .2, .12], [.64, 1.22, .04], [.55, 1.22, .04], [.55, .14, .1], [0, .12]], CREAM, .2), band(.64, .24, .055, TEAL), band(.64, 1.05, .055, TEAL)]);
    add('plate', [maker(.72).at(0, -.012, 0, PI / 2, 0, 0)], { root: [0, 0, 0], n: [0, -1, 0] });
    add('coffee', [cyl(.552, .552, .02, .002, '#4a2814', .08).at(0, 1.02, 0), ring(.4, .012, '#8a5a34', .3, 0, 6, 40).at(0, 1.032, 0, PI / 2, 0, 0)]);
    add('handle', [tube([[.63, .95, 0], [.92, 1.0, 0], [1.1, .67, 0], [.92, .31, 0], [.63, .34, 0]], .09, CREAM, .2, 0, { n: 40 })], { root: [.62, .67, 0], n: [1, 0, 0], dupe: 1, big: 1 });
    add('heart', [ball([.115, .2, .05], RED, .2).at(-.075, .66, .628, 0, -.12, .72), ball([.115, .2, .05], RED, .2).at(.075, .66, .628, 0, .12, -.72)]);
  }),
  chair: () => thing('chair', ['Chair', 'เก้าอี้'], [['4 legs', 'ขา 4'], ['1 red cushion', 'เบาะแดง 1'], ['3 slats', 'ซี่พนัก 3']], add => {
    const leg = (x, z, n) => add(n, [lathe([[0, 0], [.05, 0, .015], [.075, .74, .01], [0, .74]], WOOD, .42, 0, 18), cyl(.052, .052, .06, .01, BLACK, .6, 0, 18).at(0, .03, 0)].map(s => s.at(x, 0, z, 0, 0, 0)), { root: [x, .74, z], n: [0, -1, 0], dupe: n === 'leg1' ? 1 : 0, big: 1, drop: 1 });
    leg(-.47, .4, 'leg1'); leg(.47, .4, 'leg2'); leg(-.47, -.4, 'leg3'); leg(.47, -.4, 'leg4');
    add('seat', [rbox(1.14, .1, 1.02, .045, WOOD, .42).at(0, .78, 0), ...[-.47, .47].map(x => tube([[x, .3, -.4], [x, .3, .4]], .032, DARK, .45, 0, { n: 4, m: 10 })), tube([[-.47, .42, -.4], [.47, .42, -.4]], .032, DARK, .45, 0, { n: 4, m: 10 })]);
    add('cushion', [rbox(.98, .15, .88, .07, RED, .85).at(0, .88, .02), ...[[-.22, -.18], [.22, -.18], [-.22, .22], [.22, .22]].map(([x, z]) => ball([.035, .018, .035], CREAM, .6, 0, 10).at(x, .957, z))]);
    add('back', [...[-.47, .47].map(x => tube([[x, .78, -.44], [x, 1.3, -.5], [x, 1.86, -.6]], [.06, .045], WOOD, .42)), ...[1.14, 1.42, 1.72].map(y => rbox(.94, .15, .05, .024, WOOD, .42).at(0, y, -.47 - (y - 1) * .15, -.13, 0, 0))]);
  }),
  duck: () => thing('duck', ['Rubber duck', 'เป็ดยาง'], [['1 beak', 'ปาก 1'], ['2 eyes', 'ตา 2'], ['1 tail', 'หาง 1'], ['1 squeaker under it', 'จุกเสียงใต้ตัว 1']], add => {
    add('body', [ball([.82, .6, .98], '#f7c21c', .28, 0, 40).bend(p => { if (p.z < -.2) p.y += Math.pow(-p.z - .2, 1.6) * .42; if (p.y < -.4) p.y = -.4 - (-.4 - p.y) * .35; }).at(0, .55, 0)]);
    add('head', [ball(.5, '#f7c21c', .28, 0, 36).at(0, 1.33, .42)]);
    add('beak', [ball([.25, .07, .24], ORANGE, .3).at(0, 1.27, .94, -.14, 0, 0), ball([.2, .05, .18], ORANGE, .3).at(0, 1.2, .9, .16, 0, 0)], { root: [0, 1.24, .84], n: [0, 0, 1], dupe: 1 });
    add('eyes', [-1, 1].flatMap(s => [ball([.075, .1, .05], BLACK, .1, 0, 16).at(s * .21, 1.46, .85, 0, s * .4, 0), ball(.024, WHITE, .2, 0, 8).at(s * .19, 1.5, .905)]));
    add('wings', [-1, 1].map(s => ball([.13, .28, .5], '#efb00f', .3).at(s * .76, .66, -.08, .2, s * -.12, s * -.18)));
    add('tail', [ball([.2, .13, .3], '#efb00f', .3).at(0, .98, -.92, .75, 0, 0)], { root: [0, .88, -.8], n: [0, .5, -.86], dupe: 1, drop: 1 });
    add('squeaker', [cyl(.13, .13, .05, .012, STEEL, .28, 1).at(0, .065, .1), cyl(.05, .05, .05, .01, BLACK, .6).at(0, .055, .1)], { root: [0, .08, .1], n: [0, -1, 0], drop: 1 });
  }),
  cat: () => thing('cat', ['Lucky cat', 'แมวกวัก'], [['1 raised paw', 'มือกวัก 1'], ['2 ears', 'หู 2'], ['1 bell', 'กระดิ่ง 1'], ['1 tail', 'หาง 1']], add => {
    const W = '#fbf6ea';
    add('body', [lathe([[0, 0], [.6, 0, .1], [.74, .4, .3], [.5, 1.15, .3], [0, 1.2]], W, .2, 0, 44)]);
    add('head', [ball([.66, .55, .56], W, .2, 0, 40).at(0, 1.55, .02)]);
    const ear = s => [cone(.2, .36, W, .2).at(s * .38, 1.88, 0, 0, 0, -s * .32), ball([.09, .13, .05], PINK, .4, 0, 14).at(s * .41, 2.0, .11, -.25, 0, -s * .32)];
    add('ear', ear(-1), { root: [-.38, 1.9, 0], n: [-.3, 1, 0], dupe: 1 }); add('ear2', ear(1));
    add('face', [...[-1, 1].map(s => tube([[s * .36, 1.58, .47], [s * .25, 1.67, .545], [s * .14, 1.58, .57]], .022, BLACK, .3, 0, { n: 14, m: 8 })), ball([.045, .034, .03], PINK, .3, 0, 12).at(0, 1.49, .585), ...[-1, 1].map(s => tube([[0, 1.455, .585], [s * .045, 1.40, .58], [s * .12, 1.425, .565]], .014, BLACK, .4, 0, { n: 10, m: 6 })), ...[-1, 1].map(s => ball([.085, .06, .03], PINK, .5, 0, 14).at(s * .38, 1.44, .47, 0, s * .65, 0)), ...[-1, 1].flatMap(s => [.03, -.05].map(y => tube([[s * .45, 1.5 + y, .42], [s * .8, 1.54 + y * 2.2, .38]], .009, BLACK, .4, 0, { n: 4, m: 6 })))]);
    add('collar', [ring(.47, .055, RED, .35).at(0, 1.13, .02, PI / 2 + .06, 0, 0)]);
    add('bell', [ball(.12, BRASS, .2, 1, 20).at(0, 1.03, .52), rbox(.13, .025, .03, .01, BLACK, .5).at(0, 1.0, .635)], { root: [0, 1.06, .45], n: [0, 0, 1], dupe: 1 });
    add('coin', [ball([.2, .33, .05], '#f0b52c', .3, .55, 26).at(.12, .56, .66, -.14, .1, -.12), rbox(.045, .36, .03, .01, '#a26c14', .4, 1).at(.12, .56, .695, -.14, .1, -.12)]);
    add('paw', [tube([[-.52, .92, .16], [-.84, 1.16, .26], [-.86, 1.6, .34]], [.17, .15], W, .2), ball([.18, .19, .17], W, .2).at(-.86, 1.72, .36), ...[-.08, 0, .08].map(x => ball([.03, .045, .02], PINK, .5, 0, 10).at(-.86 + x, 1.73 + (x ? 0 : .03), .53))], { root: [-.56, .95, .16], n: [-1, .2, .2], dupe: 1, big: 1 });
    add('arm', [tube([[.5, .95, .16], [.66, .74, .4], [.38, .64, .62]], [.17, .14], W, .2), ball([.16, .15, .15], W, .2).at(.36, .63, .64)]);
    add('feet', [-1, 1].map(s => ball([.22, .15, .28], W, .2).at(s * .37, .13, .5)));
    add('tail', [tube([[.0, .2, -.5], [.05, .22, -.86], [.16, .52, -.92], [.1, .76, -.82]], [.12, .1], W, .2), ball([.115, .13, .115], BLACK, .25, 0, 16).at(.095, .8, -.8)], { root: [0, .22, -.62], n: [0, 0, -1], dupe: 1, drop: 1 });
  }),
  clock: () => thing('clock', ['Alarm clock', 'นาฬิกาปลุก'], [['2 bells', 'กระดิ่ง 2'], ['2 feet', 'ขา 2'], ['2 winding keys behind', 'ที่ไขลานหลัง 2']], add => {
    const X = PI / 2; add('body', [lathe([[0, -.27], [.74, -.27, .12], [.84, -.05, .06], [.84, .2, .05], [0, .2]], TEAL, .2, 0, 56).at(0, 0, 0, X, 0, 0), cyl(.66, .66, .03, .01, STEEL, .5, .55).at(0, 0, -.275, X, 0, 0)]);
    add('face', [ring(.79, .06, BRASS, .22, 1, 14, 60).at(0, 0, .22), cyl(.77, .77, .03, .005, CREAM, .45).at(0, 0, .2, X, 0, 0), ...Array.from({ length: 12 }, (_, i) => rbox(i % 3 ? .022 : .045, i % 3 ? .08 : .13, .02, .006, BLACK, .5, 0, 1).at(0, .64, .225).at(0, 0, 0, 0, 0, -i / 6 * PI)), rbox(.055, .36, .02, .01, BLACK, .4).at(0, .15, .24).at(0, 0, 0, 0, 0, 1.02), rbox(.04, .56, .02, .01, BLACK, .4).at(0, .25, .255).at(0, 0, 0, 0, 0, -1.05), rbox(.014, .6, .012, .004, RED, .4).at(0, .2, .268).at(0, 0, 0, 0, 0, 2.7), cyl(.05, .05, .09, .01, BRASS, .25, 1).at(0, 0, .25, X, 0, 0)]);
    const bell = s => [lathe([[0, .15], [.25, 0], [.29, 0, .01], [.22, .2, .1], [0, .26]], BRASS, .24, .85, 32).at(s * .47, .92, 0, 0, 0, -s * .5), cyl(.03, .03, .2, .01, STEEL, .3, 1, 12).at(s * .43, .84, 0, 0, 0, -s * .5), ball(.045, STEEL, .3, 1, 12).at(s * .6, 1.16, 0)];
    add('bell', bell(-1), { root: [-.42, .8, 0], n: [-.48, .88, 0], dupe: 1 }); add('bell2', bell(1));
    add('hammer', [cyl(.02, .02, .3, .005, STEEL, .3, 1, 10).at(0, .95, 0), rbox(.17, .1, .1, .04, STEEL, .3, 1).at(0, 1.1, 0), tube([[-.3, 1.06, 0], [-.24, 1.4, 0], [0, 1.5, 0], [.24, 1.4, 0], [.3, 1.06, 0]], .028, STEEL, .28, 1)]);
    const foot = s => [tube([[s * .42, -.66, 0], [s * .58, -.98, 0]], [.055, .04], STEEL, .28, 1, { n: 6 }), ball(.065, BLACK, .5, 0, 14).at(s * .59, -1, 0)]; add('foot', foot(-1), { root: [-.44, -.7, 0], n: [-.45, -.88, 0], dupe: 1 }); add('foot2', foot(1));
    const key = (x, y) => [cyl(.04, .04, .16, .01, BRASS, .25, 1, 14).at(x, y, -.35, X, 0, 0), ...[-1, 1].map(s => ring(.085, .028, BRASS, .25, 1, 10, 22).at(x + s * .1, y, -.44)), ball(.05, BRASS, .25, 1, 12).at(x, y, -.44)];
    add('key', key(-.28, .14), { root: [-.28, .14, -.29], n: [0, 0, -1], dupe: 1, drop: 1 }); add('key2', key(.28, .14), { root: [.28, .14, -.29], n: [0, 0, -1], drop: 1 }); add('knob', [cyl(.075, .075, .07, .015, BLACK, .4, 0, 20).at(0, -.38, -.31, X, 0, 0)]); add('plate', [maker(.74).at(0, -.12, -.3, 0, PI, 0)], { root: [0, -.12, -.29], n: [0, 0, -1] });
  }),
  car: () => thing('car', ['Toy car', 'รถของเล่น'], [['4 wheels', 'ล้อ 4'], ['2 headlights', 'ไฟหน้า 2'], ['2 red lights behind', 'ไฟท้ายแดง 2']], add => {
    add('body', [rbox(1.12, .4, 2.02, .16, SKY, .16, 0, 4).at(0, .48, 0), rbox(1.02, .12, 1.9, .05, BLACK, .6).at(0, .28, 0), rbox(1.18, .1, .12, .045, STEEL, .2, 1).at(0, .36, 1.0), rbox(1.18, .1, .12, .045, STEEL, .2, 1).at(0, .36, -1.0), rbox(.42, .14, .05, .02, BLACK, .4).at(0, .5, 1.0), ...[-.12, 0, .12].map(x => rbox(.02, .12, .02, .008, STEEL, .3, 1).at(x, .5, 1.03))]);
    add('plate', [maker(.56).at(0, .5, -1.025, 0, PI, 0)], { root: [0, .5, -1.0], n: [0, 0, -1] });
    add('cabin', [rbox(.92, .4, 1.06, .15, GLASS, .06).at(0, .8, -.12), rbox(.9, .1, .92, .05, SKY, .16).at(0, 1.0, -.12), ...[-1, 1].flatMap(s => [.36, -.6].map(z => rbox(.05, .4, .06, .02, SKY, .2).at(s * .43, .8, z, 0, 0, s * .06)))]);
    const wheel = (s, z) => [cyl(.25, .25, .18, .05, BLACK, .75).at(s * .54, .25, z, 0, 0, PI / 2), cyl(.13, .13, .03, .01, STEEL, .2, 1, 24).at(s * .635, .25, z, 0, 0, PI / 2), ball([.03, .05, .05], RED, .3, 0, 12).at(s * .652, .25, z)];
    add('wheel', wheel(-1, .62), { root: [-.46, .25, .62], n: [-1, 0, 0], dupe: 1 }); add('wheel2', wheel(1, .62)); add('wheel3', wheel(-1, -.62), { root: [-.46, .3, -.62], n: [-1, 0, 0], drop: 1 }); add('wheel4', wheel(1, -.62), { root: [.46, .3, -.62], n: [1, 0, 0], drop: 1 });
    add('lights', [-1, 1].flatMap(s => [ball([.115, .115, .06], WHITE, .08).at(s * .36, .52, .995), ring(.115, .022, STEEL, .2, 1, 10, 28).at(s * .36, .52, 1.0)]));
    add('tail', [-1, 1].map(s => rbox(.13, .13, .05, .02, '#e0231c', .15).at(s * .43, .52, -1.0)), { roots: [[-.43, .52, -1], [.43, .52, -1]], root: [-.43, .52, -1], n: [0, 0, -1], drop: 1 });
    add('stripe', [rbox(.2, .015, 1.7, .006, WHITE, .3).at(0, .682, 0), rbox(.2, .015, .82, .006, WHITE, .3).at(0, 1.05, -.12)]);
  }),
  cactus: () => thing('cactus', ['Cactus', 'กระบองเพชร'], [['2 arms', 'แขน 2'], ['1 pink flower', 'ดอกชมพู 1'], ['1 pot', 'กระถาง 1']], add => {
    const rib = (s, k, d) => s.bend(p => { const a = Math.atan2(p.z, p.x), r = Math.hypot(p.x, p.z), q = 1 + d * Math.cos(a * k); p.x *= q; p.z *= q; });
    add('pot', [lathe([[0, 0], [.42, 0, .04], [.54, .5, .02], [.6, .5, .02], [.62, .68, .03], [.54, .68, .02], [.52, .6], [0, .6]], TERRA, .75), cyl(.53, .53, .03, .01, '#4b3122', .95).at(0, .61, 0), cyl(.6, .56, .05, .015, TERRA, .75).at(0, -.02, 0)]);
    add('body', [rib(lathe([[0, .55], [.3, .55, .05], [.4, 1.1, .3], [.36, 1.75, .3], [0, 1.95]], LEAF, .55, 0, 80, 10), 10, .07)]);
    add('spines', Array.from({ length: 70 }, (_, q) => { const i = q % 10, k = Math.floor(q / 10), a = i / 10 * 2 * PI, y = .78 + k * .15 + (i % 2) * .06, r = .345 + .075 * Math.sin((y - .55) / 1.4 * PI); return [-.6, 0, .6].map(t => Soup.from(new THREE.ConeGeometry(.007, .1, 3, 1, true), CREAM, .5).at(0, .05, 0).at(0, 0, 0, t * .7, 0, -PI / 2 + t * .4).at(r, y, 0).at(0, 0, 0, 0, -a, 0)); }).flat());
    add('arm', [tube([[.3, 1.12, 0], [.62, 1.12, 0], [.76, 1.3, 0], [.77, 1.62, 0]], [.15, .135], LEAF, .55, 0, { m: 18 })], { root: [.36, 1.12, 0], n: [1, 0, 0], dupe: 1, big: 1 }); add('arm2', [tube([[-.3, 1.32, 0], [-.58, 1.33, 0], [-.7, 1.48, 0], [-.7, 1.78, 0]], [.135, .115], LEAF, .55, 0, { m: 18 })], { root: [-.36, 1.32, 0], n: [-1, 0, 0] });
    add('flower', [...[0, 1, 2, 3, 4, 5, 6].map(i => ball([.06, .03, .14], '#ec4f86', .5, 0, 12).at(0, .03, .12, -.5, 0, 0).at(0, 1.94, 0, 0, i / 7 * 2 * PI, 0)), ball(.065, MUST, .5, 0, 12).at(0, 1.98, 0)], { root: [0, 1.93, 0], n: [0, 1, 0], dupe: 1 });
  }),
  robot: () => thing('robot', ['Tin robot', 'หุ่นยนต์สังกะสี'], [['2 arms', 'แขน 2'], ['2 legs', 'ขา 2'], ['1 wind-up key behind', 'ที่ไขลานหลัง 1']], add => {
    add('body', [rbox(.96, .96, .66, .1, MUST, .24).at(0, 1.02, 0), rbox(.66, .5, .04, .02, CREAM, .4).at(0, 1.1, .33), ring(.13, .022, BLACK, .4, 0, 10, 28).at(-.15, 1.15, .36), rbox(.02, .11, .02, .005, RED, .4).at(-.13, 1.18, .365, 0, 0, -.5), ...[[.1, RED], [.2, TEAL], [.1, NAVY, 1], [.2, MUST, 1]].map(([x, c, d]) => cyl(.036, .036, .04, .01, c, .3, 0, 16).at(x + .02, d ? 1.08 : 1.2, .36, PI / 2, 0, 0)), ...[-1, 1].flatMap(x => [-1, 1].map(y => ball(.025, STEEL, .3, 1, 10).at(x * .41, 1.02 + y * .4, .325)))]);
    add('head', [cyl(.17, .17, .16, .02, STEEL, .3, 1).at(0, 1.55, 0), rbox(.74, .54, .58, .1, CREAM, .24).at(0, 1.86, 0), ...[-1, 1].map(s => cyl(.07, .07, .06, .02, STEEL, .3, 1, 18).at(s * .39, 1.86, 0, 0, 0, PI / 2))]);
    add('face', [...[-1, 1].flatMap(s => [cyl(.115, .115, .05, .015, BLACK, .4, 0, 26).at(s * .17, 1.93, .29, PI / 2, 0, 0), ball([.08, .08, .035], '#6fe3e0', .1, 0, 18).at(s * .17, 1.93, .318)]), rbox(.36, .11, .03, .02, BLACK, .5).at(0, 1.72, .29), ...[-.12, -.04, .04, .12].map(x => rbox(.045, .07, .02, .005, STEEL, .3, 1).at(x, 1.72, .305))]);
    add('antenna', [cyl(.018, .018, .26, .004, STEEL, .3, 1, 10).at(0, 2.24, 0), ball(.065, RED, .2, 0, 16).at(0, 2.4, 0)], { root: [0, 2.13, 0], n: [0, 1, 0], dupe: 1 });
    const arm = s => [ball(.13, STEEL, .3, 1, 18).at(s * .54, 1.3, 0), tube([[s * .56, 1.3, 0], [s * .76, 1.02, .02], [s * .74, .72, .14]], .075, STEEL, .3, 1), ring(.1, .035, RED, .3, 0, 10, 20).at(s * .74, .6, .19, 1.2, 0, 0)]; add('arm', arm(-1), { root: [-.5, 1.3, 0], n: [-1, 0, 0], dupe: 1, big: 1 }); add('arm2', arm(1));
    const leg = s => [cyl(.1, .1, .3, .01, STEEL, .3, 1, 18).at(s * .25, .4, 0), rbox(.34, .22, .5, .07, RED, .24).at(s * .25, .14, .05)]; add('leg', leg(-1), { root: [-.25, .54, 0], n: [0, -1, 0], dupe: 1, big: 1 }); add('leg2', leg(1));
    add('plate', [maker(.7).at(0, .7, -.345, 0, PI, 0)], { root: [0, .7, -.33], n: [0, 0, -1] });
    add('key', [cyl(.045, .045, .2, .01, BRASS, .25, 1, 14).at(0, 1.08, -.42, PI / 2, 0, 0), ...[-1, 1].map(s => ring(.13, .04, BRASS, .25, 1, 12, 26).at(s * .15, 1.08, -.53)), ball(.07, BRASS, .25, 1, 12).at(0, 1.08, -.53)], { root: [0, 1.08, -.34], n: [0, 0, -1], dupe: 1, drop: 1 });
  }),
  radio: () => thing('radio', ['Radio', 'วิทยุ'], [['2 knobs', 'ปุ่มหมุน 2'], ['1 handle', 'หูหิ้ว 1'], ['1 aerial', 'เสาอากาศ 1'], ['battery door behind', 'ฝาถ่านหลัง 1']], add => {
    add('body', [rbox(1.96, 1.12, .62, .15, '#b5382f', .3, 0, 4).at(0, .64, 0), rbox(1.74, .92, .05, .02, CREAM, .4).at(0, .64, .295), ...[-1, 1].map(s => cyl(.09, .07, .08, .02, BLACK, .6, 0, 18).at(s * .7, .06, 0))]);
    add('speaker', [cyl(.36, .36, .03, .01, '#3a2a22', .8).at(-.42, .64, .325, PI / 2, 0, 0), ring(.37, .03, BRASS, .25, 1, 10, 44).at(-.42, .64, .335), ...[-.24, -.16, -.08, 0, .08, .16, .24].map(y => rbox(2 * Math.sqrt(.115 - y * y) - .02, .022, .03, .008, BRASS, .3, 1, 1).at(-.42, .64 + y, .345))]);
    add('dial', [rbox(.68, .3, .03, .012, '#fff3cf', .25).at(.43, .82, .325), ...Array.from({ length: 9 }, (_, i) => rbox(.012, i % 2 ? .06 : .1, .01, .003, BLACK, .5, 0, 1).at(.15 + i * .07, .86, .345)), rbox(.016, .24, .014, .004, RED, .3, 0, 1).at(.5, .82, .35)]);
    const knob = x => [cyl(.115, .1, .1, .02, BLACK, .35, 0, 28).at(x, .44, .36, PI / 2, 0, 0), rbox(.016, .08, .012, .004, CREAM, .4, 0, 1).at(x, .48, .415)]; add('knob', knob(.24), { root: [.24, .44, .31], n: [0, 0, 1], dupe: 1 }); add('knob2', knob(.62));
    add('handle', [tube([[-.66, 1.16, 0], [-.6, 1.42, 0], [0, 1.47, 0], [.6, 1.42, 0], [.66, 1.16, 0]], .05, BRASS, .28, 1, { n: 40 })], { root: [0, 1.18, 0], n: [0, 1, 0], big: 1 });
    add('aerial', [ball(.05, STEEL, .25, 1, 14).at(.78, 1.2, -.14), tube([[.78, 1.2, -.14], [1.04, 2.0, -.16]], .02, STEEL, .2, 1, { n: 4, m: 8 }), ball(.036, STEEL, .2, 1, 12).at(1.05, 2.02, -.16)], { root: [.78, 1.18, -.14], n: [0, 1, 0], dupe: 1, big: 1 });
    add('door', [rbox(.8, .44, .04, .018, '#8d2a24', .4).at(-.3, .6, -.31), rbox(.14, .05, .03, .01, BLACK, .5).at(-.3, .78, -.335)], { root: [-.3, .6, -.31], n: [0, 0, -1], drop: 1 }); add('plate', [maker(.72).at(.5, .36, -.322, 0, PI, 0)], { root: [.5, .36, -.31], n: [0, 0, -1] }); add('screws', [[-.8, .22], [.8, .22], [-.8, 1.05], [.8, 1.05]].map(([x, y]) => ball([.035, .035, .015], STEEL, .3, 1, 12).at(x, y, -.31)));
  }),
  sandwich: () => thing('sandwich', ['Sandwich', 'แซนด์วิช'], [['2 slices of bread', 'ขนมปัง 2'], ['filled all the way', 'ไส้เต็มทั้งชิ้น'], ['1 olive', 'มะกอก 1']], add => {
    const slice = y => [rbox(1.7, .2, 1.5, .09, '#b9743a', .8, 0, 4).at(0, y, 0), rbox(1.58, .212, 1.38, .06, '#f6e2b8', .9, 0, 4).at(0, y, 0)], wave = (w, h, d, c, a, k, ro) => rbox(w, h, d, h / 2, c, ro, 0, 9).bend(p => { p.y += Math.sin(p.x * k) * Math.cos(p.z * k * .9 + 1) * a; });
    add('bread', [...slice(.1), ...slice(.86)]);
    add('lettuce', [wave(1.86, .07, 1.68, '#6fb544', .045, 9, .5).at(0, .27, 0)], { fill: 1 }); add('cheese', [rbox(1.66, .05, 1.62, .02, '#f6b92c', .4).at(0, .36, 0, 0, .06, 0)], { fill: 1 });
    add('tomato', [[-.42, .4], [.42, .4], [-.42, -.4], [.42, -.4]].map(([x, z]) => Soup.join(cyl(.39, .39, .1, .04, '#d93a25', .25, 0, 30).at(x, .47, z), cyl(.32, .32, .105, .02, '#ee6a4c', .35, 0, 24).at(x, .47, z))), { fill: 1 });
    add('ham', [wave(1.72, .06, 1.6, '#ef9aa0', .03, 6, .45).at(0, .6, 0), wave(1.6, .06, 1.66, '#e98a93', .03, 7, .45).at(0, .69, 0, 0, .3, 0, 1, 1, .92)], { fill: 1 });
    add('olive', [cyl(.018, .018, .5, .004, WOOD, .7, 0, 8).at(0, 1.2, 0), ball([.13, .115, .13], '#7c9a35', .25, 0, 20).at(0, 1.33, 0), ball([.05, .03, .05], RED, .4, 0, 10).at(0, 1.44, 0)], { root: [0, .96, 0], n: [0, 1, 0], dupe: 1 });
  }),
  glove: () => thing('glove', ['Rubber glove', 'ถุงมือยาง'], [['5 fingers', 'นิ้ว 5'], ['1 cuff', 'ปลายแขน 1']], add => {
    const G = '#f2a7b3', F = (x, h, l, r, n, o) => add(n, [tube([[x * .82, 1.02, 0], [x, 1.02 + h, .015], [x * 1.12, 1.02 + h + l, .05]], [r * 1.08, r * .92], G, .32, 0, { m: 18 })], o);
    add('cuff', [lathe([[0, 0], [.5, 0, .03], [.52, .1, .03], [.44, .16, .04], [.4, .5, .1], [0, .52]], '#f7cf45', .34, 0, 44), ...[.08, .3].map(y => ring(y > .2 ? .425 : .51, .022, '#e2b52f', .4, 0, 8, 40).at(0, y, 0, PI / 2, 0, 0))]);
    add('palm', [ball([.46, .52, .25], G, .32, 0, 40).at(0, .92, 0), ball([.39, .36, .27], G, .32, 0, 32).at(0, .6, 0)]);
    F(-.33, .28, .3, .105, 'finger', { root: [-.3, 1.2, 0], n: [-.12, 1, 0], dupe: 1 }); F(-.115, .36, .4, .112, 'finger2'); F(.11, .36, .42, .112, 'finger3'); F(.32, .3, .36, .108, 'finger4');
    add('thumb', [tube([[.3, .74, .02], [.6, .9, .06], [.74, 1.2, .1]], [.15, .115], G, .32, 0, { m: 18 })], { root: [.36, .78, .02], n: [1, .35, 0], dupe: 1 });
  }),
};
// what a customer with special wishes writes on the slip: part, which line it changes, the new line
export const WISH = { mug: [['handle', 0, ['2 handles', 'หูจับ 2']]], kettle: [['spout', 0, ['2 spouts', 'พวย 2']]], duck: [['tail', 2, ['2 tails', 'หาง 2']]], cat: [['tail', 3, ['2 tails', 'หาง 2']], ['paw', 0, ['2 raised paws', 'มือกวัก 2']], ['ear', 1, ['3 ears', 'หู 3']]], clock: [['bell', 0, ['3 bells', 'กระดิ่ง 3']], ['key', 2, ['3 winding keys behind', 'ที่ไขลานหลัง 3']]], car: [['wheel', 0, ['5 wheels', 'ล้อ 5']]], cactus: [['arm', 0, ['3 arms', 'แขน 3']], ['flower', 1, ['2 pink flowers', 'ดอกชมพู 2']]], robot: [['arm', 0, ['3 arms', 'แขน 3']], ['key', 2, ['2 wind-up keys behind', 'ที่ไขลานหลัง 2']]], radio: [['aerial', 2, ['2 aerials', 'เสาอากาศ 2']], ['knob', 0, ['3 knobs', 'ปุ่มหมุน 3']]], glove: [['finger', 0, ['6 fingers', 'นิ้ว 6']]], sandwich: [['olive', 2, ['2 olives', 'มะกอก 2']]] };
export const IDS = Object.keys(THINGS); const cache = {}; // IDS grows when the models made by a real machine have arrived (ai.js)
export const get = id => cache[id] ||= THINGS[id]();
export const put = t => { cache[t.id] = t; if (!t.special && !IDS.includes(t.id)) { IDS.push(t.id); if (t.wish) WISH[t.id] = t.wish; } };
