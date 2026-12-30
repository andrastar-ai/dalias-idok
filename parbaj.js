// Párbaj és ünneplés: aréna, évcsúszka, eredménysávok, győzelmi show, hangok.
const plr = id => G.players.find(p => p.id === id);
const tn = p => Math.abs(Math.trunc(Number(p?.c) || 0)) % 10;
const clampY = y => Math.min(new Date().getFullYear(), Math.max(1940, Math.round(Number(y)) || 1990));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- hangok: minden itt készül, nincs hangfájl ---------- */
const snd = {
  c: null,
  unlock() { try { this.c ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.c.state !== 'running') this.c.resume(); } catch { /* nincs hang */ } },
  out(c) { const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = .5; g.connect(k); k.connect(c.destination); return g; },
  noise(c) { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; },
  boom(c, o, t, v = 1, f = 120) { const s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * .36, t + .28); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); s.connect(g); g.connect(o); s.start(t); s.stop(t + .55); },
  hiss(c, o, n, t, d, v, f, q = .8) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(o); s.start(t, Math.random() * .8); s.stop(t + d + .02); },
  horn(c, o, t, d, f, v = .2) {
    const l = c.createBiquadFilter(), g = c.createGain(); l.type = 'lowpass'; l.Q.value = 1.2; l.frequency.setValueAtTime(f * 1.5, t); l.frequency.linearRampToValueAtTime(f * 6, t + .05); l.frequency.linearRampToValueAtTime(f * 3.2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v * .85, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); l.connect(g); g.connect(o);
    for (const k of [-5, 4]) { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = f; s.detune.value = k; s.connect(l); s.start(t); s.stop(t + d + .02); }
  },
  hello(c, t) { const o = this.out(c); this.horn(c, o, t, .12, 523.25, .16); this.horn(c, o, t + .13, .3, 783.99, .18); },
  clash(c, t) { const o = this.out(c), n = this.noise(c); this.boom(c, o, t, .9, 150); this.hiss(c, o, n, t, .5, .35, 5200, 2); this.hiss(c, o, n, t, .16, .5, 1400); },
  fanfare(c, t) { // dobpergés, kürtök, taps; t + 1,25 mp-kor érkezik a kalap
    const o = this.out(c), n = this.noise(c), h = t + 1.25;
    for (let i = 0; i < 20; i++) this.hiss(c, o, n, t + i * .058, .09, .14 + i * .035, 1900);
    const G4 = 392, C5 = 523.25, E5 = 659.26, G5 = 783.99, C4 = 261.63, E4 = 329.63;
    [[0, .15, [G4, E4]], [.16, .15, [G4, E4]], [.32, .15, [G4, E4]], [.48, .42, [C5, G4, E4]], [.96, .2, [G4, E4]], [1.18, 1.5, [E5, C5, G4, C4]], [1.55, 1.15, [G5]]].forEach(([a, d, f]) => f.forEach(x => this.horn(c, o, h + a, d, x, .26 / Math.sqrt(f.length))));
    [0, .48, 1.18, 1.55].forEach((a, i) => this.boom(c, o, h + a, i ? .55 : .9, 110)); this.hiss(c, o, n, h, .9, .25, 6000, .6); this.hiss(c, o, n, h + 1.18, 1.2, .2, 6400, .6);
    for (let i = 0; i < 210; i++) { const a = Math.random() * 4.6; this.hiss(c, o, n, h + .3 + a, .03 + Math.random() * .03, .85 * Math.sin(Math.PI * Math.min(1, (a + .35) / 5)), 900 + Math.random() * 1500, 1.4); }
  },
  async play(k) { const c = this.c; if (!c) return; if (c.state !== 'running') { const a = performance.now(); try { await c.resume(); } catch { return; } if (c.state !== 'running' || performance.now() - a > 300) return; } this[k](c, c.currentTime + .03); }
};
document.addEventListener('click', e => { snd.unlock(); if (e.target.id === 'yrng') setYear(e.target.value); }, true); // helyben koppintva is érvényes a csúszka

