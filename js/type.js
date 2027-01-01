// The letters. Everything written in this place was written by somebody: the sign painter, the printer of the papers, the lamps of the big sign, and people with a pen.
const rest = '"Leelawadee UI", "Noto Sans Thai", Thonburi, system-ui, sans-serif';
export const SIGN = `"LF Sign", ${rest}`, TEXT = `"LF Text", ${rest}`, LAMP = `"LF Lamp", ${rest}`, HAND = `"LF Hand", "Segoe Print", ${rest}`;
export const late = Promise.all(['700 20px "LF Sign"', '500 20px "LF Text"', '700 20px "LF Text"', '700 20px "LF Lamp"', '400 20px "LF Hand"'].map(f => document.fonts.load(f, 'กA'))).then(() => true, () => false);
export const letters = Promise.race([late, new Promise(r => setTimeout(r, 2500, false))]); // they are small and asked for first, so this is over before the rest of the game has arrived
export function put(x, text, face, cx, cy, w, h, px = 400, how = 'fillText') { // as large as the place allows and really in its middle: the marks above and below Thai letters are counted too
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `700 ${px}px ${face}`; let m = x.measureText(text); const k = Math.min(1, w / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), h / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); x.font = `700 ${Math.floor(px * k)}px ${face}`; m = x.measureText(text);
  const X = cx + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, Y = cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; for (const q of [how].flat()) x[q](text, X, Y); }
