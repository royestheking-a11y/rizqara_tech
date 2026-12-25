// Shapes and motion shared by the scripts that draw the site's pictures.
export const W = '#ffffff', INK = '#2b1d1d', SKIN = '#c98f6f';
export const g = (x, y, body, cls = '', wait = 0) => `<g transform="translate(${x} ${y})">${cls ? `<g class="${cls}"${wait ? ` style="animation-delay:${wait}s"` : ''}>${body}</g>` : body}</g>`;
export const r = (x, y, w, h, fill, rx = 6, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
export const c = (x, y, radius, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" ${more}/>`;
export const p = (d, stroke, width = 6, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const f = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const lines = (x, y, widths, fill, gap = 16, h = 8) => widths.map((w, i) => r(x, y + i * gap, w, h, fill, h / 2)).join('');
export const tick = (x, y, fill, size = 15) => c(x, y, size, fill) + p(`M${x - size * .42} ${y}l${size * .32} ${size * .34} ${size * .55} -${size * .66}`, W, size * .26);
export const browser = (w, h, bar, body = '') => r(0, 0, w, h, W, 14) + f(`M0 30V14Q0 0 14 0H${w - 14}Q${w} 0 ${w} 14V30Z`, bar) + [18, 34, 50].map(x => c(x, 15, 5, '#ffffffbb')).join('') + body;
// Lightens (amount above 0) or darkens a colour.
export const tint = (hex, amount) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount)).toString(16).padStart(2, '0'); }).join('');
const TONES = ['#E3AC86', '#D39A74', '#C08560', '#EBBB97', '#C98F68'];
/** Each person keeps one skin tone, chosen from their clothes and hair so faces and hands match. */
export const skinOf = (top, hair = '#2b1a18', style = 'short') => TONES[[...top + hair + style].reduce((sum, letter) => sum * 7 + letter.charCodeAt(0), 3) % 9973 % TONES.length];
const blend = (id, from, to, slant = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${slant}" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
/** Head and shoulders, 0,0 at the base of the neck. Styles: short, side, beard, long, bun, scarf. */
export const person = (top, hair = '#2b1a18', style = 'short', sad = false) => {
  const skin = skinOf(top, hair, style), woman = ['long', 'bun', 'scarf'].includes(style), scarf = style === 'scarf';
  const dark = tint(skin, -.2), key = (top + hair + style).replace(/#/g, '');
  const fill = part => `url(#${part}${key})`, H = fill('h'), S = fill('s');
  const brow = woman ? 3.6 : 5.6, ink = scarf ? '#2b1a18' : tint(hair, -.15);
  const defs = `<defs>${blend('s' + key, tint(skin, .12), tint(skin, -.07))}${blend('h' + key, tint(hair, scarf ? .14 : .2), tint(hair, -.22), 1)}${blend('t' + key, tint(top, .12), tint(top, -.16), .5)}</defs>`;
  const back = style === 'long' ? f('M160 40C98 40 74 84 78 138c2 44-6 78-14 116-2 14 8 22 24 22h144c16 0 26-8 24-22-8-38-16-72-14-116 4-54-20-98-82-98z', H)
    : style === 'bun' ? c(160, 38, 27, H) + p('M142 32q18-14 36 0', tint(hair, .28), 2.5) : '';
  const head = f(woman ? 'M99 134c0-44 25-68 61-68s61 24 61 68c0 34-14 62-34 80q-27 22-54 0c-20-18-34-46-34-80z' : 'M97 134c0-46 26-70 63-70s63 24 63 70c0 32-8 56-26 76q-37 34-74 0c-18-20-26-44-26-76z', S);
  const ears = scarf ? '' : `<ellipse cx="97" cy="152" rx="9" ry="15" fill="${dark}"/><ellipse cx="223" cy="152" rx="9" ry="15" fill="${dark}"/>` + (woman ? c(96, 170, 4.5, '#F2C14E') + c(224, 170, 4.5, '#F2C14E') : '');
  const beard = style === 'beard' ? f('M97 140c0 34 6 56 26 72q37 32 74 0c20-16 26-38 26-72-4 22-10 34-20 38-14-8-72-8-86 0-10-4-16-16-20-38z', H) + `<ellipse cx="160" cy="192" rx="22" ry="11" fill="${S}"/>` : '';
  const eye = x => f(`M${x - 15} 150q15-${woman ? 15 : 12} 30 0-15 11-30 0z`, '#fff') + c(x, 148.500, 6.6, '#3b2018') + c(x + 2, 146.200, 2.1, '#fff') + p(`M${x - 17} ${149}q17-${woman ? 17 : 13} 34 0`, '#24120e', woman ? 3.8 : 2.8);
  const face = `<ellipse cx="120" cy="174" rx="13" ry="8" fill="#E0685E" opacity="${woman ? .3 : .17}"/><ellipse cx="200" cy="174" rx="13" ry="8" fill="#E0685E" opacity="${woman ? .3 : .17}"/>`
    + p(sad ? 'M114 137q14-7 31-13M175 124q17 6 31 13' : 'M115 132q15-9 30-3M175 129q15-6 30 3', ink, brow) + `<g class="blink">${eye(131)}${eye(189)}</g>` + p('M160 152q-7 18-4 22 4 4 9 1', tint(skin, -.3), 3)
    + (sad ? p('M143 202q17-13 34 0', woman ? '#B23A43' : tint(skin, -.45), 4) : f('M137 189q23 8 46 0-6 21-23 21t-23-21z', '#7A1F28') + f('M142 191q18 5 36 0l-3 6q-15 4-30 0z', '#fff') + p('M137 189q23 8 46 0', woman ? '#B23A43' : tint(skin, -.42), woman ? 4 : 2.6));
  const cut = {
    short: f('M91 146c-8-66 22-98 72-98 46 0 74 32 66 98-5-10-8-24-10-38-14-4-22-10-28-18-22 14-56 18-82 14-9 10-13 26-18 42z', H) + p('M112 84q26-20 58-20M120 94q28-8 50-18', tint(hair, .3), 2.5, 'opacity=".7"'),
    side: f('M91 146c-6-40-2-72 26-88 34-22 92-16 106 22 8 20 8 44 5 66-5-10-8-22-10-36-38 2-66-6-84-24-8 16-20 24-28 28-6 8-10 18-15 32z', H) + p('M136 82q30 18 74 16M130 66q34-14 66-2', tint(hair, .3), 2.5, 'opacity=".7"'),
    long: f('M93 150c-6-60 22-94 67-94s73 34 67 94c-6-28-19-44-44-54-18 18-52 28-74 28-7 8-13 16-16 26z', H) + p('M180 92c-18 18-50 27-72 28M186 76q22 10 32 38', tint(hair, .3), 2.5, 'opacity=".7"'),
  };
  cut.beard = cut.short; cut.bun = cut.long;
  const cover = scarf ? f('M160 36C90 36 68 88 75 150c4 40-6 64-26 88 26 44 74 62 111 62s85-18 111-62c-20-24-30-48-26-88 7-62-15-114-85-114zm0 50c36 0 57 20 57 54 0 40-24 80-57 84-33-4-57-44-57-84 0-34 21-54 57-54z', H, 'fill-rule="evenodd"') + p('M103 140c0-34 21-55 57-55s57 21 57 55c0 40-24 81-57 85', tint(hair, -.3), 4) + p('M88 222q66 46 146-2M74 244q86 48 168 2M84 96q14-32 44-44', tint(hair, .28), 3.5, 'opacity=".55"') : cut[style] || cut.short;
  const shirt = woman ? f('M-15 14Q0 30 15 14L20 20Q0 44 -20 20Z', tint(top, .55)) + (scarf ? '' : f('M19 20C36 40 33 80 22 120H43C50 84 48 44 32 21Z', tint(top, .42)))
    : f('M-15 13L0 34 15 13 25 22 10 44 0 34 -10 44 -25 22Z', tint(top, .5)) + p('M0 40V112', tint(top, -.28), 2) + [58, 80, 102].map(y => c(0, y, 2.4, tint(top, .6))).join('');
  const body = f(woman ? 'M-54 120C-56 52 -44 27 -15 15H15C44 27 56 52 54 120Z' : 'M-60 120C-62 50 -50 26 -15 14H15C50 26 62 50 60 120Z', fill('t')) + p('M-39 66q-4 26 -2 54M39 66q4 26 2 54', '#00000024', 3);
  const inner = markup => `<g transform="translate(0 8) scale(.45) translate(-160 -226)">${markup}</g>`;
  return defs + inner(back) + body + f('M-13 -14H13V16Q0 30 -13 16Z', dark) + f('M-13 -4Q0 12 13 -4V4Q0 18 -13 4Z', tint(skin, -.34), 'opacity=".55"') + shirt + inner(ears + head + beard + face + cover);
};
/** An open hand at x, y whose fingers point along the given angle. */
export const hand = (x, y, angle, skin) => `<g transform="translate(${x} ${y}) rotate(${angle})">` + r(-8, -9, 18, 18, skin, 8) + [-6.2, -1.9, 2.4, 6.4].map((v, i) => r(5, v - 2.3, [14, 17, 16, 12][i], 4.7, i % 2 ? tint(skin, -.05) : skin, 2.35)).join('') + `<g transform="rotate(-52)">${r(4, -3, 14, 5.6, skin, 2.8)}</g>` + p('M6 -4h7M6 .3h9M6 4.500h7', tint(skin, -.2), .8) + '</g>';
/** A person whose hands reach the points left and right (either can be null). */
export const worker = (top, hair, style, left, right, back = '', sad = false) => back + person(top, hair, style, sad)
  + [[-44, left], [44, right]].map(([x, to]) => {
    if (!to) return '';
    const side = Math.sign(x), ex = (x + to[0]) / 2 + side * 20, ey = Math.max(48, to[1]) + 30, angle = Math.atan2(to[1] - ey, to[0] - ex) * 180 / Math.PI;
    const cx = to[0] + (ex - to[0]) * .16, cy = to[1] + (ey - to[1]) * .16, sleeve = tint(top, -.06);
    return p(`M${x} 46Q${ex} ${ey} ${cx} ${cy}`, tint(top, -.24), 23) + p(`M${x} 45Q${ex} ${ey - 1} ${cx} ${cy}`, sleeve, 20) + hand(to[0], to[1], angle, skinOf(top, hair, style)) + `<g transform="translate(${cx} ${cy}) rotate(${angle})">${r(-5, -11, 9, 22, tint(top, .4), 3.500)}</g>`;
  }).join('');
export const laptop = (w, body, back) => r(0, 0, w, w * .62, back, 12) + r(10, 10, w - 20, w * .62 - 20, body, 6) + f(`M-24 ${w * .62}H${w + 24}L${w + 10} ${w * .62 + 16}H-10Z`, '#b9adb0');
export const gear = (radius, fill, hole) => Array.from({ length: 8 }, (_, i) => `<rect x="${-radius * .2}" y="${-radius * 1.25}" width="${radius * .4}" height="${radius * .5}" rx="4" fill="${fill}" transform="rotate(${i * 45})"/>`).join('') + c(0, 0, radius, fill) + c(0, 0, radius * .42, hole);

export const css = `.float{animation:f 3.6s ease-in-out infinite}.pulse{animation:p 3s ease-in-out infinite}.nod{animation:n 4s ease-in-out infinite}.glow{animation:o 1.6s ease-in-out infinite}.flow{animation:d 1.6s linear infinite}.spin{animation:s 12s linear infinite}.back{animation-direction:reverse;animation-duration:7s}.blink{animation:b 4s infinite}.clap{transform-origin:0 100%!important;animation:c 3.4s ease-in-out infinite}.slide{animation:l 5s linear infinite alternate}
[class]{transform-box:fill-box;transform-origin:center}
@keyframes f{50%{transform:translateY(-8px)}}@keyframes p{50%{transform:scale(1.06)}}@keyframes n{50%{transform:rotate(2.5deg)}}@keyframes o{50%{opacity:.45}}@keyframes d{to{stroke-dashoffset:-36}}@keyframes s{to{transform:rotate(360deg)}}@keyframes b{0%,93%,100%{transform:none}96%{transform:scaleY(.1)}}@keyframes c{0%,70%,100%{transform:rotate(-7deg)}80%{transform:none}}@keyframes l{to{transform:translateX(230px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
