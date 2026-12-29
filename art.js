// Rajzok: a huszár-DJ, a lemez, a bajszos figurák.
const STACHE = [
  'M0 2C-6-7-18-5-22 2c-3 5-9 5-13 1 2 11 24 14 35 4 11 10 33 7 35-4-4 4-10 4-13-1C18-5 6-7 0 2z',
  'M0 0C-8-8-20-4-26 6c-1 3 1 5 4 4C-14 6-7 8 0 6c7 2 14 0 22 4 3 1 5-1 4-4C20-4 8-8 0 0z',
  'M0-1C-7-7-17-6-20 1c-2 5-6 6-10 4 4 7 21 8 30 1 9 7 26 6 30-1-4 2-8 1-10-4C17-6 7-7 0-1z',
  'M0-2c-9-5-24-3-25 6 0 6 14 8 25 2 11 6 25 4 25-2C24-5 9-7 0-2z',
  'M0 1C-5-5-15-5-21 0c-5 4-11 1-12-5-5 8 1 16 11 14 9-1 16-2 22-2s13 1 22 2c10 2 16-6 11-14-1 6-7 9-12 5C15-5 5-5 0 1z'
];
const avatar = (i, size = 40) => `<svg class="av" width="${size}" height="${size}" viewBox="-40 -40 80 80" aria-hidden="true"><circle r="39" fill="var(--p${i % 10})"/><circle cx="-13" cy="-10" r="5" fill="#fff1e6"/><circle cx="13" cy="-10" r="5" fill="#fff1e6"/><path transform="translate(0 12) scale(.92)" d="${STACHE[i % 5]}" fill="#fff1e6"/></svg>`;

const grooves = (r0, r1, n) => Array.from({ length: n }, (_, i) => `<circle r="${(r0 + (r1 - r0) * i / (n - 1)).toFixed(1)}" fill="none" stroke="#5a3a4c" stroke-width="${i % 4 ? .7 : 1.8}" opacity=".75"/>`).join('');

const vinyl = `<svg class="vinyl" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="99" fill="#1d0a15"/>${grooves(44, 94, 15)}
<path d="M0 0L-52-82A97 97 0 0 1-22-94.500zM0 0L52 82A97 97 0 0 1 22 94.500z" fill="#fff1e6" opacity=".13"/><circle r="39" fill="#ffc53a"/><circle r="35" fill="none" stroke="#c9211e" stroke-width="1.500"/></svg>`;

