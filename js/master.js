// The masterpieces. Twice a shift the machine shows something it is proud of: exactly one mistake, tiny, painted over, or in front, where nobody looks any more.
// Most people miss it, and nobody complains. But the machine keeps count, and there is a gold seal for each one you find.
// What it is, what is wrong with it and where is drawn anew every time, also when you come back for the same seal: there is nothing to learn by heart.
import { IDS, get } from './things.js';
import { DIRS, KINDS, fits, floats } from './faults.js';
import { DIRS_OK } from './known.js';
import { SHIFTS, endless } from './director.js';
import { craft } from './making.js';
import { sideOf } from './mind.js';
import { SHOWN } from './sets.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mixed = (a, b, g) => a + (b - a) * clamp(g, 0, 1), $ = id => document.getElementById(id);
export const SLOTS = SHIFTS.flatMap((C, level) => (C.masters || []).map((_, k) => [level, k])), TEN = SLOTS.length;
const HARDER = [.6, .7, .8, .82, .86, .9, .94, .97, 1, 1], SECS = [19, 19, 18, 18, 18, 17, 17, 17, 16, 16]; // most people do not find it the first time; every try after that is a little easier and a little longer
const SMALL = ['tiny', 'peep', 'patch', 'hole'], BACKS = [...SMALL, 'float', 'typo'], FRONTS = ['paint', 'gone', 'flip'];
// what may be missing, or have another colour, without giving itself away: only what looks complete as long as you do not compare it with the photograph
export const PARTS = {
  paint: { kettle: ['knob', 'lid', 'spout', 'flower'], mug: ['heart'], chair: ['cushion'], duck: ['beak'], cat: ['collar', 'bell', 'coin'], clock: ['hammer', 'bell+bell2', 'foot+foot2'], car: ['lights', 'stripe'], cactus: ['flower', 'pot', 'arm+arm2'], robot: ['antenna', 'face', 'arm+arm2', 'leg+leg2'], radio: ['handle', 'speaker', 'knob+knob2'], sandwich: ['cheese', 'tomato', 'olive', 'lettuce'], glove: ['cuff'] },
  gone: { kettle: ['knob', 'flower'], mug: ['heart', 'handle'], chair: ['cushion'], duck: ['wings'], cat: ['bell', 'coin', 'feet', 'collar+bell'], clock: ['hammer', 'foot+foot2'], car: ['lights', 'stripe'], cactus: ['spines', 'arm', 'arm2', 'flower'], robot: ['antenna', 'arm+arm2'], radio: ['dial', 'handle', 'aerial', 'knob+knob2'], sandwich: ['cheese', 'tomato', 'olive', 'lettuce'], glove: ['finger', 'finger2', 'finger3', 'finger4'] },
};
export function masters(X) {
  const { G, booth, sound, dir, mind, after, later, hint, pop, tell, show, hud, gain, next, look2, toss, turnTo, slide, shuffle, R, W, store, seen, trap, wrongThere, report, title, undress, clearHold, load, arrive, again } = X;
  let on = null, home = null, last = ''; const seals = () => store.get('seals', {}), met = () => store.get('met', {}), tries = () => store.get('mtry', {}), key = (l, k) => l + ':' + k, put = (name, k, v) => { const o = store.get(name, {}); o[k] = v; store.set(name, o); };
  const spots = t => [...new Set([...(DIRS_OK.eye[t.id] || []), ...(DIRS_OK.bite[t.id] || [])])].map(i => DIRS[i]).filter(d => d.z < .4);
  const able = (k, t) => SMALL.includes(k) ? spots(t).length > 0 : k === 'float' ? floats(t).length > 0 : k === 'paint' && G.set?.colour ? false : k === 'paint' || k === 'gone' ? !!PARTS[k][t.id] : fits(k, t);
  const count = () => Object.keys(seals()).length, seenOnes = () => Object.keys(met()).length, missing = () => SLOTS.filter(([l, k]) => met()[key(l, k)] && !seals()[key(l, k)]);
  // ---- which one ----
  function draw(level) { // first what is wrong, then on what: nothing that was here lately
    const log = store.get('mlog', []).filter(x => typeof x === 'string').map(s => s.split(':')), late = log.slice(-5).map(l => l[1]), busy = [G.item?.id, G.next?.id, ...G.log.slice(-4).map(l => l.id), ...G.deck.slice(0, 3).map(d => d.id), ...late], two = [last, ...log.slice(-2).map(l => l[0])], pool = {}; for (const k of level ? [...BACKS, ...FRONTS] : SMALL) { if (two.includes(k)) continue; for (const id of IDS) if (!busy.includes(id) && able(k, get(id))) (pool[k] ||= []).push(id); }
    const front = level && FRONTS.some(k => pool[k]) && !FRONTS.includes(last) && R() < .42, ks = Object.keys(pool).filter(k => FRONTS.includes(k) === !!front), k = shuffle(ks.length ? ks : Object.keys(pool))[0] || 'peep'; last = k; return { kind: k, id: shuffle(pool[k] || IDS)[0] };
  }
  function due() { // is it time for one? asked whenever the next thing is put on the belt
    const C = G.C; if (endless(C)) { if (G.fed % 8 !== 6 || G.mfed === G.fed) return null; G.mfed = G.fed; const open = missing()[0]; return thing(open ? open[0] : 4, open ? open[1] : undefined, .8, 'x' + G.fed); }
    const k = C.masters?.findIndex((n, i) => n === G.fed && G.gems[i] === undefined && !G.took.has(i)) ?? -1; if (k < 0) return null; G.took.add(k); return thing(G.level, C.duel ?? k, undefined, k);
  }
  function thing(level, k, g, gem = k) { const no = k === undefined ? 0 : SLOTS.findIndex(s => s[0] === level && s[1] === k) + 1, lost = no ? tries()[key(level, k)] || 0 : 0; const w = G.want; G.want = null; return { ...draw(level), ...w, master: 1, no, slot: no ? key(level, k) : '', gem, lost, g: clamp((g ?? HARDER[no - 1]) + dir.form * .5 - .16 * Math.min(3, lost), 0, 1), secs: SECS[(no || 9) - 1] + 3 * Math.min(3, lost) }; }
  // ---- where: it must stay hidden from the front, and be just big enough to be found ----
  const LOW = g => mixed(.0045, .0011, g), HIGH = g => mixed(.018, .0058, g);
  const fair = (k, [front, own], g) => k === 'typo' || k === 'flip' ? true : KINDS[k].front ? front > .005 && front < (k === 'paint' ? .45 : .22) : k === 'float' ? front < .006 && own > .012 : front < .003 && own > LOW(g) && own < HIGH(g);
  function places(k, t, it) {
    if (KINDS[k].front) return k === 'flip' ? [{ d: DIRS[0] }] : shuffle(PARTS[k][t.id] || []).map(n => ({ d: DIRS[0], i: n.split('+').map(m => t.parts.findIndex(p => p.name === m)) })).filter(c => c.i.every(i => i >= 0));
    if (k === 'typo') return [{ d: t.parts.find(p => p.name === 'plate').n }]; const old = store.get('mlog', []).filter(x => typeof x === 'string'), nerve = [.15, .6, .8, 1, 1][it.no ? +it.slot[0] : 4], worth = d => nerve * (1 - mind.at(mind.habit, d)) + it.g * .5 * Math.abs(d.y) + R() * .8 - (old.includes([k, t.id, sideOf(d)].join(':')) ? .7 : 0);
    if (k === 'float') return shuffle(floats(t).map((p, i) => ({ d: DIRS[0], i }))); // the direction from which one sees between them is worked out there
    return spots(t).filter(d => d.y > (it.slot[0] === '0' ? -.38 : -2)).map(d => ({ d, s: worth(d) })).sort((a, b) => b.s - a.s).slice(0, 9);
  }
  async function prepare(it) {
    const t = it.t = get(it.id); let n = 0, spare = null; await later(); for (const k of [it.kind, ...shuffle(SMALL).filter(k => k !== it.kind && able(k, t))]) for (const c of places(k, t, it)) { if (n++ > 26) break; const f = await craft(k, t, c.d, { g: it.g, i: c.i }); if (!f) { await later(); continue; } const m = await look2(t, f); f.front = m[0]; f.size = m[1]; if (fair(k, m, it.g)) { if (spare) toss(t, spare); it.kind = k; it.f = f; it.tries = n; return it; } if (!spare && !KINDS[k].front && m[0] < .01 && m[1] > .002) spare = f; else toss(t, f); await later(); }
    if (spare) { it.kind = spare.kind; it.f = spare; it.tries = n; return it; } for (const d of shuffle(DIRS).filter(d => d.z < 0)) { const f = await craft('peep', t, d, { g: 0 }); if (f) { it.kind = 'peep'; it.f = f; f.size = .02; return it; } } it.master = 0; it.good = true; return it; // the last line never happened in the tests
  }
  // ---- the curtain falls, the thing comes ----
  function enter(it) {
    on = it; document.body.classList.add('master'); booth.decor('gala'); sound.play('drum'); sound.tune('master'); booth.setLabel(W.w('giveUp')); booth.bars = null; const n = seenOnes(), kinds = store.get('mlog', []).filter(x => typeof x === 'string').length; pop('masterT', 0, true, it.no ? W.w('mOf', { n: it.no, t: TEN }) : ''); tell(!n ? 'mFirst' : it.no === TEN ? 'mLast' : it.lost ? 'mAgain' : 'mIntro', {}, 5); it.first1 = kinds < 2; hud(); booth.lidTo = .9; booth.irisTo = .7;
  }
  function land(it) { const f = it.f; it.sees = f.dir; it.near = 0; if (it.slot) put('met', it.slot, 1); const l = store.get('mlog', []).filter(x => typeof x === 'string'); l.push([it.kind, it.id, sideOf(f.dir)].join(':')); store.set('mlog', l.slice(-40)); hint(it.first1 ? 'hintMaster' : ''); hud(); }
  function tick(dt) { // hot and cold: what the machine cannot keep to itself
    const it = on; if (!it || G.act !== 'look' || G.item !== it) return; const f = it.f, near = G.view.dot(f.dir) > .74, t = G.t - it.t0, left = G.clock ? G.left : 1 - t / 34, front = !!KINDS[it.kind].front; if (near) it.near += dt; booth.lidTo = near ? 1 : .5; /* it cannot help it */
    if (G.hint === 'hintMaster' && t > 5.5) hint('hintFree'); else if (G.hint === 'hintFree' && t > 10) hint('');
    if (!it.half && left < (G.level > 2 && !it.lost ? .42 : .55)) { it.half = 1; it.told = front && !near && (it.lost || it.no && it.no < 3); tell(near ? 'mWarm' : it.told ? 'mFront' : 'mCold', {}, 3.4); }
    if (!it.said && left < .3 && (it.slot[0] === '0' || it.lost)) { it.said = 1; if (!near) tell('blurt', { s: sideOf(f.dir) }, 3.6); }
  }
  // ---- found, or not ----
  const kindOf = it => ({ get k() { return W.pair(W.KIND[it.kind]); } });
  const log = (it, r) => G.log.push({ ev: 'master', no: it.no, thing: it.id, kind: it.kind, side: sideOf(it.f.dir), r, secs: +(G.t - it.t0).toFixed(1), limit: it.limit, own: +(it.f.size || 0).toFixed(4), g: +it.g.toFixed(2), wrong: it.wrong || 0, near: +it.near.toFixed(1), tries: it.tries });
  function judge(h) { // guessing costs time, so that stamping about does not pay
    const it = G.item; if (wrongThere(it.f, h)) return found(it); G.act = 'look'; it.wrong = (it.wrong || 0) + 1; G.left = Math.max(.02, G.left - .16); const close = h.p.distanceTo(it.f.centre) < .5; pop('there', 0, false); tell(close ? 'mClose' : 'mNo', {}, 2.2); sound.play('wrong'); hud(); after(.5, () => { if (G.act === 'look') booth.mark.visible = false; });
  }
  const startle = f => { if (f.kind !== 'peep') return; const a = f.soup.a; for (let o = 11; o < a.length; o += 15) if (a[o] === 9) a[o] = 2; const s = f.soup.geo?.getAttribute('surf'); if (s) s.data.needsUpdate = true; }; // the little eye is wide open once it has been seen
  function found(it) {
    startle(it.f); const f = it.f, first = it.slot && !seals()[it.slot]; hint(''); booth.armed = false; log(it, 'caught'); G.gems[it.gem] = 1; if (it.slot) { put('seals', it.slot, (seals()[it.slot] || 0) + 1); put('mtry', it.slot, 0); } G.act = 'drop'; pop('mGot', G.C.duel === undefined ? gain(300) : 0, true, W.pair(W.KIND[it.kind])); hud(); sound.play('caught', 5); booth.lidTo = 1; booth.irisTo = 1.8;
    trap(.3, .72, 0, () => {}); after(.8, () => { const s = $('seal'); s.querySelector('b').textContent = it.no || '★'; s.querySelector('span').textContent = W.w(first && count() === TEN ? 'mAll' : 'mSeal'); s.hidden = false; again(s, 'go'); sound.play('seal'); booth.shake = .12; tell(first && count() === TEN ? 'mTen' : KINDS[it.kind].front ? 'mGotFront' : 'mGot', {}, 4.4); }); after(2.5, () => { $('seal').hidden = true; const n = store.get('notes', 0); if (!first || n >= W.NOTES) return leave(next); store.set('notes', n + 1); show(['note6', it.t.name, n], () => leave(next), true, ['n6', { n: n + 1, t: W.NOTES }], 6.5); });
  }
  function lost(auto) {
    const it = G.item, f = it.f, t = it.t, front = !!KINDS[it.kind].front; if (!auto && G.t - it.t0 < 2.5) return tell('mEarly', {}, 2.6); startle(f); hint(''); booth.armed = false; log(it, auto ? 'time' : 'gave up'); G.act = 'drop'; G.gems[it.gem] = 0; if (it.slot && !seals()[it.slot]) put('mtry', it.slot, it.lost + 1); hud(); pop(auto ? 'mTime' : 'mMiss', 0, false, W.pair(W.KIND[it.kind])); sound.play('fooled'); sound.tune(''); sound.groove(1); booth.lidTo = .3; booth.irisTo = .7; tell(it.near > 1.2 ? 'mSeen' : 'mWon', {}, 5); turnTo(front ? f.dir.clone().set(f.dir.x * .5, f.dir.y * .5, 1).normalize() : f.dir); if (f.r < 1) { booth.glow(booth.mesh, f.centre, f.r); booth.closer(f.centre, front ? f.r : Math.min(f.r, .21), front ? 4.5 : 0); } if (front) blink(it); else booth.shade(booth.mesh, seen);
    const n = mind.at(mind.now, f.dir); show(['mMiss', t.name], () => { G.turnTo = null; slide(); leave(() => after(G.next ? .2 : .55, next)); }, true, n > .3 ? ['mSaw', Object.assign(kindOf(it), { n: n.toFixed(1) })] : ['mUnseen', kindOf(it)], front ? 5.4 : 4.8);
  }
  function blink(it) { const f = it.f, one = i => { if (G.item !== it || G.act !== 'show' || i > 7) return; booth.wear(booth.mesh, i % 2 ? f.soup : it.t.soup); booth.glow(booth.mesh, f.centre, i % 2 ? f.r : 0); after(i % 2 ? .62 : .42, () => one(i + 1)); }; after(.75, () => one(0)); } // as in the photograph, as it is, as in the photograph ...
  function leave(then) { on = null; document.body.classList.remove('master'); sound.tune(''); booth.setLabel(W.w('ship')); if (G.C) booth.decor(home?.act === 'title' ? 'plain' : SHOWN[G.level] || 'none'); then?.(); }
  function clear() { if (on) { on = null; document.body.classList.remove('master'); sound.tune(''); booth.setLabel(W.w('ship')); } document.body.classList.remove('duel'); $('seal').hidden = true; home = null; }
  // ---- the rematch: one seal that is still missing, with a thing that was never there before ----
  const pick = () => { const open = missing(), all = SLOTS.filter(([l, k]) => met()[key(l, k)]); return open.length ? shuffle(open.filter(s => s[0] === open[0][0]))[0] : shuffle(all.slice(-4))[0]; };
  function duel(slot = pick()) {
    if (!slot) return; const was = { act: G.duelFrom || G.act, C: G.C, level: G.level, gems: G.gems, calm: G.calm, lives: G.lives }; G.duelFrom = ''; undress(); clear(); home = was; const [level, k] = slot; G.level = level; G.calm = G.tutor = false; G.C = { n: 0, masters: [0], duel: k, hour: SHIFTS[level].hour, kinds: [] }; G.gems = {}; G.took = new Set(); G.deck = []; G.fed = 0; G.gift = G.you = 1; G.done = 0; G.evDone = 0; G.owed = ''; G.item = null; document.body.classList.add('play', 'duel'); $('hud').hidden = false; for (const i of ['report', 'post', 'forget', 'pick']) $(i).hidden = true; G.showEnd = null; clearHold(); booth.ship.visible = true; booth.pad.visible = booth.stamp.visible = !booth.tall; sound.groove(1); hud(); load(); if (G.next) G.next.ready = prepare(G.next); arrive();
  }
  function back() { // to where you came from
    const h = home; clear(); G.C = h.C; G.level = h.level; G.calm = h.calm; G.lives = h.lives; const won = G.gems[0]; G.gems = h.gems; if (h.act === 'report' && h.C) { for (const [k, v] of Object.entries(h.gems)) if (!v && seals()[key(h.level, k)]) h.gems[k] = 1; return report(!!G.sheet?.fired, true); } title(); if (won === undefined) return; tell(won ? 'mMore' : 'mWon', {}, 6);
  }
  return { due, prepare, enter, land, tick, judge, lost, duel, back, clear, pick, count, missing, off: () => leave(), won: i => !!seals()[key(...SLOTS[i])], get on() { return on; }, get known() { return seenOnes(); }, get home() { return home; } };
}
