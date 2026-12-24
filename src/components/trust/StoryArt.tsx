import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import '../../styles/story-art.css';

/*
 * Drawn scenes for the client case studies: the problem on the left, what we built on the right.
 * They are illustrations, not screenshots, so they carry no names, numbers or interface text.
 */

const C = { maroon: '#500000', red: '#8f2f2f', rose: '#d79a94', blush: '#f0cfc6', cream: '#fffaf6', ink: '#33201f', grey: '#b9aba7', pale: '#e2d8d4', green: '#3d8f63', gold: '#e2a64a', wood: '#a9705a', blue: '#6f8fb3' };
const wait = (seconds: number) => ({ '--wait': `${seconds}s` }) as CSSProperties;

const At = ({ x, y, s = 1, children }: { x: number; y: number; s?: number; children: ReactNode }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;

type Look = { top?: string; hair?: 'short' | 'long' | 'scarf'; skin?: string; hairColor?: string; sad?: boolean; arms?: 'down' | 'desk' | 'head' | 'up' };
/** Head and shoulders. The origin is the middle of the neck; the body reaches 130 below it. */
const Person = ({ top = C.red, hair = 'short', skin = '#c98f6f', hairColor = '#2b1a18', sad = false, arms = 'down' }: Look) => {
  const sleeve = { stroke: top, strokeWidth: 24, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <g>
      {hair === 'long' && <path d="M-33 -36C-36 -76 36 -76 33 -36L38 24H-38Z" fill={hairColor} />}
      <path d="M-56 132C-60 48 -48 20 0 18 48 20 60 48 56 132Z" fill={top} />
      <path d="M-13 -8H13V20Q0 34 -13 20Z" fill={skin} />
      <g className={sad ? 'sa-shake' : 'sa-nod'}>
        <ellipse cy="-36" rx="28" ry="32" fill={skin} />
        {hair === 'short' && <path d="M-30 -38C-34 -80 32 -82 30 -38 24 -56 8 -58 -8 -56 -20 -54 -27 -48 -30 -38Z" fill={hairColor} />}
        {hair === 'long' && <path d="M-30 -32C-32 -78 32 -78 30 -32 22 -54 4 -58 -4 -58 -12 -50 -24 -46 -30 -32Z" fill={hairColor} />}
        {hair === 'scarf' && <path fillRule="evenodd" d="M0 -76C46 -76 42 -20 34 16 20 32 -20 32 -34 16 -42 -20 -46 -76 0 -76ZM0 -60C-28 -60 -24 -8 0 -5 24 -8 28 -60 0 -60Z" fill={hairColor} />}
        <g className="sa-blink" fill={C.ink}><circle cx="-10" cy="-36" r="3" /><circle cx="10" cy="-36" r="3" /></g>
        {sad ? <><path d="M-17 -44l10 -4M17 -44l-10 -4" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" /><path d="M-8 -18q8 -7 16 0" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" /></>
          : <path d="M-10 -23q10 11 20 0" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />}
      </g>
      {arms === 'desk' && <><path d="M-47 58L-56 104 -20 116M47 58L56 104 20 116" {...sleeve} /><circle cx="-14" cy="117" r="11" fill={skin} /><circle cx="14" cy="117" r="11" fill={skin} /></>}
      {arms === 'head' && <><path d="M-46 58L-68 22 -42 -14M46 58L68 22 42 -14" {...sleeve} /><circle cx="-36" cy="-22" r="11" fill={skin} /><circle cx="36" cy="-22" r="11" fill={skin} /></>}
      {arms === 'up' && <><path d="M-47 58L-58 104M46 56L78 26 82 -12" {...sleeve} /><circle cx="83" cy="-24" r="11" fill={skin} /></>}
    </g>
  );
};

const Desk = ({ x = 90, w = 420, y = 306 }: { x?: number; w?: number; y?: number }) => <><rect x={x} y={y} width={w} height="14" rx="5" fill={C.wood} /><path d={`M${x + 26} ${y + 14}V360M${x + w - 26} ${y + 14}V360`} stroke="#8c5a47" strokeWidth="10" /></>;
const Floor = () => <path d="M20 360H580" stroke="#cdb9b2" strokeWidth="3" strokeLinecap="round" />;
const Lines = ({ x, y, w, n = 3, c = C.pale, gap = 13 }: { x: number; y: number; w: number; n?: number; c?: string; gap?: number }) => <>{Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y + i * gap} width={i === n - 1 ? w * 0.6 : w} height="6" rx="3" fill={c} />)}</>;
const Bubble = ({ c = C.green, w = 86, flip = false }: { c?: string; w?: number; flip?: boolean }) => <><rect width={w} height="46" rx="14" fill={c} /><path d={flip ? `M${w - 24} 42l16 16-2-22z` : 'M22 42L8 58l0-22z'} fill={c} /><Lines x={14} y={14} w={w - 28} n={2} c="#ffffffcc" /></>;
const Paper = ({ tilt = 0 }: { tilt?: number }) => <g transform={`rotate(${tilt})`}><rect width="52" height="66" rx="5" fill={C.cream} stroke="#d9cbc5" strokeWidth="2" /><Lines x={9} y={13} w={34} n={4} c="#cfc0ba" gap={12} /></g>;
const Box = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><rect width="60" height="48" rx="4" fill="#cf9a6b" /><path d="M24 0h12v18l-6-4-6 4z" fill="#a96f45" /></g>;
const Tick = ({ r = 17, c = C.green }: { r?: number; c?: string }) => <><circle r={r} fill={c} /><path d={`M${-r * 0.42} 0l${r * 0.32} ${r * 0.34} ${r * 0.56} ${-r * 0.66}`} stroke="#fff" strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" fill="none" /></>;
const Files = ({ n = 5 }: { n?: number }) => <>{Array.from({ length: n }, (_, i) => <rect key={i} x={(i % 2) * 6} y={-14 * (i + 1)} width="78" height="12" rx="3" fill={[C.rose, C.cream, C.blue, C.gold, C.cream][i % 5]} stroke="#cbb7b0" />)}</>;
const Screen = ({ w, h, children }: { w: number; h: number; children: ReactNode }) => <><rect width={w} height={h} rx="13" fill={C.maroon} /><rect x="9" y="9" width={w - 18} height={h - 18} rx="7" fill={C.cream} />{children}</>;
const Face = ({ c = '#c98f6f', top = C.red }: { c?: string; top?: string }) => <><circle r="16" fill={C.blush} /><circle cy="-4" r="6" fill={c} /><path d="M-10 11q10 -14 20 0a16 16 0 0 1 -20 0" fill={top} /></>;
const Chef = () => <path d="M-26 -58c-20 -6 -14 -34 6 -30 6 -16 34 -16 40 0 20 -4 26 24 6 30v12h-52z" fill="#fff" stroke="#e3d5cf" strokeWidth="2" />;

