// Illustrated covers for items with no map location. One small scene per category, drawn on a
// 160x100 canvas and cropped to fit (square thumbnails crop the middle). `seed` shifts details so
// neighbouring cards don't look identical.
const R = (seed, n) => ((seed = (seed * 9301 + 49297) % 233280), (seed / 233280) * n);

function sky(id, a, b) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="160" height="100" fill="url(#${id})"/>`;
}

export const SCENES = {
  fire: (s, u) => `${sky(u, '#3b0d2e', '#ff7a1a')}
    <circle cx="${110 + R(s, 20)}" cy="30" r="14" fill="#ffd27a" opacity=".55"/>
    <path d="M0 78 L28 60 L46 70 L70 52 L96 68 L120 56 L160 72 V100 H0Z" fill="#2a0b1f" opacity=".85"/>
    <g transform="translate(${62 + R(s + 1, 16)} 46)">
      <path d="M18 54 C-6 50 -4 26 8 14 C8 26 16 26 16 20 C16 8 24 2 30 -4 C30 10 46 18 44 36 C43 48 34 54 18 54Z" fill="#ff5a1f"/>
      <path d="M20 54 C6 52 6 38 14 30 C14 38 20 38 20 32 C22 24 28 20 30 16 C32 28 38 34 36 44 C34 51 28 54 20 54Z" fill="#ffb21f"/>
      <path d="M21 54 C14 53 13 46 17 41 C18 45 21 45 22 42 C23 38 26 36 27 34 C29 41 31 44 29 49 C28 52 25 54 21 54Z" fill="#fff1b8"/>
    </g>
    <path d="M0 92 Q40 82 80 90 T160 88 V100 H0Z" fill="#1a0614"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${40 + R(s + i * 7, 90)}" cy="${20 + R(s + i * 3, 40)}" r="${0.8 + R(s + i, 1.4)}" fill="#ffd27a" opacity=".9"/>`).join('')}`,
  flood: (s, u) => `${sky(u, '#0b3a66', '#5fb4f0')}
    <rect x="${18 + R(s, 20)}" y="38" width="30" height="30" fill="#0d2c4d"/><path d="M${14 + R(s, 20)} 40 l19 -16 l19 16z" fill="#0d2c4d"/>
    <rect x="${98 + R(s, 12)}" y="30" width="6" height="40" fill="#0d2c4d"/><circle cx="${101 + R(s, 12)}" cy="28" r="12" fill="#13385f"/>
    ${[56, 68, 80, 92].map((y, i) => `<path d="M0 ${y} Q20 ${y - 5} 40 ${y} T80 ${y} T120 ${y} T160 ${y} V100 H0Z" fill="#${['2f86d6', '3d97e3', '58aef0', '8fd0ff'][i]}" opacity="${0.75 + i * 0.06}"/>`).join('')}`,
  road: (s, u) => `${sky(u, '#151b3b', '#3e5bd6')}
    <path d="M60 46 L100 46 L160 100 L0 100Z" fill="#20253f"/>
    <path d="M79 50 h2 l3 12 h-8z M77 68 h6 l4 18 h-14z" fill="#f4d35e"/>
    <circle cx="${48 + R(s, 8)}" cy="80" r="5" fill="#fff6c9"/><circle cx="${62 + R(s, 8)}" cy="80" r="5" fill="#fff6c9"/>
    <path d="M30 80 L-10 100 H40Z M80 80 L110 100 H60Z" fill="#fff6c9" opacity=".18"/>
    <path d="M0 46 H160" stroke="#8ea2ff" stroke-width=".8" opacity=".6"/>
    ${[0, 1, 2].map((i) => `<rect x="${12 + i * 52 + R(s + i, 10)}" y="${30 - R(s + i, 10)}" width="${10 + R(s + i, 8)}" height="${16 + R(s + i, 10)}" fill="#1a2047"/>`).join('')}`,
  violence: (s, u) => `${sky(u, '#120d24', '#2a1840')}
    <ellipse cx="44" cy="40" rx="46" ry="30" fill="#e5484d" opacity=".45"/><ellipse cx="116" cy="40" rx="46" ry="30" fill="#3e63dd" opacity=".45"/>
    <rect x="58" y="34" width="44" height="12" rx="6" fill="#0b0816"/><rect x="61" y="36" width="18" height="8" rx="4" fill="#ff5a5f"/><rect x="81" y="36" width="18" height="8" rx="4" fill="#5b8cff"/>
    <path d="M0 70 H160 V100 H0Z" fill="#0b0816"/><path d="M0 70 H160" stroke="#3b2c5c"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${8 + i * 40 + R(s + i, 8)}" y="${52 - R(s + i, 14)}" width="22" height="${18 + R(s + i, 14)}" fill="#1b1430"/>`).join('')}`,
  property: (s, u) => `${sky(u, '#1b1f3f', '#6b4fd6')}
    <circle cx="${126 + R(s, 14)}" cy="22" r="9" fill="#fff3c4" opacity=".9"/>
    <path d="M40 54 L80 24 L120 54 V92 H40Z" fill="#141733"/>
    <rect x="54" y="60" width="16" height="14" rx="2" fill="#f5a524"/><rect x="90" y="60" width="16" height="14" rx="2" fill="#2a2f5c"/>
    <rect x="73" y="70" width="14" height="22" rx="2" fill="#2a2f5c"/>
    <path d="M58 60 l6 14 M100 60 l-4 14" stroke="#1b1f3f" stroke-width="1.2"/>
    <path d="M0 92 H160 V100 H0Z" fill="#0c0e22"/>`,
  missing: (s, u) => `${sky(u, '#2b2f55', '#9aa5d6')}
    ${[0, 1, 2].map((i) => `<ellipse cx="${30 + i * 50 + R(s + i, 10)}" cy="${70 + R(s + i, 6)}" rx="40" ry="10" fill="#fff" opacity=".18"/>`).join('')}
    <g transform="translate(${72 + R(s, 10)} 34)" fill="#1c1f3a"><circle cx="8" cy="6" r="6"/><path d="M0 52 L2 18 Q8 13 14 18 L16 52 H11 L8 30 L5 52Z"/></g>
    <path d="M0 86 H160 V100 H0Z" fill="#1c1f3a" opacity=".75"/>`,
  drugs: (s, u) => `${sky(u, '#06362f', '#12a594')}
    ${[0, 1, 2].map((i) => `<g transform="translate(${30 + i * 40 + R(s + i, 8)} ${42 + R(s + i * 2, 18)}) rotate(${-30 + R(s + i, 60)})"><rect x="-16" y="-6" width="32" height="12" rx="6" fill="#e9fff9"/><path d="M0 -6 H10 a6 6 0 0 1 0 12 H0Z" fill="#ff6b8a"/></g>`).join('')}`,
  scam: (s, u) => `${sky(u, '#3a0d3a', '#e93d82')}
    <rect x="58" y="16" width="44" height="74" rx="9" fill="#1d0a1d"/><rect x="62" y="24" width="36" height="56" rx="3" fill="#ffe3f0"/>
    <path d="M80 36 L92 58 H68Z" fill="#e93d82"/><rect x="79" y="43" width="2" height="8" fill="#fff"/><rect x="79" y="53" width="2" height="2" fill="#fff"/>
    <rect x="66" y="64" width="28" height="4" rx="2" fill="#f4a3c6"/><rect x="66" y="71" width="18" height="4" rx="2" fill="#f4a3c6"/>
    ${[0, 1].map((i) => `<circle cx="${30 + i * 100 + R(s + i, 10)}" cy="${30 + R(s + i, 30)}" r="${10 + R(s + i, 8)}" fill="#fff" opacity=".08"/>`).join('')}`,
  wildlife: (s, u) => `${sky(u, '#0b4f6c', '#4fd1c5')}
    <path d="M${70 + R(s, 16)} 62 Q${82 + R(s, 16)} 40 ${92 + R(s, 16)} 30 Q${92 + R(s, 16)} 50 ${100 + R(s, 16)} 62Z" fill="#0d2b3e"/>
    ${[62, 74, 86].map((y, i) => `<path d="M0 ${y} Q20 ${y - 4} 40 ${y} T80 ${y} T120 ${y} T160 ${y} V100 H0Z" fill="#${['0e7490', '0891b2', '22b8cf'][i]}" opacity=".85"/>`).join('')}`,
  notice: (s, u) => `${sky(u, '#1e2a78', '#5c7cfa')}
    ${[0, 1, 2].map((i) => `<path d="M${98 + i * 10} ${34 - i * 4} q10 ${16 + i * 4} 0 ${32 + i * 8}" stroke="#dbe4ff" stroke-width="3" fill="none" opacity="${0.8 - i * 0.2}" stroke-linecap="round"/>`).join('')}
    <path d="M44 42 H60 L92 26 V74 L60 58 H44Z" fill="#eef2ff"/><rect x="50" y="58" width="10" height="18" rx="3" fill="#c5d0ff"/>`,
  other: (s, u) => `${sky(u, '#2b3245', '#8592ad')}
    <circle cx="80" cy="50" r="22" fill="#fff" opacity=".14"/><circle cx="80" cy="50" r="12" fill="#fff" opacity=".22"/>`,
  transit: (s, u) => `${sky(u, '#0b3b47', '#3bc9db')}
    <rect x="44" y="30" width="72" height="44" rx="12" fill="#e6fcff"/><rect x="52" y="38" width="24" height="16" rx="3" fill="#0b3b47"/><rect x="84" y="38" width="24" height="16" rx="3" fill="#0b3b47"/>
    <circle cx="60" cy="78" r="6" fill="#082a33"/><circle cx="100" cy="78" r="6" fill="#082a33"/><path d="M0 84 H160" stroke="#082a33" stroke-width="3"/>`,
  works: (s, u) => `${sky(u, '#5c2a00', '#ffa94d')}
    ${[0, 1, 2].map((i) => `<g transform="translate(${34 + i * 36 + R(s + i, 6)} 44)"><path d="M10 0 L20 44 H0Z" fill="#ff7a1a"/><rect x="3" y="18" width="14" height="5" fill="#fff"/><rect x="1" y="30" width="18" height="5" fill="#fff"/></g>`).join('')}
    <path d="M0 88 H160 V100 H0Z" fill="#3a1a00"/>`,
  cyber: (s, u) => `${sky(u, '#0b1840', '#3b5bdb')}
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${i * 26 + R(s + i, 8)} 0 V100" stroke="#748ffc" stroke-opacity=".18"/>`).join('')}
    ${Array.from({ length: 4 }, (_, i) => `<path d="M0 ${18 + i * 24} H160" stroke="#748ffc" stroke-opacity=".14"/>`).join('')}
    <circle cx="80" cy="54" r="30" fill="#91a7ff" opacity=".18"/>
    <path d="M68 46 V38 a12 12 0 0 1 24 0 V46" fill="none" stroke="#dbe4ff" stroke-width="6" stroke-linecap="round"/>
    <rect x="60" y="46" width="40" height="30" rx="6" fill="#dbe4ff"/><circle cx="80" cy="58" r="4" fill="#0b1840"/><rect x="78" y="60" width="4" height="9" rx="2" fill="#0b1840"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${16 + R(s + i * 3, 120)}" y="${10 + R(s + i * 5, 70)}" width="10" height="3" rx="1.5" fill="#ff6b6b" opacity=".8"/>`).join('')}`,
};
SCENES.hazard = SCENES.works; SCENES.roadworks = SCENES.works; SCENES.closure = SCENES.road; SCENES.incident = SCENES.road; SCENES.event = SCENES.notice;
SCENES.train = SCENES.transit; SCENES.tram = SCENES.transit; SCENES.bus = SCENES.transit; SCENES.ferry = SCENES.wildlife; SCENES.live = SCENES.other;

export function scene(key, seed, uid) {
  const f = SCENES[key] || SCENES.other;
  return `<svg class="scene" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${f(seed % 1000, uid)}</svg>`;
}
