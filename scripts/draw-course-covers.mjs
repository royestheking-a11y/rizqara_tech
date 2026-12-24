// Draws one cover per course in shared/courses.json: an animated SVG for the page and a JPG for link previews.
// Run: node scripts/draw-course-covers.mjs
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { W, g, r, c, p, f, lines, tick, browser, person, laptop, gear, css } from './drawing-kit.mjs';

const courses = JSON.parse(await readFile(new URL('../shared/courses.json', import.meta.url)));
const target = new URL('../public/images/academy/courses/', import.meta.url);
await mkdir(target, { recursive: true });

// Each scene is drawn in a 360 x 370 box. k = [background, text, accent, soft accent]
const art = {
  'digital-marketing-course': [['#FFE1CC', '#5A1E00', '#E8622C', '#FFC49E'], k =>
    g(20, 190, f('M20 40L190 -40V140L20 70Z', k[2]) + r(0, 38, 34, 36, k[1], 8) + f('M46 80h40l12 62H62Z', k[1]) + `<ellipse cx="190" cy="50" rx="24" ry="90" fill="${k[1]}"/><ellipse cx="190" cy="50" rx="13" ry="60" fill="${k[3]}"/>`, 'nod')
    + g(238, 176, p('M0 20q22 44 0 88M30 0q36 64 0 128', k[2], 9), 'pulse')
    + g(60, 20, r(0, 0, 110, 66, W, 18) + f('M28 62l-8 24 32-24z', W) + f('M55 50C20 28 34 12 55 24 76 12 90 28 55 50Z', '#D93A4A'), 'float')
    + g(214, 6, r(0, 0, 130, 118, W, 16) + [38, 58, 80].map((h, i) => r(20 + i * 34, 102 - h, 22, h, [k[3], '#F3A06F', k[2]][i], 5)).join(''), 'float', .9)
    + g(290, 262, c(0, 0, 40, k[1]) + f('M-14 4v22h26q8 0 9-9l3-14q0-6-7-6H4l3-14q0-8-7-8L-10 -2z', W), 'pulse', .5)],
  'seo-course': [['#D9F0E1', '#0E3B26', '#2F8F5B', '#A9DBBD'], k =>
    g(0, 20, browser(300, 280, k[1], r(22, 50, 256, 40, '#EFF7F1', 20) + c(44, 70, 8, 'none', `stroke="${k[2]}" stroke-width="4"`) + p('M50 76l8 8', k[2], 4) + lines(70, 66, [130], k[3])
      + r(22, 108, 256, 52, k[3], 10, 'class="glow"') + lines(76, 122, [150, 96], k[1], 16, 8) + c(48, 134, 14, k[2]) + `<text x="48" y="140" font-size="17" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial">1</text>`
      + [0, 1].map(i => c(48, 192 + i * 50, 12, '#DCE5DF') + lines(76, 182 + i * 50, [130, 80], '#DCE5DF')).join('')))
    + g(262, 214, p('M34 34L86 90', k[1], 22) + c(0, 0, 50, '#E9FBF0cc', `stroke="${k[1]}" stroke-width="13"`) + p('M-22 14l16 -18 12 10 20 -24', k[2], 8), 'float')
    + g(300, 60, c(0, 0, 32, '#F2B632') + p('M0 14V-14M-11 -4L0 -15 11 -4', W, 6), 'float', .8)],
  'facebook-ads-course': [['#CFE9FB', '#0A3652', '#2389C9', '#9BD0F1'], k =>
    g(150, 210, c(0, 0, 138, W) + c(0, 0, 104, k[2]) + c(0, 0, 70, W) + c(0, 0, 36, '#E4574C'))
    + g(150, 210, p('M4 -4L150 -150', k[1], 9) + f('M136 -166l34 -32 4 28 28 4 -32 34 -30 -2z', '#F2B632'), 'pulse')
    + g(6, 0, r(0, 0, 132, 128, W, 16) + r(14, 14, 104, 62, k[3], 9) + f('M28 68l24 -30 16 18 12 -12 24 24z', k[1]) + r(14, 88, 62, 9, '#D7E3EA', 4) + r(14, 104, 48, 14, k[2], 7), 'float')
    + g(250, 250, r(0, 0, 104, 92, k[1], 14) + p('M16 66l22 -20 18 10 32 -34', '#F2B632', 7) + c(88, 22, 7, W), 'float', 1)],
  'full-stack-development-course': [['#DCE8FA', '#12305C', '#3B74D1', '#A9C6F2'], k =>
    p('M170 130V260', k[1], 6, 'stroke-dasharray="3 14" class="flow"')
    + g(20, 0, browser(300, 134, k[2], r(18, 46, 120, 70, k[3], 8) + lines(156, 50, [120, 96, 60], '#D5DEEC', 20, 10)), 'float')
    + g(40, 166, r(0, 0, 260, 66, k[1], 12) + [0, 1, 2].map(i => c(28 + i * 22, 33, 6, ['#6FE0A0', '#F2B632', '#EF7A6B'][i], 'class="glow"')).join('') + lines(116, 22, [116, 80], '#5E7DAB', 16, 8))
    + g(170, 268, f('M-90 14v68a90 22 0 0 0 180 0V14z', k[2]) + p('M-90 48a90 22 0 0 0 180 0', '#ffffff88', 4) + `<ellipse cy="14" rx="90" ry="22" fill="${k[3]}"/>`)
    + g(306, 130, c(0, 0, 34, '#F2B632') + p('M-8 -11l-11 11 11 11M8 -11l11 11 -11 11', k[1], 5), 'float', .7)],
  'vibe-coding-course': [['#231D45', '#F3EDFF', '#B59BFF', '#4B3F86'], k =>
    g(180, 170, person('#7E5BEF') + p('M-32 -40C-34 -88 34 -88 32 -40', '#F7C65B', 8) + r(-42, -48, 17, 32, '#F7C65B', 8) + r(25, -48, 17, 32, '#F7C65B', 8), 'nod')
    + g(80, 206, laptop(200, '#151030', '#D9D2EE') + g(24, 24, r(0, 0, 60, 8, '#F7C65B', 4) + r(16, 18, 96, 8, k[2], 4) + r(16, 36, 72, 8, '#6FE0C0', 4) + r(0, 54, 40, 8, '#F7C65B', 4) + r(48, 52, 6, 13, W, 1, 'class="glow"')))
    + g(4, 36, r(0, 0, 118, 60, k[3], 16) + f('M84 56l16 22 -40-22z', k[3]) + lines(18, 18, [82, 54], '#CBBEFF', 18, 8), 'float')
    + g(256, 20, r(0, 0, 96, 78, '#F7C65B', 16) + p('M34 24L18 39l16 15M62 24l16 15 -16 15', '#231D45', 7), 'float', .8)
    + g(316, 170, p('M0 34V0l26 -7v34', k[2], 6) + c(-8, 35, 9, k[2]) + c(18, 28, 9, k[2]), 'float', .4) + g(34, 150, p('M0 30V0', '#6FE0C0', 6) + c(-8, 31, 9, '#6FE0C0'), 'float', 1.2)],
  'mobile-app-development-course': [['#E4F3C9', '#2A4206', '#7CAF1E', '#C2E08C'], k =>
    g(30, 40, r(0, 0, 146, 290, k[1], 26) + r(9, 9, 128, 272, W, 19) + r(22, 30, 60, 12, k[2], 6) + Array.from({ length: 6 }, (_, i) => r(24 + (i % 2) * 54, 60 + Math.floor(i / 2) * 54, 44, 44, ['#F2B632', k[2], '#EF7A6B', '#5AA9D6', '#A37BD8', k[3]][i], 12)).join('') + r(24, 230, 98, 32, k[2], 16), 'float')
    + g(196, 10, r(0, 0, 146, 290, k[1], 26) + r(9, 9, 128, 272, '#F7FBEF', 19) + f('M9 28q0-19 19-19h90q19 0 19 19v78H9z', k[2]) + c(73, 62, 24, W) + p('M62 62l8 9 15 -17', k[2], 6) + [0, 1, 2].map(i => r(24, 124 + i * 46, 98, 36, k[3], 10) + c(42, 142 + i * 46, 9, k[1]) + r(60, 138 + i * 46, 46, 8, W, 4)).join(''), 'float', .9)
    + g(186, 322, c(0, 0, 36, '#F2B632') + p('M0 -15V13M-12 3L0 15 12 3', k[1], 6), 'pulse')],
  'ai-automation-course': [['#FFEDB8', '#4A3300', '#DE9B00', '#FFD769'], k =>
    p('M66 70H170V180H290M170 180V300H66', k[1], 7, 'stroke-dasharray="3 15" class="flow"')
    + g(66, 70, r(-60, -42, 120, 84, W, 18) + r(-34, -20, 68, 42, k[3], 6) + p('M-32 -16L0 8 32 -16', k[1], 5), 'float')
    + g(66, 300, r(-60, -42, 120, 84, W, 18) + r(-32, -26, 64, 52, '#59A66F', 6) + p('M-32 -8H32M-32 9H32M-10 -26V26', W, 4), 'float', .8)
    + g(182, 180, `<g class="spin">${gear(48, k[2], '#FFEDB8')}</g>`) + g(246, 112, `<g class="spin back">${gear(27, k[1], '#FFEDB8')}</g>`)
    + g(302, 212, r(-50, -46, 100, 92, W, 18) + tick(0, 0, '#59A66F', 28), 'pulse')
    + g(296, 50, c(0, 0, 36, k[1]) + f('M4 -24L-14 4H-1L-5 24 15 -6H2Z', k[3]), 'float', .4)],
  'ai-agent-course': [['#500000', '#FFEDE6', '#FF9B85', '#7C2422'], k =>
    g(172, 190, r(-84, 74, 168, 108, k[2], 36) + r(-96, -84, 192, 148, '#FFF4EE', 50) + r(-72, -54, 144, 88, '#3A0808', 34) + `<g class="blink">${c(-28, -12, 11, '#FFD9C9')}${c(28, -12, 11, '#FFD9C9')}</g>` + p('M-14 14q14 12 28 0', '#FFD9C9', 5) + p('M0 -86V-116', '#FFF4EE', 8) + c(0, -124, 13, '#F7C65B', 'class="glow"') + c(0, 124, 21, '#500000') + tick(0, 124, '#F7C65B', 16), 'nod')
    + [[0, 30], [268, 54], [-4, 236], [270, 250]].map(([x, y], i) => g(x, y, r(0, 0, 90, 70, k[3], 16) + [p('M24 35l12 13 28 -28', k[2], 7), c(40, 32, 13, 'none', `stroke="${k[2]}" stroke-width="6"`) + p('M50 42l12 12', k[2], 6), r(22, 20, 46, 32, k[2], 5) + p('M24 23l21 16 21 -16', k[3], 4), r(24, 18, 42, 36, k[2], 5) + p('M24 30h42', k[3], 4)][i], 'float', i * .5)).join('')],
  'ai-business-management-course': [['#E3DEF8', '#2C2159', '#6F5BD0', '#BDB1EE'], k =>
    g(10, 10, r(0, 0, 330, 226, k[1], 18) + r(11, 11, 308, 204, W, 10) + [0, 1, 2].map(i => r(26 + i * 96, 28, 86, 48, ['#EEEAFB', '#FCEBD2', '#DDF0E3'][i], 9) + r(38 + i * 96, 42, 34, 8, [k[2], '#E0962A', '#3D8F63'][i], 4) + r(38 + i * 96, 57, 54, 6, '#ffffff', 3)).join('')
      + p('M32 186l44 -34 34 18 44 -46 32 14', k[2], 7) + c(186, 138, 8, k[2]) + `<circle cx="258" cy="146" r="32" fill="none" stroke="${k[3]}" stroke-width="20"/><circle cx="258" cy="146" r="32" fill="none" stroke="${k[2]}" stroke-width="20" stroke-dasharray="120 201"/>`)
    + g(84, 306, person('#E0962A', '#2b1a18', 'long')) + g(258, 306, person(k[2], '#F0B6B0', 'scarf'))
    + g(170, 300, r(-42, -20, 84, 62, '#7A4A2C', 10) + p('M-18 -20v-14h36v14', '#7A4A2C', 7) + r(-7, 2, 14, 14, '#F2B632', 3), 'float')],
  'prompt-engineering-course': [['#0F3B3F', '#DFF7F2', '#5FD0BE', '#1E5A5E'], k =>
    g(0, 20, r(0, 0, 330, 116, W, 20) + lines(24, 26, [210, 260, 120], '#CFE2DF', 22, 10) + r(152, 66, 5, 20, '#0F3B3F', 2, 'class="glow"') + c(294, 82, 20, '#F2B632') + p('M294 91V73M286 80l8 -8 8 8', '#0F3B3F', 5), 'float')
    + g(165, 150, p('M0 0v36', k[2], 7, 'stroke-dasharray="3 13" class="flow"'))
    + [['#EF7A6B', 0], [k[2], 116], ['#F2B632', 232]].map(([fill, x], i) => g(x, 200, r(0, 0, 100, 74, fill, 14) + (i < 2 ? c(103, 37, 15, fill) : '') + (i ? c(1, 37, 15, k[0]) : '') + [c(50, 37, 15, 'none', 'stroke="#fff" stroke-width="6"') + c(50, 37, 4, W), lines(30, 22, [44, 44, 28], W, 13, 6), r(32, 21, 16, 14, W, 3) + r(54, 21, 16, 14, W, 3) + r(32, 41, 16, 14, W, 3) + r(54, 41, 16, 14, W, 3)][i], 'float', i * .3)).join('')
    + g(20, 300, r(0, 0, 290, 56, k[3], 16) + lines(66, 18, [170, 110], k[2], 14, 7) + tick(34, 28, k[2], 16), 'pulse', .5)],
  'claude-course': [['#F1E1D2', '#4B2A17', '#C8683F', '#E3B795'], k =>
    g(24, 10, r(20, 0, 176, 236, '#E7CDB7', 12, 'transform="rotate(5 100 110)"') + r(0, 6, 184, 240, W, 12) + r(22, 30, 90, 13, k[1], 6) + lines(22, 60, [140, 130, 142, 96], '#E9DED6', 18, 8) + r(18, 132, 148, 34, '#F8E0C9', 6, 'class="glow"') + lines(22, 140, [138, 104], k[2], 14, 6) + lines(22, 182, [140, 120, 60], '#E9DED6', 18, 8))
    + g(188, 60, r(0, 0, 162, 86, k[2], 20) + f('M30 80l-14 28 44-28z', k[2]) + lines(22, 24, [116, 100, 62], '#FBE6D8', 17, 8), 'float')
    + g(268, 262, person(k[1], '#C88F78', 'scarf'), 'nod')
    + g(80, 306, r(-52, 24, 124, 20, '#7D9A6B', 5) + r(-42, 4, 112, 20, k[2], 5) + r(-48, -16, 116, 20, '#E2A64A', 5))],
  'chatgpt-course': [['#CDEDE9', '#063F3B', '#12907F', '#8FD3C8'], k =>
    g(94, 0, r(0, 0, 184, 366, k[1], 32) + r(10, 10, 164, 346, W, 24) + r(56, 22, 70, 10, '#D8E9E6', 5)
      + g(62, 52, r(0, 0, 98, 44, k[2], 14) + lines(14, 13, [70, 46], W, 13, 6), 'pulse') + g(24, 110, r(0, 0, 124, 74, '#E3F3F0', 14) + lines(16, 16, [92, 84, 56], k[3], 16, 7)) + g(74, 198, r(0, 0, 86, 34, k[2], 14) + lines(14, 14, [56], W, 13, 6)) + g(24, 246, r(0, 0, 82, 40, '#E3F3F0', 14) + [0, 1, 2].map(i => c(22 + i * 19, 20, 6, k[2], `class="float" style="animation-delay:${i * .25}s"`)).join(''))
      + r(22, 304, 140, 34, '#EDF5F3', 17) + c(144, 321, 12, k[2]))
    + g(0, 70, r(0, 0, 76, 76, '#F2B632', 18) + p('M20 40l12 12 24 -26', W, 8), 'float') + g(294, 40, r(0, 0, 66, 78, W, 12) + lines(13, 18, [40, 40, 24], k[3], 15, 7), 'float', .7)
    + g(2, 226, r(0, 0, 74, 78, W, 12) + f('M12 62l18 -24 12 13 8 -8 14 19z', k[2]) + c(52, 24, 8, '#F2B632'), 'float', 1.1) + g(328, 230, c(0, 0, 36, '#EF7A6B') + `<text y="13" font-size="38" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial">?</text>`, 'float', .4)],
  'gemini-course': [['#DCE2FF', '#1B2468', '#5468E0', '#AFBBF6'], k =>
    p('M70 76L180 180M290 76L180 180M70 296L180 180M290 296L180 180', k[2], 6, 'stroke-dasharray="3 14" class="flow"')
    + g(180, 184, c(0, 0, 66, k[1]) + c(0, 0, 48, k[2], 'class="glow"') + p('M-22 4q0 -22 22 -22t22 22', W, 7) + c(-12, 8, 6, W) + c(12, 8, 6, W), 'pulse')
    + g(70, 70, r(-60, -54, 120, 108, W, 20) + lines(-38, -26, [76, 64, 76, 40], k[3], 16, 8), 'float')
    + g(292, 70, r(-60, -54, 120, 108, W, 20) + r(-42, -36, 84, 72, '#CDEAF7', 8) + f('M-42 30l28 -36 18 20 12 -12 26 28v6h-84z', '#59A66F') + c(20, -14, 10, '#F2B632'), 'float', .6)
    + g(70, 302, r(-60, -54, 120, 108, W, 20) + r(-14, -36, 28, 46, '#EF7A6B', 14) + p('M-26 0q0 24 26 24t26 -24M0 24v12', k[1], 6), 'float', 1.1)
    + g(292, 302, r(-60, -54, 120, 108, W, 20) + r(-40, -30, 80, 60, k[2], 8) + f('M-10 -16L18 0 -10 16Z', W), 'float', 1.6)],
  'ai-video-creation-course': [['#34122A', '#FFE3EE', '#FF6F9F', '#5E2A4C'], k =>
    g(14, 96, r(0, 20, 326, 188, '#FFF1F6', 18) + r(16, 36, 294, 156, '#4F9BC4', 10) + f('M16 192V150l70 -52 60 44 44 -30 120 62v18z', '#2F6B57') + c(250, 76, 21, '#F7C65B') + g(163, 114, c(0, 0, 38, k[2]) + f('M-11 -18L20 0 -11 18Z', W), 'pulse'))
    + g(14, 52, r(0, 22, 326, 30, '#1B0815', 6) + [0, 1, 2, 3, 4].map(i => f(`M${16 + i * 64} 22h32l-16 30h-32z`, W)).join('') + `<g class="clap">${r(0, -14, 326, 30, '#1B0815', 6)}${[0, 1, 2, 3, 4].map(i => f(`M${4 + i * 64} -14h32l16 30h-32z`, W)).join('')}</g>`)
    + g(14, 322, r(0, 0, 326, 42, k[3], 10) + r(10, 9, 96, 24, k[2], 6) + r(112, 9, 70, 24, '#F7C65B', 6) + r(188, 9, 126, 24, '#6FC7E0', 6) + `<g class="slide">${r(60, -8, 6, 58, W, 3)}</g>`)],
  'ui-ux-design-course': [['#FBDAE4', '#611030', '#DB4A76', '#F3A9C0'], k =>
    g(0, 40, r(0, 0, 150, 280, W, 22, `stroke="${k[2]}" stroke-width="5" stroke-dasharray="10 9"`) + r(20, 26, 110, 70, '#FBE8EE', 8) + p('M20 26l110 70M130 26l-110 70', k[3], 3) + lines(20, 114, [110, 80], k[3], 18, 9) + r(20, 160, 50, 50, '#FBE8EE', 8) + r(80, 160, 50, 50, '#FBE8EE', 8) + r(20, 230, 110, 28, k[3], 14))
    + p('M160 180h30M182 170l12 10 -12 10', k[1], 6)
    + g(204, 20, r(0, 0, 156, 300, k[1], 24) + r(9, 9, 138, 282, W, 17) + r(22, 26, 112, 78, '#F9C784', 12) + c(78, 65, 24, k[2]) + lines(22, 118, [112, 70], '#EBCAD5', 18, 9) + r(22, 162, 52, 52, '#9ED3C9', 12) + r(82, 162, 52, 52, '#BDB1EE', 12) + r(22, 234, 112, 34, k[2], 17), 'float')
    + g(296, 270, f('M0 0l12 52 13 -17 21 -3z', W, `stroke="${k[1]}" stroke-width="6" stroke-linejoin="round"`), 'pulse')
    + [k[2], '#F9C784', '#3E9E90', '#7A66D0'].map((fill, i) => g(28 + i * 42, 350, c(0, 0, 16, fill), 'float', i * .2)).join('')],
  'graphic-design-course': [['#FFD6CE', '#5C1512', '#E94E3D', '#FFAA9C'], k =>
    g(40, 10, r(0, 0, 220, 290, W, 12) + r(16, 16, 188, 190, '#FCE7B8', 8) + c(84, 92, 52, k[2]) + f('M104 206L160 84l44 80v42z', '#2F6F8F') + r(36, 140, 66, 66, '#F2B632', 0) + lines(16, 224, [130, 90], k[1], 24, 13))
    + g(270, 90, `<g transform="rotate(24)">${r(-17, -10, 34, 170, '#F2B632', 0)}${r(-17, -40, 34, 32, k[2], 8)}${f('M-17 160h34L0 200z', '#F6D9B5')}${f('M-7 184h14L0 200z', k[1])}</g>`, 'nod')
    + g(286, 306, f('M-62 0C-62 -44 -26 -58 8 -56 50 -52 66 -26 58 -2 52 14 28 4 20 18 14 32 24 44 4 48 -34 50 -62 34 -62 0Z', W) + c(-34, -10, 11, k[2]) + c(-10, -34, 11, '#F2B632') + c(22, -32, 11, '#3E9E90') + c(-28, 20, 11, '#5468E0'), 'float')
    + g(26, 326, r(-20, -20, 44, 44, '#3E9E90', 8) + c(56, 2, 22, '#F2B632') + f('M92 24l26 -46 26 46z', '#5468E0'), 'float', .7)],
};

