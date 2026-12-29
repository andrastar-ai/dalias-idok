// A gitáros változat főszereplője: banánmintás kalap, gitár, mikrofon. Rajz, nem fénykép.
const BANAN = 'M-29-9C-24 13 14 20 31-5c2-3 1-7-3-6-2 0-4 2-6 4C10 2-9-1-19-15c-2-3-8-2-10 1-1 2 0 3 0 5z';
const banan = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="${BANAN}" fill="#ffd22e" stroke="#1d0a15" stroke-width="3" stroke-linejoin="round"/><path d="M-20-6C-10 9 10 11 23-1" fill="none" stroke="#c98a00" stroke-width="2.5" stroke-linecap="round"/><path d="M-29-11l-3-9 7-1 3 8zM26-7l6-7 4 4-4 7z" fill="#1d0a15"/></g>`;
// rejtett apróság: 10–15 másodpercenként egy párban korsó sörök úsznak fel a háttérben
const korso = '<path d="M22-14h10c10 0 13 7 13 16s-3 17-13 17H22v-8h8c5 0 6-4 6-9s-1-8-6-8h-8z" fill="#fff1e6" opacity=".9"/><path d="M-24-24h48l-4 54c0 4-3 6-7 6h-26c-4 0-7-2-7-6z" fill="#f5a91e"/><path d="M8-24h16l-4 54c0 4-3 6-7 6H4c6-18 8-38 4-60z" fill="#d9820f"/><path d="M-13-8l2 34M0-8v34M13-8l-2 34" stroke="#ffd873" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M-28-24c-6-8 0-17 8-15 2-9 15-11 20-4 6-6 18-4 19 4 9-2 14 7 9 15-2 4-7 4-10 2-1 7-1 13-6 13s-4-8-6-12c-10 3-24 3-34-3z" fill="#fffaf2"/>';
const gitaros = `<svg class="huszar" viewBox="0 0 640 600" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Mosolygó zenész banánmintás kalapban, gitárral és mikrofonnal">
<defs>
<linearGradient id="g-shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3bd78"/><stop offset="1" stop-color="#a39d57"/></linearGradient>
<linearGradient id="g-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3a743"/><stop offset="1" stop-color="#cf6f1f"/></linearGradient>
<linearGradient id="g-mic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f0f2"/><stop offset="1" stop-color="#8d8189"/></linearGradient>
<clipPath id="g-face"><path d="M219 214h202c9 54 9 106-3 142-13 42-50 68-98 68s-85-26-98-68c-12-36-12-88-3-142z"/></clipPath>
<clipPath id="g-crown"><path d="M221 204c-3-50 2-96 20-114 36-20 122-20 158 0 18 18 23 64 20 114z"/></clipPath>
<clipPath id="g-brim"><path d="M219 184c-22 16-40 42-47 68-3 12 7 17 17 11 58-32 204-32 262 0 10 6 20 1 17-11-7-26-25-52-47-68-54 18-148 18-202 0z"/></clipPath>
<clipPath id="g-body"><path d="M24 600c4-96 52-150 200-180h192c148 30 196 84 200 180z"/></clipPath>
</defs>
<g transform="translate(320 286)"><circle r="268" fill="#1d0a15"/><g class="hz-v">${grooves(120, 256, 22)}<path d="M0 0L-150-222A268 268 0 0 1-70-259zM0 0L262-58A268 268 0 0 1 268 14z" fill="#fff1e6" opacity=".12"/></g></g>
<g class="gt-b">${[[92, 1, -9, 4], [556, 1.05, 9, 4.7], [66, 1.05, 8, 15], [534, .95, -8, 15.8]].map(([x, z, r, t]) => `<g style="--bx:${x}px;--bz:${z};--br:${r}deg;animation-delay:${t}s"><g class="bob">${korso}</g></g>`).join('')}</g>
<!-- ing -->
<path d="M24 600c4-96 52-150 200-180h192c148 30 196 84 200 180z" fill="url(#g-shirt)"/>
<g clip-path="url(#g-body)"><path d="M420 418c150 30 200 88 200 190H480c14-84-12-150-60-190z" fill="#87823f"/><path d="M118 600c2-46 12-78 30-104M522 600c-2-46-12-78-30-104" fill="none" stroke="#7d7838" stroke-width="5" stroke-linecap="round"/></g>
<!-- nyak, nyakkivágás -->
<path d="M246 372h148v56c0 44-34 84-74 84s-74-40-74-84z" fill="#d8825f"/><path d="M300 420c30 6 70-6 94-30v38c0 44-34 84-74 84-8 0-14-1-20-4 26-20 26-60 0-88z" fill="#c06f50"/>
<path d="M240 418c2 54 36 98 80 98s78-44 80-98" fill="none" stroke="#8f8a47" stroke-width="13" stroke-linecap="round"/>
<path d="M306 514h30v90h-30z" fill="#b3ad66" stroke="#8f8a47" stroke-width="3"/><g fill="#2a2420" stroke="#5c564a" stroke-width="2"><circle cx="321" cy="532" r="6"/><circle cx="321" cy="566" r="6"/></g>
<!-- fej -->
<g transform="translate(-26 -35) scale(1.08)"><g class="hz-h gt-h">
<path d="M221 270c-22-10-32 8-28 32 4 22 16 36 32 32zM419 270c22-10 32 8 28 32-4 22-16 36-32 32z" fill="#d8825f"/><path d="M211 288c-6 6-4 22 6 28M429 288c6 6 4 22-6 28" fill="none" stroke="#b5654a" stroke-width="4" stroke-linecap="round"/>
<path d="M219 214h202c9 54 9 106-3 142-13 42-50 68-98 68s-85-26-98-68c-12-36-12-88-3-142z" fill="#f19d78"/>
<g clip-path="url(#g-face)"><path d="M380 200h50v230H290c60-20 96-90 90-230z" fill="#dc8260"/><path d="M214 210h212v58c-60-24-152-24-212 0z" fill="#b85c42" opacity=".5"/>
<path d="M226 340c10 14 20 6 30-4 30-14 98-14 128 0 10 10 20 18 30 4l-4 90H230z" fill="#a58d86" opacity=".3"/>
<ellipse cx="252" cy="318" rx="24" ry="18" fill="#e4614a" opacity=".55"/><ellipse cx="390" cy="318" rx="24" ry="18" fill="#cf4f3b" opacity=".5"/></g>
<path d="M246 266c14-10 34-10 46-2M394 266c-14-10-34-10-46-2" fill="none" stroke="#8a6a5c" stroke-width="9" stroke-linecap="round"/>
<path d="M254 291c10-12 28-12 38 0M348 291c10-12 28-12 38 0" fill="none" stroke="#3b1a12" stroke-width="7" stroke-linecap="round"/>
<path d="M240 286l-10-6M240 296l-12 1M400 286l10-6M400 296l12 1" stroke="#b5654a" stroke-width="3.5" stroke-linecap="round"/>
<path d="M308 274c-3 20-25 34-23 50 2 14 18 13 25 9 6 5 14 5 20 0 7 4 23 5 25-9 2-16-20-30-23-50z" fill="#dc7d5c"/><path d="M293 330c-7-4-7-15-2-21M347 330c7-4 7-15 2-21" fill="none" stroke="#b5654a" stroke-width="3.5" stroke-linecap="round"/>
<path d="M268 326c-12 8-18 18-18 30M372 326c12 8 18 18 18 30" fill="none" stroke="#b5654a" stroke-width="4" stroke-linecap="round"/>
<g class="gt-m"><path d="M264 350c34 10 78 10 112 0-2 34-26 50-56 50s-54-16-56-50z" fill="#7a1a1c"/><path d="M267 352c33 9 73 9 106 0-1 6-2 10-4 14-30 7-68 7-98 0-2-4-3-8-4-14z" fill="#fff8f0"/><path d="M290 390c14-12 46-12 60 0-16 12-44 12-60 0z" fill="#e2675a"/></g>
<path d="M262 398c14 20 34 28 58 28s44-8 58-28" fill="none" stroke="#c9694c" stroke-width="3.5" stroke-linecap="round" opacity=".6"/><path d="M306 411c8 4 20 4 28 0" fill="none" stroke="#b5654a" stroke-width="4" stroke-linecap="round"/>
<!-- kalap -->
<path d="M221 204c-3-50 2-96 20-114 36-20 122-20 158 0 18 18 23 64 20 114z" fill="#fdfaf6"/>
<g clip-path="url(#g-crown)"><path d="M372 60h60v160h-74c22-46 28-110 14-160z" fill="#d9d3dc"/>${banan(306, 108, -6, 1.1)}${banan(248, 140, 58, .95)}${banan(330, 158, 84, .9)}${banan(384, 122, -58, 1)}${banan(276, 176, -24, .8)}${banan(414, 168, 74, .8)}</g>
<path d="M219 184c-22 16-40 42-47 68-3 12 7 17 17 11 58-32 204-32 262 0 10 6 20 1 17-11-7-26-25-52-47-68-54 18-148 18-202 0z" fill="#fdfaf6"/>
<g clip-path="url(#g-brim)"><path d="M402 170h90v110h-52c-4-42-18-78-38-110z" fill="#d9d3dc"/>${banan(214, 226, -42, 1)}${banan(272, 220, 70, .95)}${banan(326, 218, -14, 1)}${banan(384, 220, 78, .9)}${banan(434, 230, 28, 1)}</g>
<path d="M219 184c54 18 148 18 202 0M196 236c66-26 182-26 248 0" fill="none" stroke="#c9c1cc" stroke-width="3"/>
</g></g>
<!-- gitár -->
<g class="gt-g"><g transform="translate(212 540) rotate(-19)">
<path d="M150-12h206v24H150z" fill="#4a1f18"/><path d="M350-17h58c8 0 10 6 10 17s-2 17-10 17h-58z" fill="#2a0e1e"/><g fill="#ffc53a"><circle cx="366" cy="-22" r="6"/><circle cx="384" cy="-22" r="6"/><circle cx="402" cy="-22" r="6"/><circle cx="366" cy="22" r="6"/><circle cx="384" cy="22" r="6"/><circle cx="402" cy="22" r="6"/></g><path d="M184-12v24M212-12v24M240-12v24M268-12v24M296-12v24M324-12v24" stroke="#d9b98a" stroke-width="2.5"/>
<path d="M-92 0c0-56 44-92 88-88 32 3 42 24 66 24 26 0 38-12 62-10 32 3 50 34 50 74s-18 71-50 74c-24 2-36-10-62-10-24 0-34 21-66 24-44 4-88-32-88-88z" fill="url(#g-wood)" stroke="#7a3512" stroke-width="7"/>
<path d="M60 40c40-6 70 16 106 0-6 22-20 33-42 35-24 2-36-10-62-10-24 0-34 21-66 24-30 3-58-12-74-38 50 24 98-4 138-11z" fill="#a84f14" opacity=".55"/>
<circle cx="96" cy="0" r="33" fill="#7a3512"/><circle cx="96" cy="0" r="27" fill="#1d0a15"/><path d="M-22-24h14v48h-14z" fill="#4a1f18"/><path d="M100 34c18-2 34 2 44 10-8 14-26 18-40 10z" fill="#2a0e1e"/>
<g class="gt-w" stroke="#fff1e6" stroke-width="1.8">${[-8, -4.8, -1.6, 1.6, 4.8, 8].map(y => `<path d="M-15 ${y}H352"/>`).join('')}</g>
</g>
<!-- fogó kéz -->
<path d="M560 604c14-52-2-92-46-122l-34 26c26 24 32 54 22 96z" fill="#de8a66"/><path d="M604 604c2-70-30-122-70-140l-46 50c24 20 34 52 30 90z" fill="#8f8a47"/>
<path d="M452 474c-8 14 0 30 16 32 20 4 42-4 48-22 4-14-4-24-16-28z" fill="#de8a66"/><g fill="none" stroke="#f19d78" stroke-width="15" stroke-linecap="round"><path d="M456 474l-8-26M472 469l-8-27M488 463l-8-27M503 458l-7-24"/></g><g fill="none" stroke="#b5654a" stroke-width="2.5" stroke-linecap="round"><path d="M465 470l-7-20M481 465l-7-20M496 460l-7-19"/></g>
</g>
<!-- pengető kar -->
<g class="gt-s"><path d="M34 604c-4-40 16-78 50-86 60-6 116-10 168-22l12 38c-60 24-104 32-150 44-14 6-20 14-20 26z" fill="#f19d78"/><path d="M14 604c-2-72 22-128 74-152l64 66c-36 14-50 40-48 86z" fill="#b3ad66"/><path d="M104 604c-2-46 12-72 48-86" fill="none" stroke="#8f8a47" stroke-width="7" stroke-linecap="round"/>
<path d="M240 492c18-10 44-10 58 2 12 10 10 28-4 34-18 10-42 12-56 0-10-10-10-28 2-36z" fill="#f19d78"/><g fill="none" stroke="#f19d78" stroke-width="14" stroke-linecap="round"><path d="M290 500l20 14M286 514l18 12M276 524l14 10"/></g><path d="M296 512l10 7M288 523l9 6" stroke="#b5654a" stroke-width="2.5" stroke-linecap="round"/><path d="M304 512l22 4-12 18z" fill="#ffc53a"/></g>
<!-- mikrofon -->
<g class="gt-c"><path d="M66 604L118 470" stroke="#2a0e1e" stroke-width="11" stroke-linecap="round"/><path d="M112 482l58-34" stroke="#2a0e1e" stroke-width="9" stroke-linecap="round"/><circle cx="116" cy="478" r="11" fill="#ffc53a"/>
<g transform="translate(212 420) rotate(-30)"><path d="M-68-10l58-7v34l-58-7z" fill="#2a0e1e"/><path d="M-14-20h12v40h-12z" fill="#ffc53a"/><circle cx="16" cy="0" r="27" fill="url(#g-mic)" stroke="#5a4a54" stroke-width="3"/><path d="M-6-14c14 8 30 8 44 0M-10 0c18 6 34 6 52 0M-6 14c14-6 30-6 44 0M4-24c-6 16-6 32 0 48M16-27v54M28-24c6 16 6 32 0 48" fill="none" stroke="#6f626b" stroke-width="2"/></g></g>
<g class="gt-n" fill="#fff1e6"><path d="${NOTE[1]}"/><path d="${NOTE[0]}" fill="#ffc53a"/><path d="${NOTE[1]}" fill="#ffc53a"/></g>
</svg>`;
