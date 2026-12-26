// Draws the animated pictures for services, the homepage slides, the process steps and the gallery.
// Run after draw-course-covers.mjs: node scripts/draw-site-art.mjs
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { W, INK, SKIN, g, r, c, p, f, lines, tick, browser, person, worker, hand, skinOf, tint, laptop, gear, css } from './drawing-kit.mjs';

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
const plant = (pot, leaf) => f('M0 0C-44 -14 -50 -66 -42 -92 -8 -76 4 -40 0 0Z', leaf) + f('M0 0C44 -14 50 -56 46 -80 14 -68 -2 -36 0 0Z', '#7ACB8B') + f('M0 0C-16 -40 -10 -96 4 -118 20 -90 18 -36 0 0Z', leaf) + f('M-30 -4H30L22 46H-22Z', pot) + r(-34, -8, 68, 14, pot, 5) + r(-34, 4, 68, 4, '#00000022', 0);
const confetti = (spots, fills) => spots.map(([x, y], i) => i % 3 === 0 ? c(x, y, 8, fills[i % fills.length], 'class="glow"') : i % 3 === 1 ? `<g transform="translate(${x} ${y}) rotate(${i * 37})">${r(-9, -5, 18, 10, fills[i % fills.length], 4)}</g>` : c(x, y, 9, 'none', `stroke="${fills[i % fills.length]}" stroke-width="5"`)).join('');
// A service scene: soft colour blend, a drifting backdrop and a floor to stand on.
const scene = (label, [from, to], shape, floor, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="img" aria-label="${label}"><style>${css}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="900" height="600" fill="url(#sky)"/><path d="M96 330C60 150 250 30 450 62 640 20 850 120 826 320 850 470 720 560 450 540 220 566 110 500 96 330Z" fill="${shape}" opacity=".55"/><path d="M0 524Q450 486 900 524V600H0Z" fill="${floor}"/>${body}</svg>`;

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
  'carousel/service-ai-agent': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 104 740 696" role="img" aria-label="RizQara Agent answering customers and packing their orders"><style>${css}</style><defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="800" y2="800"><stop stop-color="#FFE1C7"/><stop offset=".5" stop-color="#FFC2D4"/><stop offset="1" stop-color="#C9A8FF"/></linearGradient></defs><rect x="-800" y="-800" width="2400" height="2400" fill="url(#sky)"/>`
    + f('M-800 640Q-400 560 0 610 180 560 400 590T800 570Q1200 520 1600 620V1700H-800Z', '#8A5CF0') + ground(400, 776, 292) + confetti([[70, 250], [96, 520], [730, 420], [716, 170], [60, 390], [744, 300], [360, 90], [500, 104]], ['#E8622C', VIO, GRN, '#E5446D', BLU])
    + shade(170, 160, 460, 420, 16) + r(170, 160, 460, 440, '#8FDCCF', 16) + r(196, 250, 408, 14, '#5FBDAE', 4) + [[214, 46, RED], [248, 32, BLU], [496, 40, GRN], [530, 52, YEL], [566, 30, VIO]].map(([x, h, q]) => r(x, 250 - h, 26, h, q, 6)).join('')
    + r(150, 134, 500, 48, '#5B2BD6', 14) + Array.from({ length: 8 }, (_, i) => f(`M${150 + i * 62.5} 174h62.5v26q-31 36 -62.5 0z`, i % 2 ? W : '#E8622C')).join('')
    + g(400, 432, scale(0, 0, 1.46, p('M-84 104Q-122 132 -96 156', '#6A3BE0', 26) + p('M84 100Q140 96 134 44', '#6A3BE0', 26) + c(134, 36, 18, '#FFF4EE') + r(-116, -44, 24, 62, YEL, 12) + r(92, -44, 24, 62, YEL, 12) + p('M-104 -40C-104 -124 104 -124 104 -40', YEL, 9) + robot('#8E72E0', '#7DF0D8') + p('M-104 14Q-100 50 -58 44', YEL, 6) + c(-54, 44, 8, YEL) + c(-52, 12, 9, '#FF8FB4', 'opacity=".8"') + c(52, 12, 9, '#FF8FB4', 'opacity=".8"')), 'nod')
    + r(110, 580, 580, 32, '#7A3B00', 14) + r(136, 612, 528, 162, '#C46A24', 0) + r(158, 630, 484, 126, '#D88239', 12) + r(196, 657, 408, 72, '#FFF4DF', 36) + word(400, 705, 'RizQara Agent', 40, '#5B2BD6', 'text-anchor="middle" letter-spacing="-1"')
    + g(176, 494, box(108, 86, '#C98343', '#F4D9AE') + g(20, -58, box(74, 58, '#E0A05C', '#F9E6C8')) + `<g transform="translate(26 66) scale(.5)">${heart('#E5446D')}</g>`) + g(506, 526, r(0, 0, 92, 54, '#D9935A', 7) + r(38, 0, 16, 54, '#F9E6C8', 2) + tick(74, 40, GRN, 14), 'pulse')
    + [[42, 226, '#2389C9', '<g transform="scale(.62)">' + f('M0 -30C-22 -30 -36 -16 -36 2 -36 13 -31 21 -23 27V40L-10 32Q-5 33 0 33C22 33 36 19 36 2S22 -30 0 -30Z', W) + p('M-19 9L-6 -4 5 5 19 -7', '#2389C9', 7) + '</g>', [62, 40]], [32, 326, '#E5446D', r(-14, -14, 28, 28, 'none', 9, 'stroke="#fff" stroke-width="4.5"') + c(0, 0, 6.5, 'none', 'stroke="#fff" stroke-width="4.5"') + c(8.5, -8.5, 2.4, W), [54, 66]], [46, 426, GRN, f('M-17 17L-13 5A16 16 0 1 1 -5 13Z', W) + p('M-5 -6Q-5 5 7 6', GRN, 5), [66, 34]]].map(([x, y, q, mark, w], i) => g(x, y, shade(0, 0, 172, 78, 22) + r(0, 0, 172, 78, W, 22) + f('M140 70l30 22 -8 -34z', W) + g(38, 39, c(0, 0, 27, q) + mark) + lines(78, 26, w, '#D9CFF5', 17, 9) + c(152, 14, 11, q, 'class="glow"'), 'float', i * .7)).join('')
    + g(604, 236, shade(0, 0, 146, 104, 24) + r(0, 0, 146, 104, W, 24) + f('M22 104l-4 0 30 24 10 -26z', W) + p('M22 28h13l11 34h32l10 -24h-46', '#5B2BD6', 7) + c(50, 76, 6, '#5B2BD6') + c(74, 76, 6, '#5B2BD6') + tick(112, 46, GRN, 20), 'float', 1.2)
    + '</svg>',

  'carousel/course-full-stack': async () => {
    const cover = (await readFile(new URL('academy/courses/full-stack-development-course.svg', images), 'utf8')).replace(/<style>[\s\S]*?<\/style>/, '').replace(/^<svg[^>]*>|<\/svg>$/g, '');
    return picture('The Full-Stack Development course on a laptop, with books and a graduation cap', 800, 800, '#FFB59C', '#FFD9A8',
      shade(110, 180, 580, 360) + g(110, 180, r(0, 0, 580, 346, '#3B1420', 22) + `<svg x="15" y="15" width="550" height="309" viewBox="0 0 800 450">${cover}</svg>` + f('M-46 346H626L602 374H-22Z', '#B9ADB0') + r(238, 346, 104, 9, '#8d8185', 4))
      + g(236, 612, ground(0, 66, 150) + r(-116, 32, 232, 34, GRN, 8) + r(-104, 42, 208, 14, '#FFF4DF', 3) + r(-104, -4, 214, 36, '#3B74D1', 8) + r(-92, 7, 190, 14, '#FFF4DF', 3) + r(-112, -38, 206, 34, VIO, 8) + r(-100, -28, 182, 14, '#FFF4DF', 3) + scale(-6, -66, 1.55, cap('#3B1420')))
      + g(562, 606, shade(-96, -62, 192, 124) + r(-96, -62, 192, 124, W, 20) + lines(-72, -36, [100, 74, 90], '#F3C9B8', 24, 11) + tick(58, 26, GRN, 25), 'pulse')
      + g(672, 176, c(0, 0, 50, YEL) + p('M-15 -16l-16 16 16 16M15 -16l16 16 -16 16', '#3B1420', 8), 'float') + g(122, 172, c(0, 0, 40, '#7DE0C4') + plus(0, 0, '#3B1420'), 'float', .7));
  },

  'carousel/project-gofresh': async () => {
    const shot = (await readFile(new URL('projects/screens/gofresh.jpg', images))).toString('base64');
    return picture('GoFresh, a food ordering app by RizQara Tech', 800, 800, '#FFD65C', '#FFF0B5',
      g(120, 216, r(0, 0, 560, 340, '#143D2B', 22) + `<svg x="14" y="14" width="532" height="312" viewBox="0 0 532 312"><image href="data:image/jpeg;base64,${shot}" x="-12" width="556" height="313" preserveAspectRatio="xMidYMid slice"/></svg>` + f('M-44 340H604L582 366H-22Z', '#B9ADB0') + r(230, 340, 100, 9, '#8d8185', 4))
      + g(166, 196, c(0, 0, 62, '#D9822B') + c(0, 0, 50, '#FFE08A') + [[-20, -14], [14, -24], [22, 12], [-12, 22]].map(([x, y]) => c(x, y, 10, '#D93A3A')).join('') + c(0, 0, 6, GRN) + c(-30, 8, 5, GRN), 'float')
      + g(626, 190, r(-62, -44, 124, 88, W, 20) + tick(-28, 0, GRN, 20) + lines(4, -14, [42, 28], '#D9E3DB', 18, 9), 'float', .6)
      + g(400, 640, p('M-260 38H90', '#143D2B', 6, FLOW) + g(-120, 0, scale(0, 0, 1.3, c(-46, 18, 18, INK) + c(-46, 18, 7, W) + c(54, 18, 18, INK) + c(54, 18, 7, W) + p('M-46 6h54l26 -46h16', RED, 13) + f('M-62 8h64l-8 -22h-50z', RED) + r(-76, -62, 52, 46, GRN, 8) + p('M50 -40L54 14', RED, 9)), 'pulse'))
      + g(536, 412, shade(0, 0, 152, 270, 28) + phone(152, 270, '#143D2B', r(9, 9, 134, 74, '#8FE3A8', 20) + c(76, 58, 34, W) + c(76, 58, 26, '#FFE08A') + [[-9, -7], [9, -4], [0, 11]].map(([x, y]) => c(76 + x, 58 + y, 6, '#D93A3A')).join('') + lines(26, 108, [82, 56], '#CFE3D6', 20, 10) + [YEL, '#E8622C'].map((q, i) => r(26, 152 + i * 28, 20, 20, q, 6) + r(54, 157 + i * 28, 66, 10, '#E1EBE4', 5)).join('') + r(24, 214, 104, 34, '#E8622C', 17) + tick(76, 231, '#E8622C', 14)), 'float', .5));
  },
};