const Restaurant = ({ open }: { open: boolean }) => (
  <g>
    <rect x="0" y="40" width="240" height="190" rx="6" fill={open ? '#f7d9c8' : '#d8ccc7'} />
    <rect x="22" y="104" width="100" height="84" rx="5" fill={open ? '#ffe9ae' : '#a99c97'} className={open ? 'sa-glow' : undefined} />
    <rect x="148" y="104" width="68" height="126" rx="5" fill={open ? C.maroon : '#8d807b'} />
    {!open && <path d="M148 124h68M148 144h68M148 164h68M148 184h68M148 204h68M22 124h100M22 144h100M22 164h100" stroke="#ffffff55" strokeWidth="3" />}
    {open && <><circle cx="204" cy="170" r="4" fill={C.gold} /><path d="M72 104v84M22 146h100" stroke="#fff" strokeWidth="4" /></>}
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 40} 52h40v26a20 20 0 0 1 -40 0z`} fill={i % 2 ? '#fff' : open ? C.red : C.grey} />)}
    <rect x="70" y="14" width="100" height="32" rx="7" fill={open ? C.maroon : '#8d807b'} />
    <path d="M100 22v16M95 22v6q5 5 10 0v-6M138 22q-8 8 0 9v7" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
  </g>
);

const scenes: Record<string, [ReactNode, ReactNode]> = {
  'ecommerce-order-automation': [
    <>
      <At x={300} y={188}><Person sad arms="head" top="#7c8ba0" /></At>
      <Desk />
      <At x={274} y={262}><rect width="52" height="48" rx="7" fill={C.ink} /><rect x="5" y="5" width="42" height="38" rx="3" fill="#bfe3cd" className="sa-glow" /></At>
      <At x={120} y={250}><Paper tilt={-8} /></At><At x={424} y={244}><Paper tilt={9} /></At>
      {[[46, 60, C.green], [150, 26, C.blue], [36, 156, C.blue], [402, 34, C.green], [470, 116, C.blue], [396, 170, C.green]].map(([x, y, c], i) =>
        <At key={i} x={x as number} y={y as number}><g className="sa-pop" style={wait(i * 0.55)}><Bubble c={c as string} flip={i > 2} /></g></At>)}
    </>,
    <>
      <At x={40} y={78}><Screen w={218} h={150}>
        <rect x="9" y="9" width="200" height="24" rx="7" fill={C.rose} />
        {[0, 1, 2].map(i => <g key={i}><rect x={20 + i * 62} y="44" width="54" height="58" rx="6" fill={[C.blush, '#dbe5ef', '#f5e2bd'][i]} /><path d={`M${36 + i * 62} 60l-8 8 6 5v18h26v-18l6-5-8-8q-7 7-14 0z`} transform={`translate(${-2} 0)`} fill={[C.red, C.blue, C.gold][i]} /><rect x={20 + i * 62} y="110" width="34" height="7" rx="3" fill={C.pale} /></g>)}
      </Screen><path d="M84 150h50l8 28h-66z" fill="#7a3a36" /></At>
      <At x={246} y={84}><g className="sa-pop" style={wait(0.4)}><Tick r={24} /></g></At>
      <path d="M150 292H440" stroke={C.maroon} strokeWidth="4" strokeDasharray="4 13" strokeLinecap="round" className="sa-flow" />
      {[0, 2.4].map(delay => <At key={delay} x={130} y={266}><g className="sa-parcel" style={wait(delay)}><Box s={0.9} /></g></At>)}
      <g className="sa-idle"><At x={420} y={214}>
        <path d="M0 0h94v112H0z" fill={C.maroon} /><path d="M94 34h34l26 38v40H94z" fill={C.red} /><path d="M104 44h20l17 28h-37z" fill="#dce9f2" />
        <path d="M20 46h40M20 60h26" stroke="#ffffffaa" strokeWidth="6" strokeLinecap="round" /><circle cx="32" cy="116" r="18" fill={C.ink} /><circle cx="32" cy="116" r="7" fill={C.pale} /><circle cx="122" cy="116" r="18" fill={C.ink} /><circle cx="122" cy="116" r="7" fill={C.pale} />
      </At></g>
      <At x={346} y={142} s={0.8}><Person arms="up" top={C.gold} /></At>
      <path d="M284 246h124v14H284z" fill={C.wood} />
      <Floor />
    </>,
  ],
  'restaurant-software-in-a-week': [
    <>
      <At x={60} y={130}><Restaurant open={false} /></At>
      <At x={436} y={228}><Person sad arms="head" top="#7c8ba0" /><Chef /></At>
      <At x={352} y={36}><g className="sa-float"><rect width="112" height="96" rx="11" fill={C.cream} stroke="#d9cbc5" strokeWidth="3" /><path d="M0 26V11Q0 0 11 0h90q11 0 11 11v15z" fill={C.grey} />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={14 + (i % 4) * 22} y={38 + Math.floor(i / 4) * 24} width="16" height="16" rx="4" fill={i === 6 ? C.rose : C.pale} />)}</g></At>
      <Floor />
    </>,
    <>
      <At x={36} y={130}><Restaurant open /></At>
      {Array.from({ length: 7 }, (_, i) => <At key={i} x={82 + i * 72} y={66}><circle r="25" fill={C.cream} stroke={C.rose} strokeWidth="3" /><g className="sa-pop" style={wait(i * 0.4)}><Tick r={18} c={i === 6 ? C.maroon : C.green} /></g></At>)}
      <At x={372} y={228}><Person arms="up" top={C.maroon} /><Chef /></At>
      <At x={476} y={186}><g className="sa-float"><Screen w={88} h={122}>{[0, 1, 2].map(i => <g key={i}><rect x="18" y={22 + i * 28} width="52" height="20" rx="5" fill={[C.blush, '#dcebdf', '#f5e2bd'][i]} /><circle cx="28" cy={32 + i * 28} r="4" fill={[C.red, C.green, C.gold][i]} /></g>)}</Screen></g></At>
      <Floor />
    </>,
  ],
  'restaurant-pos-inventory': [
    <>
      <At x={300} y={228}><Person sad arms="head" top="#7c8ba0" hair="long" /></At>
      <path d="M170 130l66 58M430 130l-66 58M300 86v46" stroke={C.grey} strokeWidth="4" strokeDasharray="3 13" strokeLinecap="round" />
      <At x={56} y={80}><g className="sa-float"><rect y="34" width="110" height="62" rx="8" fill="#8d9aab" /><rect x="14" width="82" height="42" rx="6" fill="#76859a" /><rect x="24" y="9" width="62" height="20" rx="3" fill="#dfe7ee" /><Lines x={16} y={54} w={78} n={2} c="#ffffff99" gap={18} /></g></At>
      <At x={232} y={18}><g className="sa-float" style={wait(0.8)}><rect width="136" height="76" rx="9" fill={C.cream} stroke={C.grey} strokeWidth="4" /><path d="M0 20h136" stroke={C.grey} strokeWidth="4" /><Lines x={16} y={34} w={100} n={3} /></g></At>
      <At x={436} y={92}><g className="sa-float" style={wait(1.5)}><At x={0} y={42}><Box /></At><At x={56} y={42}><Box /></At><At x={28} y={-6}><Box /></At></g></At>
      <Floor />
    </>,
    <>
      <path d="M300 200L112 104M300 200L488 104M300 200L300 60" stroke={C.maroon} strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round" className="sa-flow" />
      <At x={208} y={150}><Screen w={184} h={128}><rect x="20" y="22" width="66" height="84" rx="6" fill={C.blush} />{[0, 1, 2, 3].map(i => <rect key={i} x={100 + i * 17} y={94 - [34, 50, 42, 66][i]} width="11" height={[34, 50, 42, 66][i]} rx="3" fill={i === 3 ? C.maroon : C.rose} className="sa-grow" style={wait(i * 0.25)} />)}<Lines x={30} y={38} w={46} n={4} c={C.rose} gap={15} /></Screen></At>
      {[[88, 90], [300, 54], [512, 90]].map(([x, y], i) => <At key={i} x={x} y={y}><g className="sa-float" style={wait(i * 0.6)}><circle r="46" fill={C.cream} stroke={C.rose} strokeWidth="4" />
        {i === 0 && <><rect x="-25" y="-4" width="50" height="26" rx="5" fill={C.maroon} /><rect x="-18" y="-24" width="36" height="22" rx="4" fill={C.red} /></>}
        {i === 1 && <><rect x="-27" y="-20" width="54" height="40" rx="6" fill={C.blue} /><path d="M-27 -8h54" stroke="#fff" strokeWidth="4" /></>}
        {i === 2 && <At x={-25} y={-20}><Box s={0.84} /></At>}</g></At>)}
      <At x={116} y={254} s={0.8}><Person top={C.gold} hair="long" /></At>
      <At x={486} y={254} s={0.8}><Person top={C.red} /><Chef /></At>
      <Floor />
    </>,
  ],
  'business-from-a-phone': [
    <>
      <At x={300} y={188}><Person sad arms="head" top="#7c8ba0" hair="scarf" hairColor="#8d9aab" /></At>
      <Desk />
      <At x={116} y={304}><Files n={7} /></At><At x={404} y={304}><Files n={9} /></At>
      {[[70, 40, -12], [190, 22, 8], [380, 26, -6], [486, 66, 14]].map(([x, y, tilt], i) => <At key={i} x={x} y={y}><g className="sa-fall" style={wait(i * 0.7)}><Paper tilt={tilt} /></g></At>)}
    </>,
    <>
      <At x={210} y={228}><Person arms="down" top={C.maroon} hair="scarf" hairColor={C.rose} /></At>
      <At x={318} y={46}><g className="sa-float"><rect width="146" height="272" rx="24" fill={C.ink} /><rect x="9" y="9" width="128" height="254" rx="17" fill={C.cream} />
        <rect x="22" y="28" width="66" height="10" rx="5" fill={C.maroon} />
        <path d="M24 118l24 -22 22 12 24 -34 28 -14" stroke={C.maroon} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" className="sa-draw" />
        {[0, 1, 2].map(i => <g key={i}><rect x="22" y={146 + i * 36} width="102" height="28" rx="8" fill={[C.blush, '#dcebdf', '#f5e2bd'][i]} /><circle cx="38" cy={160 + i * 36} r="7" fill={[C.red, C.green, C.gold][i]} /><rect x="52" y={157 + i * 36} width="46" height="6" rx="3" fill="#ffffff" /></g>)}</g></At>
      <At x={480} y={92}><g className="sa-pop" style={wait(0.3)}><Tick r={22} /></g></At>
      <At x={500} y={170}><g className="sa-pop" style={wait(1.1)}><Box s={0.9} /></g></At>
      <path d="M52 360v-52h58v52z" fill={C.wood} /><path d="M80 308c-40 -26 -34 -58 -26 -70 16 16 24 38 26 70 0 -40 12 -62 36 -74 6 26 -6 58 -36 74z" fill={C.green} className="sa-sway" />
      <Floor />
    </>,
  ],
  'office-management': [
    <>
      <At x={170} y={188}><Person sad arms="desk" top="#7c8ba0" /></At><At x={430} y={188}><Person sad arms="head" top="#998b86" hair="long" /></At>
      <Desk x={50} w={500} />
      <At x={262} y={304}><Files n={11} /></At><At x={62} y={304}><Files n={5} /></At><At x={476} y={304}><Files n={4} /></At>
      <At x={300} y={70}><circle r="40" fill={C.cream} stroke={C.grey} strokeWidth="6" /><path d="M0 0V-24" stroke={C.ink} strokeWidth="5" strokeLinecap="round" /><path d="M0 0H18" stroke={C.red} strokeWidth="4" strokeLinecap="round" className="sa-spin" /></At>
      <At x={96} y={44}><g className="sa-fall"><Paper tilt={-10} /></g></At><At x={460} y={34}><g className="sa-fall" style={wait(1)}><Paper tilt={12} /></g></At>
    </>,
    <>
      <At x={168} y={28}><Screen w={264} h={160}>
        <rect x="9" y="9" width="52" height="142" rx="7" fill={C.rose} />{[0, 1, 2, 3].map(i => <rect key={i} x="21" y={28 + i * 26} width="28" height="9" rx="4" fill="#fff" />)}
        {[0, 1, 2].map(i => <g key={i}><At x={88} y={38 + i * 40}><Face top={[C.maroon, C.gold, C.blue][i]} /></At><rect x="112" y={30 + i * 40} width="80" height="8" rx="4" fill={C.pale} /><rect x="112" y={43 + i * 40} width="50" height="6" rx="3" fill={C.pale} /><At x={228} y={38 + i * 40}><g className="sa-pop" style={wait(i * 0.7)}><Tick r={13} /></g></At></g>)}
      </Screen></At>
      <path d="M300 188v18M300 197H122v9M300 197h178v9" stroke={C.maroon} strokeWidth="4" strokeDasharray="4 11" strokeLinecap="round" fill="none" className="sa-flow" />
      <At x={122} y={264} s={0.75}><Person top={C.maroon} arms="desk" /></At><At x={300} y={264} s={0.75}><Person top={C.gold} hair="scarf" hairColor={C.red} arms="desk" /></At><At x={478} y={264} s={0.75}><Person top={C.blue} hair="long" arms="desk" /></At>
      <path d="M40 360h520" stroke={C.wood} strokeWidth="14" strokeLinecap="round" />
    </>,
  ],
  'school-management': [
    <>
      <rect x="60" y="34" width="270" height="140" rx="8" fill="#6e7d74" stroke="#a58d80" strokeWidth="9" /><path d="M90 74h110M90 100h170M90 126h80" stroke="#ffffff77" strokeWidth="6" strokeLinecap="round" />
      <At x={410} y={188}><Person sad arms="head" top="#7c8ba0" hair="scarf" hairColor="#998b86" /></At>
      <Desk x={150} w={390} />
      <At x={180} y={304}><Files n={9} /></At><At x={272} y={304}><Files n={6} /></At>
      <At x={466} y={250}><rect width="66" height="54" rx="4" fill={C.cream} stroke="#cbb7b0" strokeWidth="2" /><path d="M33 0v54M22 0h22" stroke="#cbb7b0" strokeWidth="2" /><Lines x={7} y={12} w={20} n={3} /><Lines x={39} y={12} w={20} n={3} /></At>
      <At x={480} y={40}><g className="sa-fall"><Paper tilt={12} /></g></At>
    </>,
    <>
      <At x={36} y={44}><path d="M0 116h220v200H0z" fill="#f7d9c8" /><path d="M-10 116L110 42l120 74z" fill={C.maroon} /><circle cx="110" cy="92" r="15" fill={C.cream} /><path d="M110 92v-9M110 92h7" stroke={C.ink} strokeWidth="3" />{[0, 1].map(r => [0, 1, 2].map(i => (r === 1 && i === 1) ? <rect key={`${r}${i}`} x="88" y="228" width="44" height="88" rx="4" fill={C.red} /> : <rect key={`${r}${i}`} x={24 + i * 66} y={142 + r * 86} width="40" height="42" rx="4" fill="#ffe9ae" className="sa-glow" style={wait(i * 0.5)} />))}<path d="M110 42V4" stroke={C.ink} strokeWidth="4" /><path d="M110 4h44l-10 12 10 12h-44z" fill={C.gold} className="sa-sway" /></At>
      <At x={306} y={34}><Screen w={250} h={150}>{[0, 1, 2].map(i => <g key={i}><rect x={24 + i * 70} y="24" width="60" height="70" rx="8" fill={[C.blush, '#dcebdf', '#f5e2bd'][i]} /><At x={54 + i * 70} y={50}><Face top={[C.maroon, C.green, C.gold][i]} /></At><rect x={36 + i * 70} y="76" width="36" height="7" rx="3" fill="#fff" /></g>)}<rect x="24" y="110" width="200" height="12" rx="6" fill={C.pale} /><rect x="24" y="110" width="150" height="12" rx="6" fill={C.maroon} className="sa-fill" /></Screen></At>
      <At x={352} y={252} s={0.82}><Person arms="up" top={C.maroon} hair="scarf" hairColor={C.rose} /></At>
      <At x={456} y={286} s={0.56}><Person top="#fff" /></At><At x={532} y={286} s={0.56}><Person top="#fff" hair="long" /></At>
      <Floor />
    </>,
  ],
  'coaching-centre': [
    <>
      <rect x="70" y="30" width="300" height="158" rx="8" fill={C.cream} stroke={C.grey} strokeWidth="7" />
      {[[96, 52, C.rose, -6], [178, 62, C.grey, 5], [268, 50, C.blue, -3], [120, 112, C.gold, 7], [214, 120, C.grey, -8], [292, 110, C.rose, 6]].map(([x, y, c, tilt], i) => <At key={i} x={x as number} y={y as number}><g transform={`rotate(${tilt})`}><rect width="58" height="42" rx="4" fill={c as string} opacity=".8" className="sa-shake" style={wait(i * 0.2)} /></g></At>)}
      <At x={462} y={228}><Person sad arms="head" top="#7c8ba0" /></At>
      {[120, 226, 332].map((x, i) => <At key={x} x={x} y={278} s={0.62}><Person sad top={['#998b86', '#8d9aab', '#a99c97'][i]} hair={(['short', 'long', 'scarf'] as const)[i]} hairColor={i === 2 ? '#776a66' : undefined} /></At>)}
      <Floor />
    </>,
    <>
      <At x={56} y={26}><Screen w={316} h={170}>{Array.from({ length: 5 }, (_, i) => <rect key={i} x={24 + i * 55} y="22" width="47" height="12" rx="5" fill={C.rose} />)}{Array.from({ length: 15 }, (_, i) => <rect key={i} x={24 + (i % 5) * 55} y={44 + Math.floor(i / 5) * 37} width="47" height="29" rx="6" fill={[C.blush, '#dcebdf', '#f5e2bd', '#dbe5ef'][(i * 3) % 4]} className="sa-pop" style={wait(i * 0.12)} />)}</Screen></At>
      <At x={466} y={188}><Person arms="desk" top={C.maroon} /></At>
      <Desk x={400} w={150} y={308} />
      <At x={436} y={272}><path d="M0 34h60V6Q30 -6 30 8 30 -6 0 6z" fill={C.gold} stroke="#b98330" strokeWidth="2" /></At>
      {[110, 218, 326].map((x, i) => <At key={x} x={x} y={278} s={0.62}><Person arms={i === 1 ? 'up' : 'down'} top={[C.blue, C.red, C.green][i]} hair={(['short', 'long', 'scarf'] as const)[i]} hairColor={i === 2 ? C.rose : undefined} /></At>)}
      <Floor />
    </>,
  ],
};

export function StoryArt({ id, labels }: { id: string; labels: [string, string] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  // Animate only while the drawing is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting));
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const pair = scenes[id];
  if (!pair) return null;
  return (
    <div className="rq-story-art" ref={ref} data-playing={playing || undefined} aria-hidden="true">
      {pair.map((scene, index) => (
        <figure key={index} className={index ? 'is-after' : 'is-before'}>
          <figcaption>{labels[index]}</figcaption>
          <svg viewBox="0 0 600 380" focusable="false">{scene}</svg>
        </figure>
      ))}
    </div>
  );
}