// Break the title into short lines that fit the left side.
const wrap = title => title.split(' ').reduce((rows, word) => {
  const last = rows.at(-1);
  if (last && (last + ' ' + word).length <= 11) rows[rows.length - 1] = last + ' ' + word; else rows.push(word);
  return rows;
}, []);

for (const course of courses) {
  const [k, scene] = art[course.slug];
  const rows = wrap(course.title.en), longest = Math.max(...rows.map(row => row.length));
  const size = Math.min(58, 590 / longest, 250 / rows.length);
  const top = 225 - (rows.length - 1) * size * .54 + size * .3;
  const text = rows.map((row, i) => `<text x="48" y="${(top + i * size * 1.08).toFixed(1)}">${row.replace('&', '&amp;')}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img" aria-label="${course.title.en}"><style>${css}</style><rect width="800" height="450" fill="${k[0]}"/><circle cx="600" cy="225" r="250" fill="${k[3]}" opacity=".32"/><g fill="${k[1]}" font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-weight="800" font-size="${size.toFixed(1)}" letter-spacing="${(-size * .03).toFixed(2)}">${text}</g><text x="50" y="410" fill="${k[1]}" font-family="Inter,'Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="17">RizQara Tech Academy</text><g transform="translate(408 40)">${scene(k)}</g></svg>`;
  await writeFile(new URL(course.slug + '.svg', target), svg);
  await sharp(Buffer.from(svg), { density: 144 }).resize(1200, 675).jpeg({ quality: 84, mozjpeg: true }).toFile(new URL(course.slug + '.jpg', target).pathname);
}
console.log(courses.length + ' covers drawn');
