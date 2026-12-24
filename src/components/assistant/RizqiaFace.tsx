/** Rizqia's portrait. The mouth follows --open and --wide, which the call screen sets from her voice. */
export function RizqiaFace() {
    return (
        <svg className="rq-face" viewBox="0 0 320 320" aria-hidden="true">
            <defs>
                <linearGradient id="rqFaceBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdf3f1" /><stop offset="1" stopColor="#e6c8c6" /></linearGradient>
                <linearGradient id="rqFaceSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efbd98" /><stop offset="1" stopColor="#dfa17c" /></linearGradient>
                <linearGradient id="rqFaceHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a2a22" /><stop offset="1" stopColor="#1f100d" /></linearGradient>
                <linearGradient id="rqFaceDress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a1016" /><stop offset="1" stopColor="#500000" /></linearGradient>
                <clipPath id="rqFaceClip"><circle cx="160" cy="160" r="156" /></clipPath>
            </defs>
            <circle cx="160" cy="160" r="156" fill="url(#rqFaceBack)" />
            <g clipPath="url(#rqFaceClip)">
                <g className="rq-face-head">
                    <path d="M160 42c-56 0-86 40-84 96 1 40-10 70-20 100-4 14 8 26 26 26h156c18 0 30-12 26-26-10-30-21-60-20-100 2-56-28-96-84-96z" fill="url(#rqFaceHair)" />
                </g>
                <g className="rq-face-body">
                    <path d="M34 330c2-50 34-74 88-84h76c54 10 86 34 88 84z" fill="url(#rqFaceDress)" />
                    <path d="M134 206h52v40c0 18-52 18-52 0z" fill="#d1926d" />
                    <path d="M122 246c10 26 66 26 76 0l10 5c-14 40-82 40-96 0z" fill="#fff6f4" />
                    <path d="M208 250c30 8 58 24 70 60l-26 20c-8-34-28-56-52-68z" fill="#fff6f4" opacity=".92" />
                </g>
                <g className="rq-face-head">
                    <ellipse cx="97" cy="152" rx="9" ry="15" fill="#dda07b" /><ellipse cx="223" cy="152" rx="9" ry="15" fill="#dda07b" />
                    <circle cx="96" cy="171" r="4.500" fill="#e9c46a" /><circle cx="224" cy="171" r="4.500" fill="#e9c46a" />
                    <path d="M98 138c0-46 26-70 62-70s62 24 62 70c0 48-30 88-62 88s-62-40-62-88z" fill="url(#rqFaceSkin)" />
                    <ellipse cx="121" cy="172" rx="13" ry="8" fill="#e2766a" opacity=".32" /><ellipse cx="199" cy="172" rx="13" ry="8" fill="#e2766a" opacity=".32" />
                    <path d="M94 146c-4-54 26-84 66-84s70 30 66 84c-6-26-20-44-46-54-18 18-52 28-74 28-6 8-10 16-12 26z" fill="url(#rqFaceHair)" />
                    <path d="M180 92c-18 18-50 27-72 28" fill="none" stroke="#6b4034" strokeWidth="2" opacity=".6" />
                    <g className="rq-face-brows" fill="none" stroke="#3a201a" strokeWidth="4" strokeLinecap="round"><path d="M117 133q14-9 28-3" /><path d="M175 130q14-6 28 3" /></g>
                    <g className="rq-face-eyes">
                        <path d="M116 150q15-14 30 0-15 11-30 0z" fill="#fff" /><path d="M174 150q15-14 30 0-15 11-30 0z" fill="#fff" />
                        <circle cx="131" cy="149" r="6.200" fill="#3b2018" /><circle cx="189" cy="149" r="6.200" fill="#3b2018" />
                        <circle cx="133" cy="147" r="2" fill="#fff" /><circle cx="191" cy="147" r="2" fill="#fff" />
                        <path d="M113 149q17-17 34 0" fill="none" stroke="#24120e" strokeWidth="3.500" strokeLinecap="round" /><path d="M173 149q17-17 34 0" fill="none" stroke="#24120e" strokeWidth="3.500" strokeLinecap="round" />
                    </g>
                    <path d="M160 152q-6 17-4 21 4 4 9 1" fill="none" stroke="#bd7a58" strokeWidth="2.800" strokeLinecap="round" />
                    <g className="rq-face-smile"><path d="M138 193q10-5 17-3l5 2 5-2q7-2 17 3-22 17-44 0z" fill="#b23a43" /><path d="M139 193q21 5 42 0" fill="none" stroke="#7d1f29" strokeWidth="2" strokeLinecap="round" /></g>
                    <g className="rq-face-mouth">
                        <ellipse cx="160" cy="196" rx="19" ry="14" fill="#b23a43" />
                        <ellipse cx="160" cy="196" rx="14.500" ry="10" fill="#4d0f16" />
                        <path d="M147 192q13-7 26 0l-2 3q-11-3-22 0z" fill="#fff" />
                        <path d="M150 202q10-6 20 0-10 6-20 0z" fill="#d8656c" />
                    </g>
                    <path d="M93 140c-4-56 26-92 67-92s71 36 67 92" fill="none" stroke="#500000" strokeWidth="7" strokeLinecap="round" />
                    <rect x="82" y="134" width="19" height="38" rx="9" fill="#500000" /><rect x="219" y="134" width="19" height="38" rx="9" fill="#500000" />
                    <path d="M92 170c2 30 18 42 40 43" fill="none" stroke="#500000" strokeWidth="4.500" strokeLinecap="round" /><rect x="128" y="208" width="17" height="10" rx="5" fill="#2a0000" />
                </g>
            </g>
        </svg>
    );
}
