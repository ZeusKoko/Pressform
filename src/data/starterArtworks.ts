import type { StarterArtworkPack } from '../types/mockup';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const STARTER_ARTWORK_PACKS: StarterArtworkPack[] = [
  {
    id: 'atelier-solis',
    name: 'Atelier Solis',
    subtitle: 'Botanical identity · Plum & Buttercream',
    palette: ['#463A5D', '#F5E2AB', '#AA87AF'],
    defaultFill: '#463A5D',
    frontUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 660" width="900" height="660">
        <rect width="900" height="660" fill="#463A5D"/>
        <circle cx="740" cy="120" r="240" fill="#66547C" opacity="0.55"/>
        <circle cx="160" cy="560" r="210" fill="#AA87AF" opacity="0.22"/>
        <rect x="44" y="44" width="812" height="572" fill="none" stroke="#F5E2AB" stroke-opacity="0.38" stroke-width="2"/>
        <g transform="translate(450, 232)">
          <circle r="58" fill="none" stroke="#F5E2AB" stroke-width="2.5"/>
          <path d="M0 -42 C16 -12 16 12 0 42 C-16 12 -16 -12 0 -42 Z" fill="#F5E2AB"/>
          <path d="M-42 0 C-12 -16 12 -16 42 0 C12 16 -12 16 -42 0 Z" fill="#AA87AF" opacity="0.88"/>
          <circle r="9" fill="#463A5D"/>
        </g>
        <text x="450" y="364" text-anchor="middle" font-family="Georgia, serif" font-size="46" letter-spacing="7" fill="#F5E2AB">ATELIER SOLIS</text>
        <text x="450" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" letter-spacing="4.5" fill="#E3D2E7">BOTANICAL CERAMICS &amp; OBJECTS</text>
        <line x1="370" y1="444" x2="530" y2="444" stroke="#F5E2AB" stroke-opacity="0.5" stroke-width="1.5"/>
        <text x="450" y="480" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="3.5" fill="#F5E2AB" opacity="0.85">KYOTO · MILAN · ED. 04</text>
      </svg>
    `),
    backUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 660" width="900" height="660">
        <rect width="900" height="660" fill="#F5E2AB"/>
        <rect x="44" y="44" width="812" height="572" fill="none" stroke="#463A5D" stroke-opacity="0.3" stroke-width="2"/>
        <g transform="translate(450, 175)">
          <circle r="44" fill="#463A5D"/>
          <path d="M0 -24 C9 -7 9 7 0 24 C-9 7 -9 -7 0 -24 Z" fill="#F5E2AB"/>
          <path d="M-24 0 C-7 -9 7 -9 24 0 C7 9 -7 9 -24 0 Z" fill="#AA87AF"/>
        </g>
        <text x="450" y="290" text-anchor="middle" font-family="Georgia, serif" font-size="36" fill="#463A5D">Clara Vermeer</text>
        <text x="450" y="328" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" letter-spacing="4" fill="#66547C">CREATIVE DIRECTOR</text>
        <line x1="360" y1="366" x2="540" y2="366" stroke="#463A5D" stroke-opacity="0.3" stroke-width="1.5"/>
        <text x="450" y="426" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" fill="#463A5D">clara@ateliersolis.studio</text>
        <text x="450" y="460" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#66547C">+39 02 9475 8120</text>
        <text x="450" y="494" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" letter-spacing="2.5" fill="#66547C">VIA BRERA 28, MILANO</text>
      </svg>
    `),
    accentUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
        <rect width="600" height="900" fill="#66547C"/>
        <rect x="34" y="34" width="532" height="832" fill="none" stroke="#F5E2AB" stroke-opacity="0.4" stroke-width="2"/>
        <g transform="translate(300, 450)">
          <circle r="76" fill="none" stroke="#F5E2AB" stroke-width="2.5"/>
          <path d="M0 -54 C20 -16 20 16 0 54 C-20 16 -20 -16 0 -54 Z" fill="#F5E2AB"/>
          <path d="M-54 0 C-16 -20 16 -20 54 0 C16 20 -16 20 -54 0 Z" fill="#AA87AF"/>
          <circle r="11" fill="#66547C"/>
        </g>
        <text x="300" y="132" text-anchor="middle" font-family="Georgia, serif" font-size="30" letter-spacing="8" fill="#F5E2AB">SOLIS</text>
        <text x="300" y="786" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="6" fill="#E3D2E7">EDITION 04</text>
      </svg>
    `),
  },
  {
    id: 'kuro-roasters',
    name: 'Kuro Coffee',
    subtitle: 'Specialty roastery · Obsidian & Terracotta',
    palette: ['#1D1B22', '#C96A49', '#F4EDE2'],
    defaultFill: '#1D1B22',
    frontUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
        <rect width="900" height="600" fill="#1D1B22"/>
        <rect x="64" y="64" width="772" height="472" fill="#25222C"/>
        <path d="M64 380 Q450 280 836 380 L836 536 L64 536 Z" fill="#C96A49"/>
        <circle cx="450" cy="215" r="72" fill="#F4EDE2"/>
        <path d="M446 155 C468 188 468 242 446 275" stroke="#1D1B22" stroke-width="10" fill="none" stroke-linecap="round"/>
        <text x="450" y="452" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="68" letter-spacing="14" fill="#F4EDE2">KURO</text>
        <text x="450" y="494" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="6" fill="#1D1B22">SINGLE ORIGIN · ETHIOPIA YIRGACHEFFE</text>
        <text x="108" y="122" font-family="monospace" font-size="17" fill="#F4EDE2" opacity="0.75">LOT 019 / WASHED</text>
        <text x="792" y="122" text-anchor="end" font-family="monospace" font-size="17" fill="#C96A49">250G WHOLE BEAN</text>
      </svg>
    `),
    backUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">
        <rect width="900" height="600" fill="#F4EDE2"/>
        <rect x="0" y="0" width="900" height="120" fill="#1D1B22"/>
        <text x="64" y="74" font-family="Arial, sans-serif" font-weight="700" font-size="30" letter-spacing="8" fill="#F4EDE2">TASTING PROFILE</text>
        <text x="836" y="74" text-anchor="end" font-family="monospace" font-size="18" fill="#C96A49">ROASTED IN PORTLAND</text>
        <text x="64" y="210" font-family="Georgia, serif" font-size="38" fill="#1D1B22">Bergamot, Jasmine &amp; Honey</text>
        <text x="64" y="268" font-family="Arial, sans-serif" font-size="20" fill="#504A57">Elevation: 2,150 MASL · Harvest: Winter</text>
        <text x="64" y="304" font-family="Arial, sans-serif" font-size="20" fill="#504A57">Brew Ratio: 1:16 · Water 93°C · Pour Over</text>
        <rect x="64" y="380" width="772" height="14" fill="#DDD3C5"/>
        <rect x="64" y="380" width="560" height="14" fill="#C96A49"/>
        <text x="64" y="438" font-family="monospace" font-size="16" fill="#1D1B22">ACIDITY 08 · BODY 06 · SWEETNESS 09</text>
        <text x="64" y="510" font-family="Arial, sans-serif" font-size="17" letter-spacing="4" fill="#7A727F">KUROROASTERS.CO</text>
      </svg>
    `),
    accentUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
        <rect width="600" height="900" fill="#C96A49"/>
        <text x="300" y="450" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="70" letter-spacing="18" fill="#1D1B22" transform="rotate(-90 300 450)">KURO ROASTERS</text>
      </svg>
    `),
  },
  {
    id: 'swiss-verve',
    name: 'Verve Exhibition',
    subtitle: 'Swiss modernist · Vermilion & Cream',
    palette: ['#D94A38', '#F6F2EA', '#16161A'],
    defaultFill: '#F6F2EA',
    frontUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
        <rect width="800" height="1000" fill="#F6F2EA"/>
        <rect x="52" y="52" width="696" height="440" fill="#D94A38"/>
        <circle cx="520" cy="272" r="175" fill="#16161A"/>
        <circle cx="320" cy="360" r="120" fill="#F6F2EA"/>
        <text x="52" y="618" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="112" letter-spacing="-3" fill="#16161A">VERVE 26</text>
        <line x1="52" y1="654" x2="748" y2="654" stroke="#16161A" stroke-width="5"/>
        <text x="52" y="724" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="30" fill="#16161A">CONTEMPORARY FORM &amp; TYPE</text>
        <text x="52" y="772" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#4E4C52">KUNSTHALLE ZURICH · OCT 14 — DEC 20</text>
        <text x="52" y="920" font-family="monospace" font-size="22" fill="#D94A38">ARCHIVE SERIES NO. 08</text>
        <text x="748" y="920" text-anchor="end" font-family="monospace" font-size="22" fill="#16161A">10:00 — 19:00</text>
      </svg>
    `),
    backUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
        <rect width="800" height="1000" fill="#16161A"/>
        <circle cx="400" cy="380" r="240" fill="#D94A38"/>
        <rect x="160" y="380" width="480" height="240" fill="#F6F2EA"/>
        <text x="400" y="756" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="64" letter-spacing="8" fill="#F6F2EA">ZURICH</text>
        <text x="400" y="814" text-anchor="middle" font-family="monospace" font-size="22" letter-spacing="4" fill="#D94A38">INTERNATIONAL DESIGN SYMPOSIUM</text>
      </svg>
    `),
    accentUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
        <rect width="600" height="900" fill="#16161A"/>
        <rect x="0" y="0" width="600" height="160" fill="#D94A38"/>
        <text x="300" y="540" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="66" letter-spacing="10" fill="#F6F2EA" transform="rotate(-90 300 540)">VERVE 26</text>
      </svg>
    `),
  },
  {
    id: 'lumen-botanical',
    name: 'Lumen Apothecary',
    subtitle: 'Skincare & oil · Sage & Alabaster',
    palette: ['#5A6D59', '#F6F3EB', '#262E26'],
    defaultFill: '#F6F3EB',
    frontUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
        <rect width="800" height="800" fill="#F6F3EB"/>
        <rect x="46" y="46" width="708" height="708" fill="none" stroke="#5A6D59" stroke-width="3"/>
        <text x="400" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="8" fill="#5A6D59">BOTANICAL ELIXIR NO. 03</text>
        <text x="400" y="340" text-anchor="middle" font-family="Georgia, serif" font-size="96" letter-spacing="6" fill="#262E26">LUMEN</text>
        <path d="M310 420 Q400 370 490 420 Q400 470 310 420 Z" fill="#5A6D59" opacity="0.88"/>
        <line x1="250" y1="520" x2="550" y2="520" stroke="#262E26" stroke-opacity="0.25" stroke-width="2"/>
        <text x="400" y="588" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#262E26">Neroli &amp; Cold-Pressed Rosehip</text>
        <text x="400" y="646" text-anchor="middle" font-family="monospace" font-size="20" letter-spacing="4" fill="#5A6D59">30 ML / 1.0 FL OZ</text>
      </svg>
    `),
    backUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
        <rect width="800" height="800" fill="#5A6D59"/>
        <rect x="52" y="52" width="696" height="696" fill="none" stroke="#F6F3EB" stroke-opacity="0.4" stroke-width="2"/>
        <text x="400" y="210" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#F6F3EB">Daily Ritual</text>
        <text x="400" y="310" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#E8ECE6">Warm three drops between palms</text>
        <text x="400" y="352" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="#E8ECE6">and press gently onto damp skin.</text>
        <circle cx="400" cy="510" r="56" fill="none" stroke="#F6F3EB" stroke-width="2"/>
        <text x="400" y="518" text-anchor="middle" font-family="monospace" font-size="18" fill="#F6F3EB">100% RAW</text>
        <text x="400" y="660" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="6" fill="#F6F3EB">LUMENBOTANICALS.COM</text>
      </svg>
    `),
    accentUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
        <rect width="600" height="900" fill="#262E26"/>
        <text x="300" y="450" text-anchor="middle" font-family="Georgia, serif" font-size="68" letter-spacing="14" fill="#F6F3EB" transform="rotate(-90 300 450)">LUMEN</text>
      </svg>
    `),
  },
  {
    id: 'nocturne-editorial',
    name: 'Nocturne Studio',
    subtitle: 'Digital & editorial · Indigo & Gold',
    palette: ['#1F2438', '#E9D3A0', '#9683AD'],
    defaultFill: '#1F2438',
    frontUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760" width="1200" height="760">
        <rect width="1200" height="760" fill="#1F2438"/>
        <rect x="64" y="56" width="1072" height="648" rx="14" fill="#272D45" stroke="#9683AD" stroke-opacity="0.35" stroke-width="2"/>
        <text x="120" y="132" font-family="Georgia, serif" font-size="30" fill="#E9D3A0">Nocturne</text>
        <text x="1080" y="130" text-anchor="end" font-family="Arial, sans-serif" font-size="18" letter-spacing="4" fill="#B9AECB">INDEX · ARCHIVE · JOURNAL</text>
        <line x1="120" y1="164" x2="1080" y2="164" stroke="#9683AD" stroke-opacity="0.3"/>
        <text x="120" y="320" font-family="Georgia, serif" font-size="76" fill="#FBF6E9">Architecture of</text>
        <text x="120" y="408" font-family="Georgia, serif" font-size="76" fill="#E9D3A0">Quiet Spaces</text>
        <text x="120" y="482" font-family="Arial, sans-serif" font-size="24" fill="#C7BDD6">Monograph Vol. 12 — Light, Timber &amp; Acoustic Form</text>
        <rect x="120" y="544" width="228" height="62" rx="8" fill="#E9D3A0"/>
        <text x="234" y="582" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="20" fill="#1F2438">Explore Edition</text>
        <rect x="760" y="218" width="320" height="404" rx="10" fill="#373D5C"/>
        <circle cx="920" cy="390" r="108" fill="#E9D3A0" opacity="0.9"/>
        <path d="M760 520 L1080 420 L1080 622 L760 622 Z" fill="#1F2438" opacity="0.72"/>
      </svg>
    `),
    backUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1000" width="600" height="1000">
        <rect width="600" height="1000" fill="#1F2438"/>
        <text x="56" y="110" font-family="Georgia, serif" font-size="34" fill="#E9D3A0">Nocturne</text>
        <rect x="56" y="168" width="488" height="360" rx="16" fill="#323956"/>
        <circle cx="300" cy="348" r="110" fill="#E9D3A0"/>
        <path d="M56 440 L544 370 L544 528 L56 528 Z" fill="#1F2438" opacity="0.7"/>
        <text x="56" y="616" font-family="Georgia, serif" font-size="52" fill="#FBF6E9">Quiet Spaces</text>
        <text x="56" y="676" font-family="Arial, sans-serif" font-size="24" fill="#C7BDD6">Issue 12 · Autumn Monograph</text>
        <rect x="56" y="760" width="488" height="72" rx="12" fill="#E9D3A0"/>
        <text x="300" y="805" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="24" fill="#1F2438">Read Feature</text>
      </svg>
    `),
    accentUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
        <rect width="600" height="900" fill="#272D45"/>
        <text x="300" y="450" text-anchor="middle" font-family="Georgia, serif" font-size="58" letter-spacing="10" fill="#E9D3A0" transform="rotate(-90 300 450)">NOCTURNE VOL. 12</text>
      </svg>
    `),
  },
];
