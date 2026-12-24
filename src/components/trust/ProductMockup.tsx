import type { ReactNode } from 'react';

// Code-drawn interface illustrations in the RizQara palette. They replace the
// AI-generated photos on the hero, service and project cards: they stay sharp at
// any size, weigh almost nothing, and never pretend to be a real photo.
export type MockupVariant =
  | 'website' | 'store' | 'dashboard' | 'analytics' | 'pos' | 'workflow' | 'orders'
  | 'mobile' | 'design' | 'enterprise' | 'education' | 'brand' | 'kitchen' | 'schedule' | 'orderDesk';

type Tone = 'light' | 'dark';

const C = {
  wine: '#500000', wine2: '#3a0000', rose: '#c4a3a3', blush: '#f4e9ed', line: '#ead9df',
  ink: '#2a1218', muted: '#9b8189', white: '#ffffff', green: '#2f7a57', amber: '#b7791f',
};

const Line = ({ x, y, w, h = 10, fill = C.line, r = 5 }: { x: number; y: number; w: number; h?: number; fill?: string; r?: number }) =>
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />;

const Txt = ({ x, y, children, size = 16, fill = C.ink, weight = 600, anchor = 'start' }: { x: number; y: number; children: ReactNode; size?: number; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end' }) =>
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={anchor} fontFamily="Inter, system-ui, -apple-system, Segoe UI, sans-serif">{children}</text>;

function Browser({ x, y, w, h, url, children }: { x: number; y: number; w: number; h: number; url: string; children: ReactNode }) {
  return <g>
    <rect x={x} y={y + 14} width={w} height={h} rx="22" fill="#000" opacity=".12" />
    <rect x={x} y={y} width={w} height={h} rx="22" fill={C.white} />
    <path d={`M${x} ${y + 22}a22 22 0 0 1 22-22h${w - 44}a22 22 0 0 1 22 22v26H${x}z`} fill="#f7f0f2" />
    {[0, 1, 2].map(i => <circle key={i} cx={x + 28 + i * 20} cy={y + 24} r="6" fill={i === 0 ? C.rose : C.line} />)}
    <rect x={x + w / 2 - 140} y={y + 13} width="280" height="22" rx="11" fill={C.white} />
    <Txt x={x + w / 2} y={y + 29} size={12} fill={C.muted} weight={500} anchor="middle">{url}</Txt>
    <g transform={`translate(${x} ${y + 48})`}>{children}</g>
  </g>;
}

function Phone({ x, y, w = 250, h = 500, children }: { x: number; y: number; w?: number; h?: number; children: ReactNode }) {
  return <g>
    <rect x={x} y={y + 14} width={w} height={h} rx="38" fill="#000" opacity=".14" />
    <rect x={x} y={y} width={w} height={h} rx="38" fill={C.ink} />
    <rect x={x + 9} y={y + 9} width={w - 18} height={h - 18} rx="30" fill={C.white} />
    <rect x={x + w / 2 - 34} y={y + 18} width="68" height="16" rx="8" fill={C.ink} />
    <g transform={`translate(${x + 9} ${y + 44})`}>{children}</g>
  </g>;
}

const Pill = ({ x, y, label, fill = C.blush, color = C.wine }: { x: number; y: number; label: string; fill?: string; color?: string }) =>
  <g><rect x={x} y={y} width={label.length * 8 + 22} height="24" rx="12" fill={fill} /><Txt x={x + 11} y={y + 16} size={11} fill={color} weight={700}>{label}</Txt></g>;

const Chart = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => {
  const pts = [0.72, 0.6, 0.66, 0.44, 0.5, 0.3, 0.36, 0.18].map((v, i, a) => `${x + (w / (a.length - 1)) * i},${y + h * v}`);
  return <g>
    {[0.25, 0.5, 0.75].map(v => <line key={v} x1={x} x2={x + w} y1={y + h * v} y2={y + h * v} stroke={C.line} strokeDasharray="4 6" />)}
    <polygon points={`${x},${y + h} ${pts.join(' ')} ${x + w},${y + h}`} fill={C.wine} opacity=".08" />
    <polyline points={pts.join(' ')} fill="none" stroke={C.wine} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
  </g>;
};

const Bars = ({ x, y, w, h, n = 7 }: { x: number; y: number; w: number; h: number; n?: number }) =>
  <g>{Array.from({ length: n }).map((_, i) => {
    const bh = h * [0.45, 0.7, 0.55, 0.85, 0.6, 0.95, 0.75][i % 7];
    return <rect key={i} x={x + i * (w / n) + 6} y={y + h - bh} width={w / n - 12} height={bh} rx="6" fill={i === 5 ? C.wine : C.rose} opacity={i === 5 ? 1 : .55} />;
  })}</g>;

function Sidebar({ h, items = 6 }: { h: number; items?: number }) {
  return <g>
    <rect x="0" y="0" width="190" height={h} fill="#fbf7f8" />
    <rect x="24" y="24" width="34" height="34" rx="10" fill={C.wine} />
    <Line x={68} y={36} w={80} fill={C.rose} />
    {Array.from({ length: items }).map((_, i) => <g key={i}>
      <rect x="20" y={86 + i * 44} width="150" height="34" rx="10" fill={i === 0 ? C.blush : 'transparent'} />
      <circle cx="40" cy={103 + i * 44} r="7" fill={i === 0 ? C.wine : C.line} />
      <Line x={56} y={98 + i * 44} w={i === 0 ? 90 : 70} fill={i === 0 ? C.wine2 : C.line} />
    </g>)}
  </g>;
}

function Kpi({ x, y, label, value, accent = false }: { x: number; y: number; label: string; value: string; accent?: boolean }) {
  return <g>
    <rect x={x} y={y} width="190" height="96" rx="16" fill={accent ? C.wine : C.white} stroke={accent ? 'none' : C.line} />
    <Txt x={x + 18} y={y + 32} size={12} fill={accent ? '#ecdcdc' : C.muted} weight={600}>{label}</Txt>
    <Txt x={x + 18} y={y + 70} size={28} fill={accent ? C.white : C.ink} weight={750}>{value}</Txt>
  </g>;
}

function Table({ x, y, w, rows = 5, status = ['Active', 'Pending', 'Done'] }: { x: number; y: number; w: number; rows?: number; status?: string[] }) {
  return <g>
    <rect x={x} y={y} width={w} height={44 + rows * 46} rx="16" fill={C.white} stroke={C.line} />
    <Line x={x + 20} y={y + 18} w={90} fill={C.rose} /><Line x={x + w * 0.45} y={y + 18} w={70} fill={C.line} /><Line x={x + w - 130} y={y + 18} w={60} fill={C.line} />
    {Array.from({ length: rows }).map((_, i) => {
      const s = status[i % status.length];
      const done = s === status[2];
      return <g key={i}>
        <line x1={x} x2={x + w} y1={y + 44 + i * 46} y2={y + 44 + i * 46} stroke={C.line} />
        <circle cx={x + 34} cy={y + 67 + i * 46} r="13" fill={[C.blush, '#efe4e8', '#f6eef1'][i % 3]} />
        <Line x={x + 58} y={y + 62 + i * 46} w={110 - (i % 3) * 18} fill={'#d9cfcf'} />
        <Line x={x + w * 0.45} y={y + 62 + i * 46} w={80 + (i % 2) * 30} />
        <Pill x={x + w - 130} y={y + 55 + i * 46} label={s} fill={done ? '#e4f1ea' : i % 3 === 1 ? '#fbf0dd' : C.blush} color={done ? C.green : i % 3 === 1 ? C.amber : C.wine} />
      </g>;
    })}
  </g>;
}

function Node({ x, y, title, sub, dark = false }: { x: number; y: number; title: string; sub: string; dark?: boolean }) {
  return <g>
    <rect x={x} y={y + 8} width="230" height="86" rx="18" fill="#000" opacity=".1" />
    <rect x={x} y={y} width="230" height="86" rx="18" fill={dark ? C.wine : C.white} stroke={dark ? 'none' : C.line} />
    <circle cx={x + 34} cy={y + 43} r="16" fill={dark ? '#500000' : C.blush} />
    <path d={`M${x + 27} ${y + 43}l5 5 9-10`} stroke={dark ? C.white : C.wine} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <Txt x={x + 62} y={y + 38} size={15} fill={dark ? C.white : C.ink} weight={700}>{title}</Txt>
    <Txt x={x + 62} y={y + 60} size={12} fill={dark ? '#ecdcdc' : C.muted} weight={500}>{sub}</Txt>
  </g>;
}

const Arrow = ({ d }: { d: string }) => <path d={d} stroke={C.rose} strokeWidth="3" fill="none" strokeDasharray="7 7" markerEnd="url(#rq-arrow)" />;

function Scene({ variant, label }: { variant: MockupVariant; label: string }) {
  switch (variant) {
    case 'website':
      return <Browser x={130} y={100} w={940} h={600} url={label}>
        <Line x={40} y={30} w={90} h={14} fill={C.wine} /><Line x={560} y={32} w={60} /><Line x={640} y={32} w={60} /><Line x={720} y={32} w={60} />
        <rect x={812} y={22} width="96" height="32" rx="16" fill={C.wine} />
        <Line x={40} y={110} w={380} h={30} fill={C.ink} r={8} /><Line x={40} y={152} w={300} h={30} fill={C.ink} r={8} />
        <Line x={40} y={210} w={360} /><Line x={40} y={232} w={320} />
        <rect x={40} y={272} width="150" height="44" rx="22" fill={C.wine} /><rect x={204} y={272} width="130" height="44" rx="22" fill="none" stroke={C.rose} strokeWidth="2" />
        <rect x={480} y={90} width="420" height="250" rx="22" fill={C.blush} />
        <circle cx={620} cy={210} r="70" fill={C.rose} opacity=".7" /><rect x={680} y={150} width="160" height="130" rx="18" fill={C.wine} opacity=".85" />
        {[0, 1, 2].map(i => <g key={i}><rect x={40 + i * 290} y={380} width="270" height="150" rx="18" fill={C.white} stroke={C.line} /><rect x={60 + i * 290} y={400} width="40" height="40" rx="12" fill={i === 1 ? C.wine : C.blush} /><Line x={60 + i * 290} y={458} w={160} fill="#d9cfcf" /><Line x={60 + i * 290} y={480} w={200} /><Line x={60 + i * 290} y={500} w={140} /></g>)}
      </Browser>;
    case 'store':
      return <g>
        <Browser x={90} y={110} w={800} h={580} url={label}>
          <Line x={36} y={30} w={90} h={14} fill={C.wine} /><Line x={420} y={32} w={60} /><Line x={500} y={32} w={60} />
          <rect x={680} y={20} width="84" height="36" rx="18" fill={C.blush} /><Txt x={722} y={44} size={13} fill={C.wine} weight={700} anchor="middle">Cart 3</Txt>
          <Line x={36} y={96} w={260} h={24} fill={C.ink} r={7} /><Line x={36} y={132} w={200} />
          {[0, 1, 2, 3, 4, 5].map(i => { const cx = 36 + (i % 3) * 245; const cy = 176 + Math.floor(i / 3) * 175; return <g key={i}>
            <rect x={cx} y={cy} width="225" height="160" rx="18" fill="#fbf6f8" stroke={C.line} />
            <circle cx={cx + 62} cy={cy + 62} r="36" fill={i % 2 ? C.rose : C.wine} opacity={i % 2 ? .7 : .85} />
            <Line x={cx + 120} y={cy + 40} w={80} fill="#d9cfcf" /><Line x={cx + 120} y={cy + 62} w={60} />
            <Txt x={cx + 120} y={cy + 104} size={16} fill={C.wine} weight={750}>৳ {(i + 2) * 450}</Txt>
            <rect x={cx + 18} y={cy + 118} width="189" height="28" rx="14" fill={C.wine} opacity={i === 1 ? 1 : .12} />
          </g>; })}
        </Browser>
        <Phone x={905} y={190}>
          <Txt x={116} y={40} size={14} weight={700} anchor="middle">Order placed</Txt>
          <circle cx={116} cy={110} r="44" fill="#e4f1ea" /><path d="M96 110l14 14 26-28" stroke={C.green} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Txt x={116} y={190} size={13} fill={C.muted} weight={500} anchor="middle">Confirmed automatically</Txt>
          {['Payment received', 'Sent to courier', 'Out for delivery'].map((t, i) => <g key={t}><circle cx={34} cy={238 + i * 48} r="9" fill={i < 2 ? C.wine : C.line} /><Txt x={54} y={243 + i * 48} size={13} fill={i < 2 ? C.ink : C.muted} weight={600}>{t}</Txt></g>)}
          <rect x={20} y={378} width="192" height="44" rx="22" fill={C.wine} /><Txt x={116} y={405} size={13} fill={C.white} weight={700} anchor="middle">Track order</Txt>
        </Phone>
      </g>;
    case 'dashboard':
    case 'analytics':
      return <Browser x={110} y={90} w={980} h={620} url={label}>
        <Sidebar h={572} />
        <Line x={220} y={30} w={200} h={20} fill={C.ink} r={6} /><Line x={220} y={60} w={140} />
        <Kpi x={220} y={92} label="Revenue" value="৳ 4.8L" accent /><Kpi x={426} y={92} label="Orders" value="1,284" /><Kpi x={632} y={92} label="Customers" value="312" />
        <rect x={220} y={210} width="420" height="330" rx="18" fill={C.white} stroke={C.line} /><Line x={244} y={232} w={120} fill="#d9cfcf" />
        <Chart x={244} y={270} w={370} h={240} />
        <rect x={656} y={210} width="300" height="330" rx="18" fill={C.white} stroke={C.line} /><Line x={680} y={232} w={100} fill="#d9cfcf" />
        <Bars x={676} y={290} w={260} h={220} />
      </Browser>;
    case 'pos':
      return <g>
        <rect x={110} y={124} width="980" height="590" rx="40" fill="#000" opacity=".14" />
        <rect x={110} y={110} width="980" height="590" rx="40" fill={C.ink} />
        <rect x={130} y={130} width="940" height="550" rx="26" fill={C.white} />
        <g transform="translate(130 130)">
          <rect x="0" y="0" width="940" height="60" fill="#fbf7f8" /><Line x={24} y={24} w={110} h={14} fill={C.wine} />
          {['All', 'Mains', 'Drinks', 'Desserts'].map((t, i) => <Pill key={t} x={190 + i * 96} y={18} label={t} fill={i === 0 ? C.wine : C.blush} color={i === 0 ? C.white : C.wine} />)}
          {Array.from({ length: 9 }).map((_, i) => { const x = 24 + (i % 3) * 196; const y = 84 + Math.floor(i / 3) * 150; return <g key={i}>
            <rect x={x} y={y} width="180" height="134" rx="16" fill="#fbf6f8" stroke={C.line} />
            <circle cx={x + 44} cy={y + 46} r="26" fill={[C.wine, C.rose, C.wine2][i % 3]} opacity=".8" />
            <Line x={x + 18} y={y + 88} w={110} fill="#d9cfcf" /><Txt x={x + 18} y={y + 120} size={14} fill={C.wine} weight={750}>৳ {180 + i * 40}</Txt>
          </g>; })}
          <rect x={620} y={60} width="320" height="490" fill="#fbf7f8" />
          <Txt x={644} y={100} size={16} weight={750}>Table 4 · Order</Txt>
          {[0, 1, 2, 3].map(i => <g key={i}><Line x={644} y={128 + i * 46} w={140} fill="#d9cfcf" /><Txt x={916} y={140 + i * 46} size={13} fill={C.ink} weight={650} anchor="end">৳ {220 + i * 60}</Txt><line x1={644} x2={916} y1={156 + i * 46} y2={156 + i * 46} stroke={C.line} /></g>)}
          <Txt x={644} y={360} size={13} fill={C.muted} weight={600}>Stock updated</Txt><Pill x={760} y={344} label="Inventory synced" fill="#e4f1ea" color={C.green} />
          <Txt x={644} y={418} size={15} weight={700}>Total</Txt><Txt x={916} y={418} size={22} fill={C.wine} weight={800} anchor="end">৳ 1,240</Txt>
          <rect x={644} y={444} width="272" height="54" rx="16" fill={C.wine} /><Txt x={780} y={477} size={15} fill={C.white} weight={700} anchor="middle">Charge</Txt>
        </g>
      </g>;
    case 'workflow':
      return <g>
        <Node x={120} y={180} title="New request" sub="Form, chat or email" />
        <Node x={485} y={180} title="AI drafts reply" sub="Uses your knowledge" dark />
        <Node x={850} y={180} title="Team approves" sub="One tap to send" />
        <Node x={300} y={470} title="CRM updated" sub="Lead saved and tagged" />
        <Node x={670} y={470} title="Report sent" sub="Daily summary" />
        <Arrow d="M350 223H475" /><Arrow d="M715 223H840" /><Arrow d="M600 266v90H415v104" /><Arrow d="M600 356h185v104" />
      </g>;
    case 'orders':
      return <g>
        <Node x={90} y={150} title="Order placed" sub="Website or app" />
        <Node x={485} y={150} title="Auto-confirmed" sub="No manual replies" dark />
        <Node x={880} y={70} title="Paid" sub="Straight to courier" />
        <Node x={880} y={250} title="Cash on delivery" sub="One check call" />
        <Node x={485} y={500} title="Courier pickup" sub="Tracking sent" />
        <Arrow d="M320 193H475" /><Arrow d="M715 180L870 120" /><Arrow d="M715 206L870 290" /><Arrow d="M995 156V420H720v70" /><Arrow d="M995 336V420" />
      </g>;
    case 'mobile':
      return <g>
        <Phone x={330} y={140}>
          <Line x={20} y={14} w={90} h={14} fill={C.wine} /><circle cx={208} cy={20} r="12" fill={C.blush} />
          <rect x={16} y={48} width="200" height="120" rx="18" fill={C.wine} /><Txt x={34} y={86} size={12} fill="#ecdcdc" weight={600}>Today's sales</Txt><Txt x={34} y={126} size={28} fill={C.white} weight={800}>৳ 38,450</Txt><Pill x={34} y={136} label="Updated live" fill="#500000" color="#ffe4ea" />
          {[0, 1, 2, 3].map(i => <g key={i}><rect x={16} y={186 + i * 62} width="200" height="52" rx="14" fill="#fbf6f8" /><circle cx={42} cy={212 + i * 62} r="14" fill={i % 2 ? C.rose : C.blush} /><Line x={66} y={202 + i * 62} w={90} fill="#d9cfcf" /><Line x={66} y={218 + i * 62} w={60} h={8} /></g>)}
          <rect x={16} y={420} width="200" height="20" rx="10" fill="#f7f0f2" />
        </Phone>
        <Phone x={620} y={200}>
          <Txt x={20} y={26} size={15} weight={750}>Orders</Txt>
          {['New', 'Packed', 'Shipped'].map((t, i) => <Pill key={t} x={20 + i * 66} y={44} label={t} fill={i === 0 ? C.wine : C.blush} color={i === 0 ? C.white : C.wine} />)}
          {[0, 1, 2, 3, 4].map(i => <g key={i}><Line x={20} y={96 + i * 54} w={110} fill="#d9cfcf" /><Line x={20} y={114 + i * 54} w={70} h={8} /><rect x={168} y={98 + i * 54} width="44" height="24" rx="12" fill={i < 2 ? C.wine : C.line} /><circle cx={i < 2 ? 200 : 180} cy={110 + i * 54} r="9" fill={C.white} /></g>)}
        </Phone>
      </g>;
    case 'design':
      return <g>
        <rect x={120} y={110} width="620" height="580" rx="24" fill={C.white} stroke={C.line} />
        <Txt x={150} y={150} size={13} fill={C.muted} weight={600}>Home / Wireframe</Txt>
        <rect x={150} y={172} width="560" height="200" rx="16" fill="none" stroke={C.rose} strokeWidth="2" strokeDasharray="8 8" />
        <line x1={150} y1={172} x2={710} y2={372} stroke={C.line} /><line x1={710} y1={172} x2={150} y2={372} stroke={C.line} />
        {[0, 1, 2].map(i => <rect key={i} x={150 + i * 190} y={400} width="170" height="130" rx="14" fill="#fbf6f8" stroke={C.line} />)}
        <Line x={150} y={560} w={300} h={18} fill={C.ink} r={6} /><Line x={150} y={590} w={420} /><rect x={150} y={626} width="140" height="40" rx="20" fill={C.wine} />
        <rect x={780} y={110} width="300" height="270" rx="24" fill={C.white} stroke={C.line} />
        <Txt x={808} y={150} size={13} fill={C.muted} weight={600}>Colour</Txt>
        {[C.wine, C.wine2, C.rose, C.blush, C.ink].map((c, i) => <g key={c}><rect x={808} y={170 + i * 40} width="32" height="32" rx="9" fill={c} stroke={C.line} /><Line x={852} y={182 + i * 40} w={90 + (i % 2) * 40} fill={C.line} /></g>)}
        <rect x={780} y={410} width="300" height="280" rx="24" fill={C.wine} />
        <Txt x={808} y={520} size={96} fill={C.white} weight={700}>Aa</Txt>
        <Line x={808} y={570} w={200} fill="#8a5555" /><Line x={808} y={594} w={150} fill="#8a5555" />
        <path d="M900 640c40-60 90-60 130-20" stroke="#ecdcdc" strokeWidth="3" fill="none" /><circle cx={900} cy={640} r="7" fill={C.white} /><circle cx={1030} cy={620} r="7" fill={C.white} />
      </g>;
    case 'education':
      return <Browser x={110} y={90} w={980} h={620} url={label}>
        <Sidebar h={572} />
        <Line x={220} y={30} w={220} h={20} fill={C.ink} r={6} /><Line x={220} y={60} w={160} />
        <Kpi x={220} y={92} label="Students" value="640" accent /><Kpi x={426} y={92} label="Teachers" value="38" /><Kpi x={632} y={92} label="Attendance" value="94%" />
        <Table x={220} y={210} w={480} rows={6} status={['Present', 'Late', 'Paid']} />
        <rect x={716} y={210} width="240" height="320" rx="18" fill={C.white} stroke={C.line} />
        <circle cx={836} cy={330} r="70" fill="none" stroke={C.blush} strokeWidth="22" />
        <circle cx={836} cy={330} r="70" fill="none" stroke={C.wine} strokeWidth="22" strokeDasharray="330 440" transform="rotate(-90 836 330)" strokeLinecap="round" />
        <Txt x={836} y={342} size={30} weight={800} anchor="middle">75%</Txt>
        <Txt x={836} y={440} size={14} fill={C.muted} weight={600} anchor="middle">Fees collected</Txt>
        <Line x={766} y={462} w={140} />
      </Browser>;
    case 'enterprise':
      return <Browser x={110} y={90} w={980} h={620} url={label}>
        <Sidebar h={572} items={7} />
        <Line x={220} y={30} w={200} h={20} fill={C.ink} r={6} />
        <rect x={760} y={22} width="150" height="40" rx="20" fill={C.wine} />
        {['All', 'Open', 'Approved', 'Archived'].map((t, i) => <Pill key={t} x={220 + i * 104} y={84} label={t} fill={i === 0 ? C.wine : C.blush} color={i === 0 ? C.white : C.wine} />)}
        <Table x={220} y={128} w={736} rows={8} status={['Open', 'Review', 'Approved']} />
      </Browser>;
    case 'orderDesk':
      return <Browser x={90} y={80} w={1020} h={640} url={label}>
        <Sidebar h={592} />
        <Txt x={220} y={46} size={22} weight={750}>Orders today</Txt>
        <Kpi x={220} y={70} label="Auto-confirmed" value="42" accent /><Kpi x={426} y={70} label="Sent to courier" value="37" /><Kpi x={632} y={70} label="To verify by call" value="5" />
        <Table x={220} y={190} w={530} rows={7} status={['Paid', 'Call', 'Shipped']} />
        <rect x={766} y={190} width="230" height="366" rx="18" fill={C.white} stroke={C.line} />
        <Txt x={786} y={222} size={14} weight={750}>Verification calls</Txt>
        {[0, 1, 2, 3, 4].map(i => <g key={i}>
          <rect x={782} y={242 + i * 60} width="198" height="48" rx="12" fill="#fbf6f8" />
          <circle cx={806} cy={266 + i * 60} r="12" fill={C.blush} /><path d={`M800 ${262 + i * 60}c2 6 6 10 12 12l3-3`} stroke={C.wine} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <Line x={826} y={258 + i * 60} w={80} fill="#d9cfcf" /><Line x={826} y={274 + i * 60} w={50} h={8} />
          <rect x={918} y={254 + i * 60} width="50" height="24" rx="12" fill={i === 0 ? C.wine : C.blush} /><Txt x={943} y={271 + i * 60} size={11} fill={i === 0 ? C.white : C.wine} weight={700} anchor="middle">{i === 0 ? 'Call' : 'Next'}</Txt>
        </g>)}
      </Browser>;
    case 'kitchen':
      return <Browser x={90} y={90} w={1020} h={620} url={label}>
        <rect x="0" y="0" width="1020" height="64" fill="#fbf7f8" /><Txt x={30} y={40} size={18} weight={750}>Kitchen display</Txt>
        {['New', 'Cooking', 'Ready'].map((col, ci) => <g key={col}>
          <Txt x={30 + ci * 330} y={104} size={14} fill={ci === 2 ? C.green : C.wine} weight={750}>{col}</Txt>
          {[0, 1, 2].slice(0, 3 - (ci === 2 ? 1 : 0)).map(i => <g key={i}>
            <rect x={30 + ci * 330} y={122 + i * 150} width="300" height="134" rx="16" fill={C.white} stroke={ci === 1 && i === 0 ? C.wine : C.line} strokeWidth={ci === 1 && i === 0 ? 2 : 1} />
            <Txt x={50 + ci * 330} y={154 + i * 150} size={15} weight={750}>Table {3 + i + ci * 3}</Txt>
            <Pill x={226 + ci * 330} y={138 + i * 150} label={`${6 + i * 3}m`} fill={ci === 2 ? '#e4f1ea' : C.blush} color={ci === 2 ? C.green : C.wine} />
            <Line x={50 + ci * 330} y={176 + i * 150} w={180} fill="#d9cfcf" /><Line x={50 + ci * 330} y={198 + i * 150} w={140} /><Line x={50 + ci * 330} y={220 + i * 150} w={160} />
          </g>)}
        </g>)}
      </Browser>;
    case 'schedule':
      return <Browser x={90} y={80} w={1020} h={640} url={label}>
        <Sidebar h={592} items={6} />
        <Txt x={220} y={46} size={22} weight={750}>This week's classes</Txt>
        {['Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((d, i) => <Txt key={d} x={342 + i * 140} y={92} size={13} fill={C.muted} weight={700} anchor="middle">{d}</Txt>)}
        {['4 PM', '5 PM', '6 PM', '7 PM'].map((t, r) => <g key={t}>
          <Txt x={220} y={140 + r * 110} size={12} fill={C.muted} weight={600}>{t}</Txt>
          <line x1={276} x2={1000} y1={112 + r * 110} y2={112 + r * 110} stroke={C.line} />
        </g>)}
        {[[0, 0, 'Physics'], [1, 1, 'Maths'], [2, 0, 'Chemistry'], [3, 2, 'English'], [4, 1, 'Maths'], [1, 3, 'Biology'], [3, 0, 'Physics'], [0, 2, 'ICT']].map(([d, r, s], i) =>
          <g key={i}><rect x={238 + Number(d) * 140 + 42} y={120 + Number(r) * 110} width="124" height="94" rx="14" fill={i % 3 === 0 ? C.wine : i % 3 === 1 ? C.blush : '#fbf0f3'} />
            <Txt x={252 + Number(d) * 140 + 42} y={150 + Number(r) * 110} size={14} fill={i % 3 === 0 ? C.white : C.wine} weight={750}>{String(s)}</Txt>
            <Line x={252 + Number(d) * 140 + 42} y={164 + Number(r) * 110} w={70} h={8} fill={i % 3 === 0 ? '#8a5555' : '#d9cfcf'} />
            <Line x={252 + Number(d) * 140 + 42} y={182 + Number(r) * 110} w={50} h={8} fill={i % 3 === 0 ? '#8a5555' : C.line} /></g>)}
      </Browser>;
    case 'brand':
      return <g>
        <rect x={120} y={120} width="440" height="300" rx="26" fill={C.wine} />
        <circle cx={340} cy={250} r="64" fill="none" stroke="#ecdcdc" strokeWidth="10" /><path d="M310 280l30-70 30 70" stroke={C.white} strokeWidth="10" fill="none" strokeLinejoin="round" />
        <Line x={270} y={350} w={140} fill="#8a5555" />
        <rect x={600} y={120} width="480" height="300" rx="26" fill={C.white} stroke={C.line} />
        <Line x={640} y={170} w={160} h={18} fill={C.ink} r={6} /><Line x={640} y={204} w={110} />
        <Line x={640} y={330} w={220} /><Line x={640} y={354} w={170} /><circle cx={1010} cy={190} r="34" fill={C.wine} />
        {[0, 1, 2].map(i => <g key={i}><rect x={120 + i * 330} y={460} width="300" height="230" rx="22" fill={i === 1 ? C.blush : C.white} stroke={C.line} /><rect x={146 + i * 330} y={486} width="248" height="120" rx="14" fill={[C.rose, C.wine, C.wine2][i]} opacity=".75" /><Line x={146 + i * 330} y={626} w={180} fill="#d9cfcf" /><Line x={146 + i * 330} y={648} w={120} /></g>)}
      </g>;
  }
}

export function ProductMockup({ variant, label = 'yourbusiness.com', tone = 'light', title, className = '' }: {
  variant: MockupVariant; label?: string; tone?: Tone; title?: string; className?: string;
}) {
  const id = `rq-bg-${variant}-${tone}`;
  return (
    <svg className={`rq-mockup ${className}`} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          {tone === 'dark'
            ? <><stop offset="0" stopColor="#2a0000" /><stop offset=".6" stopColor="#3a0000" /><stop offset="1" stopColor="#500000" /></>
            : <><stop offset="0" stopColor="#fbf6f8" /><stop offset="1" stopColor="#efdfe5" /></>}
        </linearGradient>
        <pattern id={`${id}-dots`} width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill={tone === 'dark' ? '#ffffff' : C.wine} opacity={tone === 'dark' ? .07 : .07} /></pattern>
        <marker id="rq-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill={C.rose} /></marker>
      </defs>
      <rect width="1200" height="800" fill={`url(#${id})`} />
      <rect width="1200" height="800" fill={`url(#${id}-dots)`} />
      <circle cx="1060" cy="120" r="260" fill={tone === 'dark' ? '#500000' : '#ffffff'} opacity={tone === 'dark' ? .35 : .6} />
      <Scene variant={variant} label={label} />
    </svg>
  );
}

const byCategory: Array<[RegExp, MockupVariant]> = [
  [/pos|retail|restaurant/i, 'pos'],
  [/e-?commerce|shop|store/i, 'store'],
  [/mobile|app$/i, 'mobile'],
  [/tablet/i, 'pos'],
  [/automation|ai\b|lead/i, 'workflow'],
  [/ui\/?ux|design/i, 'design'],
  [/analytics|dashboard|marketing/i, 'analytics'],
  [/education|school|university|coaching/i, 'education'],
  [/business|enterprise|management|software|erp|crm/i, 'enterprise'],
  [/web app|web application/i, 'dashboard'],
  [/website|web/i, 'website'],
];

export function variantForCategory(category = '', fallback: MockupVariant = 'dashboard'): MockupVariant {
  return byCategory.find(([re]) => re.test(category))?.[1] ?? fallback;
}