// The five steps of a project, 400 x 300.
const step = (label, from, to, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="${label}"><style>${css}</style><defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="300" fill="url(#sky)"/><circle cx="200" cy="150" r="128" fill="#fff" opacity=".26"/>${body}</svg>`;
Object.assign(art, {
  'process/talk': step('Two chat bubbles sharing an idea', '#B48CFF', '#6A3BE0',
    g(44, 44, shade(0, 0, 190, 104, 26) + r(0, 0, 190, 104, W, 26) + f('M34 94l-10 36 48 -30z', W) + c(38, 38, 15, VIO) + p('M32 38l5 5 8 -9', W, 4) + lines(64, 28, [98, 66], '#CDBBFA', 22, 11) + r(24, 74, 142, 10, '#E8DFFD', 5), 'float')
    + g(166, 152, shade(0, 0, 190, 96, 26) + r(0, 0, 190, 96, '#7DE0C4', 26) + f('M156 86l12 34 -50 -28z', '#7DE0C4') + [0, 1, 2].map(i => c(58 + i * 37, 48, 11, ['#3A1696', '#E8622C', W][i], `class="float" style="animation-delay:${i * .25}s"`)).join(''), 'float', .8)
    + g(304, 82, p('M-52 -4h-12M52 -4h12M0 -56v-12M-37 -41l-8 -8M37 -41l8 -8', '#FFE08A', 6, 'class="glow"') + f('M0 -42C-26 -42 -40 -24 -40 -4 -40 14 -24 20 -20 38H20C24 20 40 14 40 -4 40 -24 26 -42 0 -42Z', YEL) + p('M-10 36V8L0 16 10 8V36', '#B9770E', 5) + r(-18, 40, 36, 9, W, 4) + r(-13, 51, 26, 8, '#E3D8FF', 4), 'pulse')),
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
art['process/book-a-call'] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 300" role="img" aria-label="A phone and a chat beside a calendar"><style>${css}</style><circle cx="270" cy="170" r="150" fill="#fff" opacity=".14"/>`
  + p('M150 120Q270 40 392 120', '#fff', 6, FLOW) + g(66, 128, shade(0, 0, 88, 158, 20) + r(0, 0, 88, 158, '#2A1B5E', 20) + r(7, 7, 74, 144, '#F3EEFF', 14) + g(44, 56, c(0, 0, 25, GRN) + f('M-11 -13q4 -4 7 0l4 6q2 3 -1 5 3 7 9 9 3 -3 6 -1l5 4q3 3 -1 6 -6 5 -14 1 -13 -7 -17 -20 -1 -7 2 -10z', W), 'pulse') + lines(22, 98, [44, 30], '#CDBBFA', 15, 8) + c(44, 138, 6, '#CDBBFA'), 'nod')
  + g(434, 196, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, YEL, 26) + c(0, 0, 27, W) + p('M0 -15V1L11 9', '#2A1B5E', 6), 'float', .5)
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

// Journal covers, 900 x 600: one colour theme per article. A JPG copy of each is used in link previews.
const tile = (x, y, fill, body, wait = 0) => g(x, y, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, fill, 26) + body, 'float', wait);
const code = p('M-13 -15l-15 15 15 15M13 -15l15 15 -15 15', W, 8), bars = [24, 40, 56].map((h, i) => r(-34 + i * 25, 28 - h, 18, h, W, 4)).join('');
const cart = p('M-28 -20h10l10 32h28l9 -22h-40M-6 26v2M18 26v2', W, 7), mail = p('M-26 -18H26V18H-26ZM-26 -18L0 4 26 -18', W, 6);
const mark = '<path d="M573 163 801 297V418L574 290 357 420V687L734 911 627 975 249 752V354Z"/><path fill-rule="evenodd" d="M691 390 992 572V771L888 833 988 895V1005H951L505 730V502ZM691 515 614 560V665L802 780 887 730V633Z"/><path d="M933 254h60v61h-60zM869 333h45v47h-45zM933 389h60v60h-60z"/>';
const brush = p('M22 -24L-4 4', W, 9) + f('M-8 2Q6 8 2 18 -10 30 -28 24 -18 18 -20 8 -16 0 -8 2Z', W);
const mobile = r(-17, -29, 34, 58, 'none', 8, 'stroke="#fff" stroke-width="7"') + c(0, 18, 3.5, W);
const agent = r(-27, -17, 54, 40, W, 13) + c(-11, 2, 5.5, '#6A3FD0') + c(11, 2, 5.5, '#6A3FD0') + p('M0 -18V-28', W, 5) + c(0, -31, 5, YEL);
art['home/services'] = scene('One screen joined to website, app, shop, AI, design and marketing work', ['#FFE7A3', '#FFB37A'], '#FFF6D9', '#7A1420',
  confetti([[70, 100], [330, 46], [590, 40], [842, 250], [52, 340], [824, 96]], ['#E5446D', VIO, GRN, BLU])
  + [110, 240, 370].map(y => p(`M256 ${y}Q290 ${y} 312 ${220 + (y - 240) * .4}M644 ${y}Q610 ${y} 588 ${220 + (y - 240) * .4}`, '#C7461A', 6, FLOW)).join('')
  + r(164, 432, 572, 22, '#A8481E', 11) + r(214, 452, 22, 110, '#8A3A17', 4) + r(664, 452, 22, 110, '#8A3A17', 4) + f('M418 330H482L494 424H406Z', '#D9C9C4') + r(376, 416, 148, 18, '#B9ADB0', 9)
  + shade(296, 100, 308, 232) + r(296, 100, 308, 232, '#2A0A12', 22) + r(309, 113, 282, 206, '#7A1420', 13) + f('M309 260Q380 210 450 244T591 214V306Q591 319 578 319H322Q309 319 309 306Z', '#94202E')
  + g(450, 216, `<g transform="scale(.17) translate(-620 -585)" fill="#fff">${mark}</g>`, 'pulse')
  + [[212, 110, '#2563C9', code], [212, 240, '#0F7A6C', mobile], [212, 370, '#E8622C', cart], [688, 110, '#6A3FD0', agent], [688, 240, '#E5446D', brush], [688, 370, '#2E8B57', bars]].map(([x, y, q, body], i) => tile(x, y, q, body, i * .4)).join('')
  + g(312, 404, scale(0, 0, .62, plant('#5B2BD6', '#1F7A3E'))) + g(560, 394, r(0, 0, 40, 38, '#5B2BD6', 8) + p('M40 10q18 0 18 10t-18 10', '#5B2BD6', 6) + p('M12 -10q-6 -9 0 -17M26 -10q-6 -9 0 -17', W, 4, 'class="float"')));
