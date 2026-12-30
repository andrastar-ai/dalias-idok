// Játékosfigurák: hat férfi és hat női karakter, három hangulattal (alap, 'ok', 'jaj').
const LOOKS = 6;
const FIG = (() => {
  const B = ['#ffd6ba', '#f3b78f', '#e0986b', '#ffcfae', '#b9744a', '#f6c3a0'], dark = '#2b1712', brown = '#6b3a1e', gold = '#e9b44c', red = '#b5432a', grey = '#cfc8cc', black = '#1c1216';
  const h = (d, c) => `<path d="${d}" fill="${c}"/>`, dots = (L, c, r) => L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const glasses = '<g fill="#ffffff40" stroke="#1c1216" stroke-width="1.8"><circle cx="-7.5" cy="1" r="6"/><circle cx="7.5" cy="1" r="6"/><path d="M-1.5 0h3" fill="none"/></g>';
  const phones = '<path d="M-20 2C-22-28 22-28 20 2" fill="none" stroke="#1c1216" stroke-width="4"/><rect x="-24" y="-4" width="8" height="14" rx="4" fill="#ffc53a"/><rect x="16" y="-4" width="8" height="14" rx="4" fill="#ffc53a"/>';
  // [haj hátul, haj elöl, kiegészítő, póló, bőr]
  return {
    m: [
      ['', h('M-18-3C-21-24 2-27 14-20c7 4 5 12 4 17-3-6-6-9-9-10-9 3-20 2-24 0-2 3-3 6-3 10z', brown), '', '#fff1e6', B[0]],
      ['', '', h('M0 8c-4-4-11-3-13 1-1 3-4 3-6 1 1 5 13 7 19 2 6 5 18 3 19-2-2 2-5 2-6-1C11 5 4 4 0 8z', dark), '#ffc53a', B[1]],
      ['', h('M-18-2C-22-26 22-27 18-2c-2-6-5-10-8-11-6 2-14 2-20 0-3 1-6 5-8 11z', red) + h('M-18 0c0 26 10 26 18 26S18 26 18 0c-2 8-6 9-9 8-5-3-13-3-18 0-3 1-7 0-9-8z', red), '', '#2757b8', B[3]],
      ['', dots([[-15, -9], [-10, -16], [-3, -20], [5, -20], [12, -15], [16, -8], [0, -14], [-8, -11], [8, -11]], black, 6.5), '', '#c9211e', B[4]],
      ['', h('M-18-6C-19-26 19-26 18-6z', '#c9211e') + h('M-19-8H24c4 0 4 5 0 5H-19z', '#96120f') + '<circle cy="-21" r="2.5" fill="#ffc53a"/>', h('M-9 8c3-3 6-3 9 0 3-3 6-3 9 0-3 3-6 3-9 1-3 2-6 2-9-1z', brown), '#fff1e6', B[5]],
      ['', h('M-19 2c-4-14 1-20 4-19-2 5-1 9-1 12zM19 2c4-14-1-20-4-19 2 5 1 9 1 12zM-14-14C-8-22 8-22 14-14 5-17-5-17-14-14z', grey), glasses, '#2f8f4e', B[0]]
    ],
    f: [
      [h('M-20-2C-24-30 24-30 20-2c1 12 4 22 6 30H-26c2-8 5-18 6-30z', brown), h('M-18 0C-20-26 20-26 18 0c-3-8-8-12-14-14-5 5-13 7-17 8-2 1-4 3-5 6z', brown), '', '#ffc53a', B[0]],
      [`<circle cy="-24" r="9" fill="${black}"/>`, h('M-18-1C-21-25 21-25 18-1c-3-9-10-13-18-13S-15-10-18-1z', black), '<circle cx="-19" cy="11" r="2.8" fill="#ffc53a"/><circle cx="19" cy="11" r="2.8" fill="#ffc53a"/>', '#fff1e6', B[2]],
      [h('M-22-2C-24-28 24-28 22-2v16c-3 5-9 5-11 1h-22c-2 4-8 4-11-1z', red), h('M-18 0c-3-25 39-25 36 0-2-5-3-7-5-8-9 2-17 2-26 0-2 1-3 3-5 8z', red), '', '#2757b8', B[3]],
      [dots([[-19, -8], [-21, 2], [-20, 12], [19, -8], [21, 2], [20, 12], [-13, -18], [-4, -23], [6, -23], [14, -17]], dark, 9), dots([[-12, -13], [-4, -16], [4, -16], [12, -13]], dark, 6), '', '#c9211e', B[4]],
      [h('M14-14C32-20 34 4 26 18c-2-8-4-14-10-18z', gold), h('M-18-1C-21-26 21-26 18-1c-3-8-9-12-15-12-4 4-11 6-15 7z', gold), phones, '#c2417c', B[5]],
      ['', h('M-20 4C-26-28 26-28 20 4c-2-4-3-9-5-12-9 1-21 0-29-3-3 4-4 10-6 15z', grey), glasses, '#7a4bb0', B[0]]
    ]
  };
})();
const looks = p => { const s = p.sx === 'f' ? 'f' : 'm', k = Math.abs(Math.trunc(Number(p.lk ?? p.c) || 0)) % LOOKS; return [s, k]; };
const avatar = (p, size = 40, mood = '', top = '') => {
  const [s, k] = looks(p), [back, front, extra, shirt, skin] = FIG[s][k], c = Math.abs(Math.trunc(Number(p.c) || 0)) % 10, f = s === 'f';
  const mouth = mood === 'ok' ? '<path d="M-7 9c4 2 10 2 14 0 0 7-4 9-7 9s-7-2-7-9z" fill="#7a1a1c"/><path d="M-6.5 9.500c4 1.5 9 1.5 13 0l-1 3c-3 1-8 1-11 0z" fill="#fff"/>'
    : mood === 'jaj' ? '<ellipse cy="13" rx="3.5" ry="4" fill="#7a1a1c"/>' : `<path d="M-6 11c3 4 9 4 12 0" fill="none" stroke="${f ? '#b3263a' : k === 2 ? '#fff1e6' : '#6b2a1e'}" stroke-width="2.5" stroke-linecap="round"/>`;
  const by = mood === 'jaj' ? -8 : -6;
  return `<svg class="av ${mood}" width="${size}" height="${size}" viewBox="-40 -40 80 80" aria-hidden="true"><circle r="39" fill="var(--p${c})"/><path d="M-29 26C-24 21-12 21 0 21s24 0 29 5A39 39 0 0 1-29 26z" fill="${shirt}"/><g class="hd"><g transform="translate(0 2) scale(1.12)">${back}<path d="M-6 14H6v12c-3 3-9 3-12 0z" fill="${skin}"/><path d="M-6 19c4 3 8 3 12 0v3c-4 3-8 3-12 0z" fill="#0000001f"/><circle cx="-17.5" cy="3" r="3.6" fill="${skin}"/><circle cx="17.5" cy="3" r="3.6" fill="${skin}"/><path d="M-17-4C-17-22 17-22 17-4c0 16-7 25-17 25S-17 12-17-4z" fill="${skin}"/><circle cx="-11" cy="7" r="3.4" fill="#f0705a" opacity=".45"/><circle cx="11" cy="7" r="3.4" fill="#f0705a" opacity=".45"/><g class="ey" fill="#1c1216"><circle cx="-7" cy="1" r="2.6"/><circle cx="7" cy="1" r="2.6"/>${f ? '<path d="M-9.500-1l-2.500-2M9.500-1l2.500-2" stroke="#1c1216" stroke-width="1.6" stroke-linecap="round"/>' : ''}</g><path d="M-10.5 ${by}c2-2 5-2 7 0M3.5 ${by}c2-2 5-2 7 0" fill="none" stroke="#1c1216" stroke-width="1.8" stroke-linecap="round" opacity=".75"/><path d="M0 3c-1 2-2 3-1 4h2" fill="none" stroke="#0000003d" stroke-width="1.6" stroke-linecap="round"/>${front}<g transform="translate(0 ${s === 'm' && k === 1 ? 4.5 : s === 'm' && k === 2 ? 1 : 0}) scale(${s === 'm' && k === 1 ? .8 : 1})">${mouth}</g>${extra}${top}</g></g></svg>`;
};
