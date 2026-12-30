// Draws the four gently moving event pictures. No people, one calm scene each.
// Run: node scripts/draw-event-art.mjs
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const folder = new URL('../public/images/events/', import.meta.url);
const icon = async (name, x, y, size, colour, width = 1.7) => {
  const { __iconNode: parts } = await import(`../node_modules/lucide-react/dist/esm/icons/${name}.js`);
  const body = parts.map(([tag, { key, ...attributes }]) => `<${tag} ${Object.entries(attributes).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
};
const rect = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const line = (d, colour, width, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const move = (kind, delay, body) => `<g class="${kind}" style="animation-delay:${delay}s">${body}</g>`;
/** A square tile with an icon in the middle. */
const tile = async (name, x, y, size, fill, ink, delay) => move('float', delay, rect(x - size / 2, y - size / 2, size, size, fill, size * .27, 'filter="url(#lift)"') + await icon(name, x, y, size * .5, ink));
const bars = (x, y, widths, fill, gap = 26, h = 12) => widths.map((w, i) => rect(x, y + i * gap, w, h, fill, h / 2)).join('');

const css = `.float{animation:float 6s ease-in-out infinite}.turn{animation:turn 60s linear infinite;transform-box:view-box}.flow{animation:flow 2.6s linear infinite}.soft{animation:soft 3.6s ease-in-out infinite}.grow{animation:grow 5s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom}
@keyframes float{50%{transform:translateY(-13px)}}@keyframes turn{to{transform:rotate(360deg)}}@keyframes flow{to{stroke-dashoffset:-60}}@keyframes soft{50%{opacity:.35}}@keyframes grow{50%{transform:scaleY(.82)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
const scene = (label, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" role="img" aria-label="${label}"><style>${css}</style><defs><filter id="lift" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#3a0008" flood-opacity=".22"/></filter>${defs}</defs>${body}</svg>`;

async function future() {
  const [X, Y, R] = [800, 450, 218];
  const ring = (rx, ry, tilt, seconds, stops) => `<g transform="translate(${X} ${Y}) rotate(${tilt}) scale(1 ${ry / rx})"><circle r="${rx}" fill="none" stroke="#f3b9b0" stroke-opacity=".34" stroke-width="2.5"/><g style="animation:turn ${seconds}s linear infinite">${stops.map(([at, r, fill]) => `<g transform="rotate(${at}) translate(${rx} 0)"><ellipse rx="${r}" ry="${r * rx / ry}" fill="${fill}"/></g>`).join('')}</g></g>`;
  const meridians = [40, 112, 172].map(rx => `<ellipse cx="${X}" cy="${Y}" rx="${rx}" ry="${R}" fill="none" stroke="#ffd9d0" stroke-opacity=".42" stroke-width="2"/>`).join('');
  const parallels = [-140, -72, 0, 72, 140].map(dy => { const w = Math.sqrt(R * R - dy * dy); return `<ellipse cx="${X}" cy="${Y + dy}" rx="${w}" ry="${w * .16}" fill="none" stroke="#ffd9d0" stroke-opacity=".34" stroke-width="2"/>`; }).join('');
  const cities = [[-96, -78], [-30, 34], [74, -108], [118, 22], [32, 118], [-128, 62]].map(([x, y]) => [X + x, Y + y]);
  const routes = [[0, 2], [2, 3], [1, 3], [1, 4], [0, 5]].map(([a, b]) => { const [p, q] = [cities[a], cities[b]]; return line(`M${p}Q${(p[0] + q[0]) / 2} ${Math.min(p[1], q[1]) - 54} ${q}`, '#ffd27a', 3.5, 'stroke-dasharray="4 11" class="flow"'); }).join('');
  let seed = 11; const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({ length: 46 }, (_, i) => dot(Math.round(next() * 1600), Math.round(next() * 900), +(1.4 + next() * 2.4).toFixed(1), '#ffd9d0', `opacity="${(.2 + next() * .45).toFixed(2)}"${i % 4 ? '' : ` class="soft" style="animation-delay:${(i / 9).toFixed(1)}s"`}`)).join('');
  const links = [['M330 262Q480 250 610 352'], ['M286 610Q440 640 602 548'], ['M1290 250Q1130 236 992 346'], ['M1322 628Q1180 660 1000 552']].map(([d]) => line(d, '#f3b9b0', 3, 'stroke-opacity=".6" stroke-dasharray="3 12" class="flow"')).join('');
  return scene('A glowing connected globe with technology around it',
    `<radialGradient id="sky" cx="50%" cy="46%" r="72%"><stop offset="0" stop-color="#8d1b2a"/><stop offset=".5" stop-color="#560712"/><stop offset="1" stop-color="#2a0207"/></radialGradient><radialGradient id="ball" cx="36%" cy="28%" r="80%"><stop offset="0" stop-color="#d9525a"/><stop offset=".55" stop-color="#8d1a2a"/><stop offset="1" stop-color="#4a0511"/></radialGradient><radialGradient id="halo"><stop offset=".5" stop-color="#ff9d8c" stop-opacity=".34"/><stop offset="1" stop-color="#ff9d8c" stop-opacity="0"/></radialGradient>`,
    rect(0, 0, 1600, 900, 'url(#sky)') + stars + dot(X, Y, 400, 'url(#halo)', 'class="soft"') + links
    + ring(470, 150, -16, 46, [[20, 11, '#ffd27a'], [200, 8, '#fff']])
    + dot(X, Y, R, 'url(#ball)') + meridians + parallels + routes + cities.map(([x, y], i) => dot(x, y, 16, '#ffd27a', `opacity=".3" class="soft" style="animation-delay:${i * .5}s"`) + dot(x, y, 7, '#fff3d6')).join('')
    + ring(360, 330, 18, 64, [[70, 8, '#ffb4a6'], [250, 6, '#fff']])
    + await tile('cpu', 262, 256, 148, '#fff6f2', '#7a1420', 0) + await tile('code-xml', 214, 616, 132, '#f0a79b', '#4a0511', 1.2)
    + await tile('cloud', 1358, 238, 136, '#f0a79b', '#4a0511', .7) + await tile('chart-column-increasing', 1394, 640, 148, '#fff6f2', '#7a1420', 1.8));
}

async function automation() {
  const [X, Y] = [800, 450];
  const inputs = [['message-circle', 190], ['shopping-cart', 450], ['file-text', 710]], outputs = [['circle-check-big', 190], ['chart-line', 450], ['calendar-check', 710]];
  const path = (from, y) => line(from < X ? `M400 ${y}C560 ${y} 520 ${Y} 656 ${Y}` : `M944 ${Y}C1080 ${Y} 1040 ${y} 1200 ${y}`, '#c9545c', 5, 'stroke-dasharray="2 16" class="flow"');
  const card = async ([name, y], x, delay, tint, ink, widths) => move('float', delay, rect(x, y - 76, 264, 152, '#fff', 32, 'filter="url(#lift)"') + rect(x + 26, y - 42, 84, 84, tint, 24) + await icon(name, x + 68, y, 44, ink, 1.9) + bars(x + 132, y - 22, widths, '#ecd9d5', 30, 14));
  const pins = Array.from({ length: 5 }, (_, i) => -84 + i * 42).map(o => rect(X + o - 6, Y - 176, 12, 36, '#c98d86', 6) + rect(X + o - 6, Y + 140, 12, 36, '#c98d86', 6) + rect(X - 176, Y + o - 6, 36, 12, '#c98d86', 6) + rect(X + 140, Y + o - 6, 36, 12, '#c98d86', 6)).join('');
  return scene('Messages, orders and papers going through an AI chip and coming out finished',
    `<linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf6f1"/><stop offset="1" stop-color="#f8e2da"/></linearGradient><linearGradient id="chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a32533"/><stop offset="1" stop-color="#4a0511"/></linearGradient>`,
    rect(0, 0, 1600, 900, 'url(#paper)') + dot(X, Y, 350, '#f4cfc6', 'opacity=".55"') + dot(X, Y, 262, '#f0b9ae', 'opacity=".5" class="soft"')
    + inputs.map(([, y]) => path(0, y)).join('') + outputs.map(([, y]) => path(1600, y)).join('') + pins
    + rect(X - 144, Y - 144, 288, 288, 'url(#chip)', 54, 'filter="url(#lift)"') + rect(X - 104, Y - 104, 208, 208, 'none', 34, 'stroke="#ffb9ab" stroke-opacity=".5" stroke-width="3"')
    + `<text x="${X}" y="${Y + 37}" text-anchor="middle" font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-size="104" font-weight="800" letter-spacing="-3" fill="#fff">AI</text>` + move('soft', .4, await icon('sparkle', X + 76, Y - 72, 40, '#ffd27a', 2))
    + (await Promise.all(inputs.map((item, i) => card(item, 128, i * .8, ['#fbe3df', '#fdeccb', '#f6dcd8'][i], ['#a32533', '#9a5b00', '#7a1420'][i], [92, 60])))).join('')
    + (await Promise.all(outputs.map((item, i) => card(item, 1208, .4 + i * .8, ['#dff1e6', '#fbe3df', '#fdeccb'][i], ['#1d7a4c', '#a32533', '#9a5b00'][i], [92, 68])))).join(''));
}

async function brand() {
  const window = rect(430, 168, 740, 520, '#fff', 34, 'filter="url(#lift)"') + rect(430, 168, 740, 66, '#7a1420', 34) + rect(430, 200, 740, 34, '#7a1420') + [468, 496, 524].map((x, i) => dot(x, 201, 8, ['#ffb4a6', '#ffd27a', '#fff'][i])).join('')
    + rect(566, 185, 360, 32, '#ffffff2e', 16) + rect(466, 268, 668, 206, 'url(#hero)', 22) + bars(504, 312, [250, 190], '#fff', 36, 20) + rect(504, 398, 138, 42, '#ffd27a', 21)
    + dot(1008, 371, 74, '#fff', 'opacity=".16"') + dot(1008, 371, 52, '#fff', 'opacity=".22"') + await icon('shopping-bag', 1008, 371, 60, '#fff')
    + (await Promise.all(['shirt', 'watch', 'coffee'].map(async (name, i) => rect(466 + i * 232, 500, 204, 152, ['#fbe9e5', '#fdf1da', '#f6e1de'][i], 20) + await icon(name, 568 + i * 232, 556, 56, '#7a1420') + rect(520 + i * 232, 612, 96, 12, '#d9b5af', 6)))).join('');
  const swatches = ['#450010', '#7a1420', '#b83a45', '#ec9a90', '#ffd27a'].map((fill, i) => `<g transform="rotate(${-34 + i * 17} 300 790)">${rect(258, 556, 84, 246, fill, 20, 'filter="url(#lift)"')}</g>`).join('') + dot(300, 768, 12, '#fff');
  const growth = rect(1130, 508, 320, 262, '#fff', 32, 'filter="url(#lift)"') + [70, 108, 92, 146].map((h, i) => `<g class="grow" style="animation-delay:${i * .5}s">${rect(1172 + i * 62, 726 - h, 40, h, ['#f0b9ae', '#dd7f7b', '#b83a45', '#7a1420'][i], 11)}</g>`).join('') + line('M1176 610L1236 574 1296 588 1372 540', '#e0a11e', 7) + line('M1344 538H1374V568', '#e0a11e', 7);
  const mark = rect(196, 176, 250, 250, '#560712', 62, 'filter="url(#lift)"') + line('M321 226L389 264V338L321 376 253 338V264Z', '#fff', 17) + line('M321 268L352 286V318L321 336 290 318V286Z', '#ffd27a', 13);
  const search = rect(1086, 104, 390, 92, '#fff', 46, 'filter="url(#lift)"') + await icon('search', 1138, 150, 42, '#7a1420', 2.3) + bars(1180, 142, [170], '#ecd9d5', 26, 16) + dot(1428, 150, 26, '#7a1420') + await icon('arrow-up', 1428, 150, 28, '#fff', 2.6);
  return scene('A brand growing online with AI: logo, colours, website, search and sales',
    `<linearGradient id="blush" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d7d1"/><stop offset="1" stop-color="#e79f98"/></linearGradient><linearGradient id="hero" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2404b"/><stop offset="1" stop-color="#7a1420"/></linearGradient>`,
    rect(0, 0, 1600, 900, 'url(#blush)') + dot(800, 450, 420, '#fff', 'opacity=".24"') + dot(800, 450, 560, '#fff', 'opacity=".14"')
    + window + move('float', 1.2, swatches) + move('float', 0, mark) + move('float', .8, search) + move('float', 1.8, growth) + move('float', 2.2, dot(1440, 372, 56, '#7a1420', 'filter="url(#lift)"') + await icon('sparkles', 1440, 372, 56, '#ffd27a', 2)));
}

async function agents() {
  const [X, Y] = [800, 450];
  const tools = [['phone', -90], ['calendar-days', -38.6], ['database', 12.9], ['chart-pie', 64.3], ['shopping-cart', 115.7], ['mail', 167.1], ['message-circle', 218.6]];
  const at = (angle, r) => [X + Math.cos(angle * Math.PI / 180) * r * 1.42, Y + Math.sin(angle * Math.PI / 180) * r * .92];
  const spokes = tools.map(([, a]) => { const [p, q] = [at(a, 168), at(a, 288)]; return line(`M${p.map(Math.round)}L${q.map(Math.round)}`, '#ffd27a', 4, 'stroke-dasharray="3 13" class="flow"'); }).join('');
  const tiles = (await Promise.all(tools.map(async ([name, a], i) => tile(name, ...at(a, 345).map(Math.round), 124, i % 2 ? '#f0a79b' : '#fff6f2', i % 2 ? '#4a0511' : '#7a1420', i * .7)))).join('');
  const orbits = [[520, 336, .22], [404, 262, .3], [286, 186, .4]].map(([rx, ry, o]) => `<ellipse cx="${X}" cy="${Y}" rx="${rx}" ry="${ry}" fill="none" stroke="#ffc9bd" stroke-opacity="${o}" stroke-width="2.5"/>`).join('');
  return scene('An AI agent in the middle, connected to calls, mail, orders and reports',
    `<linearGradient id="dusk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b23845"/><stop offset=".55" stop-color="#7a1420"/><stop offset="1" stop-color="#430610"/></linearGradient><radialGradient id="glow"><stop offset=".3" stop-color="#ffb9a4" stop-opacity=".55"/><stop offset="1" stop-color="#ffb9a4" stop-opacity="0"/></radialGradient><linearGradient id="core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffdcd2"/></linearGradient>`,
    rect(0, 0, 1600, 900, 'url(#dusk)') + dot(X, Y, 360, 'url(#glow)', 'class="soft"') + orbits + spokes + tiles
    + rect(X - 132, Y - 132, 264, 264, 'url(#core)', 88, 'filter="url(#lift)"') + await icon('bot-message-square', X, Y - 2, 148, '#7a1420', 1.5));
}

await mkdir(folder, { recursive: true });
for (const [name, draw] of Object.entries({ 'future-of-technology': future, 'ai-automation-for-business': automation, 'grow-your-brand-with-ai': brand, 'ai-agents': agents })) {
  const svg = await draw();
  await writeFile(new URL(`${name}.svg`, folder), svg);
  // Social networks cannot show SVG, so a shared link uses this copy.
  await sharp(Buffer.from(svg), { density: 96 }).resize(1200, 675).jpeg({ quality: 86, mozjpeg: true }).toFile(new URL(`${name}.jpg`, folder).pathname);
}
