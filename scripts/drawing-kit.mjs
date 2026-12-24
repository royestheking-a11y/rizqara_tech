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
export const person = (top, hair = '#2b1a18', style = 'short') => (style === 'long' ? f('M-33 -36C-36 -76 36 -76 33 -36L38 24H-38Z', hair) : '')
  + f('M-58 120C-60 48 -48 20 0 18 48 20 60 48 58 120Z', top) + f('M-13 -8H13V20Q0 34 -13 20Z', SKIN) + `<ellipse cy="-36" rx="28" ry="32" fill="${SKIN}"/>`
  + (style === 'scarf' ? f('M0 -76C46 -76 42 -20 34 16 20 32 -20 32 -34 16 -42 -20 -46 -76 0 -76ZM0 -60C-28 -60 -24 -8 0 -5 24 -8 28 -60 0 -60Z', hair, 'fill-rule="evenodd"') : f('M-30 -36C-34 -80 32 -82 30 -36 24 -56 8 -58 -8 -56 -20 -54 -27 -48 -30 -36Z', hair))
  + c(-10, -36, 3, INK) + c(10, -36, 3, INK) + p('M-9 -23q9 10 18 0', INK, 2.5);
export const laptop = (w, body, back) => r(0, 0, w, w * .62, back, 12) + r(10, 10, w - 20, w * .62 - 20, body, 6) + f(`M-24 ${w * .62}H${w + 24}L${w + 10} ${w * .62 + 16}H-10Z`, '#b9adb0');
export const gear = (radius, fill, hole) => Array.from({ length: 8 }, (_, i) => `<rect x="${-radius * .2}" y="${-radius * 1.25}" width="${radius * .4}" height="${radius * .5}" rx="4" fill="${fill}" transform="rotate(${i * 45})"/>`).join('') + c(0, 0, radius, fill) + c(0, 0, radius * .42, hole);

export const css = `.float{animation:f 3.6s ease-in-out infinite}.pulse{animation:p 3s ease-in-out infinite}.nod{animation:n 4s ease-in-out infinite}.glow{animation:o 1.6s ease-in-out infinite}.flow{animation:d 1.6s linear infinite}.spin{animation:s 12s linear infinite}.back{animation-direction:reverse;animation-duration:7s}.blink{animation:b 4s infinite}.clap{transform-origin:0 100%!important;animation:c 3.4s ease-in-out infinite}.slide{animation:l 5s linear infinite alternate}
[class]{transform-box:fill-box;transform-origin:center}
@keyframes f{50%{transform:translateY(-8px)}}@keyframes p{50%{transform:scale(1.06)}}@keyframes n{50%{transform:rotate(2.5deg)}}@keyframes o{50%{opacity:.45}}@keyframes d{to{stroke-dashoffset:-36}}@keyframes s{to{transform:rotate(360deg)}}@keyframes b{0%,93%,100%{transform:none}96%{transform:scaleY(.1)}}@keyframes c{0%,70%,100%{transform:rotate(-7deg)}80%{transform:none}}@keyframes l{to{transform:translateX(230px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
