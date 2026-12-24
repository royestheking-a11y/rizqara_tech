// Draws the animated pictures for services, the homepage slides, the academy goal and the gallery.
// Run after draw-course-covers.mjs: node scripts/draw-site-art.mjs
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { W, INK, SKIN, g, r, c, p, f, lines, tick, browser, person, laptop, gear, css } from './drawing-kit.mjs';

const images = new URL('../public/images/', import.meta.url);
const YEL = '#F2B632', RED = '#EF7A6B', GRN = '#59A66F', BLU = '#5AA9D6', VIO = '#8E72E0', PNK = '#F08BAF';
const FLOW = 'stroke-dasharray="3 15" class="flow"';
const word = (x, y, text, size, fill, more = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" fill="${fill}" font-family="Inter,'Helvetica Neue',Arial,sans-serif" ${more}>${text}</text>`;
const scale = (x, y, size, body) => `<g transform="translate(${x} ${y}) scale(${size})">${body}</g>`;
const phone = (w, h, frame, body) => r(0, 0, w, h, frame, 28) + r(9, 9, w - 18, h - 18, W, 20) + body;
const box = (w, h, fill, tape) => r(0, 0, w, h, fill, 7) + r(w / 2 - 9, 0, 18, h * .42, tape, 2);
const heart = fill => f('M0 24C-44 -4 -28 -30 0 -12 28 -30 44 -4 0 24Z', fill);
const bubble = (w, h, fill, body = '') => r(0, 0, w, h, fill, 18) + f(`M24 ${h - 6}l-8 26 34 -24z`, fill) + body;
const plus = (x, y, fill) => p(`M${x - 9} ${y}h18M${x} ${y - 9}v18`, fill, 5);
const cap = fill => f('M-62 -6L0 -36 62 -6 0 24Z', fill) + f('M-34 10v22q34 20 68 0V10L0 27Z', fill) + p('M56 -3v34', YEL, 5) + c(56, 36, 7, YEL);
const robot = (body, eye) => r(-84, 74, 168, 104, body, 36) + r(-96, -84, 192, 148, '#FFF4EE', 50) + r(-72, -54, 144, 88, INK, 34)
  + `<g class="blink">${c(-28, -12, 11, eye)}${c(28, -12, 11, eye)}</g>` + p('M-14 14q14 12 28 0', eye, 5) + p('M0 -86V-114', '#FFF4EE', 8) + c(0, -122, 13, YEL, 'class="glow"') + tick(0, 122, YEL, 19);

const picture = (label, w, h, bg, glow, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><style>${css}</style><rect x="${-w}" y="${-h}" width="${w * 3}" height="${h * 3}" fill="${bg}"/><circle cx="${w / 2}" cy="${h / 2}" r="${h * .47}" fill="${glow}" opacity=".45"/>${body}</svg>`;

const shade = (x, y, w, h, rx = 20) => r(x + 6, y + 18, w - 12, h, '#1a1030', rx, 'opacity=".16"');
const ground = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="13" fill="#1a1030" opacity=".18"/>`;
// A person with arms: hands are given relative to the neck, elbows sit halfway and lower.
const worker = (top, hair, style, left, right, back = '') => back + person(top, hair, style)
  + [[-46, left], [46, right]].map(([x, hand]) => hand ? p(`M${x} 48Q${(x + hand[0]) / 2 + Math.sign(x) * 22} ${Math.max(48, hand[1]) + 26} ${hand[0]} ${hand[1]}`, top, 23) + p(`M${x} 48Q${(x + hand[0]) / 2 + Math.sign(x) * 22} ${Math.max(48, hand[1]) + 26} ${hand[0]} ${hand[1]}`, '#00000018', 3) + c(hand[0], hand[1], 13, SKIN) : '').join('');
const plant = (pot, leaf) => f('M0 0C-44 -14 -50 -66 -42 -92 -8 -76 4 -40 0 0Z', leaf) + f('M0 0C44 -14 50 -56 46 -80 14 -68 -2 -36 0 0Z', '#7ACB8B') + f('M0 0C-16 -40 -10 -96 4 -118 20 -90 18 -36 0 0Z', leaf) + f('M-30 -4H30L22 46H-22Z', pot) + r(-34, -8, 68, 14, pot, 5) + r(-34, 4, 68, 4, '#00000022', 0);
const confetti = (spots, fills) => spots.map(([x, y], i) => i % 3 === 0 ? c(x, y, 8, fills[i % fills.length], 'class="glow"') : i % 3 === 1 ? `<g transform="translate(${x} ${y}) rotate(${i * 37})">${r(-9, -5, 18, 10, fills[i % fills.length], 4)}</g>` : c(x, y, 9, 'none', `stroke="${fills[i % fills.length]}" stroke-width="5"`)).join('');
// A service scene: soft colour blend, a drifting backdrop and a floor to stand on.
const scene = (label, [from, to], shape, floor, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="img" aria-label="${label}"><style>${css}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="900" height="600" fill="url(#sky)"/><path d="M96 330C60 150 250 30 450 62 640 20 850 120 826 320 850 470 720 560 450 540 220 566 110 500 96 330Z" fill="${shape}" opacity=".55"/><path d="M0 524Q450 486 900 524V600H0Z" fill="${floor}"/>${body}</svg>`;

const goal = async (label, file, bg, glow, frame, badges) => {
  const shot = (await readFile(new URL(`projects/screens/${file}.jpg`, images))).toString('base64');
  return picture(label, 900, 700, bg, glow, shade(170, 170, 560, 344, 24) + g(170, 170, r(0, 0, 560, 344, frame, 22) + `<svg x="13" y="13" width="534" height="306" viewBox="0 0 534 306"><image href="data:image/jpeg;base64,${shot}" width="534" height="306" preserveAspectRatio="xMidYMin slice"/></svg>` + f('M-44 344H604L582 370H-22Z', '#EFE6EA') + r(230, 344, 100, 9, '#c9bcc3', 4))
    + badges.map(([x, y, fill, body], i) => g(x, y, shade(-50, -50, 100, 100, 28) + r(-50, -50, 100, 100, fill, 28) + body, 'float', i * .6)).join('') + confetti([[120, 420], [250, 110], [610, 116], [820, 360], [300, 610], [600, 606]], [YEL, RED, GRN, VIO, W]));
};

const art = {
  // One colour theme for each of the seven service groups, 900 x 600.
  'services/art/software-web-development': scene('A developer building a website for desktop and phone', ['#9CC8FF', '#4A8DF5'], '#CFE4FF', '#1F5FD0',
    confetti([[90, 120], [210, 74], [560, 60], [840, 330], [60, 300], [820, 90]], [YEL, RED, GRN, VIO])
    + shade(230, 78, 480, 330) + g(230, 78, browser(480, 330, '#17407F', r(150, 9, 200, 13, '#ffffff33', 6) + r(26, 54, 190, 24, '#17407F', 8) + r(26, 86, 144, 24, YEL, 8) + lines(26, 126, [186, 160, 110], '#D5DEEC', 17, 8) + r(26, 184, 96, 32, '#2F6FDB', 16) + r(132, 184, 84, 32, '#E3ECFB', 16)
      + r(246, 50, 210, 168, '#FFE3D3', 14) + c(300, 104, 26, YEL) + f('M246 218v-34l62 -58 50 48 38 -32 60 54v8q0 14 -14 14z', RED) + [[YEL, 0], [GRN, 1], [VIO, 2]].map(([q, i]) => r(26 + i * 146, 238, 134, 70, '#F3F7FE', 12) + r(38 + i * 146, 250, 26, 26, q, 8) + lines(74 + i * 146, 254, [70, 48], '#C9D6EA', 14, 7) + r(38 + i * 146, 288, 100, 7, '#DFE7F4', 3)).join('')))
    + shade(664, 176, 146, 282, 26) + g(664, 176, phone(146, 282, '#17407F', r(24, 26, 98, 82, RED, 14) + c(73, 67, 21, W) + lines(24, 122, [98, 70], '#D5DEEC', 17, 8) + r(24, 164, 45, 45, YEL, 12) + r(77, 164, 45, 45, '#6FE0C0', 12) + r(24, 226, 98, 30, '#2F6FDB', 15)), 'float', .8)
    + ground(230, 556, 150) + g(200, 412, worker('#E8622C', '#2b1a18', 'short', [30, 74], [98, 80]), 'nod') + r(70, 528, 400, 18, '#17407F', 9) + r(100, 546, 14, 54, '#12315F', 0) + r(426, 546, 14, 54, '#12315F', 0)
    + g(222, 404, laptop(180, '#101F3D', '#DDE5F2') + [[18, 60, YEL], [32, 92, '#7FB2FF'], [32, 70, '#6FE0C0'], [18, 44, PNK]].map(([x, w, q], i) => r(x + 6, 24 + i * 18, w, 8, q, 4)).join('') + r(74, 78, 6, 12, W, 1, 'class="glow"'))
    + g(104, 530, scale(0, -36, .72, plant('#E8622C', GRN))) + g(148, 190, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, YEL, 26) + p('M-13 -15l-15 15 15 15M13 -15l15 15 -15 15', '#17407F', 8), 'float') + g(780, 118, `<g class="spin">${gear(34, VIO, '#6FA8FA')}</g>`)),

  'services/art/business-management-solutions': scene('A shopkeeper using a sales screen beside stocked shelves', ['#BFF3E6', '#5FD0BC'], '#E4FBF5', '#1E8C7C',
    shade(120, 60, 660, 90, 10) + g(630, 170, r(0, 0, 170, 250, '#9A5A20', 8) + [0, 1, 2].map(i => r(10, 12 + i * 80, 150, 68, '#FFE6B5', 4)).join('') + [[18, 34, RED], [48, 24, BLU], [78, 42, GRN], [116, 32, VIO]].map(([x, h, q]) => r(x, 80 - h, 26, h, q, 5)).join('') + [[18, 40, YEL], [50, 30, PNK], [90, 44, BLU], [122, 26, RED]].map(([x, h, q]) => r(x, 160 - h, 28, h, q, 5)).join('') + [20, 66, 112].map((x, i) => c(x + 14, 222, 17, [RED, GRN, YEL][i])).join(''))
    + g(120, 52, r(0, 0, 660, 62, '#7A3B00', 12) + word(330, 43, 'OPEN', 30, '#FFE6B5', 'text-anchor="middle" letter-spacing="8"') + Array.from({ length: 8 }, (_, i) => f(`M${i * 82.5} 56h82.5v28q-41 44 -82.5 0z`, i % 2 ? W : '#E8622C')).join(''))
    + g(204, 346, worker('#E5446D', '#4A1D5E', 'scarf', null, [118, 78], '') + f('M-30 34H30L38 120H-38Z', '#FFF4DF') + heart(RED).replace(/^/, '<g transform="translate(0 78) scale(.45)">') + '</g>', 'nod')
    + shade(318, 200, 300, 214, 18) + g(318, 200, r(0, 0, 300, 214, '#3A2210', 20) + r(11, 11, 278, 192, W, 11) + [RED, GRN, YEL, BLU, VIO, PNK].map((q, i) => r(22 + (i % 3) * 56, 24 + Math.floor(i / 3) * 70, 48, 60, '#FFF4DF', 9) + c(46 + (i % 3) * 56, 46 + Math.floor(i / 3) * 70, 13, q) + r(33 + (i % 3) * 56, 70 + Math.floor(i / 3) * 70, 26, 6, '#E4CFA9', 3)).join('')
      + r(194, 24, 84, 130, '#FFF4DF', 9) + lines(204, 38, [64, 50, 64, 40], '#E4CFA9', 18, 7) + r(204, 116, 64, 28, '#E8622C', 8) + r(22, 168, 256, 22, GRN, 8, 'class="glow"') + r(128, 214, 44, 40, '#3A2210', 0) + r(90, 246, 120, 18, '#3A2210', 8))
    + r(76, 460, 748, 30, '#7A3B00', 12) + r(104, 490, 692, 110, '#A85A1C', 0) + [0, 1, 2, 3].map(i => r(124 + i * 168, 508, 148, 76, '#BD6C2A', 8)).join('')
    + g(646, 376, box(100, 84, '#C98343', '#F4D9AE') + g(64, 34, box(72, 50, '#E0A05C', '#F9E6C8'))) + g(520, 424, r(0, 0, 74, 38, '#3A2210', 8) + r(8, -16, 58, 24, W, 3) + lines(16, -9, [40, 28], '#E4CFA9', 9, 4))
    + g(96, 176, shade(0, 0, 100, 112, 14) + r(0, 0, 100, 112, W, 16) + [28, 46, 70].map((h, i) => r(16 + i * 25, 94 - h, 18, h, [YEL, RED, GRN][i], 4)).join(''), 'float') + g(806, 150, shade(-36, -36, 72, 72, 36) + tick(0, 0, GRN, 38), 'pulse')),

  'services/art/ai-automation': scene('A person and a robot sorting work together', ['#9A6BFF', '#5B2BD6'], '#B592FF', '#3A1696',
    confetti([[80, 90], [220, 60], [420, 52], [690, 66], [850, 210], [50, 330], [848, 400]], [YEL, PNK, '#7DE0C4', BLU])
    + p('M176 216H330M176 366Q250 390 330 350M592 214H700M592 350Q650 390 700 372', '#FFFFFF', 6, FLOW)
    + ground(462, 548, 150) + g(462, 306, scale(0, 0, 1.28, p('M-84 100Q-128 118 -112 60M84 100Q132 110 122 48', '#E8729B', 24) + c(-112, 54, 17, '#FFF4EE') + c(122, 42, 17, '#FFF4EE') + r(-114, -40, 22, 56, YEL, 10) + r(92, -40, 22, 56, YEL, 10) + robot('#FF8FB4', '#7DF0D8') + r(-34, 88, 68, 13, '#E8729B', 6)), 'nod')
    + [[132, 200, '#7DE0C4', heart('#2A1B5E')], [132, 356, YEL, p('M-30 -20H30V20H-30ZM-30 -20L0 5 30 -20', '#2A1B5E', 7)], [754, 356, BLU, p('M-28 -24H28V26H-28ZM-28 -8H28M-12 -34v16M12 -34v16', '#1D2E63', 7)]].map(([x, y, q, body], i) => g(x, y, shade(-56, -52, 112, 104, 26) + r(-56, -52, 112, 104, q, 26) + r(-56, -52, 112, 40, '#ffffff22', 26) + body, 'float', i * .5)).join('')
    + g(754, 204, shade(-74, -60, 148, 120, 22) + r(-74, -60, 148, 120, W, 22) + [30, 48, 70].map((h, i) => r(-52 + i * 36, 42 - h, 26, h, [PNK, YEL, GRN][i], 6)).join('') + p('M-50 -14l34 -14 32 -18 28 -4', '#2A1B5E', 6), 'float', 1.1)
    + g(248, 492, scale(0, 0, .95, worker('#F2B632', '#1b1020', 'long', [-6, 74], [86, 6])), 'nod') + g(206, 512, scale(0, 0, .8, laptop(110, '#15103A', '#E9E2FF'))) + g(330, 482, shade(-22, -20, 44, 40, 10) + r(-24, -20, 48, 40, YEL, 10) + plus(0, 0, '#2A1B5E'), 'float')
    + g(626, 114, `<g class="spin">${gear(32, YEL, '#8658F2')}</g>`) + g(312, 108, `<g class="spin back">${gear(26, RED, '#8658F2')}</g>`)),

  'services/art/mobile-application-development': scene('Two people using apps on large phones', ['#F6FBA8', '#CFE33C'], '#FBFED6', '#7FA31A',
    confetti([[80, 110], [250, 66], [640, 60], [838, 240], [50, 280], [700, 110]], [YEL, RED, VIO, BLU])
    + shade(258, 120, 180, 344, 28) + g(258, 120, phone(180, 344, '#14532D', r(24, 30, 132, 100, '#FFE6B8', 16) + c(90, 80, 36, '#E8622C') + c(90, 80, 27, '#FFD67A') + [[78, 70], [102, 74], [92, 94]].map(([x, y]) => c(x, y, 6, '#D93A3A')).join('') + lines(24, 146, [120, 84], '#CFE3D2', 19, 9) + r(24, 192, 60, 60, YEL, 14) + r(96, 192, 60, 60, PNK, 14) + p('M42 222h24M54 210v24M114 222h24M126 210v24', W, 6) + r(24, 272, 132, 38, '#2F9E54', 19) + r(56, 287, 68, 8, W, 4)), 'float')
    + shade(462, 76, 200, 404, 30) + g(462, 76, phone(200, 404, '#0B3B1E', r(26, 34, 148, 150, '#CFE9FB', 18) + r(26, 98, 148, 20, '#ffffffaa', 0) + r(84, 34, 20, 150, '#ffffffaa', 0) + r(36, 44, 40, 44, '#A9DDB0', 6) + r(114, 126, 50, 48, '#FFE0A3', 6) + p('M44 164L92 108 118 128 158 64', '#2F9E54', 10, FLOW) + g(158, 62, f('M0 26C-30 -8 -18 -34 0 -34S30 -8 0 26Z', RED) + c(0, -10, 8, W), 'pulse') + c(50, 214, 19, VIO) + lines(80, 204, [84, 54], '#CFE3D2', 17, 8) + r(26, 250, 148, 54, '#E7F6E6', 14) + tick(54, 277, '#2F9E54', 16) + lines(82, 266, [72, 48], '#A9D6AE', 16, 7) + r(26, 322, 148, 46, '#14532D', 23) + r(66, 341, 68, 8, W, 4)))
    + g(170, 484, worker(VIO, '#2b1a18', 'short', null, [92, -6]), 'nod') + g(752, 484, worker('#E8622C', '#5A1226', 'scarf', [-86, 0], null), 'nod', .7)
    + g(150, 236, bubble(116, 80, W, '<g transform="translate(58 42)">' + heart('#E5446D') + '</g>'), 'float', .4) + g(752, 226, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, YEL, 26) + p('M0 -20V16M-16 2L0 18 16 2', '#0B3B1E', 8), 'float', 1)
    + g(68, 530, scale(0, 0, .8, plant('#E8622C', '#1F7A3E'))) + g(838, 530, scale(0, 0, .7, plant(VIO, '#1F7A3E')))),

  'services/art/uiux-creative-design': scene('A designer arranging a colourful screen design', ['#FFC4DA', '#FF6FA3'], '#FFE3EE', '#C93370',
    confetti([[70, 130], [190, 76], [600, 58], [846, 300], [60, 330], [760, 70]], [YEL, VIO, GRN, BLU])
    + shade(236, 76, 500, 372) + g(236, 76, r(0, 0, 500, 372, W, 20) + f('M0 20Q0 0 20 0H60V372H20Q0 372 0 352Z', '#6B1236') + [YEL, BLU, W, PNK, GRN].map((q, i) => r(18, 28 + i * 46, 25, 25, q, i % 2 ? 13 : 6)).join('')
      + r(82, 28, 232, 316, '#FFF0F5', 14) + r(100, 46, 196, 118, '#FFB58A', 12) + c(248, 84, 24, YEL) + f('M100 164v-22l58 -50 52 44 32 -24 54 38v14z', '#D93A70') + r(100, 180, 146, 17, '#6B1236', 6) + lines(100, 210, [196, 164], '#F3BDD0', 17, 8) + r(100, 256, 92, 36, '#D93A70', 18) + r(202, 256, 94, 36, W, 18, 'stroke="#D93A70" stroke-width="4"') + [0, 1, 2, 3].map(i => c(112 + i * 28, 320, 9, [RED, YEL, GRN, VIO][i])).join('')
      + r(334, 28, 146, 104, '#E6DEFC', 14) + c(384, 80, 30, VIO) + r(410, 58, 46, 46, YEL, 10) + r(334, 148, 146, 82, '#D3F0E6', 14) + p('M350 210q34 -64 56 -22t56 -26', GRN, 7) + c(350, 210, 7, W, 'stroke="#59A66F" stroke-width="4"') + c(462, 162, 7, W, 'stroke="#59A66F" stroke-width="4"') + r(334, 246, 146, 98, '#FFF3D6', 14) + word(354, 312, 'Aa', 56, '#6B1236'))
    + g(526, 292, f('M0 0l15 64 16 -21 27 -4z', '#6B1236', 'stroke="#fff" stroke-width="6" stroke-linejoin="round"') + r(34, 54, 86, 32, VIO, 11) + r(48, 66, 58, 8, W, 4), 'float', .6)
    + g(168, 482, worker(YEL, '#2b1a18', 'long', null, [92, -20], '') + g(98, -34, `<g transform="rotate(48)">${r(-8, -58, 16, 74, '#E8622C', 3)}${f('M-8 -58h16L0 -80z', '#F6D9B5')}</g>`), 'nod')
    + g(746, 452, shade(-84, -72, 160, 134, 60) + f('M-88 0C-88 -62 -38 -82 12 -80 72 -74 94 -36 82 -2 74 20 40 6 28 26 20 46 34 62 6 68 -48 72 -88 48 -88 0Z', '#FFF7EC') + c(-50, -14, 15, RED) + c(-14, -48, 15, YEL) + c(32, -46, 15, GRN) + c(-40, 28, 15, BLU) + c(56, -14, 12, VIO), 'float')
    + g(146, 214, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, '#D93A70', 26) + p('M-22 18Q-12 -26 22 -20', W, 7) + r(-31, 9, 18, 18, W, 4) + r(13, -29, 18, 18, W, 4), 'float', .9)),

  'services/art/digital-marketing-growth': scene('A marketer with a megaphone and a rising chart', ['#FFD3AE', '#FF9147'], '#FFEBD9', '#D9541E',
    confetti([[70, 110], [330, 60], [470, 66], [850, 330], [50, 300], [430, 440]], [YEL, '#E5446D', VIO, BLU])
    + shade(520, 158, 290, 280) + g(520, 158, r(0, 0, 290, 280, W, 22) + r(24, 24, 104, 13, '#3B1450', 6) + r(214, 20, 52, 22, '#DDF5E4', 11) + r(226, 28, 28, 6, GRN, 3) + [90, 140, 190].map(y => r(24, y, 242, 3, '#F7E9DF', 1)).join('') + [66, 92, 124, 164].map((h, i) => r(34 + i * 60, 250 - h, 40, h, [PNK, YEL, BLU, GRN][i], 8) + r(34 + i * 60, 250 - h, 14, h, '#ffffff33', 8)).join('') + p('M52 156l62 -24 58 -30 62 -34', '#3B1450', 7) + [[52, 156], [114, 132], [172, 102], [234, 68]].map(([x, y]) => c(x, y, 8, W, 'stroke="#3B1450" stroke-width="5"')).join(''))
    + g(196, 482, worker('#1F9E8E', '#2b1a18', 'short', null, [96, 4], ''), 'nod')
    + g(256, 384, `<g transform="rotate(-10) scale(1.02)">${r(48, 78, 20, 62, '#3B1450', 8)}${f('M20 34L176 -34V138L20 74Z', '#7A4BE0')}${f('M20 34L176 -34V10L20 50Z', '#A07BF5')}${r(-4, 28, 34, 52, '#3B1450', 10)}<ellipse cx="176" cy="52" rx="24" ry="87" fill="#3B1450"/><ellipse cx="176" cy="52" rx="13" ry="60" fill="#D9C8FF"/></g>`, 'nod')
    + g(474, 364, p('M0 6q20 36 0 72M24 -14q34 56 0 112', '#7A4BE0', 10), 'pulse')
    + g(130, 170, bubble(150, 84, W, '<g transform="translate(44 44) scale(.8)">' + heart('#E5446D') + '</g>' + lines(80, 32, [48, 32], '#F3DACB', 17, 8)), 'float') + g(340, 116, shade(0, 0, 210, 58, 29) + r(0, 0, 210, 58, W, 29) + c(32, 28, 10, 'none', 'stroke="#3B1450" stroke-width="6"') + p('M40 36l8 8', '#3B1450', 6) + r(62, 24, 88, 9, '#F3DACB', 4) + c(180, 29, 17, '#7A4BE0'), 'float', 1.1)
    + g(764, 118, shade(-38, -38, 76, 76, 38) + c(0, 0, 40, '#1F9E8E') + f('M-16 4v24h30q9 0 10 -10l3 -16q0 -7 -8 -7H5l3 -15q0 -9 -8 -9L-11 -3z', W), 'pulse', .5) + g(812, 540, scale(0, 0, .75, plant('#7A4BE0', '#1F7A3E')))),

  'services/art/enterprise-custom-solutions': scene('A team in front of offices linked to the cloud and data', ['#24626E', '#0E3440'], '#378593', '#082029',
    confetti([[70, 96], [240, 70], [640, 62], [848, 250], [56, 250], [600, 200]], [YEL, PNK, '#7DE0C4', BLU])
    + p('M450 170V214M228 330H330M572 330H650', '#F4C95D', 7, FLOW)
    + g(450, 112, f('M-104 48C-150 48 -150 -12 -100 -14 -92 -68 -18 -78 4 -40 40 -66 88 -40 80 -4 132 -2 130 48 90 48Z', W) + f('M-104 48C-140 48 -146 20 -128 4 -110 30 90 30 124 14 124 36 110 48 90 48Z', '#DCEBEE') + p('M0 26V-16M-18 0L0 -18 18 0', '#E8622C', 9), 'float')
    + g(320, 214, r(-34, 116, 80, 200, '#6FB7D6', 8) + r(28, 50, 96, 266, '#E9764F', 8) + r(110, 0, 146, 316, '#F4C95D', 8) + r(224, 0, 32, 316, '#E0AF3C', 8) + r(168, -28, 8, 30, '#F4C95D', 2) + c(172, -32, 7, RED, 'class="glow"') + Array.from({ length: 15 }, (_, i) => r(126 + (i % 3) * 34, 20 + Math.floor(i / 3) * 42, 24, 26, i % 4 === 1 ? W : '#12343B', 5, i % 4 === 1 ? 'class="glow"' : '')).join('') + Array.from({ length: 8 }, (_, i) => r(42 + (i % 2) * 34, 70 + Math.floor(i / 2) * 42, 22, 24, '#FFE3D6', 5)).join('') + Array.from({ length: 6 }, (_, i) => r(-24 + (i % 2) * 26, 134 + Math.floor(i / 2) * 38, 16, 20, W, 4)).join(''))
    + g(154, 276, shade(-80, 0, 160, 110, 30) + f('M-80 0v104a80 22 0 0 0 160 0V0z', '#7DE0C4') + f('M40 18Q80 10 80 0v104q0 10 -40 18z', '#5CC4A8') + p('M-80 36a80 22 0 0 0 160 0M-80 72a80 22 0 0 0 160 0', '#12343B', 5) + '<ellipse rx="80" ry="22" fill="#C8F5E8"/>' + c(-52, 28, 6, YEL, 'class="glow"') + c(-52, 64, 6, RED, 'class="glow"'))
    + g(650, 246, shade(0, 0, 186, 170, 18) + r(0, 0, 186, 170, W, 18) + '<circle cx="60" cy="62" r="29" fill="none" stroke="#8E72E0" stroke-width="18"/><circle cx="60" cy="62" r="29" fill="none" stroke="#F08BAF" stroke-width="18" stroke-dasharray="70 183"/>' + lines(112, 36, [52, 40, 52], '#D5E3E3', 20, 9) + r(20, 118, 146, 32, '#E8622C', 10) + r(58, 130, 70, 8, W, 4), 'float', .6)
    + g(742, 128, `<g class="spin">${gear(40, PNK, '#1F5560')}</g>`) + g(180, 160, c(0, 0, 44, BLU) + p('M-44 0H44M0 -44q-32 44 0 88q32 -44 0 -88', W, 5), 'pulse')
    + g(268, 496, scale(0, 0, .92, worker(VIO, '#2b1a18', 'short', [-8, 78], [16, 80]) + r(-24, 58, 56, 40, W, 6) + lines(-14, 68, [36, 24], '#C9BFEF', 11, 5)), 'nod') + g(450, 500, scale(0, 0, .92, worker('#2E9E8F', '#F0B6B0', 'scarf', null, null)), 'nod', .5) + g(632, 496, scale(0, 0, .92, worker('#E5446D', '#2b1a18', 'long', [-88, 30], null)), 'nod', .9)),

  // Homepage slides, 800 x 800. Phones crop them to the middle 550 rows.
  'carousel/service-ai-agent': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 104 740 696" role="img" aria-label="RizQara Agent answering customers and packing orders while the shop owner enjoys tea"><style>${css}</style><defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="800" y2="800"><stop stop-color="#FFE1C7"/><stop offset=".5" stop-color="#FFC2D4"/><stop offset="1" stop-color="#C9A8FF"/></linearGradient><clipPath id="face"><circle r="27"/></clipPath></defs><rect x="-800" y="-800" width="2400" height="2400" fill="url(#sky)"/>`
    + f('M-800 640Q-400 560 0 610 180 560 400 590T800 570Q1200 520 1600 620V1700H-800Z', '#8A5CF0') + ground(400, 776, 292) + confetti([[70, 250], [96, 520], [730, 420], [716, 170], [60, 390], [744, 300], [360, 90], [500, 104]], ['#E8622C', VIO, GRN, '#E5446D', BLU])
    + shade(170, 160, 460, 420, 16) + r(170, 160, 460, 440, '#8FDCCF', 16) + r(196, 250, 408, 14, '#5FBDAE', 4) + [[214, 46, RED], [248, 32, BLU], [496, 40, GRN], [530, 52, YEL], [566, 30, VIO]].map(([x, h, q]) => r(x, 250 - h, 26, h, q, 6)).join('')
    + r(150, 134, 500, 48, '#5B2BD6', 14) + Array.from({ length: 8 }, (_, i) => f(`M${150 + i * 62.5} 174h62.5v26q-31 36 -62.5 0z`, i % 2 ? W : '#E8622C')).join('')
    + g(392, 420, scale(0, 0, 1.12, p('M-84 100Q-140 96 -136 40', '#6A3BE0', 26) + c(-136, 34, 18, '#FFF4EE') + p('M84 104Q122 132 96 156', '#6A3BE0', 26) + r(-116, -44, 24, 62, YEL, 12) + r(92, -44, 24, 62, YEL, 12) + p('M-104 -40C-104 -124 104 -124 104 -40', YEL, 9) + robot('#8E72E0', '#7DF0D8') + p('M-104 14Q-100 50 -58 44', YEL, 6) + c(-54, 44, 8, YEL) + c(-52, 12, 9, '#FF8FB4', 'opacity=".8"') + c(52, 12, 9, '#FF8FB4', 'opacity=".8"')), 'nod')
    + g(596, 470, worker('#1F9E8E', '#2b1a18', 'short', null, null) + f('M-30 34H30L38 120H-38Z', '#FFF4DF') + p('M-46 52Q-78 92 -52 70', '#1F9E8E', 22) + g(-54, 48, r(-19, -18, 38, 32, W, 8) + p('M19 -10q16 8 0 18', W, 6) + r(-19, -18, 38, 9, '#C98343', 4)) + c(-54, 68, 12, SKIN) + p('M-62 18q-8 -12 0 -22M-46 18q-8 -12 0 -22', '#E3B08C', 5, 'class="float"'), 'nod', .7)
    + r(110, 580, 580, 32, '#7A3B00', 14) + r(136, 612, 528, 162, '#C46A24', 0) + r(158, 630, 484, 126, '#D88239', 12) + r(196, 657, 408, 72, '#FFF4DF', 36) + word(400, 705, 'RizQara Agent', 40, '#5B2BD6', 'text-anchor="middle" letter-spacing="-1"')
    + g(176, 494, box(108, 86, '#C98343', '#F4D9AE') + g(20, -58, box(74, 58, '#E0A05C', '#F9E6C8')) + `<g transform="translate(26 66) scale(.5)">${heart('#E5446D')}</g>`) + g(356, 526, r(0, 0, 92, 54, '#D9935A', 7) + r(38, 0, 16, 54, '#F9E6C8', 2) + tick(74, 40, GRN, 14), 'pulse')
    + [[92, 232, '#2389C9', '#2b1a18', 'short', [62, 40]], [76, 330, '#E5446D', '#5A1226', 'scarf', [54, 66]], [96, 428, GRN, '#2b1a18', 'long', [66, 34]]].map(([x, y, q, hair, style, w], i) => g(x, y, shade(0, 0, 172, 78, 22) + r(0, 0, 172, 78, W, 22) + f('M140 70l30 22 -8 -34z', W) + c(38, 39, 27, q) + `<g transform="translate(38 39)" clip-path="url(#face)"><g transform="translate(0 12) scale(.42)">${person(YEL, hair, style)}</g></g>` + lines(78, 26, w, '#D9CFF5', 17, 9) + c(152, 14, 11, q, 'class="glow"'), 'float', i * .7)).join('')
    + g(572, 250, shade(0, 0, 146, 104, 24) + r(0, 0, 146, 104, W, 24) + f('M22 104l-4 0 30 24 10 -26z', W) + p('M22 28h13l11 34h32l10 -24h-46', '#5B2BD6', 7) + c(50, 76, 6, '#5B2BD6') + c(74, 76, 6, '#5B2BD6') + tick(112, 46, GRN, 20), 'float', 1.2)
    + '</svg>',

  'carousel/course-full-stack': async () => {
    const cover = (await readFile(new URL('academy/courses/full-stack-development-course.svg', images), 'utf8')).replace(/<style>[\s\S]*?<\/style>/, '').replace(/^<svg[^>]*>|<\/svg>$/g, '');
    return picture('A student taking the Full-Stack Development course', 800, 800, '#FFB59C', '#FFD9A8',
      g(150, 186, r(0, 0, 500, 300, '#3B1420', 20) + `<svg x="14" y="14" width="472" height="266" viewBox="0 0 800 450">${cover}</svg>` + f('M-40 300H540L520 324H-20Z', '#B9ADB0'))
      + g(400, 586, person('#3B74D1', '#2b1a18', 'long') + g(0, -92, cap('#3B1420')), 'nod')
      + g(206, 580, r(-60, 26, 132, 24, GRN, 6) + r(-50, 2, 118, 24, YEL, 6) + r(-56, -22, 124, 24, VIO, 6)) + g(600, 580, r(-54, -50, 108, 100, W, 18) + tick(0, 0, GRN, 28), 'pulse')
      + g(660, 176, c(0, 0, 44, YEL) + p('M-13 -14l-14 14 14 14M13 -14l14 14 -14 14', '#3B1420', 7), 'float') + g(140, 176, c(0, 0, 36, '#7DE0C4') + plus(0, 0, '#3B1420'), 'float', .7));
  },

  'carousel/project-gofresh': async () => {
    const shot = (await readFile(new URL('projects/screens/gofresh.jpg', images))).toString('base64');
    return picture('GoFresh, a food ordering app by RizQara Tech', 800, 800, '#FFD65C', '#FFF0B5',
      g(120, 216, r(0, 0, 560, 340, '#143D2B', 22) + `<svg x="14" y="14" width="532" height="312" viewBox="0 0 532 312"><image href="data:image/jpeg;base64,${shot}" x="-12" width="556" height="313" preserveAspectRatio="xMidYMid slice"/></svg>` + f('M-44 340H604L582 366H-22Z', '#B9ADB0') + r(230, 340, 100, 9, '#8d8185', 4))
      + g(166, 196, c(0, 0, 62, '#D9822B') + c(0, 0, 50, '#FFE08A') + [[-20, -14], [14, -24], [22, 12], [-12, 22]].map(([x, y]) => c(x, y, 10, '#D93A3A')).join('') + c(0, 0, 6, GRN) + c(-30, 8, 5, GRN), 'float')
      + g(626, 190, r(-62, -44, 124, 88, W, 20) + tick(-28, 0, GRN, 20) + lines(4, -14, [42, 28], '#D9E3DB', 18, 9), 'float', .6)
      + g(400, 634, p('M-190 30H190', '#143D2B', 6, FLOW) + g(-60, 0, c(-46, 18, 18, INK) + c(-46, 18, 7, W) + c(54, 18, 18, INK) + c(54, 18, 7, W) + p('M-46 6h54l26 -46h16', RED, 13) + f('M-62 8h64l-8 -22h-50z', RED) + r(-76, -62, 52, 46, GRN, 8) + p('M50 -40L54 14', RED, 9), 'pulse'))
      + g(612, 610, f('M0 40C-46 -12 -28 -52 0 -52S46 -12 0 40Z', '#E8622C') + c(0, -16, 13, W), 'pulse', .5));
  },

  // The three project choices in "What would you like to achieve?", 900 x 700, each with a real project on screen.
  'goals/launch-a-product': () => goal('RizQara Shop, a project by RizQara Tech', 'shop', '#FFB37A', '#FFD9A6', '#4A1D5E',
    [[150, 200, '#7A5BE0', f('M0 -34C20 -16 20 8 12 24H-12C-20 8 -20 -16 0 -34ZM-8 28Q0 46 8 28Z', W)], [752, 196, GRN, p('M-28 -20h10l10 32h28l9 -22h-40M-6 26v2M18 26v2', W, 7)], [762, 500, '#E5446D', heart(W)]]),
  'goals/simplify-your-business': () => goal('A restaurant management system by RizQara Tech', 'restaurant', '#7FD6C8', '#C6F2EA', '#0F3F45',
    [[150, 200, '#F2643D', [24, 40, 56].map((h, i) => r(-34 + i * 25, 28 - h, 18, h, W, 4)).join('')], [752, 196, YEL, `<g class="spin">${gear(24, '#0F3F45', YEL)}</g>`], [762, 500, VIO, tick(0, 0, '#5B3FC0', 28)]]),
  'goals/upgrade-your-presence': () => goal('The Techno Care Academy website by RizQara Tech', 'technocare', '#B9A2FF', '#E3D9FF', '#2A1B5E',
    [[150, 200, YEL, f('M0 -32L9 -9 33 -8 14 7 21 31 0 17 -21 31 -14 7 -33 -8 -9 -9Z', W)], [752, 196, PNK, p('M-24 18Q-12 -28 24 -22', W, 7) + r(-33, 9, 18, 18, W, 4) + r(15, -31, 18, 18, W, 4)], [762, 500, '#1F9E8E', c(-4, -4, 17, 'none', 'stroke="#fff" stroke-width="7"') + p('M10 10l16 16', W, 7)]]),

  // The academy choice in "What would you like to achieve?", 900 x 700.
  'academy/learn-a-skill': picture('A student learning with a laptop, surrounded by course topics', 900, 700, '#CDEBFF', '#93CDFB',
    g(450, 330, scale(0, 0, 1.5, person(RED, '#2b1a18', 'long') + g(0, -93, cap('#1E2A6B'))), 'nod')
    + g(318, 402, laptop(264, '#1E2A6B', '#E6EAF7') + r(34, 32, 92, 11, YEL, 5) + r(54, 56, 130, 11, '#7DE0C4', 5) + r(54, 80, 96, 11, PNK, 5) + r(34, 104, 66, 11, YEL, 5) + r(110, 101, 7, 17, W, 1, 'class="glow"'))
    + r(120, 576, 660, 20, '#1E2A6B', 10)
    + [[176, 220, VIO, p('M-15 -16l-16 16 16 16M15 -16l16 16 -16 16', W, 8)], [212, 408, '#E8622C', heart(W)], [722, 212, GRN, [24, 40, 56].map((h, i) => r(-34 + i * 25, 28 - h, 18, h, W, 4)).join('')], [700, 408, YEL, f('M-14 -24L26 0 -14 24Z', '#1E2A6B')]].map(([x, y, q, body], i) => g(x, y, r(-60, -56, 120, 112, q, 28) + body, 'float', i * .5)).join('')
    + [[310, 156, RED], [600, 150, VIO], [100, 320, YEL], [806, 318, PNK]].map(([x, y, q]) => c(x, y, 10, q, 'class="glow"')).join('')),
};

// The five steps of a project, 400 x 300.
const step = (label, from, to, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="${label}"><style>${css}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="300" fill="url(#sky)"/><circle cx="200" cy="150" r="128" fill="#fff" opacity=".26"/>${body}</svg>`;
Object.assign(art, {
  'process/talk': step('Two people talking about an idea', '#B48CFF', '#6A3BE0',
    g(110, 214, person(YEL, '#2b1a18', 'short'), 'nod') + g(290, 214, person('#FF8FB4', '#3A1696', 'scarf'), 'nod', .6)
    + g(96, 36, bubble(98, 62, W, lines(18, 20, [62, 40], '#CDBBFA', 16, 8)), 'float') + g(212, 22, r(0, 0, 112, 74, '#7DE0C4', 20) + f('M80 66l14 28 -40 -24z', '#7DE0C4') + `<g transform="translate(56 38) scale(.8)">${heart('#3A1696')}</g>`, 'float', .8)),
  'process/design': step('A screen being designed with a pencil', '#FFC4DA', '#FF6FA3',
    shade(84, 52, 220, 190) + g(84, 52, r(0, 0, 220, 190, W, 18) + r(18, 18, 112, 80, '#FFB58A', 10) + c(100, 42, 13, YEL) + f('M18 98v-14l36 -30 32 26 18 -14 26 20v12z', '#D93A70') + r(144, 18, 58, 36, '#E6DEFC', 9) + c(173, 36, 11, VIO) + r(144, 62, 58, 36, '#D3F0E6', 9) + p('M152 86q12 -24 22 -8t20 -8', GRN, 5) + lines(18, 114, [130, 96], '#F3BDD0', 16, 8) + r(18, 150, 72, 24, '#D93A70', 12) + [RED, YEL, GRN].map((q, i) => c(146 + i * 24, 162, 9, q)).join(''))
    + g(312, 78, `<g transform="rotate(30)">${r(-13, 0, 26, 124, YEL, 0)}${r(-13, -22, 26, 24, '#6B1236', 7)}${f('M-13 124h26L0 156z', '#F6D9B5')}${f('M-5 143h10L0 156z', '#6B1236')}</g>`, 'nod')),
  'process/build': step('Code running on a laptop', '#9CC8FF', '#3F82F0',
    shade(82, 70, 236, 150) + g(82, 70, laptop(236, '#101F3D', '#EAF1FC') + [[24, 78, YEL], [44, 124, '#7FB2FF'], [44, 92, '#6FE0C0'], [64, 104, PNK], [24, 58, YEL]].map(([x, w, q], i) => r(x, 28 + i * 20, w, 9, q, 4)).join('') + r(90, 104, 7, 17, W, 1, 'class="glow"'))
    + g(320, 74, `<g class="spin">${gear(28, YEL, '#7DB2FB')}</g>`) + g(78, 66, r(-30, -30, 60, 60, RED, 18) + p('M-9 -10l-10 10 10 10M9 -10l10 10 -10 10', W, 6), 'float')),
  'process/launch': step('A rocket taking off', '#FFD3AE', '#FF8A3D',
    g(200, 146, f('M0 -112C44 -74 48 -8 32 50H-32C-48 -8 -44 -74 0 -112Z', W) + f('M0 -112C20 -94 32 -72 37 -50H-37C-32 -72 -20 -94 0 -112Z', '#7A4BE0') + c(0, -18, 18, BLU, 'stroke="#3B1450" stroke-width="6"') + f('M-34 2L-68 56 -30 46ZM34 2L68 56 30 46Z', '#7A4BE0') + f('M-20 54Q0 124 20 54Z', '#E5446D', 'class="glow"') + f('M-10 54Q0 92 10 54Z', YEL, 'class="glow"'), 'float')
    + f('M0 300V262Q50 226 96 250 140 214 200 246 262 214 306 250 354 228 400 262V300Z', W) + confetti([[70, 80], [116, 150], [330, 84], [300, 170], [60, 190], [346, 200]], [W, '#7A4BE0', '#1F9E8E', '#E5446D'])),
  'process/support': step('A support person beside a chat', '#F6FBA8', '#BFD72C',
    g(148, 198, person('#1F9E8E', '#2b1a18', 'long') + p('M-32 -40C-34 -86 34 -86 32 -40', '#E8622C', 7) + r(-41, -48, 15, 28, '#E8622C', 7) + r(26, -48, 15, 28, '#E8622C', 7) + p('M-34 -22Q-30 0 -10 -4', '#E8622C', 5), 'nod')
    + g(224, 54, r(0, 0, 122, 74, W, 20) + f('M26 66l-14 28 42 -24z', W) + [0, 1, 2].map(i => c(37 + i * 24, 37, 8, [VIO, '#E8622C', GRN][i], `class="float" style="animation-delay:${i * .25}s"`)).join(''), 'float')
    + g(300, 206, shade(-38, -38, 76, 76, 22) + r(-38, -38, 76, 76, VIO, 22) + tick(0, 0, '#5B3FC0', 23), 'pulse')),
});

// Stands on the coloured "book a call" card below the steps, so it has no background of its own.
art['process/book-a-call'] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" role="img" aria-label="Two people on a call beside a calendar"><style>${css}</style><circle cx="270" cy="170" r="150" fill="#fff" opacity=".14"/>`
  + p('M150 120Q270 40 392 120', '#fff', 6, FLOW) + g(112, 212, person(YEL, '#2b1a18', 'short'), 'nod') + g(430, 212, person('#FF8FB4', '#2A1B5E', 'scarf'), 'nod', .6)
  + shade(186, 96, 170, 168) + g(186, 96, r(0, 0, 170, 168, W, 20) + f('M0 44V20Q0 0 20 0H150Q170 0 170 20V44Z', '#E8622C') + r(38, -12, 12, 30, '#2A1B5E', 6) + r(120, -12, 12, 30, '#2A1B5E', 6)
    + Array.from({ length: 12 }, (_, i) => i === 6 ? '' : r(18 + (i % 4) * 36, 60 + Math.floor(i / 4) * 34, 26, 24, ['#EDE7FD', '#FFE9D9', '#E3F6EC'][i % 3], 7)).join('') + g(103, 106, tick(0, 0, GRN, 24), 'pulse'))
  + g(46, 34, r(0, 0, 92, 56, W, 18) + f('M22 48l-8 24 32-20z', W) + lines(16, 18, [58, 38], '#CDBBFA', 15, 7), 'float') + g(388, 26, r(0, 0, 86, 58, '#7DE0C4', 18) + f('M58 50l12 24 -34-20z', '#7DE0C4') + `<g transform="translate(43 30) scale(.7)">${heart('#3A1696')}</g>`, 'float', .8)
  + confetti([[170, 60], [350, 58], [270, 28], [30, 150], [496, 140]], [YEL, W, '#FF8FB4']) + '</svg>';

// Gallery posters, 900 x 680, with the words at the bottom.
const poster = (rows, bg, glow, ink, body) => picture(rows.join(' '), 900, 680, bg, glow, body + rows.map((row, i) => word(56, 632 - (rows.length - 1 - i) * 66, row, 62, ink, 'letter-spacing="-2"')).join(''));
art['gallery/start-small'] = poster(['Start small.', 'Start today.'], '#D5F2B8', '#A5DB78', '#1E4A12',
  g(560, 190, p('M0 250C-6 150 10 100 0 10', '#3F8F2E', 13) + f('M0 130C-90 130 -112 70 -110 44 -46 40 -4 74 0 130Z', '#5DB344') + f('M2 90C82 90 110 34 108 6 46 4 4 36 2 90Z', '#7ACB57') + g(0, -4, [0, 60, 120, 180, 240, 300].map(a => `<ellipse cy="-40" rx="22" ry="34" fill="${a % 120 ? PNK : RED}" transform="rotate(${a})"/>`).join('') + c(0, 0, 24, YEL)), 'nod')
  + g(470, 428, f('M0 0H180L158 128H22Z', '#E8622C') + r(-12, -14, 204, 34, '#C94F1E', 10))
  + r(206, 404, 200, 20, '#3F8F2E', 10) + g(300, 288, person('#5468E0', '#2b1a18', 'scarf')) + g(388, 268, r(-36, -20, 72, 58, BLU, 10) + p('M34 0L78 -22', BLU, 13) + p('M-36 -6q-32 14 -4 34', BLU, 9) + [0, 1, 2].map(i => c(92 + i * 14, 0 + i * 20, 6, BLU, 'class="glow"')).join(''), 'float') + g(770, 130, c(0, 0, 56, YEL), 'pulse'));
art['gallery/learn-every-day'] = poster(['Learn something', 'new every day.'], '#2B2F86', '#5C63DE', '#FFF3C9',
  g(450, 420, f('M0 20C-60 -20 -160 -16 -220 6V-120C-160 -142 -60 -140 0 -100Z', W) + f('M0 20C60 -20 160 -16 220 6V-120C160 -142 60 -140 0 -100Z', '#FFE9D6') + p('M0 -100V20', '#C9BFD8', 5) + lines(-180, -96, [130, 144, 110], '#D8DCF8', 24, 9) + lines(48, -96, [130, 110, 134], '#F5C7A4', 24, 9))
  + g(450, 196, f('M0 -120C46 -80 50 -10 34 50H-34C-50 -10 -46 -80 0 -120Z', W) + c(0, -38, 19, BLU) + f('M-34 4L-68 56 -30 46ZM34 4L68 56 30 46Z', RED) + f('M-20 52Q0 118 20 52Z', YEL, 'class="glow"'), 'float')
  + [[250, 230, YEL, 13], [320, 120, W, 7], [640, 130, PNK, 14], [700, 250, '#7DE0C4', 10], [180, 380, W, 7], [760, 400, W, 7]].map(([x, y, q, s]) => c(x, y, s, q, 'class="glow"')).join('') + g(748, 160, c(0, 0, 44, '#F6A04D') + p('M-70 14Q0 44 70 -14', '#FFD9A8', 9), 'float', .7) + g(190, 176, c(0, 0, 30, PNK), 'float', .3));
art['gallery/better-together'] = poster(['Big ideas grow', 'in good teams.'], '#FFC2B0', '#FFE0A3', '#5A1226',
  [['#8E72E0', '#2b1a18', 'short', 250], ['#2E9E8F', '#5A1226', 'scarf', 450], ['#E5446D', '#2b1a18', 'long', 650]].map(([q, hair, style, x], i) => g(x, 340, scale(0, 0, 1.3, person(q, hair, style)), 'nod', i * .5)).join('')
  + r(120, 474, 660, 24, '#5A1226', 12)
  + [[256, 130, YEL], [386, 100, BLU], [516, 100, GRN], [646, 130, VIO]].map(([x, y, q], i) => g(x, y, r(-48, -44, 96, 88, q, 16) + (i < 3 ? c(50, 0, 15, q) : '') + [heart(W), p('M-13 -14l-14 14 14 14M13 -14l14 14 -14 14', W, 7), tick(0, 0, '#2C7A46', 22), f('M6 -26L-18 6H-2L-8 28 20 -6H4Z', YEL)][i], 'float', i * .4)).join(''));
art['gallery/keep-going'] = poster(['Keep going.', 'The view is worth it.'], '#0E4A57', '#2B8390', '#FFF1D6',
  g(640, 170, c(0, 0, 66, YEL), 'pulse') + f('M40 510L300 200 460 400 560 290 860 510Z', '#1F7A7A') + f('M190 510L470 130 750 510Z', '#7DC9B4') + f('M470 130L406 217 446 246 474 214 508 250 536 219Z', W)
  + p('M300 500Q440 470 400 410T480 320 460 236', '#FFF1D6', 8, FLOW)
  + g(470, 130, p('M0 0V-92', '#5A1226', 8) + f('M4 -92L84 -66 4 -40Z', '#E5446D'), 'nod') + g(372, 400, scale(0, 0, .62, person(RED, '#2b1a18', 'short') + r(-74, 26, 30, 72, YEL, 12)), 'float')
  + [[170, 130], [716, 262]].map(([x, y], i) => g(x, y, f('M-60 24C-88 24 -86 -10 -56 -10 -48 -40 -6 -42 6 -18 34 -30 58 -8 48 8 72 10 68 24 50 24Z', '#ffffffdd'), 'float', i * .8)).join(''));

for (const [name, scene] of Object.entries(art)) {
  const target = new URL(name + '.svg', images);
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, typeof scene === 'function' ? await scene() : scene);
}
// Profile picture for the academy's WhatsApp group. WhatsApp cuts it to a circle, so everything sits near the middle.
const group = picture('RizQara Tech Academy', 1000, 1000, '#500000', '#7A1A1A',
  [[232, 330, VIO, p('M-15 -16l-16 16 16 16M15 -16l16 16 -16 16', W, 9)], [768, 330, GRN, [24, 40, 56].map((h, i) => r(-34 + i * 25, 28 - h, 18, h, W, 4)).join('')], [176, 520, BLU, f('M-14 -24L26 0 -14 24Z', W)], [824, 520, PNK, heart(W)]].map(([x, y, q, body]) => g(x, y, c(0, 0, 62, q) + body)).join('')
  + g(500, 566, f('M0 24C-60 -20 -150 -18 -214 6V-128C-150 -150 -60 -146 0 -104Z', W) + f('M0 24C60 -20 150 -18 214 6V-128C150 -150 60 -146 0 -104Z', '#FFE3C2') + p('M0 -104V24', '#C9A9A0', 6) + lines(-172, -102, [124, 136, 100], '#E3D3D3', 25, 10) + lines(50, -102, [122, 100, 126], '#F0B98A', 25, 10))
  + g(500, 330, scale(0, 0, 2.5, f('M-34 10v24q34 22 68 0V10L0 27Z', '#E8622C') + f('M-62 -6L0 -36 62 -6 0 24Z', RED) + p('M0 -6L52 -2v36', YEL, 5) + c(52, 38, 7, YEL)))
  + word(500, 716, 'RizQara Tech', 92, W, 'text-anchor="middle" letter-spacing="-3"') + r(330, 752, 340, 82, YEL, 41) + word(500, 810, 'Academy', 56, '#500000', 'text-anchor="middle" letter-spacing="-1"'));
await sharp(Buffer.from(group)).resize(1024, 1024).png().toFile(new URL('academy/whatsapp-group.png', images).pathname);
console.log(Object.keys(art).length + ' pictures drawn');
