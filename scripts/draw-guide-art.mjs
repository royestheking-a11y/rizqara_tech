// Draws the calm, light pictures for the search guides added on 29 December 2026.
// Run: node scripts/draw-guide-art.mjs, then npm run images.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { W, INK, g, r, c, p, f, lines, tick, browser, worker, css } from './drawing-kit.mjs';

const folder = new URL('../public/images/journal/', import.meta.url);
const MAR = '#7A1420', RED = '#E5533D', YEL = '#F2B632', GRN = '#2E9E6B', BLU = '#2F74D0', VIO = '#7B5BD6', PNK = '#E05A86', MUT = '#8A7F86', LINE = '#E7E1E4';
const FLOW = 'stroke-dasharray="3 15" class="flow"';
const t = (x, y, text, size, fill = INK, more = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" font-family="Inter,'Helvetica Neue',Arial,sans-serif" ${more}>${text}</text>`;
const mid = 'text-anchor="middle"';
const size = (x, y, amount, body) => `<g transform="translate(${x} ${y}) scale(${amount})">${body}</g>`;
const lift = body => `<g filter="url(#soft)">${body}</g>`;
const card = (x, y, w, h, body, rx = 22, fill = W) => g(x, y, lift(r(0, 0, w, h, fill, rx)) + body);
const pill = (x, y, w, text, fill, ink = W, h = 38, s = 18) => r(x, y, w, h, fill, h / 2) + t(x + w / 2, y + h / 2 + s * .36, text, s, ink, mid);
const who = (x, y, amount, ...looks) => g(x, y, size(0, 0, amount, worker(...looks)), 'nod');
const star = (x, y, s = 1, fill = YEL) => size(x, y, s, f('M0 -20L6 -7 20 -6 9 4 13 18 0 10 -13 18 -9 4 -20 -6 -6 -7Z', fill));
const spark = (x, y, s, fill) => size(x, y, s, f('M0 -30Q4 -4 30 0 4 4 0 30 -4 4 -30 0 -4 -4 0 -30Z', fill, 'class="glow"'));
const shirt = (x, y, s, fill) => size(x, y, s, f('M-22 -40H22L62 -18 48 14 34 6V50H-34V6L-48 14 -62 -18Z', fill) + f('M-22 -40Q0 -16 22 -40Z', '#ffffff66'));
const handset = (x, y, s, fill) => size(x, y, s, f('M-11 -13q4 -4 7 0l4 6q2 3 -1 5 3 7 9 9 3 -3 6 -1l5 4q3 3 -1 6 -6 5 -14 1 -13 -7 -17 -20 -1 -7 2 -10z', fill));
const coin = (x, y, s = 22) => c(x, y, s, '#E0A11E') + c(x, y, s * .76, '#FFD666') + r(x - s * .14, y - s * .42, s * .28, s * .84, '#B87A06', 2);
const parcel = (w, h) => r(0, 0, w, h, '#D9975A', 7) + r(w / 2 - 10, 0, 20, h * .45, '#F7DDB4', 2) + r(0, 0, w, 7, '#C98343', 4);
const robot = (body = MAR) => r(-70, 66, 140, 150, body, 40) + r(-88, -76, 176, 138, W, 48) + r(-66, -50, 132, 82, INK, 30) + `<g class="blink">${c(-26, -12, 10, '#7DF0D8')}${c(26, -12, 10, '#7DF0D8')}</g>` + p('M-13 12q13 11 26 0', '#7DF0D8', 5) + p('M0 -78V-100', '#D9CFD3', 7) + c(0, -108, 11, YEL, 'class="glow"') + tick(0, 116, YEL, 18);
const screen = (w, h, body, frame = '#2A2230') => lift(r(0, 0, w, h, frame, 20)) + r(12, 12, w - 24, h - 24, W, 11) + body + r(w / 2 - 26, h, 52, 40, '#CFC6CB', 0) + r(w / 2 - 72, h + 36, 144, 14, '#CFC6CB', 7);
const phone = (w, h, body) => lift(r(0, 0, w, h, '#2A2230', 32)) + r(10, 10, w - 20, h - 20, W, 23) + r(w / 2 - 26, 18, 52, 9, '#2A2230', 5) + body;
// One quiet tint, one soft circle behind the subject and nothing else.
const calm = (label, tint, ring, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="img" aria-label="${label}"><style>${css}</style><defs><filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="13" flood-color="#3b1a24" flood-opacity=".15"/></filter></defs><rect width="900" height="600" fill="${tint}"/><circle cx="450" cy="330" r="262" fill="${ring}"/>${body}</svg>`;

const qr = (cell, ink) => {
  const n = 21, eye = (x, y) => r(x * cell, y * cell, 7 * cell, 7 * cell, ink, cell) + r((x + 1) * cell, (y + 1) * cell, 5 * cell, 5 * cell, W, cell * .7) + r((x + 2) * cell, (y + 2) * cell, 3 * cell, 3 * cell, ink, cell * .5);
  let dots = '', seed = 7;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const corner = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12), middle = x > 7 && x < 13 && y > 7 && y < 13;
    if (!corner && !middle && (seed >> 12) % 100 < 50) dots += r(x * cell, y * cell, cell * .94, cell * .94, ink, cell * .25);
  }
  return dots + eye(0, 0) + eye(14, 0) + eye(0, 14);
};

const art = {
  'get-found-in-chatgpt-and-google-ai': calm('An AI answer that recommends a local shop', '#F5F3FC', '#E8E2F8',
    card(236, 70, 428, 384, pill(120, 26, 282, 'Best shoe shop near me?', VIO, W, 46, 19)
      + spark(42, 116, .62, VIO) + lines(72, 104, [220, 160], LINE, 19, 9)
      + r(24, 156, 380, 92, '#EAF7F0', 16) + r(24, 156, 380, 92, 'none', 16, `stroke="${GRN}" stroke-width="3"`) + r(40, 172, 60, 60, GRN, 14) + f('M52 204v18h36v-18zM48 190l5 -9h34l5 9v6q-5 8 -11 0 -6 8 -11 0 -6 8 -11 0 -6 8 -11 0z', W) + t(118, 197, 'Your shop', 23) + [0, 1, 2, 3, 4].map(i => star(128 + i * 24, 220, .5)).join('') + tick(372, 202, GRN, 18)
      + [0, 1].map(i => r(24, 262 + i * 56, 380, 46, '#F7F5F7', 13) + r(36, 271 + i * 56, 28, 28, LINE, 8) + lines(78, 273 + i * 56, [150 - i * 30, 90], LINE, 14, 8)).join(''))
    + g(128, 392, robot(VIO), 'nod') + who(764, 408, 1.6, '#D9622B', '#2b1a18', 'beard', [-84, -14], null)),

  'bangla-qr-for-shops-in-bangladesh': calm('A customer paying a shopkeeper by scanning a QR code', '#F1F9F5', '#DDF1E6',
    who(140, 408, 1.6, '#2F74D0', '#2b1a18', 'side', null, [76, -8]) + g(232, 318, `<g transform="rotate(8)">${phone(92, 164, r(20, 46, 52, 52, '#EAF7F0', 10) + tick(46, 72, GRN, 19) + t(46, 124, 'Paid', 17, GRN, mid))}</g>`)
    + who(764, 408, 1.6, '#C2445E', '#3E1B57', 'scarf', [-80, 34], null)
    + card(330, 74, 256, 366, r(0, 0, 256, 66, GRN, 22) + r(0, 40, 256, 26, GRN, 0) + t(128, 44, 'Scan to pay', 26, W, mid) + g(39, 92, qr(8.5, '#1E2B26') + c(89, 89, 23, W) + coin(89, 89, 19)) + [BLU, PNK, YEL, VIO].map((q, i) => r(39 + i * 47, 296, 37, 24, q, 7)).join('') + t(128, 346, 'Any bank or wallet', 16, MUT, mid))
    + r(428, 440, 60, 34, '#CFC6CB', 0) + r(0, 510, 900, 90, '#D6EDE0', 0) + r(0, 510, 900, 10, '#CBE6D7', 0) + r(376, 470, 164, 42, '#B9AEB4', 10)),

  'ai-voice-agent-for-business-calls': calm('An AI assistant answering a customer phone call at night', '#F2F5FD', '#DFE7FA',
    g(148, 380, size(0, 0, 1.12, robot(BLU) + p('M-92 -14Q-92 -96 0 -96T92 -14', INK, 9) + r(-106, -26, 26, 50, YEL, 11) + r(80, -26, 26, 50, YEL, 11) + p('M-92 24Q-88 56 -44 54', INK, 6) + c(-40, 54, 8, INK)), 'nod')
    + g(334, 62, phone(232, 430, r(10, 10, 212, 420 - 10, BLU, 23) + t(116, 74, 'Incoming call', 17, '#D8E6FF', mid) + t(116, 106, '11:40 PM', 30, W, mid) + [30, 62, 96, 54, 112, 74, 40, 86, 34].map((h, i) => r(31 + i * 19.5, 200 - h / 2, 11, h, i % 2 ? YEL : W, 5.5, `class="pulse" style="animation-delay:${i * .15}s"`)).join('') + pill(36, 284, 160, 'AI is talking', '#1D4F9C', W, 40, 17) + c(116, 374, 30, GRN) + handset(116, 374, 1.15, W)))
    + card(600, 78, 236, 124, tick(36, 38, GRN, 16) + t(62, 45, 'Order taken', 20) + lines(24, 74, [180, 130], LINE, 20, 9), 20)
    + who(746, 416, 1.55, '#1F9E8E', '#2b1a18', 'long', null, [58, -26]) + g(812, 334, `<g transform="rotate(14)">${r(0, 0, 32, 66, '#2A2230', 8)}</g>`) + f('M112 74a42 42 0 1 0 44 62 36 36 0 0 1 -44 -62z', YEL)),

  'chatgpt-for-online-sellers': calm('A seller asking AI to write a product post', '#FDF4F6', '#FBE1E8',
    card(300, 60, 520, 372, browser(520, 372, MAR, r(26, 56, 188, 188, '#FDE7ED', 16) + shirt(120, 150, 1.25, PNK) + pill(26, 262, 188, 'New arrival', PNK, W, 40, 18) + r(238, 56, 256, 62, '#F6F1F3', 16) + t(256, 94, 'Write a post for this', 19, INK) + spark(262, 156, .62, VIO) + t(290, 163, 'Your post is ready', 20, VIO) + lines(242, 192, [246, 226, 240, 170], '#DDD5D9', 24, 10) + pill(242, 306, 116, 'Copy', VIO, W, 42, 18) + pill(370, 306, 124, 'Shorter', '#EEE8FA', VIO, 42, 18)), 16)
    + who(176, 402, 1.7, '#F0A63A', '#3E1B57', 'scarf', null, [92, 20]) + spark(842, 100, .9, YEL)
    + g(640, 440, lift(r(0, 0, 200, 104, W, 18)) + [PNK, BLU, GRN].map((q, i) => r(16 + i * 58, 18, 50, 68, ['#FDE7ED', '#E6EFFB', '#E5F5EC'][i], 10) + shirt(41 + i * 58, 53, .34, q)).join(''))),

  'protect-facebook-page-from-hackers': calm('A page owner refusing a fake message, with a lock guarding the page', '#F1F6FD', '#DCE9FA',
    card(250, 64, 330, 396, r(0, 0, 330, 104, BLU, 22) + r(0, 60, 330, 44, BLU, 0) + c(66, 106, 40, W) + c(66, 106, 33, YEL) + shirt(66, 106, .4, W) + t(122, 136, 'Your page', 24) + [0, 1, 2].map(i => r(24 + i * 97, 172, 88, 88, ['#FDE7ED', '#E5F5EC', '#FFF3D6'][i], 12) + shirt(68 + i * 97, 218, .5, [PNK, GRN, YEL][i])).join('') + lines(24, 286, [270, 210], LINE, 22, 10))
    + g(416, 402, lift(f('M0 -92L82 -62V4Q82 74 0 108 -82 74 -82 4V-62Z', GRN)) + f('M0 -92L82 -62V4Q82 74 0 108Z', '#25875A') + p('M-22 -8v-20a22 22 0 0 1 44 0v20', W, 11) + r(-34, -10, 68, 54, W, 12) + c(0, 12, 8, GRN) + r(-3, 14, 6, 16, GRN, 3), 'pulse')
    + g(612, 70, lift(r(0, 0, 250, 140, '#FFF1EE', 20) + f('M40 134l-16 34 44 -32z', '#FFF1EE')) + f('M36 22L58 60H14Z', RED) + r(34, 34, 4, 13, W, 2) + c(36, 53, 2.6, W) + t(72, 48, 'Page will close!', 19, RED) + pill(20, 80, 210, 'Click this link', '#F6C9C1', '#9A2A1A', 40, 18) + c(244, 6, 24, RED) + p('M235 -3l18 18M253 -3l-18 18', W, 6))
    + who(724, 414, 1.62, '#7A1420', '#2b1a18', 'short', [-82, -20], null) + g(112, 300, phone(124, 224, t(62, 72, 'Code', 17, MUT, mid) + t(62, 112, '• • • •', 27, INK, mid) + r(22, 138, 80, 30, GRN, 15) + tick(62, 153, GRN, 11)), 'float')),

  'connect-courier-to-your-website': calm('A paid website order going straight to a delivery van', '#FFF8EE', '#FDE9CB',
    g(52, 74, screen(370, 264, r(12, 12, 346, 40, MAR, 11) + t(32, 39, 'Order 1024', 18, W) + pill(262, 19, 80, 'Paid', GRN, W, 27, 15) + [PNK, BLU, YEL].map((q, i) => r(30, 70 + i * 54, 42, 42, '#F6F1F3', 9) + shirt(51, 92 + i * 54, .26, q) + lines(88, 78 + i * 54, [130, 84], LINE, 16, 8) + tick(322, 91 + i * 54, GRN, 12)).join('')))
    + p('M436 190Q560 120 660 262', RED, 8, FLOW) + g(548, 158, lift(parcel(84, 68)), 'float')
    + g(400, 330, lift(f('M0 34Q0 10 24 10H262V176H0Z', W) + f('M262 52H336Q352 52 362 68L392 116V176H262Z', RED)) + f('M284 70H330L356 116H284Z', '#CFE8F7') + r(0, 122, 262, 20, YEL, 0) + t(34, 84, 'On the way', 32, MAR) + r(-6, 172, 404, 13, INK, 6) + [76, 316].map(x => c(x, 186, 36, INK) + c(x, 186, 15, '#D9D2D6')).join(''))
    + r(0, 550, 900, 50, '#F3D7AC', 0) + who(212, 480, 1.0, '#2F74D0', '#2b1a18', 'side', [-66, 46], [64, 40]) + g(158, 516, parcel(108, 74))
    + card(690, 74, 160, 104, t(24, 42, 'Tracking', 18, MUT) + r(24, 62, 112, 10, LINE, 5) + r(24, 62, 74, 10, GRN, 5) + c(98, 67, 10, GRN), 18)),

  'one-inbox-for-all-customer-messages': calm('Calls, chats and emails arriving in one inbox', '#EFF8F8', '#D6EDEE',
    p('M150 130Q220 130 268 200M150 260H262M150 390Q220 390 268 320', '#1F8E96', 7, FLOW)
    + [[104, 130, GRN, handset(0, 0, 1.5, W)], [104, 260, BLU], [104, 390, RED]].map(([x, y, q, body], i) => g(x, y, lift(c(0, 0, 48, q)) + (i === 1 ? r(-23, -20, 46, 33, W, 11) + f('M-12 8l-4 17 19 -14z', W) + [-11, 0, 11].map(v => c(v, -3, 3.6, BLU)).join('') : i === 2 ? r(-25, -18, 50, 36, W, 6) + p('M-18 -10L0 5 18 -10', RED, 5) : body), 'float', i * .4)).join('')
    + card(270, 78, 396, 376, r(0, 0, 396, 62, '#146C74', 22) + r(0, 36, 396, 26, '#146C74', 0) + t(24, 41, 'Inbox', 25, W) + pill(296, 14, 78, '4 new', YEL, INK, 34, 16)
      + [[GRN, 'Kitchen tap is leaking', 'Ticket', '#E5F5EC', GRN], [BLU, 'Is size M in stock?', 'Reply', '#E6EFFB', BLU], [RED, 'Please send the bill', 'Reply', '#E6EFFB', BLU], [VIO, 'Can I visit today?', 'Reply', '#E6EFFB', BLU]].map(([q, text, tag, back, ink], i) => c(42, 104 + i * 74, 19, q) + t(74, 99 + i * 74, text, 16.5) + r(74, 111 + i * 74, 150, 8, LINE, 4) + pill(300, 88 + i * 74, 74, tag, back, ink, 32, 15) + (i < 3 ? r(24, 139 + i * 74, 348, 2, '#F0EBEE', 1) : '')).join(''))
    + who(782, 414, 1.6, '#E08A2B', '#2b1a18', 'bun', [-62, 34], null)),

  'isp-billing-software-bangladesh': calm('An internet provider watching customers, bills and lines on one screen', '#F1F5FC', '#DDE6F7',
    g(206, 60, screen(470, 320, r(12, 12, 446, 46, '#1D3F7A', 11) + t(34, 42, 'Customers', 20, W) + r(388, 26, 50, 18, '#ffffff44', 9)
      + [['House 12', 'Online', '#E5F5EC', GRN], ['House 18', 'Bill due', '#FFF1D2', '#A86A00'], ['Shop 4', 'Online', '#E5F5EC', GRN], ['House 27', 'Line down', '#FDE5E1', RED]].map(([name, tag, back, ink], i) => c(46, 90 + i * 54, 12, ink) + t(72, 96 + i * 54, name, 18) + r(176, 86 + i * 54, 110, 9, LINE, 4) + pill(322, 73 + i * 54, 118, tag, back, ink, 34, 16)).join('')))
    + g(112, 384, lift(r(-72, 0, 144, 58, W, 16)) + p('M-46 0V-52M46 0V-52', '#2A2230', 9) + [-34, -8, 18].map((x, i) => c(x, 30, 6, [GRN, GRN, YEL][i], 'class="glow"')).join('') + [22, 42, 62].map(v => p(`M${-v} ${-46 - v * .5}Q0 ${-66 - v * 1.05} ${v} ${-46 - v * .5}`, BLU, 8, 'class="glow"')).join(''))
    + p('M184 414Q230 414 240 470V520H410', BLU, 6, FLOW) + g(410, 470, lift(f('M0 40L50 0 100 40V100H0Z', W)) + f('M-10 44L50 -6 110 44 98 52 50 14 2 52Z', RED) + r(38, 58, 24, 42, '#8A5A3A', 3) + r(70, 56, 18, 18, '#CFE8F7', 3)) + g(536, 490, lift(f('M0 34L40 0 80 34V80H0Z', W)) + f('M-8 38L40 -5 88 38 78 45 40 13 2 45Z', GRN) + r(30, 46, 20, 34, '#8A5A3A', 3))
    + who(772, 412, 1.62, '#1F9E8E', '#2b1a18', 'short', [-74, 18], null)),

  'savings-group-loan-software': calm('Paper registers replaced by one clear savings ledger', '#FBF6F0', '#F5E4D2',
    [['#A33B3B', 0], ['#3E6FA8', 1], ['#5F8F5A', 2], ['#B9853A', 3], ['#7A5AA6', 4]].map(([q, i]) => g(54 + (i % 2) * 10, 486 - i * 34, r(0, 0, 178, 32, q, 5) + r(10, 6, 164, 20, '#FFF8EA', 2) + p('M16 13h152M16 19h152', '#E3D3BB', 1.5) + r(0, 0, 14, 32, q, 4))).join('') + r(0, 518, 900, 82, '#F1DEC8', 0) + r(0, 518, 900, 8, '#E3C9AB', 0)
    + p('M160 316Q190 236 262 220', MAR, 8, FLOW)
    + g(282, 64, screen(360, 316, r(12, 12, 336, 48, MAR, 11) + t(32, 43, 'Savings ledger', 20, W) + [['Salma', '5,000', GRN], ['Karim', '5,000', GRN], ['Rina', 'Loan 2/10', VIO], ['Jamal', '5,000', GRN]].map(([name, sum, q], i) => c(48, 90 + i * 46, 14, [PNK, BLU, YEL, GRN][i]) + t(74, 96 + i * 46, name, 18) + t(322, 96 + i * 46, sum, 18, q, 'text-anchor="end"')).join('') + r(30, 256, 300, 34, '#F6F1F3', 10) + t(44, 279, 'Balance', 17, MUT) + tick(310, 273, GRN, 11)))
    + who(756, 408, 1.62, '#C2445E', '#234B3A', 'scarf', [-74, 10], null) + [0, 1, 2, 3].map(i => `<ellipse cx="300" cy="${506 - i * 13}" rx="30" ry="10" fill="#E0A11E"/><ellipse cx="300" cy="${502 - i * 13}" rx="30" ry="10" fill="#FFD666"/>`).join('')),

  'ready-made-or-custom-software': calm('A shop owner choosing between a boxed product and software made to measure', '#F6F8F0', '#E6EDD6',
    card(48, 70, 276, 330, t(138, 48, 'Ready-made', 24, INK, mid) + g(58, 84, f('M0 34L80 0 160 34 80 70Z', '#6FA0E0') + f('M0 34L80 70V176L0 140Z', '#2F74D0') + f('M160 34L80 70V176L160 140Z', '#245CA8') + size(40, 108, 1, tick(0, 0, W, 0) + p('M-14 -4l10 14 18 -18', W, 7))) + pill(44, 276, 188, 'Start this week', '#E6EFFB', BLU, 36, 17))
    + card(576, 70, 276, 330, t(138, 48, 'Made for you', 24, INK, mid) + g(46, 82, r(0, 0, 184, 164, '#F6F1F3', 14) + r(12, 12, 76, 62, YEL, 9) + r(96, 12, 76, 28, PNK, 8) + r(96, 48, 76, 26, GRN, 8) + r(12, 82, 48, 70, VIO, 9) + r(68, 82, 104, 32, '#D9D2D6', 8) + `<g class="float">${lift(r(74, 116, 100, 40, RED, 9))}</g>`) + pill(44, 276, 188, 'Fits your work', '#E5F5EC', GRN, 36, 17))
    + who(450, 408, 1.75, '#1F9E8E', '#2b1a18', 'long', [-84, -18], [84, -18]) + c(450, 130, 44, YEL) + t(450, 149, '?', 54, W, mid)),

  'hire-software-developers-in-bangladesh': calm('A client abroad and a developer in Bangladesh on a video call', '#F2F7FB', '#DCEAF4',
    g(118, 56, lift(r(0, 0, 664, 404, '#2A2230', 24)) + r(14, 14, 636, 376, '#F7F5F7', 13) + `<defs><clipPath id="a"><rect x="28" y="28" width="298" height="262" rx="14"/></clipPath><clipPath id="b"><rect x="338" y="28" width="298" height="262" rx="14"/></clipPath></defs>`
      + `<g clip-path="url(#a)">${r(28, 28, 298, 262, '#CFE3F3', 0)}${[60, 98, 150, 214, 262].map((x, i) => r(x, [130, 90, 116, 76, 120][i], [30, 44, 54, 38, 46][i], 220, '#B3CFE6', 3)).join('')}${size(178, 196, 1.3, worker('#33475F', '#B9803F', 'side', null, null))}</g>`
      + `<g clip-path="url(#b)">${r(338, 28, 298, 262, '#D5EBDD', 0)}${r(356, 66, 74, 96, W, 6)}${lines(366, 82, [50, 36, 46], '#9CCDB1', 20, 8)}${c(586, 92, 30, '#F6D77F')}${size(487, 196, 1.3, worker('#7A1420', '#2b1a18', 'short', null, null))}</g>`
      + pill(42, 246, 94, 'Client', '#2A2230', W, 32, 16) + pill(352, 246, 130, 'Bangladesh', '#2A2230', W, 32, 16)
      + [[GRN, 'Plan'], [GRN, 'Weekly demo'], [YEL, 'Launch']].map(([q, text], i) => r(28 + [0, 160, 390][i], 306, [148, 218, 218][i], 66, W, 14) + (i < 2 ? tick(28 + [28, 188, 0][i], 339, q, 14) : c(28 + 418, 339, 14, q)) + t(28 + [52, 214, 446][i], 346, text, 19)).join(''))
    + r(424, 460, 52, 44, '#CFC6CB', 0) + r(340, 500, 220, 16, '#CFC6CB', 8) + r(0, 516, 900, 84, '#D3E3EE', 0) + r(0, 516, 900, 8, '#BDD3E2', 0)),

  'website-not-showing-on-google': calm('A business owner looking for a website missing from the search results', '#FFF7F2', '#FCE6DA',
    card(300, 62, 440, 392, r(26, 26, 388, 54, W, 27, `stroke="${LINE}" stroke-width="3"`) + c(56, 52, 10, 'none', `stroke="${BLU}" stroke-width="5"`) + p('M63 59l8 8', BLU, 5) + t(86, 60, 'your business name', 20, INK)
      + [0, 1].map(i => c(42, 116 + i * 74, 13, [BLU, GRN][i]) + r(66, 104 + i * 74, [230, 190][i], 12, ['#9CBDEB', '#9CBDEB'][i], 6) + lines(66, 126 + i * 74, [320, 250], LINE, 15, 7)).join('')
      + r(24, 252, 392, 112, '#FFF6F3', 16, `stroke="${RED}" stroke-width="3.5" stroke-dasharray="11 9"`) + t(220, 302, 'Your website?', 26, RED, mid) + t(220, 334, 'Not found', 19, MUT, mid))
    + who(176, 410, 1.7, '#2F74D0', '#2b1a18', 'beard', null, [104, -26], '', true)
    + g(768, 396, `<g transform="rotate(-38)">${r(-11, 58, 22, 84, MAR, 11)}</g>` + lift(c(0, 0, 64, W)) + c(0, 0, 64, '#EAF3FB', `stroke="${YEL}" stroke-width="13"`) + t(0, 22, '?', 62, RED, mid), 'pulse')),
};

for (const [slug, drawing] of Object.entries(art)) {
  await writeFile(new URL(slug + '.svg', folder), drawing);
  await sharp(Buffer.from(drawing)).resize(1200, 800).jpeg({ quality: 86 }).toFile(new URL(slug + '.jpg', folder).pathname);
}
console.log(Object.keys(art).length + ' pictures drawn');
