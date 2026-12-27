import type { ReactNode } from 'react';

export type ProcessArtName = 'talk' | 'design' | 'build' | 'launch' | 'support';

const Tick = ({ x, y, r = 9, fill }: { x: number; y: number; r?: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 9})`}><circle r="9" fill={fill} /><path d="M-4 .3-1 3.3 4.3-3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Bar = ({ x, y, w, h = 7, fill }: { x: number; y: number; w: number; h?: number; fill: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />;

const art: Record<ProcessArtName, ReactNode> = {
  // A conversation that turns into a short list.
  talk: <>
    <circle cx="262" cy="52" r="70" fill="#fff" opacity=".16" /><circle cx="40" cy="206" r="54" fill="#fff" opacity=".13" />
    <g className="rq-art-float"><path d="M50 38h128a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16H86l-22 19v-19H50a16 16 0 0 1-16-16V54a16 16 0 0 1 16-16Z" fill="#fff" />
      <Bar x={54} y={58} w={112} fill="#741212" /><Bar x={54} y={73} w={84} fill="#ecd0d0" /><Bar x={54} y={88} w={98} fill="#ecd0d0" /></g>
    <g className="rq-art-float" data-late><circle cx="237" cy="82" r="37" fill="#f2b632" />
      <path d="M237 60a16.5 16.5 0 0 0-9 30.300V96h18v-5.700A16.5 16.5 0 0 0 237 60Z" fill="#fff" /><path d="M230 101h14M232.5 106h9" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /></g>
    <rect x="120" y="128" width="160" height="88" rx="15" fill="#380000" />
    {[148, 172, 196].map((y, i) => <g key={y}><Tick x={142} y={y} fill={['#bd4c4c', '#992b2b', '#d98080'][i]} /><Bar x={160} y={y - 3.5} w={[96, 72, 84][i]} fill="#e0b0b0" /></g>)}
  </>,
  // One screen on an artboard, being coloured in.
  design: <>
    <circle cx="52" cy="46" r="60" fill="#fff" opacity=".2" />
    <rect x="66" y="30" width="172" height="156" rx="14" fill="#fff" /><rect x="66" y="30" width="172" height="156" rx="14" fill="none" stroke="#500000" strokeWidth="2.5" />
    {[[66, 30], [238, 30], [66, 186], [238, 186]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 5} y={y - 5} width="10" height="10" rx="2" fill="#fff" stroke="#500000" strokeWidth="2.5" />)}
    <rect x="80" y="44" width="144" height="66" rx="9" fill="#f7dede" /><circle cx="196" cy="64" r="10" fill="#f2b632" /><path d="M80 101v-9l34-27 28 24 16-12 66 27a9 9 0 0 1-9 6H89a9 9 0 0 1-9-9Z" fill="#992b2b" />
    <Bar x={80} y={122} w={92} h={10} fill="#380000" /><Bar x={80} y={140} w={128} fill="#ecd0d0" /><rect x="80" y="156" width="56" height="18" rx="9" fill="#741212" />
    <g className="rq-art-float" data-late><rect x="206" y="112" width="86" height="86" rx="16" fill="#380000" />
      {[['#f2b632', 228, 134], ['#ffe2a6', 249, 134], ['#992b2b', 270, 134], ['#bd4c4c', 228, 155], ['#d98080', 249, 155], ['#ecc4c4', 270, 155]].map(([c, x, y]) => <circle key={c} cx={x} cy={y} r="8" fill={String(c)} />)}<Bar x={220} y={174} w={58} h={8} fill="#8f4a4a" /><circle cx="258" cy="178" r="7" fill="#fff" /></g>
    <path className="rq-art-float" d="m128 164 11 34 7-13 14-5Z" fill="#fff" stroke="#380000" strokeWidth="3.5" strokeLinejoin="round" />
  </>,
  // Code on the left, finished pieces stacking up on the right.
  build: <>
    <circle cx="276" cy="200" r="66" fill="#fff" opacity=".18" />
    <rect x="30" y="34" width="190" height="152" rx="15" fill="#380000" /><circle cx="48" cy="51" r="4.5" fill="#bd4c4c" /><circle cx="62" cy="51" r="4.5" fill="#ffe2a6" /><circle cx="76" cy="51" r="4.5" fill="#e7a3a3" />
    {[[48, 72, 34, '#d98080'], [88, 72, 62, '#ecc4c4'], [62, 89, 48, '#ffe2a6'], [116, 89, 70, '#8f3d3d'], [62, 106, 86, '#e7a3a3'], [76, 123, 44, '#ecc4c4'], [126, 123, 40, '#f2b632'], [62, 140, 66, '#8f3d3d'], [48, 157, 28, '#d98080']].map(([x, y, w, c]) => <Bar key={`${x}-${y}`} x={Number(x)} y={Number(y)} w={Number(w)} fill={String(c)} />)}
    <rect className="rq-art-blink" x="82" y="154" width="3.5" height="13" fill="#fff" />
    {[['#ffe2a6', '#d19a1a', '#f2b632', 172], ['#d98080', '#992b2b', '#bd4c4c', 138], ['#e7a3a3', '#741212', '#992b2b', 104]].map(([a, b, c, y], i) => (
      <g key={a} className={i === 2 ? 'rq-art-float' : undefined}><path d={`M236 ${Number(y) - 20}l42 20-42 20-42-20Z`} fill={String(a)} /><path d={`M194 ${y}l42 20v24l-42-20Z`} fill={String(c)} /><path d={`M278 ${y}l-42 20v24l42-20Z`} fill={String(b)} /></g>
    ))}
  </>,
  // A rocket leaving a tested website.
  launch: <>
    <circle cx="60" cy="52" r="5" fill="#fff" /><circle cx="282" cy="150" r="4" fill="#fff" /><circle cx="104" cy="28" r="3.5" fill="#fff" />
    <rect x="34" y="92" width="172" height="116" rx="14" fill="#fff" /><path d="M34 106a14 14 0 0 1 14-14h144a14 14 0 0 1 14 14v8H34Z" fill="#500000" /><circle cx="49" cy="103" r="3.6" fill="#d98080" /><circle cx="61" cy="103" r="3.6" fill="#ffe2a6" /><circle cx="73" cy="103" r="3.6" fill="#e7a3a3" />
    <rect x="48" y="126" width="62" height="46" rx="8" fill="#f7dede" /><Bar x={48} y={182} w={86} fill="#ecd0d0" /><Bar x={120} y={130} w={46} h={9} fill="#500000" /><Bar x={120} y={146} w={34} fill="#ecd0d0" />
    <g className="rq-art-rise"><g transform="translate(216 92) rotate(38)">
      <path d="M-11 52C-13 72-4 78 0 94 4 78 13 72 11 52Z" fill="#ffe2a6" /><path d="M-6 52c-1 11 4 15 6 25 2-10 7-14 6-25Z" fill="#f2b632" />
      <path d="M-20 18-38 42l2 16 18-12ZM20 18l18 24-2 16-18-12Z" fill="#741212" /><path d="M0-62c20 18 26 44 20 74l-6 40h-28l-6-40C-26-18-20-44 0-62Z" fill="#fff" /><path d="M0-62c10 9 16 20 19 32h-38C-16-42-10-53 0-62Z" fill="#992b2b" />
      <circle cy="-6" r="11.5" fill="#992b2b" /><circle cy="-6" r="6.5" fill="#ffe2a6" /></g></g>
    <Tick x={196} y={196} r={18} fill="#741212" />
  </>,
  // Care around a running system.
  support: <>
    <circle cx="52" cy="200" r="58" fill="#fff" opacity=".35" />
    <g><path d="M160 32a88 88 0 0 1 85 65" fill="none" stroke="#741212" strokeWidth="11" strokeLinecap="round" /><path d="m258 84-10 29-22-20Z" fill="#741212" /><path d="M160 208a88 88 0 0 1-85-65" fill="none" stroke="#bd4c4c" strokeWidth="11" strokeLinecap="round" /><path d="m62 156 10-29 22 20Z" fill="#bd4c4c" /></g>
    <path d="M160 62c16 12 32 17 50 18v38c0 32-20 52-50 66-30-14-50-34-50-66V80c18-1 34-6 50-18Z" fill="#380000" /><path d="m139 122 15 15 29-32" fill="none" stroke="#f2b632" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    <g className="rq-art-float"><path d="M222 142h52a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-32l-14 13v-13h-6a12 12 0 0 1-12-12v-24a12 12 0 0 1 12-12Z" fill="#fff" /><Bar x={222} y={155} w={50} fill="#992b2b" /><Bar x={222} y={169} w={34} fill="#ecd0d0" /></g>
    <g className="rq-art-float" data-late><rect x="34" y="42" width="66" height="50" rx="13" fill="#741212" /><rect x="46" y="56" width="42" height="22" rx="11" fill="#f2b632" /><circle cx="77" cy="67" r="8" fill="#fff" /></g>
  </>,
};

/** Drawn pictures for the five steps. They are decoration, so screen readers skip them. */
export function ProcessArt({ name }: { name: ProcessArtName }) {
  return <svg viewBox="0 0 320 240" aria-hidden="true" focusable="false">{art[name]}</svg>;
}

/** A free day in the calendar, picked, beside the call it becomes. */
export function BookingArt() {
  return (
    <svg className="rq-booking-art" viewBox="0 0 460 320" aria-hidden="true" focusable="false">
      <circle cx="310" cy="160" r="150" fill="#fff" opacity=".1" /><circle cx="310" cy="160" r="104" fill="#fff" opacity=".1" />
      <rect x="62" y="48" width="232" height="226" rx="22" fill="#fff" /><path d="M62 70a22 22 0 0 1 22-22h188a22 22 0 0 1 22 22v30H62Z" fill="#992b2b" />
      <Bar x={84} y={70} w={86} h={11} fill="#fff" />{[108, 248].map(x => <rect key={x} x={x - 5} y="34" width="10" height="28" rx="5" fill="#380000" />)}
      {Array.from({ length: 20 }, (_, i) => { const x = 82 + (i % 5) * 40, y = 118 + Math.floor(i / 5) * 37; return i === 12 ? null : <rect key={i} x={x} y={y} width="28" height="24" rx="7" fill={[3, 9, 16].includes(i) ? '#ffe0a3' : '#f6e6e6'} />; })}
      <g><rect x="155" y="185" width="42" height="38" rx="11" fill="#992b2b" /><path d="m166 204 7 7 13-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
      <g className="rq-art-float"><circle cx="318" cy="84" r="45" fill="#f2b632" /><circle cx="318" cy="84" r="33" fill="#fff" /><path d="M318 63v21l14 9" fill="none" stroke="#380000" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
      <g className="rq-art-float" data-late><rect x="244" y="168" width="178" height="104" rx="22" fill="#380000" />
        <rect x="262" y="188" width="44" height="34" rx="9" fill="#bd4c4c" /><path d="m310 201 14-9v26l-14-9Z" fill="#bd4c4c" />
        {[14, 28, 20, 36, 24, 12].map((h, i) => <rect key={i} className="rq-art-wave" style={{ animationDelay: `${i * -.23}s` }} x={340 + i * 11} y={205 - h / 2} width="6" height={h} rx="3" fill={['#d98080', '#ffe2a6', '#e7a3a3', '#ecc4c4', '#f2b632', '#e0b0b0'][i]} />)}
        <Bar x={262} y={240} w={92} h={9} fill="#8f3d3d" /><circle cx="392" cy="244" r="13" fill="#992b2b" /><path d="m386 244 4 4 8-8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
}