const huszar = `<svg class="huszar" viewBox="0 0 640 600" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Bajszos huszár fejhallgatóval, lemezjátszó mögött">
<defs>
<linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2757b8"/><stop offset="1" stop-color="#173a86"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd768"/><stop offset="1" stop-color="#f2a71b"/></linearGradient>
<linearGradient id="deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1b36"/><stop offset="1" stop-color="#2a0e1e"/></linearGradient>
<clipPath id="shako"><path d="M218 84h204l-16 128H234z"/></clipPath>
<clipPath id="face"><path d="M228 200h184v98c0 66-40 108-92 108s-92-42-92-108z"/></clipPath>
<clipPath id="coatc"><path d="M66 600c0-120 60-172 170-188h168c110 16 170 68 170 188z"/></clipPath>
</defs>
<g transform="translate(320 286)"><circle r="268" fill="#1d0a15"/><g class="hz-v">${grooves(120, 256, 22)}<path d="M0 0L-150-222A268 268 0 0 1-70-259zM0 0L262-58A268 268 0 0 1 268 14z" fill="#fff1e6" opacity=".12"/></g></g>
<!-- dolmány -->
<path d="M66 600c0-120 60-172 170-188h168c110 16 170 68 170 188z" fill="url(#coat)"/>
<g clip-path="url(#coatc)"><path d="M404 412c110 16 170 68 170 188H470c10-80-16-150-66-188z" fill="#102b68"/>
<g fill="none" stroke="url(#gold)" stroke-width="9" stroke-linecap="round">${[446, 484, 522].map(y => `<path d="M320 ${y}H${214 - (y - 446) / 3}c-22 0-22-24-4-24s16 24 0 24M320 ${y}h${106 + (y - 446) / 3}c22 0 22-24 4-24s-16 24 0 24"/>`).join('')}</g>
<g fill="#ffd768" stroke="#a86a00" stroke-width="2">${[446, 484, 522].map(y => `<circle cx="320" cy="${y}" r="10"/>`).join('')}</g></g>
<!-- gallér, nyak -->
<path d="M268 370h104v52H268z" fill="#e59a72"/><path d="M250 404c40 22 100 22 140 0l10 30c-46 26-114 26-160 0z" fill="#c9211e" stroke="#ffc53a" stroke-width="6"/>
<g class="hz-h"><!-- toll -->
<g class="hz-p"><path d="M320 92c-34-24-40-66-8-92 6 12 14 14 24 10-2 12 4 18 14 18-6 10-2 18 6 22-10 6-10 14-6 22-12 0-18 8-30 20z" fill="#fff1e6"/><path d="M320 92c-10-26-8-52 6-70" fill="none" stroke="#e5c3b0" stroke-width="4" stroke-linecap="round"/></g>
<!-- arc -->
<path d="M228 200h184v98c0 66-40 108-92 108s-92-42-92-108z" fill="#ffc19c"/>
<g clip-path="url(#face)"><path d="M412 190v110c0 70-44 112-100 108 48-30 62-100 58-218z" fill="#f2a27c"/><path d="M224 196h32c4 40-2 74-16 96h-16zM416 196h-32c-4 40 2 74 16 96h16z" fill="#3b1a12"/></g>
<circle cx="262" cy="312" r="19" fill="#f47a63" opacity=".6"/><circle cx="380" cy="312" r="19" fill="#ee6c55" opacity=".6"/>
<path d="M254 246c10-14 34-16 46-4M386 246c-10-14-34-16-46-4" fill="none" stroke="#3b1a12" stroke-width="10" stroke-linecap="round"/>
<path d="M262 276c8-13 26-13 34 0M344 276c8-13 26-13 34 0" fill="none" stroke="#3b1a12" stroke-width="7" stroke-linecap="round"/>
<path d="M320 262c-6 24-20 40-14 50 6 8 22 8 28 0 6-10-8-26-14-50z" fill="#ee9670"/>
<path d="M296 350c12 22 36 22 48 0z" fill="#8c1c1c"/><path d="M302 352h36l-5 8h-26z" fill="#fff1e6"/>
<path d="M320 326c-20-24-60-16-78 8-14 18-36 16-46-4-4 42 74 62 124 20 50 42 128 22 124-20-10 20-32 22-46 4-18-24-58-32-78-8z" fill="#3b1a12"/><path d="M314 334c-20-14-46-10-62 8M326 334c20-14 46-10 62 8" fill="none" stroke="#6d3a26" stroke-width="4" stroke-linecap="round"/>
<!-- fejhallgató -->
<path d="M212 262C196 150 230 120 250 106M428 262c16-112-18-142-38-156" fill="none" stroke="#2a0e1e" stroke-width="17"/>
<g><rect x="184" y="226" width="50" height="92" rx="22" fill="#ffc53a"/><rect x="184" y="226" width="20" height="92" rx="10" fill="#fff1e6" opacity=".45"/><rect x="224" y="234" width="16" height="76" rx="8" fill="#2a0e1e"/>
<rect x="406" y="226" width="50" height="92" rx="22" fill="#f2a71b"/><rect x="400" y="234" width="16" height="76" rx="8" fill="#2a0e1e"/></g>
<!-- csákó -->
<path d="M218 84h204l-16 128H234z" fill="#c9211e"/><g clip-path="url(#shako)"><path d="M366 80h60v140h-70z" fill="#96120f"/><path d="M218 84h204v20H218z" fill="url(#gold)"/><path d="M222 190h196v24H222z" fill="url(#gold)"/>
<path d="M222 104c30 60 166 60 196 0" fill="none" stroke="#ffd768" stroke-width="7"/></g>
<circle cx="320" cy="146" r="26" fill="#2f8f4e"/><circle cx="320" cy="146" r="18" fill="#fff1e6"/><circle cx="320" cy="146" r="10" fill="#c9211e"/>
<path d="M226 208c50-14 138-14 188 0 4 16-6 24-14 24-44-12-116-12-160 0-8 0-18-8-14-24z" fill="#2a0e1e"/><path d="M240 214c44-10 116-10 160 0" stroke="#7a4a62" stroke-width="4" fill="none" stroke-linecap="round"/>
</g>
<!-- lemezjátszó -->
<path d="M20 536h600l20 64H0z" fill="url(#deck)"/><path d="M20 536h600l2 8H18z" fill="#7a3a5a"/>
<ellipse cx="320" cy="552" rx="176" ry="24" fill="#12050c"/><ellipse cx="320" cy="548" rx="168" ry="21" fill="#1d0a15"/><ellipse cx="320" cy="548" rx="120" ry="14" fill="none" stroke="#5a3a4c" stroke-width="2"/><ellipse cx="320" cy="548" rx="58" ry="8" fill="#ffc53a"/>
<circle cx="560" cy="562" r="14" fill="#ffc53a"/><circle cx="600" cy="566" r="9" fill="#fff1e6"/><path d="M560 562L470 546" stroke="#fff1e6" stroke-width="6" stroke-linecap="round"/>
<!-- kesztyűk -->
<g class="hz-l"><path d="M96 520c4-26 32-38 58-30 26 6 48 20 64 40 6 10-2 18-12 16l-30-8c4 12-8 18-16 12l-10-6c-26 10-58 2-54-24z" fill="#fff1e6"/><path d="M150 512l40 20M138 524l28 18" stroke="#e5c3b0" stroke-width="4" stroke-linecap="round"/><path d="M80 500c20-22 50-26 74-12l-10 28c-20-8-40-4-54 10z" fill="url(#gold)"/></g>
<g class="hz-r"><path d="M484 506c-6-24-32-34-54-24-20 8-34 24-42 44-2 10 6 14 14 10l22-14c0 12 10 16 18 8 24 6 46-4 42-24z" fill="#fff1e6"/><path d="M440 500l-26 24" stroke="#e5c3b0" stroke-width="4" stroke-linecap="round"/><path d="M506 500c-14-24-44-32-70-20l8 28c20-6 40 0 50 14z" fill="url(#gold)"/></g>
</svg>`;

const NOTE = ['M9 3v12.500a3.500 3 0 1 1-2-2.700V3zM9 3c1 4 6 4 5 9-1-3-3-3-5-4z', 'M6 5l12-2.500v13a3.200 2.800 0 1 1-2-2.600V7L8 8.700v9a3.200 2.800 0 1 1-2-2.600z'];
const notes = `<span class="notes" aria-hidden="true">${[0, 1, 0, 1].map((n, i) => `<svg class="n${i}" viewBox="0 0 24 24"><path d="${NOTE[n]}"/></svg>`).join('')}</span>`;

const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15L20 12z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.500h4.500v15H6zM13.500 4.500H18v15h-4.500z"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  log: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l1.500 1.500L8 5M4 12.500L5.500 14 8 11.500M4 19l1.500 1.500L8 18M12 6.500h8M12 13h8M12 19.500h8" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>'
};