/* ---------- kalap a győztesnek ---------- */
const csako = `<g transform="translate(0 -7) scale(.262) translate(-320 -224)"><path d="M320 92c-34-24-40-66-8-92 6 12 14 14 24 10-2 12 4 18 14 18-6 10-2 18 6 22-10 6-10 14-6 22-12 0-18 8-30 20z" fill="#fff1e6"/><path d="M320 92c-10-26-8-52 6-70" fill="none" stroke="#e5c3b0" stroke-width="5" stroke-linecap="round"/>
<path d="M218 84h204l-16 128H234z" fill="#c9211e"/><path d="M369 84h53l-16 128h-47z" fill="#96120f"/><path d="M218 84h204l-2.500 20h-199zM231.500 190h177l-3 24h-171z" fill="#ffc53a"/><path d="M222 104c30 60 166 60 196 0" fill="none" stroke="#ffd768" stroke-width="8"/>
<circle cx="320" cy="146" r="27" fill="#2f8f4e"/><circle cx="320" cy="146" r="18" fill="#fff1e6"/><circle cx="320" cy="146" r="10" fill="#c9211e"/><path d="M226 208c50-14 138-14 188 0 4 16-6 24-14 24-44-12-116-12-160 0-8 0-18-8-14-24z" fill="#2a0e1e"/></g>`;
const banankalap = () => `<g transform="translate(0 -6) scale(.222) translate(-320 -236)"><defs><clipPath id="u-c"><path d="M221 204c-3-50 2-96 20-114 36-20 122-20 158 0 18 18 23 64 20 114z"/></clipPath><clipPath id="u-b"><path d="M219 184c-22 16-40 42-47 68-3 12 7 17 17 11 58-32 204-32 262 0 10 6 20 1 17-11-7-26-25-52-47-68-54 18-148 18-202 0z"/></clipPath></defs>
<path d="M221 204c-3-50 2-96 20-114 36-20 122-20 158 0 18 18 23 64 20 114z" fill="#fdfaf6"/><g clip-path="url(#u-c)"><path d="M372 60h60v160h-74c22-46 28-110 14-160z" fill="#d9d3dc"/>${banan(306, 112, -6, 1.3)}${banan(252, 150, 58, 1.1)}${banan(336, 164, 84, 1)}${banan(390, 128, -58, 1.1)}</g>
<path d="M219 184c-22 16-40 42-47 68-3 12 7 17 17 11 58-32 204-32 262 0 10 6 20 1 17-11-7-26-25-52-47-68-54 18-148 18-202 0z" fill="#fdfaf6"/><g clip-path="url(#u-b)"><path d="M402 170h90v110h-52c-4-42-18-78-38-110z" fill="#d9d3dc"/>${banan(216, 226, -42, 1.1)}${banan(278, 218, 70, 1)}${banan(338, 218, -14, 1.1)}${banan(420, 226, 50, 1.1)}</g><path d="M219 184c54 18 148 18 202 0" fill="none" stroke="#c9c1cc" stroke-width="4"/></g>`;
const kalap = () => `<g class="kalap">${hero === huszar ? csako : banankalap()}</g>`;

/* ---------- aréna ---------- */
const arena = (ids, on = -1, size = 132) => `<div class="arena n${Math.min(ids.length, 5)}" style="--cnt:${ids.length}">${ids.map((id, i) => {
  const p = plr(id), st = on < 0 ? '' : i < on ? 'done' : i === on ? 'on' : 'wait';
  return `<div class="side ${st}" style="--n:${i};--l:${Math.max(4, String(p?.name).length)};--tn:var(--t${tn(p)});--pn:var(--p${tn(p)})"><div class="fig">${avatar(p, size, on < 0 || i === on ? 'ok' : '')}<b>${esc(p?.name)}</b>${st ? `<span class="st">${{ done: 'Megvan a tippje', on: 'Most tippel', wait: i === on + 1 ? 'Következik' : 'Vár' }[st]}</span>` : ''}</div></div>`;
}).join('')}</div>`;

const DECS = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const setYear = y => { // a csúszka és a gombok ugyanazt az évet állítják
  ui.year = clampY(y); const o = $('#yout'), r = $('#yrng'), g = $('[data-act=duelgo]');
  if (o) { o.innerHTML = `<b>${ui.year}</b>`; o.className = 'd' + dec(ui.year); } if (r) { r.value = ui.year; r.setAttribute('aria-valuetext', ui.year); } if (g) g.disabled = false;
};
const dial = () => {
  const now = new Date().getFullYear(), y = ui.year, at = v => ((v - 1940) / (now - 1940) * 100).toFixed(2) + '%';
  return `<div class="dial"><output id="yout" class="${y ? 'd' + dec(y) : 'none'}"><b>${y ?? '?'}</b></output>
  <div class="slide"><button data-act="yr" data-v="-1" aria-label="1 évvel korábban">−1</button><div class="rail" style="background:linear-gradient(90deg,${DECS.map(d => `var(--k${d}) ${d === 1950 ? 0 : at(d)} ${at(Math.min(now, d + 10))}`).join(',')})"><input type="range" id="yrng" min="1940" max="${now}" value="${y ?? 1983}" aria-label="Melyik évben jelent meg?">${DECS.map(d => `<i style="left:${at(d)}">${String(d).slice(2)}</i>`).join('')}</div><button data-act="yr" data-v="1" aria-label="1 évvel később">+1</button></div></div>`;
};

