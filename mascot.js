/* Стар — лис-староста, маскот сайта. Объёмный мультяшный стиль в SVG, сцены меняются при каждом заходе. */
(() => {
  const DEFS = `<defs>
    <linearGradient id="fFur" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ff8a47"/><stop offset=".5" stop-color="#e8532c"/><stop offset="1" stop-color="#b3301d"/></linearGradient>
    <radialGradient id="fCream" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#efd8bf"/></radialGradient>
    <linearGradient id="fDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a22"/><stop offset="1" stop-color="#1e1210"/></linearGradient>
    <radialGradient id="fIris" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#f0a030"/><stop offset="1" stop-color="#9a5212"/></radialGradient>
    <linearGradient id="rRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5157"/><stop offset=".55" stop-color="#d62536"/><stop offset="1" stop-color="#8e1524"/></linearGradient>
    <linearGradient id="rRed2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0303d"/><stop offset="1" stop-color="#8a1422"/></linearGradient>
    <linearGradient id="rMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ebf2"/><stop offset=".5" stop-color="#a9aebd"/><stop offset="1" stop-color="#6f7484"/></linearGradient>
    <linearGradient id="rGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".5" stop-color="#f5c76a"/><stop offset="1" stop-color="#b8862f"/></linearGradient>
    <linearGradient id="rMug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4f4f7"/><stop offset=".6" stop-color="#d9dbe3"/><stop offset="1" stop-color="#a9acb8"/></linearGradient>
    <linearGradient id="rTree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbf7a"/><stop offset="1" stop-color="#14663d"/></linearGradient>
    <radialGradient id="rSnow" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d6ea"/></radialGradient>
    <linearGradient id="fScarf" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="200" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#f4f4f6"/><stop offset=".1" stop-color="#f4f4f6"/><stop offset=".1" stop-color="#3ee08f"/><stop offset=".2" stop-color="#3ee08f"/></linearGradient>
    <filter id="rGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="rSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>`;
  const FUR = '#e4502c', INK = '#2a1712', RED = '#ff3b47';
  let ACC = [];   // unlocked + equipped accessories: scarf, glasses, cap, goldphones, crown

  // ---------- face ----------
  function eye(x, y, k, s) {
    const open = `<ellipse cx="${x}" cy="${y}" rx="15" ry="17" fill="#fff"/><circle cx="${x + s * 2}" cy="${y + 1}" r="11.5" fill="url(#fIris)"/><circle cx="${x + s * 2}" cy="${y + 1}" r="6" fill="#1a0e0a"/><circle cx="${x + s * 2 - 4}" cy="${y - 4}" r="3.6" fill="#fff"/><circle cx="${x + s * 2 + 4}" cy="${y + 5}" r="1.6" fill="#fff" opacity=".8"/><path d="M${x - 15} ${y - 1} Q${x} ${y - 24} ${x + 15} ${y - 1}" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    const lid = dy => `<path d="M${x - 17} ${y + dy} Q${x} ${y + dy - 5} ${x + 17} ${y + dy} L${x + 17} ${y - 21} L${x - 17} ${y - 21} Z" fill="${FUR}"/><path d="M${x - 15} ${y + dy} Q${x} ${y + dy - 5} ${x + 15} ${y + dy}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const star = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) } return d + 'Z' };
    switch (k) {
      case 'star': return `<g class="r-pop"><path d="${star(x, y + 1, 15)}" fill="url(#rGold)" stroke="#b8862f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="${x - 4}" cy="${y - 3}" r="2.6" fill="#fff"/></g>`;
      case 'heart': return `<g class="r-pop"><path d="M${x} ${y + 13} C${x - 20} ${y} ${x - 14} ${y - 15} ${x} ${y - 6} C${x + 14} ${y - 15} ${x + 20} ${y} ${x} ${y + 13}Z" fill="${RED}" stroke="#a3192a" stroke-width="1.5"/><circle cx="${x - 6}" cy="${y - 4}" r="2.6" fill="#fff" opacity=".85"/></g>`;
      case 'wow': return `<ellipse cx="${x}" cy="${y}" rx="16" ry="19" fill="#fff"/><circle cx="${x}" cy="${y + 1}" r="8" fill="url(#fIris)"/><circle cx="${x}" cy="${y + 1}" r="4" fill="#1a0e0a"/><circle cx="${x - 3}" cy="${y - 2}" r="2.4" fill="#fff"/><path d="M${x - 16} ${y - 2} Q${x} ${y - 26} ${x + 16} ${y - 2}" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      case 'happy': return `<path d="M${x - 13} ${y + 4} Q${x} ${y - 12} ${x + 13} ${y + 4}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case 'closed': return `<path d="M${x - 12} ${y + 1} Q${x} ${y + 8} ${x + 12} ${y + 1}" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
      case 'focus': return open + lid(-4);
      case 'sleepy': return open + lid(3);
      default: return `<g class="r-eye">${open}</g>`;
    }
  }
  const BROWS = {
    b0: 'M112 84 Q124 77 138 82 M188 84 Q176 77 162 82',
    b1: 'M112 79 Q124 70 138 76 M188 79 Q176 70 162 76',
    b2: 'M112 79 L138 88 M188 79 L162 88',
    b3: 'M112 84 Q124 84 138 87 M188 84 Q176 84 162 87'
  };
  const MOUTH = {
    smile: `<path d="M150 136 v5 M140 141 Q150 149 160 141" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    grin: `<path d="M138 140 Q150 141 162 140 Q160 157 150 157 Q140 157 138 140 Z" fill="#5a1a1a"/><path d="M143 152 Q150 146 157 152 Q154 157 150 157 Q146 157 143 152Z" fill="#ff7a8a"/>`,
    smirk: `<path d="M150 136 v5 M141 143 Q152 148 162 138" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    tongue: `<path d="M154 143 q4 10 10 2 q-3 -3 -10 -2z" fill="#ff7a8a"/><path d="M150 136 v5 M140 142 Q150 146 162 141" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    yawn: `<ellipse cx="150" cy="147" rx="5" ry="6.5" fill="#5a1a1a"/>`,
    oh: `<ellipse cx="150" cy="148" rx="7" ry="9" fill="#5a1a1a"/><ellipse cx="150" cy="152" rx="4.5" ry="3.5" fill="#ff7a8a"/>`
  };
  const FACES = {
    open: ['open', 'open', 'b0', 'smile'], happy: ['happy', 'happy', 'b1', 'grin'], closed: ['closed', 'closed', 'b0', 'smile'],
    wink: ['open', 'happy', 'b1', 'smirk'], focus: ['focus', 'focus', 'b2', 'tongue'], sleepy: ['sleepy', 'sleepy', 'b3', 'yawn'],
    proud: ['star', 'star', 'b1', 'grin'], love: ['heart', 'heart', 'b1', 'grin'], wow: ['wow', 'wow', 'b1', 'oh'], determined: ['focus', 'open', 'b2', 'smirk']
  };
  function face(e) {
    const [l, r, b, m] = FACES[e] || FACES.open;
    return `${eye(126, 108, l, 1)}${eye(174, 108, r, -1)}
      <path d="${BROWS[b]}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="150" cy="131" rx="8.5" ry="6" fill="${INK}"/><ellipse cx="147" cy="129" rx="3" ry="1.8" fill="#fff" opacity=".5"/>${MOUTH[m]}`;
  }

  // ---------- body ----------
  const EAR = `<path d="M96 84 L82 10 C108 18 132 36 140 54 Z" fill="url(#fFur)"/><path d="M101 74 L91 30 C108 38 121 47 128 58 Z" fill="url(#fCream)" opacity=".92"/><path d="M82 10 L87 36 C96 30 106 24 114 22 C102 14 92 11 82 10 Z" fill="url(#fDark)"/>`;
  const paw = (x, y, r = 0) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="13" ry="11" fill="url(#fDark)"/><path d="M${x - 5} ${y - 9} v5 M${x + 1} ${y - 10} v5 M${x + 7} ${y - 8} v5" stroke="#000" stroke-width="1.6" opacity=".35" stroke-linecap="round"/></g>`;
  const holdPaws = () => paw(128, 236, 20) + paw(172, 236, -20);

  function fox(o = {}) {
    const { eyes = 'open', arms = 'down', phones = 'neck', hat = null } = o;
    const sleeve = (s, pose) => {
      const sh = 150 + s * 64;
      if (pose === 'hold') return `<path d="M${sh} 186 C${sh + s * 16} 214 ${150 + s * 46} 246 ${150 + s * 22} 240 C${150 + s * 34} 226 ${sh - s * 18} 212 ${sh - s * 24} 190 Z" fill="url(#rRed2)"/>${paw(150 + s * 22, 236, s * -20)}`;
      if (pose === 'up') return `<path d="M${sh - s * 4} 194 C${sh + s * 40} 182 ${sh + s * 48} 140 ${sh + s * 42} 112 C${sh + s * 34} 106 ${sh + s * 24} 106 ${sh + s * 18} 112 C${sh + s * 20} 140 ${sh + s * 8} 160 ${sh - s * 30} 180 Z" fill="url(#rRed2)"/><path d="M${sh + s * 17} 114 C${sh + s * 24} 108 ${sh + s * 36} 108 ${sh + s * 43} 114" stroke="#7a1220" stroke-width="5" fill="none" stroke-linecap="round"/><g class="r-paw">${paw(sh + s * 30, 101, s * 10)}</g>`;
      return `<path d="M${sh} 184 C${sh + s * 20} 210 ${sh + s * 18} 260 ${sh + s * 6} 290 L${sh - s * 18} 290 C${sh - s * 14} 250 ${sh - s * 20} 212 ${sh - s * 26} 188 Z" fill="url(#rRed2)"/>`;
    };
    const L = arms === 'wave' ? 'down' : arms === 'cheer' ? 'up' : arms, R = arms === 'wave' || arms === 'cheer' ? 'up' : arms;
    const has = k => ACC.includes(k), PH = has('goldphones') ? 'url(#rGold)' : RED;
    const scarf = has('scarf') ? `<path d="M104 174 C118 194 182 194 196 174 L200 188 C184 208 116 208 100 188 Z" fill="url(#fScarf)"/><path d="M168 194 l8 42 l17 -3 l-7 -42 z" fill="url(#fScarf)"/><path d="M176 236 l2 8 M181 235 l2 8 M186 234 l2 8 M191 233 l2 8" stroke="#3ee08f" stroke-width="2"/>` : '';
    const glasses = has('glasses') ? `<g><rect x="107" y="93" width="38" height="29" rx="10" fill="rgba(15,15,25,.38)" stroke="#111" stroke-width="4"/><rect x="155" y="93" width="38" height="29" rx="10" fill="rgba(15,15,25,.38)" stroke="#111" stroke-width="4"/><path d="M145 103 h10" stroke="#111" stroke-width="4"/><path d="M113 99 l10 -3 M161 99 l10 -3" stroke="#fff" stroke-width="2.5" opacity=".55" stroke-linecap="round"/></g>` : '';
    const top = hat ? '' : has('crown') ? `<path d="M116 66 L120 32 L137 50 L150 22 L163 50 L180 32 L184 66 Z" fill="url(#rGold)" stroke="#b8862f" stroke-width="2" stroke-linejoin="round"/><circle cx="150" cy="44" r="4.5" fill="${RED}"/><circle cx="128" cy="56" r="3" fill="#5aa9ff"/><circle cx="172" cy="56" r="3" fill="#3ee08f"/>`
      : has('cap') ? `<path d="M104 72 C104 34 196 34 196 72 Z" fill="#1c1c24"/><path d="M180 64 q38 0 44 14 q-22 4 -46 -4z" fill="#26262e"/><rect x="100" y="62" width="100" height="13" rx="6.5" fill="#2b2b33"/><text x="150" y="58" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="15" fill="${RED}">S</text>` : '';
    const hats = {
      santa: `<path d="M110 66 C116 24 170 6 210 30 C196 36 190 50 192 66 Z" fill="url(#rRed)"/><circle cx="213" cy="31" r="10" fill="url(#rSnow)"/><rect x="102" y="56" width="100" height="18" rx="9" fill="url(#rSnow)" transform="rotate(-4 152 65)"/>`,
      beanie: `<path d="M108 70 C108 28 192 28 192 70 Z" fill="#26262e"/><path d="M110 52 C130 46 170 46 190 52" stroke="${RED}" stroke-width="5" fill="none"/><rect x="102" y="58" width="96" height="16" rx="7" fill="#33333d"/><circle cx="150" cy="30" r="10" fill="${RED}"/>`
    };
    return `<g class="r-bot">
      <ellipse cx="150" cy="284" rx="100" ry="10" fill="#000" opacity=".35" filter="url(#rSoft)"/>
      <g class="r-tailw"><g class="r-tail"><path d="M96 262 C60 270 26 248 22 214 C18 186 36 166 52 172 C46 196 60 226 100 236 Z" fill="url(#fFur)"/><path d="M22 214 C18 186 36 166 52 172 C46 184 44 196 48 206 C38 206 28 210 22 214Z" fill="url(#fCream)"/></g></g>
      <path d="M100 178 C96 150 120 140 150 140 C180 140 204 150 200 178 Z" fill="#7a1220"/>
      <ellipse cx="150" cy="172" rx="26" ry="14" fill="url(#fCream)"/>
      <path d="M70 290 C68 216 100 184 150 178 C200 184 232 216 230 290 Z" fill="url(#rRed)"/>
      <path d="M128 180 Q150 214 172 180 Z" fill="url(#fCream)"/>
      <path d="M136 198 v38 M164 198 v38" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="132" y="234" width="8" height="12" rx="3" fill="#26262e"/><rect x="160" y="234" width="8" height="12" rx="3" fill="#26262e"/>
      <path d="M106 258 h88 a8 8 0 0 1 8 8 v24 h-104 v-24 a8 8 0 0 1 8 -8z" fill="#a3192a"/>
      <path d="M190 206 l2.6 5.4 5.9 .8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -.8z" fill="#fff" opacity=".92"/>
      ${phones === 'neck' ? `<path d="M106 186 C112 206 188 206 194 186" stroke="#26262e" stroke-width="7" fill="none"/><ellipse cx="104" cy="190" rx="12" ry="15" fill="#2b2b33"/><ellipse cx="104" cy="190" rx="6" ry="8" fill="${PH}"/><ellipse cx="196" cy="190" rx="12" ry="15" fill="#2b2b33"/><ellipse cx="196" cy="190" rx="6" ry="8" fill="${PH}"/>` : ''}
      ${scarf}
      ${L !== 'up' ? sleeve(-1, L) : ''}${R !== 'up' ? sleeve(1, R) : ''}
      <ellipse cx="150" cy="178" rx="42" ry="8" fill="#000" opacity=".28" filter="url(#rSoft)"/>
      <g class="r-head">
        ${phones === 'head' ? `<path d="M74 122 C66 40 234 40 226 122" stroke="#26262e" stroke-width="8" fill="none"/>` : ''}
        ${EAR}<g transform="matrix(-1 0 0 1 300 0)"><g class="r-ear">${EAR}</g></g>
        <path d="M150 46 C190 46 214 70 218 100 L236 116 L216 120 L226 134 L204 134 C192 156 172 166 150 166 C128 166 108 156 96 134 L74 134 L84 120 L64 116 L82 100 C86 70 110 46 150 46 Z" fill="url(#fFur)"/>
        <ellipse cx="150" cy="66" rx="34" ry="12" fill="#fff" opacity=".2" filter="url(#rSoft)"/>
        <path d="M150 98 C138 98 120 112 104 128 C112 150 130 164 150 164 C170 164 188 150 196 128 C180 112 162 98 150 98 Z" fill="url(#fCream)"/>
        <ellipse cx="112" cy="134" rx="9" ry="5" fill="#ff6b7a" opacity=".35"/><ellipse cx="188" cy="134" rx="9" ry="5" fill="#ff6b7a" opacity=".35"/>
        ${face(eyes)}
        ${phones === 'head' ? `<rect x="62" y="98" width="24" height="44" rx="11" fill="#2b2b33"/><rect x="66" y="104" width="7" height="32" rx="3.5" fill="${PH}"/><rect x="214" y="98" width="24" height="44" rx="11" fill="#2b2b33"/><rect x="227" y="104" width="7" height="32" rx="3.5" fill="${PH}"/>` : ''}
        ${glasses}
        ${hat ? hats[hat] : ''}${top}
      </g>
      ${L === 'up' ? sleeve(-1, 'up') : ''}${R === 'up' ? sleeve(1, 'up') : ''}
    </g>`;
  }

  const snow = (n = 14) => Array.from({ length: n }, (_, i) => `<circle class="r-flake" cx="${(i * 53) % 300}" cy="-10" r="${1.3 + (i % 3)}" fill="#fff" opacity=".8" style="animation-delay:-${(i * .43).toFixed(2)}s;animation-duration:${5 + (i % 4)}s"/>`).join('');
  const notes = () => [['♪', 40, 0], ['♫', 246, -1.1], ['♪', 262, -2.2], ['♫', 26, -1.6]].map(([n, x, d]) => `<text class="r-note" x="${x}" y="120" font-size="26" fill="#ff7ad1" style="animation-delay:${d}s">${n}</text>`).join('');

  const SCENES = {
    cocoa: { title: 'Стар пьёт какао', svg: () => `${snow()}<g class="r-float">${fox({ eyes: 'happy', arms: 'hold' })}
      <g transform="translate(0 -6)"><rect x="126" y="200" width="48" height="44" rx="9" fill="url(#rMug)"/><path d="M174 210 q18 2 16 16 q-2 12 -16 10" stroke="#c9ccd6" stroke-width="6" fill="none"/>
      <rect x="126" y="214" width="48" height="7" fill="${RED}"/><ellipse cx="150" cy="202" rx="22" ry="5" fill="#6b3b1f"/><rect x="138" y="196" width="9" height="8" rx="3" fill="#fff"/><rect x="152" y="194" width="9" height="8" rx="3" fill="#ffe1ea"/></g>
      ${holdPaws()}
      <g class="r-steam" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"><path d="M142 186 q-7 -12 0 -22 q7 -10 0 -20"/><path d="M158 184 q7 -12 0 -22 q-7 -10 0 -20" style="animation-delay:-1.2s"/></g></g>` },
    gaming: { title: 'Стар тащит катку', svg: () => `<g class="r-float">${fox({ eyes: 'focus', arms: 'hold' })}
      <g transform="translate(150 232)"><path d="M-44 -8 C-40 -20 40 -20 44 -8 L52 14 C56 28 40 34 30 22 L20 12 H-20 L-30 22 C-40 34 -56 28 -52 14 Z" fill="#1c1c24" stroke="#3a3a46" stroke-width="2"/>
      <circle cx="-26" cy="0" r="7" fill="#2e2e38"/><g filter="url(#rGlow)"><circle cx="24" cy="-4" r="3.4" fill="${RED}"/><circle cx="32" cy="3" r="3.4" fill="#5aa9ff"/><circle cx="16" cy="3" r="3.4" fill="#3ee08f"/><circle cx="24" cy="10" r="3.4" fill="#f5c76a"/></g></g>
      ${paw(110, 236, 30)}${paw(190, 236, -30)}
      <g class="r-gg" font-family="Unbounded,sans-serif" font-weight="800"><text x="226" y="64" font-size="26" fill="#3ee08f">GG</text><text x="30" y="86" font-size="14" fill="#f5c76a">+25</text></g></g>` },
    music: { title: 'Стар на вайбе', svg: () => `${notes()}<g class="r-bob">${fox({ eyes: 'closed', arms: 'down', phones: 'head' })}</g>
      <g transform="translate(150 22)"><g class="r-eq">${[-30, -18, -6, 6, 18, 30].map((x, i) => `<rect x="${x - 3}" y="-14" width="6" height="14" rx="3" fill="${RED}" style="animation-delay:-${i * .15}s"/>`).join('')}</g></g>` },
    morning: { title: 'Стар просыпается', svg: () => `<g class="r-zz" fill="#cfd6ff" font-family="Unbounded,sans-serif" font-weight="800"><text x="236" y="70" font-size="22">z</text><text x="256" y="46" font-size="15" style="animation-delay:-.8s">z</text></g>
      <g class="r-float">${fox({ eyes: 'sleepy', arms: 'down' })}</g>
      <g transform="translate(250 246)"><g class="r-ring"><circle r="24" fill="#2b2b33"/><circle r="19" fill="#fff"/><path d="M0 -12 V0 L8 6" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-16" cy="-22" r="7" fill="url(#rRed)"/><circle cx="16" cy="-22" r="7" fill="url(#rRed)"/></g></g>` },
    tree: { title: 'Стар наряжает ёлку', svg: () => `${snow(10)}<g transform="translate(214 30) scale(.85)"><path d="M44 70 L84 140 L58 140 L94 200 L64 200 L100 262 L-12 262 L24 200 L-6 200 L30 140 L4 140 Z" fill="url(#rTree)"/>
      <path d="M44 52 l5 12 l13 1 l-10 8 l4 13 l-12 -7 l-12 7 l4 -13 l-10 -8 l13 -1z" fill="url(#rGold)"/>
      ${[[26, 150, RED], [60, 170, '#5aa9ff'], [16, 214, '#f5c76a'], [70, 228, '#ff7ad1'], [40, 244, '#3ee08f'], [48, 120, '#f5c76a']].map(([x, y, c], i) => `<circle class="r-tw" cx="${x}" cy="${y}" r="5.5" fill="${c}" filter="url(#rGlow)" style="animation-delay:-${i * .4}s"/>`).join('')}</g>
      <g transform="translate(-28 0)"><g class="r-float">${fox({ eyes: 'happy', arms: 'wave', hat: 'santa' })}<g class="r-swing"><line x1="244" y1="112" x2="244" y2="126" stroke="#f5c76a" stroke-width="2"/><circle cx="244" cy="138" r="12" fill="url(#rGold)"/><circle cx="240" cy="134" r="3.5" fill="#fff" opacity=".6"/></g></g></g>` },
    snow: { title: 'Стар готовит снежок', svg: () => `${snow(18)}<g class="r-float">${fox({ eyes: 'wink', arms: 'wave', hat: 'beanie' })}<circle class="r-swing" cx="246" cy="84" r="14" fill="url(#rSnow)"/></g>
      <g fill="url(#rSnow)"><ellipse cx="40" cy="284" rx="60" ry="12"/><ellipse cx="262" cy="284" rx="56" ry="11"/></g>` },
    wave: { title: 'Стар машет', svg: () => `<g class="r-float">${fox({ eyes: 'wink', arms: 'wave' })}</g>` }
  };

  const sparks = (c = '#f5c76a') => [[40, 70, 0], [258, 60, -.6], [30, 170, -1.1], [268, 160, -.3], [150, 14, -.8]].map(([x, y, d]) => `<path class="r-spark" d="M${x} ${y - 9} L${x + 2.5} ${y - 2.5} L${x + 9} ${y} L${x + 2.5} ${y + 2.5} L${x} ${y + 9} L${x - 2.5} ${y + 2.5} L${x - 9} ${y} L${x - 2.5} ${y - 2.5}Z" fill="${c}" style="animation-delay:${d}s"/>`).join('');
  const EMOTES = {
    yay: () => `${sparks()}<g class="r-hop">${fox({ eyes: 'happy', arms: 'cheer' })}</g>`,
    proud: () => `${sparks()}<g class="r-hop">${fox({ eyes: 'proud', arms: 'wave' })}</g>`,
    love: () => `${sparks('#ff7ad1')}<g class="r-float">${fox({ eyes: 'love', arms: 'cheer' })}</g>`,
    wow: () => `${sparks('#5aa9ff')}<g class="r-hop">${fox({ eyes: 'wow', arms: 'cheer' })}</g>`,
    wink: () => `<g class="r-float">${fox({ eyes: 'wink', arms: 'wave' })}</g>`,
    focus: () => `<g class="r-float">${fox({ eyes: 'determined', arms: 'wave' })}</g>`,
    sleepy: () => `<g class="r-zz" fill="#cfd6ff" font-family="Unbounded,sans-serif" font-weight="800"><text x="236" y="70" font-size="22">z</text><text x="256" y="46" font-size="15" style="animation-delay:-.8s">z</text></g><g class="r-float">${fox({ eyes: 'sleepy', arms: 'down' })}</g>`
  };

  const CSS = `.r-scene{width:100%;height:100%;overflow:visible}
    .r-hop{animation:rHop .9s cubic-bezier(.3,0,.3,1) infinite}@keyframes rHop{0%,100%{transform:translateY(0)}40%{transform:translateY(-14px)}60%{transform:translateY(-12px)}}
    .r-pop{transform-box:fill-box;transform-origin:center;animation:rPop 1.2s ease-in-out infinite}@keyframes rPop{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
    .r-spark{transform-box:fill-box;transform-origin:center;animation:rSpark 1.4s ease-in-out infinite}@keyframes rSpark{0%,100%{transform:scale(.3);opacity:0}50%{transform:scale(1);opacity:1}}
    .r-float{animation:rFloat 4.2s cubic-bezier(.45,0,.55,1) infinite}@keyframes rFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    .r-bob .r-head{transform-box:fill-box;transform-origin:50% 100%;animation:rBob .9s ease-in-out infinite}@keyframes rBob{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(2px)}}
    .r-eye{transform-box:fill-box;transform-origin:center;animation:rBlink 4.6s infinite}@keyframes rBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
    .r-ear{transform-box:fill-box;transform-origin:50% 100%;animation:rEar 5.5s ease-in-out infinite}@keyframes rEar{0%,86%,100%{transform:rotate(0)}90%{transform:rotate(-9deg)}94%{transform:rotate(4deg)}}
    .r-tail{transform-box:fill-box;transform-origin:100% 100%;animation:rTail 2.8s ease-in-out infinite}@keyframes rTail{0%,100%{transform:rotate(0)}50%{transform:rotate(7deg)}}
    .r-paw{transform-box:fill-box;transform-origin:50% 100%;animation:rWave 1.4s ease-in-out infinite}@keyframes rWave{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(12deg)}}
    .r-steam path{stroke-dasharray:56;animation:rSteam 2.6s linear infinite}@keyframes rSteam{0%{stroke-dashoffset:56;opacity:0}30%{opacity:.8}100%{stroke-dashoffset:-56;opacity:0}}
    .r-flake{animation:rFall 6s linear infinite}@keyframes rFall{to{transform:translate(14px,320px)}}
    .r-tw{animation:rTw 1.8s ease-in-out infinite}@keyframes rTw{50%{opacity:.3}}
    .r-swing{transform-box:fill-box;transform-origin:top center;animation:rSwing 2.4s ease-in-out infinite}@keyframes rSwing{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
    .r-zz text{animation:rZz 2.4s ease-in-out infinite}@keyframes rZz{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
    .r-ring{animation:rRing 2.6s ease-in-out infinite}@keyframes rRing{0%,70%,100%{transform:rotate(0)}74%,82%,90%{transform:rotate(-10deg)}78%,86%,94%{transform:rotate(10deg)}}
    .r-note{animation:rNote 3s ease-in-out infinite}@keyframes rNote{0%{opacity:0;transform:translateY(20px)}30%{opacity:1}100%{opacity:0;transform:translateY(-50px)}}
    .r-eq rect{transform-box:fill-box;transform-origin:50% 100%;animation:rEq .6s ease-in-out infinite alternate}@keyframes rEq{from{transform:scaleY(.3)}to{transform:scaleY(1.6)}}
    .r-gg text{animation:rGG 1.6s ease-in-out infinite alternate}@keyframes rGG{to{transform:translateY(-6px);opacity:.75}}
    @media (prefers-reduced-motion:reduce){.r-scene *{animation:none!important}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  // every SVG instance gets its own gradient/filter ids, otherwise a hidden copy (display:none) breaks the others
  let UID = 0;
  const uniq = html => { const u = 'm' + (++UID) + '_'; return html.replace(/id="([A-Za-z]\w*)"/g, `id="${u}$1"`).replace(/url\(#([A-Za-z]\w*)\)/g, `url(#${u}$1)`); };
  window.Mascot = {
    name: 'Стар',
    setAcc: a => { ACC = Array.isArray(a) ? a : []; },
    names: Object.keys(SCENES),
    emotes: Object.keys(EMOTES),
    emote: n => uniq(`<svg class="r-scene" viewBox="-10 0 320 290" role="img" aria-label="Стар">${DEFS}${(EMOTES[n] || EMOTES.yay)()}</svg>`),
    title: n => SCENES[n].title,
    svg: n => uniq(`<svg class="r-scene" viewBox="0 0 300 290" role="img" aria-label="${SCENES[n].title}">${DEFS}${SCENES[n].svg()}</svg>`)
  };
})();