const journal = {
  'why-businesses-choose-rizqara-tech': scene('A shop owner and a developer agreeing on a plan', ['#FFE27A', '#FFB02E'], '#FFF3C4', '#D9730D',
    confetti([[80, 110], [240, 64], [640, 60], [838, 250], [60, 320], [820, 96]], [RED, VIO, GRN, BLU])
    + shade(270, 84, 360, 250) + g(270, 84, browser(360, 250, '#5B2BD6', [0, 1, 2].map(i => tick(50, 78 + i * 58, [GRN, BLU, '#E5446D'][i], 20) + lines(88, 66 + i * 58, [[210, 140], [180, 120], [220, 96]][i], '#E9E0FA', 17, 9)).join('')))
    + g(236, 420, scale(0, 0, 1.25, worker('#E5446D', '#4A1D5E', 'scarf', null, [142, 38])), 'nod') + g(664, 420, scale(0, 0, 1.25, worker('#2F74D0', '#2b1a18', 'short', [-142, 38], null)), 'nod', .5)
    + g(450, 466, c(0, 0, 40, W) + `<g transform="scale(.95)">${heart('#E5446D')}</g>`, 'pulse') + tile(130, 190, '#1F9E8E', bars) + tile(780, 190, VIO, code, .7)),
  'rizqara-agent-more-than-a-chatbot': scene('A robot answering customers and taking an order', ['#7DE8E0', '#1FA6B8'], '#C9FAF5', '#0C5B6B',
    confetti([[70, 90], [260, 56], [650, 58], [846, 120], [50, 420], [850, 400]], [YEL, PNK, W, VIO])
    + ground(450, 552, 170) + g(450, 306, scale(0, 0, 1.4, p('M-84 100Q-130 116 -116 60M84 100Q132 110 122 48', '#E0561F', 24) + c(-116, 54, 17, '#FFF4EE') + c(122, 42, 17, '#FFF4EE') + r(-114, -40, 22, 56, YEL, 10) + r(92, -40, 22, 56, YEL, 10) + robot('#F2743A', '#7DF0D8')), 'nod')
    + [[70, 130, '#5B2BD6', [120, 80]], [44, 250, '#E5446D', [96, 124]], [78, 370, GRN, [128, 70]]].map(([x, y, q, w], i) => g(x, y, shade(0, 0, 196, 84, 24) + r(0, 0, 196, 84, W, 24) + f('M160 76l32 24 -8 -36z', W) + c(36, 42, 20, q) + lines(66, 28, w.map(v => v * .86), '#CFE6EA', 18, 9), 'float', i * .5)).join('')
    + g(650, 150, shade(0, 0, 190, 212, 22) + r(0, 0, 190, 212, W, 22) + r(18, 18, 154, 96, '#FFD9E4', 14) + f('M70 36h50l24 20 -14 16 -8 -6v36H68V66l-8 6 -14 -16z', '#E5446D') + lines(18, 130, [120, 84], '#CFE6EA', 18, 9) + r(18, 170, 154, 28, GRN, 14) + p('M84 184l8 8 14 -16', W, 5), 'float', .9)),
  'ai-in-2027-what-to-expect': scene('A robot and a rocket climbing towards the year 2027', ['#3B2BA8', '#141047'], '#5445D6', '#0C0930',
    confetti([[80, 80], [200, 160], [420, 50], [560, 110], [846, 330], [60, 330], [300, 90], [860, 90]], [YEL, W, PNK, '#7DE0C4'])
    + word(450, 330, '2027', 210, '#FFFFFF', 'text-anchor="middle" letter-spacing="-10" opacity=".96"')
    + p('M40 530Q300 520 470 420T860 200', YEL, 9, FLOW)
    + g(724, 170, `<g transform="rotate(38)">${f('M0 -100C40 -66 44 -8 30 44H-30C-44 -8 -40 -66 0 -100Z', W) + c(0, -26, 17, BLU) + f('M-32 0L-62 50 -28 42ZM32 0L62 50 28 42Z', '#E5446D') + f('M-18 48Q0 118 18 48Z', YEL, 'class="glow"')}</g>`, 'float')
    + g(214, 430, scale(0, 0, .98, robot('#FF8A3D', '#7DF0D8')), 'nod') + g(470, 470, worker('#1F9E8E', '#2b1a18', 'long', null, [76, -20]), 'nod', .5) + tile(640, 440, VIO, code) + tile(770, 420, '#E5446D', bars, .6)),
  'software-for-restaurants': scene('A chef and a waiter sharing one order screen', ['#FF9A8A', '#E23E3E'], '#FFD0C4', '#8E1420',
    confetti([[70, 100], [230, 60], [660, 56], [842, 260], [50, 330], [830, 90]], [YEL, W, GRN, BLU])
    + shade(300, 92, 300, 236) + g(300, 92, r(0, 0, 300, 236, '#4A0B14', 20) + r(12, 12, 276, 212, W, 11) + [['#FFB37A', 0], ['#7DD6B0', 1], ['#FFD65C', 2]].map(([q, i]) => r(24 + i * 88, 26, 76, 120, '#FFF3EC', 10) + c(62 + i * 88, 62, 24, q) + lines(36 + i * 88, 102, [52, 34], '#F0CFC2', 16, 7)).join('') + r(24, 164, 252, 40, GRN, 12, 'class="glow"') + p('M138 184l8 9 16 -18', W, 6))
    + g(196, 420, scale(0, 0, 1.2, worker(W, '#2b1a18', 'short', null, [92, 30]) + f('M-30 -60C-62 -66 -54 -104 -26 -98 -20 -122 20 -122 26 -98 54 -104 62 -66 30 -60Z', W) + r(-30, -66, 60, 14, '#F1E3DF', 4)), 'nod')
    + g(704, 420, scale(0, 0, 1.2, worker('#2F74D0', '#5A1226', 'scarf', [-88, 34], null) + f('M-28 34H28L36 120H-36Z', '#FFF4DF')), 'nod', .6)
    + r(90, 516, 720, 26, '#5E0C16', 10) + g(450, 470, c(0, 0, 66, W) + c(0, 0, 50, '#FFE08A') + [[-18, -14], [14, -22], [22, 12], [-10, 22]].map(([x, y]) => c(x, y, 10, '#D93A3A')).join('') + c(2, -2, 7, GRN) + c(-28, 8, 6, GRN), 'pulse')
    + tile(130, 180, YEL, p('M-14 -26v52M-24 -26v16q10 14 20 0V-26M16 -26q-14 20 0 28v24', '#8E1420', 6)) + tile(780, 180, '#1F9E8E', bars, .7)),
  'software-for-schools-and-coaching-centres': scene('A teacher and students in front of a class board', ['#A6EFA0', '#3DB56B'], '#DDFBD6', '#1C6B3A',
    confetti([[70, 90], [170, 180], [740, 70], [846, 220], [50, 330], [820, 400]], [YEL, '#E5446D', VIO, W])
    + shade(220, 62, 460, 260) + g(220, 62, r(0, 0, 460, 260, '#8A4B14', 16) + r(14, 14, 432, 232, '#124D3A', 8) + [0, 1, 2, 3].map(i => c(52, 56 + i * 48, 14, [YEL, PNK, BLU, RED][i]) + r(78, 50 + i * 48, [120, 92, 134, 104][i], 11, '#ffffffcc', 5) + p(`M${238} ${56 + i * 48}l7 8 14 -16`, '#8CF0B8', 6)).join('') + [54, 90, 128].map((h, i) => r(300 + i * 42, 212 - h, 28, h, [YEL, PNK, BLU][i], 5)).join(''))
    + g(748, 372, scale(0, 0, 1.25, worker('#E5446D', '#4A1D5E', 'scarf', [-104, -40], null)), 'nod')
    + [['#F2B632', '#2b1a18', 'short', 190], ['#5B2BD6', '#2b1a18', 'long', 360], ['#2F74D0', '#3a1d12', 'short', 530]].map(([q, h, s, x], i) => g(x, 446, scale(0, 0, .98, person(q, h, s)), 'nod', i * .4)).join('')
    + [190, 360, 530].map((x, i) => r(x - 70, 528, 140, 18, '#8A4B14', 8) + r(x - 26, 512, 52, 14, [RED, YEL, GRN][i], 4)).join('')),
  'ai-jobs-and-skills-2027': scene('A person and a robot fitting puzzle pieces together', ['#FFB3D1', '#F0508E'], '#FFDDEB', '#A31857',
    confetti([[70, 110], [250, 60], [650, 60], [840, 260], [60, 330], [820, 100]], [YEL, W, VIO, '#7DE0C4'])
    + g(450, 230, shade(-150, -80, 300, 170, 24) + r(-150, -80, 146, 170, YEL, 20) + c(0, 6, 28, YEL) + f('M4 -80H130Q150 -80 150 -60V70Q150 90 130 90H4V38A32 32 0 0 0 4 -26Z', '#5B2BD6') + `<g transform="translate(-86 6)">${heart('#A31857')}</g>` + g(92, 6, code), 'pulse')
    + g(220, 416, scale(0, 0, 1.3, worker('#1F9E8E', '#2b1a18', 'long', null, [76, -50])), 'nod') + g(690, 400, scale(0, 0, 1.02, p('M-84 100Q-140 70 -128 -20', '#3F86E8', 24) + c(-128, -26, 17, '#FFF4EE') + robot('#5AA0F2', '#FFE08A')), 'nod', .5)
    + tile(126, 170, '#E8622C', p('M0 -26V20M-18 -6L0 -26 18 -6', W, 8)) + tile(786, 160, GRN, tick(0, 0, '#2C7A46', 26), .6)),
  'from-inbox-orders-to-automatic-store': scene('Messages turning into a parcel on a delivery van', ['#A8DCFF', '#3D9BEB'], '#DDF2FF', '#155A9E',
    confetti([[330, 70], [470, 56], [650, 80], [846, 180], [50, 400], [420, 170]], [YEL, '#E5446D', VIO, W])
    + p('M262 260Q360 160 440 250', W, 8, FLOW) + p('M560 280Q640 210 700 300', W, 8, FLOW)
    + shade(90, 96, 180, 330, 28) + g(90, 96, phone(180, 330, '#143B66', [['#E5446D', 0, 118], [VIO, 1, 96], [GRN, 2, 112], [YEL, 3, 84]].map(([q, i, w]) => c(38, 54 + i * 62, 16, q) + r(62, 38 + i * 62, w * .86, 32, '#E2F0FC', 14)).join('')), 'float')
    + g(500, 292, shade(-86, -70, 172, 160, 10) + g(-86, -70, box(172, 150, '#D88F4A', '#F9E6C8')) + `<g transform="translate(46 44) scale(.7)">${heart('#E5446D')}</g>` + tick(-86, -70, GRN, 28), 'pulse')
    + g(560, 400, r(0, 0, 200, 120, W, 14) + f('M200 34h56l40 46v40h-96z', '#F2B632') + f('M212 46h38l26 32h-64z', '#D6EDFF') + r(0, 84, 296, 14, '#E5446D', 0) + word(24, 56, 'Order', 34, '#155A9E') + [56, 236].map(x => c(x, 124, 30, '#143B66') + c(x, 124, 12, W)).join(''), 'float', .4)
    + g(380, 476, scale(0, 0, .95, worker('#E8622C', '#2b1a18', 'short', [-60, 0], [62, -6])), 'nod')),
  'does-your-business-need-an-ai-agent': scene('A checklist of five signs held by a robot', ['#E9F77A', '#A4CE1F'], '#F9FFD0', '#5B7A0E',
    confetti([[80, 100], [220, 60], [660, 60], [844, 240], [50, 320], [812, 100]], ['#E5446D', VIO, BLU, W])
    + g(300, 58, shade(0, 0, 300, 440, 24) + r(0, 0, 300, 440, W, 24) + r(90, -20, 120, 42, '#5B2BD6', 14) + [0, 1, 2, 3, 4].map(i => r(28, 48 + i * 76, 44, 44, [YEL, PNK, '#7DE0C4', BLU, RED][i], 12) + (i < 4 ? p(`M40 ${70 + i * 76}l8 9 14 -18`, W, 7) : word(41, 382, '?', 30, W)) + lines(92, 58 + i * 76, [[164, 110], [140, 92], [170, 80], [128, 104], [150, 70]][i], '#E3EBC4', 18, 9)).join(''), 'float')
    + g(716, 398, scale(0, 0, 1.1, p('M-84 100Q-130 80 -118 20', '#E8622C', 24) + c(-118, 14, 17, '#FFF4EE') + robot('#F2743A', '#7DF0D8')), 'nod') + g(168, 420, scale(0, 0, 1.25, worker('#2F74D0', '#5A1226', 'scarf', null, [92, -40])), 'nod', .5)
    + tile(140, 190, '#E5446D', mail) + tile(790, 180, VIO, cart, .7)),
  'why-ai-projects-fail': scene('A team checking the road before moving on', ['#8C5BE8', '#4A1D8A'], '#A87DF5', '#2A0E57',
    confetti([[70, 90], [250, 60], [450, 50], [846, 260], [50, 330], [690, 70]], [YEL, PNK, '#7DE0C4', W])
    + f('M330 600L430 250H480L640 600Z', '#3A2A66') + p('M455 280V320M462 356V410M470 446V520', W, 9)
    + g(660, 100, shade(-46, 0, 92, 236, 28) + r(-46, 0, 92, 236, '#1D1140', 28) + c(0, 46, 27, RED, 'class="glow"') + c(0, 118, 27, YEL) + c(0, 190, 27, '#59D68A') + r(-9, 236, 18, 180, '#1D1140', 4), 'nod')
    + g(330, 330, shade(-118, -34, 236, 74, 12) + r(-118, -34, 236, 68, W, 12) + [0, 1, 2, 3].map(i => f(`M${-104 + i * 58} 34l30 -68h28l-30 68z`, '#F2643D')).join('') + r(-88, 34, 16, 86, W, 4) + r(72, 34, 16, 86, W, 4), 'float')
    + g(164, 424, scale(0, 0, 1.25, worker(YEL, '#2b1a18', 'short', null, [70, 20])), 'nod') + g(780, 440, scale(0, 0, 1.12, worker('#E5446D', '#2b1a18', 'long', [-72, 10], null)), 'nod', .6)
    + g(206, 140, shade(-90, -52, 180, 104, 22) + r(-90, -52, 180, 104, W, 22) + p('M-62 28l34 -30 28 14 56 -46', GRN, 8) + c(56, -34, 9, GRN), 'float') + tile(812, 150, '#1F9E8E', tick(0, 0, '#0E6E62', 26), .5)),
  'meet-rizqia-ai-assistant': scene('Rizqia with a headset, talking with callers', ['#FFD1C2', '#F2857A'], '#FFE9DF', '#7A1420',
    confetti([[80, 90], [250, 64], [650, 64], [842, 330], [60, 420], [820, 90]], [YEL, '#5B2BD6', GRN, W])
    + c(450, 280, 206, '#fff', 'opacity=".45" class="pulse"') + c(450, 280, 164, W)
    + g(450, 316, scale(0, 0, 1.9, person('#7A1420', '#2b1510', 'long') + p('M-32 -40C-34 -88 34 -88 32 -40', '#500000', 6) + r(-41, -50, 14, 28, '#500000', 7) + r(27, -50, 14, 28, '#500000', 7) + p('M-34 -22Q-30 -2 -12 -6', '#500000', 4.500)), 'nod')
    + f('M240 524Q450 500 660 524V600H240Z', '#7A1420')
    + g(66, 150, bubble(190, 92, '#5B2BD6', lines(26, 28, [130, 92], '#ffffffcc', 22, 11)), 'float') + g(90, 330, shade(-20, -30, 160, 76, 38) + r(-20, -30, 160, 76, W, 38) + [18, 38, 56, 34, 48, 22].map((h, i) => r(6 + i * 20, 8 - h / 2, 10, h, ['#E5446D', VIO, YEL, GRN, BLU, '#E8622C'][i], 5, 'class="glow"')).join(''), 'float', .7)
    + g(654, 130, bubble(176, 88, W, lines(26, 28, [116, 78], '#F6C9C0', 20, 10)), 'float', .4) + g(744, 344, shade(-50, -50, 100, 100, 50) + c(0, 0, 54, GRN) + f('M-24 -26l14 -4 8 20 -9 8q8 16 22 22l8 -10 20 9 -4 14q-6 8 -18 5 -34 -10 -44 -46 -1 -12 3 -18z', W), 'pulse')),
  'ai-for-small-business-in-bangladesh-2027': scene('A small shop with a calendar and a rising chart', ['#8FF0C8', '#17A673'], '#D3FBE8', '#0B5E44',
    confetti([[70, 90], [250, 60], [640, 60], [846, 240], [50, 330], [820, 90]], [RED, YEL, W, VIO])
    + g(300, 150, shade(0, 0, 320, 330, 14) + r(0, 0, 320, 340, '#FFF4DF', 12) + r(-20, -46, 360, 54, '#C0202E', 12) + Array.from({ length: 6 }, (_, i) => f(`M${-20 + i * 60} 4h60v24q-30 32 -60 0z`, i % 2 ? W : '#E5344A')).join('') + r(28, 84, 128, 120, '#BFEFFF', 10) + [[40, 40, RED], [72, 56, YEL], [104, 34, VIO]].map(([x, h, q]) => r(x + 2, 196 - h, 26, h, q, 5)).join('') + r(190, 84, 100, 256, '#0B5E44', 10) + c(272, 216, 7, YEL) + r(28, 226, 128, 80, '#F2B632', 10) + word(92, 276, 'OPEN', 32, '#7A3B00', 'text-anchor="middle"'))
    + g(74, 118, shade(0, 0, 190, 186, 20) + r(0, 0, 190, 186, W, 20) + f('M0 48V20Q0 0 20 0H170Q190 0 190 20V48Z', '#5B2BD6') + word(95, 36, '2027', 30, W, 'text-anchor="middle"') + Array.from({ length: 12 }, (_, i) => r(18 + (i % 4) * 40, 64 + Math.floor(i / 4) * 38, 30, 28, i < 5 ? GRN : '#E5EFEA', 7)).join(''), 'float')
    + g(660, 130, shade(0, 0, 180, 150, 20) + r(0, 0, 180, 150, W, 20) + [34, 58, 84, 110].map((h, i) => r(20 + i * 37, 132 - h, 27, h, [PNK, YEL, BLU, GRN][i], 6)).join(''), 'float', .6)
    + g(716, 440, scale(0, 0, 1.2, worker('#E8622C', '#2b1a18', 'short', [-80, 24], null)), 'nod') + g(180, 450, scale(0, 0, 1.12, worker('#E5446D', '#4A1D5E', 'scarf', null, [78, 10])), 'nod', .5)),
  'what-rizqara-tech-services-do': scene('Seven coloured service tiles around one person', ['#D9C7FF', '#9C7BF0'], '#EFE6FF', '#4B2BA0',
    confetti([[60, 90], [270, 50], [630, 50], [850, 100], [40, 440], [860, 440]], [YEL, '#E5446D', GRN, W])
    + p('M170 400A290 290 0 0 1 730 400', W, 6, FLOW)
    + [[150, 400, '#2F74D0', code], [186, 254, '#E8622C', bars], [298, 146, '#E5446D', heart(W)], [450, 104, '#1F9E8E', p('M0 -28L8 -8 28 0 8 8 0 28 -8 8 -28 0 -8 -8Z', W, 6)], [602, 146, '#F2B632', p('M-15 -28H15V28H-15ZM-4 18H4', '#4B2BA0', 6)], [714, 254, '#5AA02C', p('M0 -26V20M-18 -6L0 -26 18 -6', W, 8)], [750, 400, '#3A1696', p('M-28 0H28M0 -28q-22 28 0 56q22 -28 0 -56', W, 6) + c(0, 0, 28, 'none', 'stroke="#fff" stroke-width="6"')]].map(([x, y, q, body], i) => g(x, y, scale(0, 0, 1.18, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, q, 26) + body), 'float', i * .3)).join('')
    + g(450, 380, scale(0, 0, 1.6, worker('#E5446D', '#2b1a18', 'long', [-90, -8], [90, -8])), 'nod')),
  'run-your-business-from-your-phone': scene('An owner beside a large phone showing sales', ['#5FE3D0', '#0E9C9C'], '#BDF7EE', '#07575C',
    confetti([[80, 100], [230, 60], [640, 60], [846, 250], [60, 420], [812, 420]], [YEL, '#E5446D', W, VIO])
    + shade(340, 46, 226, 456, 34) + g(340, 46, phone(226, 456, '#0A3438', r(26, 36, 174, 92, '#5B2BD6', 18) + lines(44, 58, [70, 112], '#ffffffaa', 24, 12) + r(26, 144, 174, 128, '#EFFAF8', 16) + [36, 58, 48, 82, 98].map((h, i) => r(42 + i * 30, 258 - h, 20, h, [PNK, YEL, BLU, RED, GRN][i], 5)).join('') + [[YEL, 0], ['#E5446D', 1]].map(([q, i]) => r(26, 288 + i * 64, 174, 52, '#EFFAF8', 14) + c(54, 314 + i * 64, 15, q) + lines(82, 304 + i * 64, [90, 60], '#BFDCD8', 16, 8)).join('')), 'float')
    + g(210, 424, scale(0, 0, 1.3, worker('#E8622C', '#2b1a18', 'short', [-10, 30], [86, -6]) + g(-10, 14, r(-16, -26, 32, 52, '#0A3438', 7) + r(-11, -20, 22, 38, '#7DE0C4', 3))), 'nod')
    + g(150, 160, bubble(150, 84, W, tick(38, 42, GRN, 20) + lines(70, 32, [54, 38], '#BFDCD8', 18, 9)), 'float', .5) + tile(680, 170, '#E5446D', cart) + tile(760, 310, YEL, bars, .5) + tile(660, 430, VIO, mail, 1)),
  'what-happens-after-you-say-yes': scene('Five coloured steps leading up to a flag', ['#FFDDB8', '#FF9E6B'], '#FFF0DE', '#B8481A',
    confetti([[70, 90], [220, 150], [420, 70], [560, 60], [60, 300], [330, 200]], ['#E5446D', VIO, GRN, BLU])
    + [['#5427C4', 0], ['#E5446D', 1], ['#2F74D0', 2], ['#F2B632', 3], ['#1F9E8E', 4]].map(([q, i]) => r(80 + i * 148, 470 - i * 68, 148, 140 + i * 68, q, 10) + r(80 + i * 148, 470 - i * 68, 148, 16, '#ffffff44', 8) + c(154 + i * 148, 528 - i * 68, 26, W) + word(154 + i * 148, 539 - i * 68, i + 1, 32, q, 'text-anchor="middle"')).join('')
    + g(154, 372, scale(0, 0, .82, worker('#E8622C', '#2b1a18', 'short', null, [74, -20])), 'nod') + g(450, 236, scale(0, 0, .82, worker('#5B2BD6', '#5A1226', 'scarf', null, [74, -20])), 'nod', .5)
    + g(730, 198, p('M0 0V-136', '#5A1226', 9) + f('M4 -136L104 -106 4 -72Z', '#E5446D'), 'nod') + g(784, 150, scale(0, 0, .5, person(YEL, '#2b1a18', 'long')))),
  'what-to-learn-first-in-2027': scene('A learner at a signpost with four paths', ['#9DB4FF', '#4C63E8'], '#D3DDFF', '#23318F',
    confetti([[70, 90], [240, 60], [640, 56], [846, 340], [50, 360], [830, 80]], [YEL, W, PNK, '#7DE0C4'])
    + r(566, 90, 22, 430, '#7A3B00', 6) + [[YEL, 0, code.replace(/#ffffff/g, '#23318F')], ['#E5446D', 1, heart(W)], ['#1F9E8E', 0, p('M-22 18Q-12 -22 22 -16', W, 7)], ['#E8622C', 1, p('M0 -24L7 -7 24 0 7 7 0 24 -7 7 -24 0 -7 -7Z', W, 6)]].map(([q, side, icon], i) => g(577, 126 + i * 86, `<g transform="scale(${side ? -1 : 1} 1)">${shade(-40, -34, 210, 68, 12)}${f('M-40 -34H150L190 0 150 34H-40Z', q)}</g>` + g(side ? -70 : 70, 0, scale(0, 0, .8, icon)), 'nod', i * .3)).join('')
    + g(250, 372, scale(0, 0, 1.55, person('#F2B632', '#2b1a18', 'long') + g(0, -92, cap('#1E2A6B'))), 'nod') + g(250, 500, f('M0 24C-50 -10 -120 -8 -160 8V-74C-120 -92 -50 -90 0 -60Z', W) + f('M0 24C50 -10 120 -8 160 8V-74C120 -92 50 -90 0 -60Z', '#FFE3C2') + p('M0 -60V24', '#C9BFD8', 5) + lines(-134, -56, [96, 106, 78], '#D3DDFF', 20, 8) + lines(38, -56, [96, 78, 100], '#F0C296', 20, 8))
    + tile(110, 180, VIO, p('M-14 -20L20 0 -14 20Z', W, 8))),
};
const shirt = (fill, size = 1) => scale(0, 0, size, f('M-26 -30L-10 -38Q0 -26 10 -38L26 -30 44 -6 28 7 24 0V40H-24V0L-28 7 -44 -6Z', fill));
const pin = (fill, hole = W) => f('M0 40C-46 -12 -28 -52 0 -52S46 -12 0 40Z', fill) + c(0, -16, 13, hole);
const star = (x, y, fill, size = 1) => g(x, y, scale(0, 0, size, f('M0 -20L6 -7 20 -6 9 4 13 18 0 10 -13 18 -9 4 -20 -6 -6 -7Z', fill)));
const coin = (x, y, size = 24) => c(x, y, size, '#F2B632') + c(x, y, size * .74, '#FFDC73') + p(`M${x - size * .22} ${y - size * .4}q${size * .3} 0 ${size * .3} ${size * .3}v${size * .28}q0 ${size * .26} ${size * .3} ${size * .2}M${x - size * .3} ${y}h${size * .62}`, '#8A5A00', size * .13);
// Search guides: one question each, one colour each.
Object.assign(journal, {
  'how-to-start-an-online-business-in-bangladesh': scene('A woman packing her first online orders at home', ['#FFE48A', '#FFB52E'], '#FFF4C9', '#C75B12',
    confetti([[70, 90], [250, 56], [640, 60], [846, 330], [52, 330], [820, 90]], ['#E5446D', VIO, GRN, BLU])
    + shade(80, 120, 230, 230) + g(80, 120, r(0, 0, 230, 230, W, 18) + p('M22 40H208', '#C9A36A', 7) + [['#E5446D', 60], ['#2F74D0', 116], ['#1F9E8E', 172]].map(([q, x]) => p(`M${x} 40v14`, '#8A6A3A', 4) + g(x, 96, shirt(q, .62))).join('') + r(22, 146, 186, 62, '#FFF1D6', 10) + lines(38, 164, [120, 80], '#E8CFA0', 18, 9))
    + g(480, 372, scale(0, 0, 1.75, worker('#C2255C', '#3E1B57', 'scarf', [-66, 74], [70, 74])), 'nod')
    + r(60, 516, 780, 110, '#E07A2A', 10) + r(60, 516, 780, 24, '#8A3B0A', 10) + g(330, 440, box(118, 78, '#D08A4B', '#F7DDB4') + `<g transform="translate(28 54) scale(.45)">${heart('#C2255C')}</g>`) + g(560, 424, r(0, 0, 66, 92, '#23202B', 10) + r(6, 7, 54, 78, '#C9F2E4', 5) + tick(33, 42, GRN, 16))
    + g(690, 456, box(108, 60, '#B9713A', '#F1D2A2') + g(14, -52, box(78, 52, '#DDA063', '#FBE8C8'))) + g(660, 150, bubble(156, 82, W, lines(64, 30, [66, 44], '#F2D9A0', 18, 9) + c(36, 41, 18, '#C2255C') + p('M28 41h16M36 33v16', W, 5)), 'float') + tile(420, 130, '#1F9E8E', cart, .5)),
  'website-cost-in-bangladesh': scene('A man comparing the parts and price of a website', ['#A8DBFF', '#3C93E8'], '#D9F0FF', '#164C94',
    confetti([[60, 100], [230, 56], [660, 56], [848, 200], [50, 420], [842, 420]], [YEL, '#E5446D', W, GRN])
    + shade(330, 74, 470, 340) + g(330, 74, browser(470, 340, '#0F3A73', r(24, 52, 200, 120, '#FFD9C7', 12) + c(84, 98, 24, YEL) + f('M24 172v-26l54 -44 44 38 34 -26 68 46v0q0 12 -12 12z', RED) + lines(246, 60, [180, 140, 164], '#CFE0F3', 22, 11) + r(246, 132, 110, 34, '#E5446D', 17) + [[YEL, 0], [GRN, 1], [VIO, 2]].map(([q, i]) => r(24 + i * 144, 192, 132, 120, '#EFF6FE', 12) + c(56 + i * 144, 226, 16, q) + lines(40 + i * 144, 256, [92, 60], '#C6DAF0', 18, 9)).join('')))
    + g(214, 400, scale(0, 0, 1.7, worker('#F08A24', '#2b1a18', 'beard', null, [84, -16])), 'nod')
    + g(700, 436, `<g transform="rotate(-8)">${shade(-70, -92, 150, 184, 12)}${r(-70, -92, 150, 184, W, 12)}${lines(-50, -70, [70, 50], '#D3DEEB', 18, 9)}${[0, 1, 2].map(i => r(-50, -26 + i * 28, 60, 10, '#D3DEEB', 5) + r(34, -26 + i * 28, 28, 10, ['#E5446D', GRN, VIO][i], 5)).join('')}${p('M-50 58H60', '#9FB4CC', 3)}${coin(40, 74, 15)}</g>`, 'float')
    + [0, 1, 2, 3].map(i => g(560, 520 - i * 15, '<ellipse rx="42" ry="14" fill="#C98A12"/><ellipse cy="-6" rx="42" ry="14" fill="#FFD25C"/>')).join('')),
  'ai-chatbot-in-bangla-for-facebook-page': scene('A chatbot replying to customers at night while the shop owner rests', ['#6C5BD9', '#2A1E78'], '#8778EA', '#1B1254',
    confetti([[70, 90], [250, 50], [560, 60], [846, 230], [50, 360], [420, 90]], [YEL, W, PNK, '#7DE0C4'])
    + g(790, 100, c(0, 0, 44, '#FFE9A8') + c(18, -12, 38, '#5243BD')) + star(660, 70, '#FFE9A8', .7) + star(150, 150, '#FFE9A8', .6)
    + shade(330, 62, 250, 440, 36) + g(330, 62, phone(250, 440, '#0F0A33', r(9, 9, 232, 62, '#3B7BE8', 18) + g(48, 40, scale(0, 0, .2, robot('#F2743A', '#7DF0D8'))) + lines(82, 30, [92, 60], '#ffffffcc', 17, 8)
      + r(24, 92, 128, 46, '#EDEAFB', 16) + word(88, 123, 'দাম কত?', 23, '#2A1E78', 'text-anchor="middle"') + r(84, 152, 142, 62, '#3B7BE8', 16) + lines(100, 170, [106, 70], '#ffffffcc', 18, 9) + r(24, 230, 140, 46, '#EDEAFB', 16) + word(94, 260, 'size ache?', 21, '#2A1E78', 'text-anchor="middle"') + r(84, 290, 142, 90, '#3B7BE8', 16) + [YEL, PNK, '#7DE0C4'].map((q, i) => r(98 + i * 40, 306, 34, 40, W, 7) + g(115 + i * 40, 326, shirt(q, .32))).join('') + lines(98, 358, [80], '#ffffffcc', 18, 8)))
    + g(720, 398, scale(0, 0, 1.68, worker('#19A78B', '#2b1a18', 'side', [-34, 62], null) + g(-34, 50, r(-15, -16, 30, 32, W, 7) + p('M-15 -9q-13 8 0 17', W, 5) + r(-15, -16, 30, 8, '#B5723A', 4)) + p('M-40 20q-8 -12 0 -22M-28 20q-8 -12 0 -22', '#ffffffaa', 4, 'class="float"')), 'nod')
    + g(176, 372, scale(0, 0, 1.12, robot('#F2743A', '#7DF0D8')), 'nod', .5)),
  'reduce-fake-cash-on-delivery-orders': scene('A delivery rider handing a parcel to a customer', ['#FFB3A0', '#F0553F'], '#FFD9CD', '#8E1F2F',
    confetti([[70, 80], [260, 52], [640, 52], [850, 260], [46, 300], [440, 90]], [YEL, W, '#2A7FC9', '#7DE0C4'])
    + g(600, 90, shade(0, 0, 250, 450, 10) + r(0, 0, 250, 450, '#FFF0DF', 10) + r(28, 30, 194, 420, '#2A6F97', 6) + r(52, 58, 62, 120, '#3E8CB8', 5) + r(134, 58, 62, 120, '#3E8CB8', 5) + c(196, 250, 9, YEL))
    + g(700, 412, scale(0, 0, 1.6, worker('#7A3FC4', '#3a2016', 'long', [-88, 26], null)), 'nod', .5)
    + g(262, 398, scale(0, 0, 1.72, worker('#137A55', '#2b1a18', 'short', null, [96, 40]) + f('M-37 -46C-40 -92 40 -92 37 -46Z', YEL) + r(-40, -50, 88, 9, '#C98A12', 4) + r(-30, 62, 26, 18, '#ffffffcc', 4)), 'nod')
    + g(438, 416, shade(0, 0, 124, 92, 8) + box(124, 92, '#CF8A4A', '#F7DDB4') + r(14, 56, 46, 24, W, 4) + lines(20, 62, [34, 22], '#D9B78E', 9, 4), 'pulse') + g(498, 374, tick(0, 0, GRN, 30), 'pulse')
    + g(80, 130, bubble(176, 90, W, c(42, 45, 22, GRN) + p('M34 36q-2 18 18 20', W, 6) + lines(78, 32, [72, 50], '#F3CDC3', 20, 10)), 'float')),
  'pos-software-price-in-bangladesh': scene('A shopkeeper billing at a counter with a POS screen', ['#9BE8B8', '#1FA868'], '#CFF7DD', '#0B5A3C',
    confetti([[56, 80], [440, 50], [850, 90], [48, 360], [852, 380]], [YEL, '#E5446D', W, VIO])
    + g(70, 110, [0, 1].map(row => r(0, 88 + row * 112, 330, 14, '#0F7A4F', 5) + [['#E5446D', 40, 60], [YEL, 34, 44], ['#2F74D0', 46, 66], ['#F08A24', 38, 50], [VIO, 44, 62], [W, 36, 48]].map(([q, w, h], i) => r(12 + i * 53, 88 + row * 112 - h, w, h, q, 6)).join('')).join(''))
    + g(270, 384, scale(0, 0, 1.72, worker('#F2B632', '#2b1a18', 'short', null, [104, 26]) + f('M-30 42H30L40 120H-40Z', '#C2255C') + p('M-22 44L-13 16M22 44L13 16', '#C2255C', 6)), 'nod')
    + r(40, 520, 820, 100, '#F6D9A8', 12) + r(40, 520, 820, 20, '#D79B4E', 10)
    + g(470, 262, shade(0, 0, 280, 190, 18) + r(0, 0, 280, 190, '#173B2C', 18) + r(12, 12, 256, 166, W, 10) + [['#FFD9E2', 0], ['#FFEFC2', 1], ['#D8E8FF', 2]].map(([q, i]) => [0, 1].map(j => r(24 + i * 50, 26 + j * 56, 44, 48, q, 8) + c(46 + i * 50, 50 + j * 56, 11, ['#E5446D', '#F2B632', '#2F74D0'][i])).join('')).join('') + lines(184, 30, [72, 50, 64], '#CFE3D8', 20, 9) + r(184, 104, 72, 28, '#1FA868', 8) + r(24, 146, 232, 20, '#EAF5EF', 8) + r(116, 190, 48, 50, '#173B2C') + r(80, 236, 120, 22, '#0E2A1F', 8))
    + g(772, 420, r(-6, 40, 96, 62, '#3A3350', 12) + r(10, 46, 64, 8, '#15121F', 4) + g(16, -40, f('M0 0H52V90L43 83 34 90 26 83 17 90 9 83 0 90Z', W) + lines(8, 12, [36, 24, 36, 18], '#CFE3D8', 16, 7), 'float'))),
  'ai-product-photos-for-online-shops': scene('A woman photographing a saree and a handbag with a phone', ['#FFC1DE', '#F0559B'], '#FFE1EF', '#8C1656',
    confetti([[66, 90], [260, 52], [640, 48], [846, 160], [48, 400], [856, 440]], [YEL, VIO, '#1F9E8E', W])
    + shade(400, 86, 400, 350) + g(400, 86, r(0, 0, 400, 350, '#8FE3DA', 20) + f('M0 230Q200 190 400 230V330q0 20 -20 20H20q-20 0 -20 -20Z', '#F7E3B8') + c(320, 74, 36, '#FFE08A') + f('M0 230q40 -70 90 -20 40 -60 100 6z', '#4CB88F') + g(200, 236, ground(0, 64, 94).replace('#1a1030', '#6a4a10') + r(-74, -44, 148, 106, '#C2255C', 20) + p('M-40 -42C-40 -116 40 -116 40 -42', '#8C1656', 12) + r(-74, -44, 148, 34, '#D9447A', 16) + r(-14, -20, 28, 24, YEL, 6), 'pulse') + p('M22 62V22H62M338 22H378V62M22 288V328H62M338 328H378V288', W, 8))
    + g(216, 392, scale(0, 0, 1.7, worker('#5B2BD6', '#2b1a18', 'bun', null, [74, 0]) + g(82, -18, `<g transform="rotate(8)">${r(-17, -34, 34, 66, '#1F1633', 8)}${r(-12, -27, 24, 50, '#8FE3DA', 4)}${r(-7, -8, 14, 14, '#C2255C', 4)}</g>`) + worker('#5B2BD6', '#2b1a18', 'bun', null, [74, 0]).slice(person('#5B2BD6', '#2b1a18', 'bun').length)), 'nod')
    + g(812, 420, scale(0, 0, 1.1, f('M0 -50L10 -12 48 0 10 12 0 50 -10 12 -48 0 -10 -12Z', YEL)), 'pulse') + g(372, 130, scale(0, 0, .6, f('M0 -50L10 -12 48 0 10 12 0 50 -10 12 -48 0 -10 -12Z', W)), 'pulse', .7)),
  'google-business-profile-for-local-shops': scene('A shop on a map with a pin, reviews and its owner waving', ['#D6F27A', '#8CC926'], '#ECFBB8', '#3F7A12',
    confetti([[60, 86], [440, 44], [850, 90], [44, 420], [860, 330]], ['#E5446D', VIO, W, '#2A7FC9'])
    + shade(70, 100, 420, 330) + g(70, 100, r(0, 0, 420, 330, '#F4F1E4', 20) + f('M0 210C90 180 140 260 230 220S360 170 420 200V262C340 236 290 280 220 284S80 252 0 272Z', '#8FCBF2') + p('M60 0V330M0 110H420M290 0V330', W, 18) + r(84, 20, 90, 70, '#BFE3A0', 8) + r(190, 134, 80, 56, '#FFD9A8', 8) + r(314, 24, 86, 66, '#F6C6D4', 8) + r(314, 128, 86, 46, '#CFC2F5', 8) + p('M60 300V110H230', '#2A7FC9', 8, FLOW)) + g(300, 176, scale(0, 0, 1.35, pin('#E5446D')), 'float')
    + g(520, 210, r(0, 60, 310, 270, '#FFF0D2', 8) + r(26, 150, 130, 110, '#9ADCE8', 6) + r(188, 150, 92, 180, '#7A2E12', 6) + c(262, 244, 7, YEL) + Array.from({ length: 6 }, (_, i) => f(`M${-12 + i * 55.7} 60h55.700v34a27.800 27.800 0 0 1 -55.700 0z`, i % 2 ? W : '#E5446D')).join('') + r(50, 0, 210, 52, '#3F7A12', 12) + [0, 1, 2, 3, 4].map(i => star(85 + i * 35, 27, '#FFD25C', .8)).join(''))
    + g(560, 430, scale(0, 0, 1.45, worker('#2A7FC9', '#2b1a18', 'beard', [-78, -18], null)), 'nod')),
  'ecommerce-website-price-in-bangladesh': scene('An online shop on a laptop with parcels leaving it', ['#FFD0A6', '#F47B2A'], '#FFE8D2', '#8E360A',
    confetti([[60, 90], [250, 50], [650, 46], [850, 300], [48, 330], [830, 80]], ['#5B2BD6', W, '#1F9E8E', '#E5446D'])
    + shade(150, 120, 440, 280) + g(150, 120, r(0, 0, 440, 280, '#3A1508', 20) + r(14, 14, 412, 252, W, 10) + r(14, 14, 412, 40, '#5B2BD6', 10) + g(396, 34, scale(0, 0, .5, cart)) + r(30, 28, 90, 12, '#ffffffaa', 6) + [['#FFD9E2', '#E5446D'], ['#D8E8FF', '#2F74D0'], ['#D6F5E6', '#1F9E8E'], ['#FFEFC2', '#F08A24']].map(([q, s], i) => r(30 + i * 96, 70, 86, 104, q, 10) + g(73 + i * 96, 122, shirt(s, .78)) + r(30 + i * 96, 184, 60, 10, '#EAD9CE', 5) + r(30 + i * 96, 204, 86, 26, s, 9) + r(52 + i * 96, 213, 42, 8, '#ffffffcc', 4)).join('') + f('M-50 280H490L468 306H-28Z', '#D8C6BC'))
    + g(716, 388, scale(0, 0, 1.7, worker('#1F9E8E', '#2b1a18', 'side', [-78, 34], null)), 'nod') + r(60, 516, 780, 110, '#B9501A', 10) + r(60, 516, 780, 24, '#6E2706', 10)
    + g(500, 432, box(112, 84, '#D9935A', '#FBE8C8') + `<g transform="translate(26 58) scale(.42)">${heart('#E5446D')}</g>`, 'pulse') + g(90, 448, box(96, 68, '#C47A3E', '#F7DDB4')) + p('M210 482H480', W, 7, FLOW) + g(300, 456, box(64, 50, '#E8AC70', '#FFF2DC'), 'slide')),
  'mobile-app-development-cost-in-bangladesh': scene('Two developers building a mobile app out of blocks', ['#8FF0F5', '#15A5C4'], '#CFFAFC', '#0A4E66',
    confetti([[60, 90], [230, 60], [660, 60], [846, 100], [44, 400], [858, 400]], [YEL, '#E5446D', W, VIO])
    + shade(332, 48, 236, 460, 36) + g(332, 48, phone(236, 460, '#07323F', r(24, 34, 188, 100, '#E5446D', 16) + c(172, 70, 22, YEL) + lines(42, 62, [84, 56], '#ffffffcc', 22, 11) + r(24, 148, 88, 88, YEL, 16) + g(68, 192, scale(0, 0, .8, cart)) + r(124, 148, 88, 88, VIO, 16) + g(168, 192, scale(0, 0, .8, mail)) + r(24, 250, 188, 74, '#E6F6FA', 16) + [30, 48, 38, 58].map((h, i) => r(48 + i * 38, 314 - h, 24, h, ['#E5446D', YEL, '#1F9E8E', VIO][i], 5)).join('') + `<rect x="26" y="340" width="184" height="84" rx="16" fill="none" stroke="#15A5C4" stroke-width="5" stroke-dasharray="12 10"/>`))
    + g(196, 408, scale(0, 0, 1.62, worker('#F08A24', '#2b1a18', 'beard', null, [88, 20])), 'nod') + g(712, 408, scale(0, 0, 1.62, worker('#7A3FC4', '#4B1238', 'scarf', [-96, 18], null)), 'nod', .6)
    + g(508, 398, shade(-34, -34, 68, 68, 16) + r(-34, -34, 68, 68, '#1F9E8E', 16) + p('M-14 0h28M0 -14v28', W, 7), 'float') + g(130, 168, `<g class="spin">${gear(36, YEL, '#7FE2EC')}</g>`) + tile(770, 180, '#E5446D', code, .4)),
  'erp-software-for-small-business-in-bangladesh': scene('Sales, stock, accounts and staff connected to one screen', ['#C9B6FF', '#7B4DE0'], '#E6DCFF', '#3C1C8C',
    confetti([[56, 70], [250, 40], [660, 40], [850, 70], [44, 460], [860, 460]], [YEL, W, '#FF7FA8', '#7DE0C4'])
    + p('M170 190L450 250 730 190M150 380L450 270 750 380', W, 7, FLOW)
    + [[150, 176, '#E5446D', cart, 0], [750, 176, '#1F9E8E', p('M-24 -8L0 -22 24 -8V18L0 30 -24 18ZM-24 -8L0 6 24 -8M0 6V30', W, 6), .4], [136, 372, '#F08A24', bars, .8], [764, 372, '#2A7FC9', c(0, -12, 13, W) + f('M-26 26q0 -30 26 -30t26 30z', W), 1.2]].map(([x, y, q, body, w]) => g(x, y, scale(0, 0, 1.25, shade(-46, -46, 92, 92, 26) + r(-46, -46, 92, 92, q, 26) + body), 'float', w)).join('')
    + shade(280, 70, 340, 226) + g(280, 70, r(0, 0, 340, 226, '#22104F', 18) + r(12, 12, 316, 202, W, 10) + r(12, 12, 66, 202, '#EDE6FC', 10) + [['#E5446D', 0], ['#1F9E8E', 1], ['#F08A24', 2], ['#2A7FC9', 3]].map(([q, i]) => r(28, 30 + i * 44, 34, 28, q, 8)).join('') + p('M100 130L142 96 180 116 226 62 304 40', '#7B4DE0', 8) + c(304, 40, 9, YEL) + lines(98, 156, [200, 150, 176], '#E3DAF8', 18, 9) + r(152, 226, 36, 26, '#22104F', 0))
    + g(450, 424, scale(0, 0, 1.55, worker('#F2B632', '#2b1a18', 'long', [-92, 20], [92, 20])), 'nod')),
  'trade-licence-and-dbid-for-online-business': scene('A man holding a stamped business licence', ['#8FE6C3', '#0F9C7F'], '#C9F7E3', '#07513F',
    confetti([[60, 90], [260, 50], [640, 46], [848, 240], [46, 380], [846, 80]], [YEL, W, '#E5446D', VIO])
    + shade(420, 76, 330, 390, 14) + g(420, 76, r(0, 0, 330, 390, '#FFFBF0', 14) + `<rect x="16" y="16" width="298" height="358" rx="8" fill="none" stroke="#E0B95A" stroke-width="5"/>` + c(165, 74, 34, '#0F9C7F') + p('M151 76l10 10 18 -22', W, 7) + r(84, 124, 162, 18, '#07513F', 9) + lines(48, 166, [234, 200, 220, 160], '#DCD6C2', 24, 10) + r(48, 280, 88, 58, '#E9F6F0', 8) + c(76, 302, 11, '#C98F68') + f('M58 332q0 -20 18 -20t18 20z', '#2A7FC9') + lines(102, 296, [24, 24], '#BFD9CE', 14, 7) + g(240, 310, `<g transform="rotate(-14)">${c(0, 0, 46, 'none', 'stroke="#D6304B" stroke-width="7"')}${c(0, 0, 33, 'none', 'stroke="#D6304B" stroke-width="3"')}${p('M-15 2l10 11 20 -25', '#D6304B', 8)}</g>`, 'pulse'))
    + g(240, 390, scale(0, 0, 1.72, worker('#D6304B', '#2b1a18', 'side', null, [102, 10])), 'nod') + g(794, 440, scale(0, 0, 1.1, r(-26, -70, 52, 54, '#7A4316', 22) + r(-12, -26, 24, 34, '#94551F', 4) + r(-44, 4, 88, 24, '#5E3210', 7) + r(-40, 28, 80, 9, '#D6304B', 3)), 'float', .5) + tile(110, 170, '#2A7FC9', p('M-22 -6L0 -24 22 -6V24H-22ZM-6 24V6H6V24', W, 6))),
  'facebook-page-or-website': scene('A shop owner choosing between a social page and a website', ['#FFE0B8', '#6FB5F2'], '#FFF3E0', '#1D4E8F',
    confetti([[56, 80], [440, 44], [850, 80], [44, 440], [858, 440]], ['#E5446D', YEL, GRN, VIO])
    + shade(66, 104, 230, 340, 26) + g(66, 104, r(0, 0, 230, 340, W, 26) + r(0, 0, 230, 76, '#2F74E0', 26) + r(0, 44, 230, 32, '#2F74E0', 0) + c(48, 78, 32, W) + c(48, 78, 26, '#F08A24') + g(48, 80, shirt(W, .42)) + lines(92, 92, [104, 70], '#D5E0F0', 18, 9) + r(20, 134, 190, 126, '#FFE3EC', 14) + g(115, 198, shirt('#E5446D', 1.2)) + g(44, 292, scale(0, 0, .72, heart('#E5446D'))) + g(100, 290, scale(0, 0, .34, bubble(100, 64, '#2F74E0').replace('<rect', '<rect transform="translate(-40 -20)"'))) + lines(140, 284, [66], '#D5E0F0', 18, 10))
    + shade(604, 104, 236, 340, 18) + g(604, 104, browser(236, 340, '#7A1420', r(18, 48, 200, 84, '#FFD9A8', 12) + g(168, 92, shirt('#7A1420', .9)) + lines(34, 72, [76, 54], '#ffffffdd', 22, 11) + [['#D8E8FF', '#2F74D0'], ['#D6F5E6', '#1F9E8E'], ['#EADFFF', VIO], ['#FFEFC2', '#F08A24']].map(([q, s], i) => r(18 + (i % 2) * 104, 146 + Math.floor(i / 2) * 92, 96, 82, q, 10) + g(66 + (i % 2) * 104, 186 + Math.floor(i / 2) * 92, shirt(s, .62))).join('')))
    + g(450, 380, scale(0, 0, 1.78, worker('#1F9E8E', '#5A1226', 'scarf', [-88, 4], [88, 4])), 'nod') + g(450, 150, c(0, 0, 40, YEL) + p('M-10 -12q0 -14 13 -12t10 14q-2 8 -12 14v4M0 22v1', '#5A2A00', 8), 'float')),
  'payment-gateway-in-bangladesh': scene('A customer paying online by card and phone', ['#FFA8C5', '#C22B7A'], '#FFD3E2', '#5E0F42',
    confetti([[56, 90], [250, 46], [650, 46], [850, 130], [44, 400], [858, 420]], [YEL, W, '#7DE0C4', VIO])
    + p('M330 290H610', W, 8, FLOW) + shade(330, 70, 216, 420, 32) + g(330, 70, phone(216, 420, '#2E0A24', r(24, 32, 168, 84, '#5B2BD6', 16) + lines(40, 54, [70, 104], '#ffffffaa', 24, 11) + [['#E5446D', 0], ['#F08A24', 1], ['#2A7FC9', 2]].map(([q, i]) => r(24, 134 + i * 60, 168, 48, '#FBF0F5', 13) + r(36, 145 + i * 60, 40, 26, q, 6) + lines(90, 152 + i * 60, [62], '#E3CBD8', 18, 10) + c(172, 158 + i * 60, 9, i ? '#E3CBD8' : GRN)).join('') + r(24, 330, 168, 50, GRN, 25) + tick(108, 355, '#3E8653', 17)))
    + g(196, 390, scale(0, 0, 1.7, worker('#F2B632', '#2b1a18', 'bun', null, [80, 10])), 'nod')
    + g(700, 196, `<g transform="rotate(-9)">${shade(-104, -64, 208, 128, 16)}${r(-104, -64, 208, 128, '#19B5A5', 16)}${r(-104, -36, 208, 24, '#0B5B57', 0)}${r(-84, 6, 44, 30, YEL, 6)}${lines(16, 16, [66, 44], '#ffffffcc', 16, 9)}</g>`, 'float')
    + g(700, 396, f('M0 -78L66 -52V4C66 48 34 74 0 88 -34 74 -66 48 -66 4V-52Z', W) + f('M0 -60L50 -40V4C50 38 26 58 0 70 -26 58 -50 38 -50 4V-40Z', '#5B2BD6') + p('M-20 4l14 16 26 -34', W, 11), 'pulse') + coin(596, 480, 30) + coin(812, 480, 26)),
  'whatsapp-business-app-or-api': scene('One person answering a phone beside a team sharing one inbox', ['#A8F0A0', '#25B45A'], '#D9FAD0', '#0B5E34',
    confetti([[56, 80], [440, 40], [852, 80], [44, 420], [858, 420]], [YEL, W, '#E5446D', VIO])
    + p('M436 60V500', '#ffffffcc', 6, 'stroke-dasharray="4 18"')
    + g(214, 412, scale(0, 0, 1.6, worker('#E5446D', '#2b1a18', 'long', null, [38, 34]) + g(44, 12, r(-19, -34, 38, 66, '#0A3320', 8) + r(-13, -27, 26, 52, '#C9F7D6', 4) + tick(0, -2, '#25B45A', 9))), 'nod') + g(70, 130, bubble(150, 78, W, lines(28, 26, [94, 62], '#BFE8C9', 20, 10)), 'float') + g(266, 160, bubble(120, 66, '#FFF1B8', lines(24, 22, [72, 46], '#E0C050', 18, 9)), 'float', .7)
    + shade(490, 70, 350, 220) + g(490, 70, r(0, 0, 350, 220, '#0A3320', 18) + r(12, 12, 326, 196, W, 10) + r(12, 12, 104, 196, '#E4F8E8', 10) + [['#E5446D', 0], ['#F08A24', 1], ['#2A7FC9', 2], [VIO, 3]].map(([q, i]) => c(36, 40 + i * 46, 13, q) + lines(56, 32 + i * 46, [46, 30], '#B5DFC0', 14, 7)).join('') + r(132, 30, 120, 40, '#EEF3EE', 14) + r(200, 84, 122, 48, '#25B45A', 14) + lines(214, 98, [92, 60], '#ffffffcc', 16, 8) + r(132, 146, 100, 40, '#EEF3EE', 14))
    + g(548, 440, scale(0, 0, 1.36, worker('#2A7FC9', '#2b1a18', 'beard', null, null)), 'nod', .3) + g(782, 440, scale(0, 0, 1.36, worker('#7A3FC4', '#F0B6B0', 'scarf', null, null)), 'nod', .9) + g(665, 456, scale(0, 0, 1.36, worker('#F2B632', '#2b1a18', 'side', [-34, 66], [34, 66]) + r(-40, 66, 80, 52, '#DDE8E0', 7) + c(0, 92, 8, '#25B45A')), 'nod', .6)),
  'how-to-choose-a-software-company-in-bangladesh': scene('A business owner checking a list of questions with a magnifying glass', ['#A6B8FF', '#3F51D9'], '#D6DEFF', '#1D2A86',
    confetti([[56, 80], [260, 44], [640, 40], [850, 120], [44, 430], [858, 430]], [YEL, '#FF7FA8', W, '#7DE0C4'])
    + shade(92, 78, 300, 400, 18) + g(92, 78, r(0, 0, 300, 400, '#8A4B16', 18) + r(16, 26, 268, 358, W, 8) + r(98, -14, 104, 48, '#C9CFE0', 12) + c(150, 4, 9, '#8890AA') + [[GRN, 1], [GRN, 1], ['#E5446D', 0], [GRN, 1], [GRN, 1]].map(([q, ok], i) => (ok ? tick(54, 78 + i * 62, q, 19) : c(54, 78 + i * 62, 19, q) + p(`M47 ${71 + i * 62}l14 14M61 ${71 + i * 62}l-14 14`, W, 5)) + lines(88, 66 + i * 62, [[164, 110], [140, 96], [170, 80], [130, 112], [156, 90]][i], '#D9DFF5', 18, 9)).join(''))
    + g(610, 384, scale(0, 0, 1.78, worker('#7A1420', '#2b1a18', 'short', [-90, 0], null) + f('M-9 34L0 26 9 34 5 78 0 86 -5 78Z', YEL)), 'nod')
    + g(438, 344, `<g transform="rotate(38)">${r(-10, 50, 20, 70, '#7A3B00', 9)}</g>${c(0, 0, 56, '#ffffff66')}${c(0, 0, 56, 'none', 'stroke="#F2B632" stroke-width="13"')}${p('M-30 -14Q-22 -32 -4 -34', W, 7)}`, 'pulse')
    + g(724, 120, bubble(130, 78, W, word(65, 56, '?', 52, '#3F51D9', 'text-anchor="middle"')), 'float') + star(500, 120, YEL, 1.3) + star(556, 90, YEL, .9)),
});
for (const [slug, drawing] of Object.entries(journal)) {
  art['journal/' + slug] = drawing;
  await sharp(Buffer.from(drawing)).resize(1200, 800).jpeg({ quality: 84 }).toFile(new URL(`journal/${slug}.jpg`, images).pathname);
}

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