function lanes(d, y) {
  const g = d.ids.map(id => clampY(d.g[id])), lo0 = Math.min(y, ...g), hi0 = Math.max(y, ...g), pad = Math.max(2, (hi0 - lo0) * .08), extra = Math.max(0, 10 - (hi0 - lo0)) / 2;
  const lo = lo0 - pad - extra, hi = hi0 + pad + extra, at = v => ((v - lo) / (hi - lo)).toFixed(4), step = hi - lo > 50 ? 20 : hi - lo > 22 ? 10 : hi - lo > 11 ? 5 : 2, ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  return `<div class="lanes ${d.ids.length > 3 ? 'many' : ''}" style="--y:${at(y)}"><div class="grid ${ticks.length > 4 ? 'dense' : ''}" aria-hidden="true">${ticks.map(t => `<i style="--x:${at(t)}"><span>${t}</span></i>`).join('')}</div><div class="truth" aria-hidden="true"><b>${y}</b></div>
  <ol>${d.ids.map((id, i) => {
    const p = plr(id), v = g[i], df = Math.abs(v - y), win = d.best.includes(id);
    return `<li class="${win ? 'win' : 'lose'}" style="--n:${i};--x:${at(v)};--pn:var(--p${tn(p)})"><div class="who"><span>${esc(p?.name)}</span><b>${v}</b></div><div class="track"><i class="gap ${v > y ? 'r' : ''}" style="--a:${at(Math.min(v, y))};--w:${(at(Math.max(v, y)) - at(Math.min(v, y))).toFixed(4)}"></i><span class="pin"><span class="m0">${avatar(p, 46)}</span><span class="m1">${avatar(p, 46, win ? 'ok' : 'jaj')}</span></span></div><div class="df">${df ? `<b>${df}</b> év` : '<b>0</b> pontos!'}</div></li>`;
  }).join('')}</ol></div>`;
}
const duelVerdict = () => {
  const d = G.duel, y = song(G.song).y, w = plr(d.best[0]), df = Math.abs(clampY(d.g[d.best[0]]) - y);
  if (d.best.length > 1) return `<h2>Döntetlen!</h2><p>${d.best.map(id => `<b>${esc(plr(id)?.name)}</b>`).join(', ').replace(/, (?!.*, )/, ' és ')} egyformán közel járt. Jön még egy dal!</p>`;
  return `<h2>${df ? `${esc(w?.name)} nyert!` : 'Telitalálat!'}</h2><p>${df ? df < 4 ? `Csak ${df} évet tévedett, övé a győzelem.` : `${df} évet tévedett, de így is ő járt a legközelebb.` : `<b>${esc(w?.name)}</b> pontosan eltalálta az évet, övé a győzelem.`}</p>`;
};
function duel() {
  const d = G.duel, rev = G.step === 'reveal', a = actor(), s = song(G.song), act = canAct();
  if (rev) return `${topbar()}<div class="page play duel rev"><section class="stage">${reveal()}</section><section class="table">${lanes(d, s.y)}</section></div>
  <footer class="bar"><p></p><button class="btn gold" data-act="duelnext">${d.best.length > 1 ? 'Jöhet a következő!' : 'Jöhet az ünneplés!'}</button></footer>`;
  return `${topbar()}<section class="ring">${arena(d.ids, d.i)}<h1>Párbaj!</h1></section><div class="page play duel n${Math.min(d.ids.length, 5)}"><section class="stage">${player()}</section>
  <section class="table"><h2>${act ? `${esc(a.name)}, melyik évben jelent meg?` : `${esc(a.name)} tippel…`}</h2><p class="note">Az nyer, aki közelebb jár a pontos évhez.${!G.online ? ' <b>A többiek most ne nézzenek ide!</b>' : ''}</p>${act ? dial() : ''}</section></div>
  ${act ? `<footer class="bar"><p>Tipp: <b>${d.i + 1} / ${d.ids.length}</b></p><button class="btn gold" data-act="duelgo" ${ui.year === null ? 'disabled' : ''}>Ez a tippem</button></footer>` : notMine(a)}`;
}

/* ---------- belépők: párbajnyitány és ünneplés ---------- */
const vs = document.createElement('div'); vs.id = 'vs'; vs.setAttribute('aria-hidden', 'true');
let vsT;
function duelIntro() {
  if (calm()) return;
  clearTimeout(vsT); vs.innerHTML = `${arena(G.duel.ids, -1, 220)}<div class="flash"></div><div class="stamp ${G.duel.ids.length > 2 ? 'low' : ''}"><b>Párbaj!</b><span>Holtverseny a célban</span></div>`;
  document.body.append(vs); setTimeout(() => snd.play('clash'), 330); vsT = setTimeout(() => vs.remove(), 2700);
}
const party = document.createElement('dialog'); party.id = 'party'; document.body.append(party);
let partyRaf;
const partyEnd = () => { cancelAnimationFrame(partyRaf); if (party.open) party.close(); party.innerHTML = ''; };
party.addEventListener('close', partyEnd);
function celebrate() {
  const w = plr(G.winner); if (!w) return; partyEnd();
  const last = (G.log || []).at(-1), byDuel = G.duel && last?.k === 'y', name = [...String(w.name)], df = byDuel ? Math.abs(song(last.s).y - Number((G.log || []).filter(l => l.k === 'y' && l.p === w.id && l.s === last.s).at(-1)?.a)) : 0;
  const rest = G.players.filter(p => p !== w), c = w.cards.slice(0, 14), crowd = k => `<div class="crowd">${rest.map((p, i) => i % 2 === k ? `<span style="--n:${i}">${avatar(p, 74, 'ok')}</span>` : '').join('')}</div>`;
  party.setAttribute('aria-label', `${w.name} nyert`); party.style.cssText = `--tn:var(--t${tn(w)});--pn:var(--p${tn(w)});--len:${Math.max(4, name.length)}`;
  party.innerHTML = `<div class="prays"></div><div class="spot"></div><canvas aria-hidden="true"></canvas><div class="pin1"><div class="podium">${crowd(0)}<div class="champ"><span class="halo"></span>${avatar(w, 260, 'ok', kalap())}</div>${crowd(1)}</div>
  <div class="ptx"><p class="pl">A dalok daliája</p><h1 aria-label="${esc(w.name)}">${name.map((x, i) => `<span aria-hidden="true" style="--n:${i}">${x === ' ' ? '&nbsp;' : esc(x)}</span>`).join('')}</h1>
  <p class="ps">${byDuel && Number.isFinite(df) ? (df ? `Párbajban győzött, ${df} évnyi tévedéssel.` : 'Párbajban győzött, pontos telitalálattal!') : `${w.cards.length} dal, ${Number(G.round) || 1} kör alatt.`}</p>
  <ol class="won">${c.map((id, i) => { const s = song(id); return `<li class="d${dec(s.y)}" style="--n:${i};--o:${(i - (c.length - 1) / 2).toFixed(1)}"><b>${s.y}</b><span>${esc(s.t)}</span></li>`; }).join('')}</ol>
  <button class="btn gold" data-act="partyend">Tovább</button></div></div>`;
  party.showModal(); party.scrollTop = 0; snd.play('fanfare'); if (!calm()) fireworks(party.querySelector('canvas'));
}
function fireworks(cv) {
  const x = cv.getContext('2d'), css = getComputedStyle(document.documentElement), cols = [...Array(10).keys()].map(i => css.getPropertyValue('--p' + i).trim()).concat('#ffc53a', '#ffc53a', '#fff1e6'), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], paths = NOTE.map(p => new Path2D(p));
  let W, H, k, P = [], S = [], t0 = performance.now(), old = t0, bi = 0, drip = 0;
  const size = () => { k = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; }; size();
  const cannon = (left, n) => { const f = Math.sqrt(H) * 40; for (let i = 0; i < n; i++) { const a = rnd(-1.42, -.82), v = f * rnd(.55, 1.12); P.push({ x: left ? -10 : W + 10, y: H * rnd(.86, 1), vx: Math.cos(a) * v * (left ? 1 : -1) * Math.min(1, W / 700 + .25), vy: Math.sin(a) * v, r: rnd(0, 7), w: rnd(-7, 7), q: rnd(0, 7), s: rnd(7, 13), c: pick(cols), m: Math.random() < .22 ? 'v' : Math.random() < .2 ? 'n' : 'p' }); } };
  const burst = () => { const X = rnd(.08, .92) * W, Y = rnd(.08, .42) * H, c = pick(cols), c2 = pick(cols), n = 46, v = Math.min(W, H) * rnd(.42, .7); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, z = v * (i % 3 ? 1 : .55) * rnd(.92, 1.05); S.push({ x: X, y: Y, vx: Math.cos(a) * z, vy: Math.sin(a) * z, l: rnd(.8, 1.25), a: 0, c: i % 3 ? c : c2 }); } };
  const plan = [[1.25, () => { cannon(1, 75); cannon(0, 75); }], [2.45, () => { cannon(1, 45); cannon(0, 45); }], ...[1.7, 2.2, 2.8, 3.3, 4, 4.7, 5.5, 6.4, 7.4, 8.6].map(t => [t, burst]), [4.4, () => { cannon(1, 40); cannon(0, 40); }]].sort((a, b) => a[0] - b[0]);
  const step = now => {
    if (!cv.isConnected) return; const dt = Math.min(.034, (now - old) / 1000), t = (now - t0) / 1000; old = now;
    if (cv.width !== Math.round(innerWidth * k) || cv.height !== Math.round(innerHeight * k)) size();
    while (bi < plan.length && plan[bi][0] <= t) plan[bi++][1]();
    if (t > 3 && t < 16 && (drip += dt) > .09) { drip = 0; P.push({ x: rnd(0, W), y: -16, vx: rnd(-30, 30), vy: 60, r: rnd(0, 7), w: rnd(-5, 5), q: rnd(0, 7), s: rnd(6, 11), c: pick(cols), m: Math.random() < .3 ? 'v' : Math.random() < .25 ? 'n' : 'p' }); }
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round';
    S = S.filter(s => (s.a += dt) < s.l); for (const s of S) { const d = Math.exp(-2.6 * dt); s.vx *= d; s.vy = s.vy * d + 130 * dt; s.x += s.vx * dt; s.y += s.vy * dt; x.globalAlpha = Math.min(1, (1 - s.a / s.l) * 1.6); x.strokeStyle = s.c; x.lineWidth = 3.4; x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(s.x - s.vx * .055, s.y - s.vy * .055); x.stroke(); } x.globalAlpha = 1;
    P = P.filter(p => p.y < H + 30 || p.vy < 0); for (const p of P) {
      const d = Math.exp(-1.15 * dt); p.vx *= d; p.vy = Math.min(p.vy * (p.vy < 0 ? d : 1) + 720 * dt, 175 + p.s * 6); p.x += (p.vx + Math.sin(t * 2.2 + p.q) * 26) * dt; p.y += p.vy * dt; p.r += p.w * dt;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      if (p.m === 'v') { x.scale(1, .45 + .55 * Math.abs(Math.cos(t * 3 + p.q))); x.fillStyle = '#1d0a15'; x.beginPath(); x.arc(0, 0, p.s, 0, 7); x.fill(); x.fillStyle = p.c; x.beginPath(); x.arc(0, 0, p.s * .42, 0, 7); x.fill(); }
      else if (p.m === 'n') { x.scale(1.25, 1.25); x.translate(-12, -12); x.fill(paths[p.s > 10 ? 1 : 0]); }
      else { x.scale(1, Math.cos(t * 6 + p.q)); x.fillRect(-p.s * .5, -p.s * .8, p.s, p.s * 1.6); }
      x.restore();
    }
    if (t < 17 || P.length || S.length) partyRaf = requestAnimationFrame(step);
  };
  partyRaf = requestAnimationFrame(step);
}
// a render szól, ha új jelenet kezdődött: így minden eszközön ugyanakkor indul
function sceneChange(prev) {
  const from = String(prev || ''), inGame = ui.screen === 'game' && G;
  if (inGame && G.phase === 'duel' && from.startsWith('gameplay')) return duelIntro();
  vs.remove();
  if (inGame && G.phase === 'end') { if (/^game(play|duel)/.test(from)) celebrate(); } else partyEnd();
}
