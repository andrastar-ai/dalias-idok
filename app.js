'use strict';
const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg'), au = $('#au');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('di.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('di.' + k, JSON.stringify(v)); } catch { /* privát mód */ } }
};
const rid = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const ORIGINS = { HU: 'Magyar', US: 'Amerikai', UK: 'Brit', EU: 'Európai', WW: 'Egyéb világ' };
const GENRES = { P: 'Pop', R: 'Rock', A: 'Alternatív', D: 'Dance, diszkó', H: 'Hip-hop, R&B', T: 'Táncdal, oldies', M: 'Film, musical' };
const HELPS = { skip: ['Másik dalt!', 'Új dalt kapsz a mostani helyett'], info: ['Ki énekli?', 'Megmutatja az előadót és a címet'], dec: ['Melyik évtized?', 'Elárulja az évtizedet'] };
// ennyiszer kérhet valaki másik dalt egy játékban: 10 dalnál 3, 8-nál 2, 6-nál 1 (a régi 9-7-5-ös játékoknál ugyanígy)
const skips = goal => goal >= 9 ? 3 : goal >= 7 ? 2 : 1;
const freshHelps = goal => ({ skip: skips(goal), info: 1, dec: 1 });
const SVC = { apple: 'Apple Music', spotify: 'Spotify', youtube: 'YouTube Music' };
const MAXP = 10;

const byId = new Map([...RETIRED, ...SONGS].map(s => [s.i, s]));
const song = id => byId.get(id) || { i: id, a: 'Ismeretlen', t: 'Ismeretlen dal', y: 0, g: 'P', o: 'HU' };
const link = (s, svc = prefs.svc) => svc === 'apple' ? `https://music.apple.com/hu/song/${s.i}`
  : svc === 'youtube' ? 'https://music.youtube.com/search?q=' + encodeURIComponent(`${s.a} ${s.t}`.slice(0, 90)).replace(/%20/g, '+')
  : s.s ? `https://open.spotify.com/track/${s.s}` : s.r ? `https://open.spotify.com/search/isrc%3A${s.r}` : `https://open.spotify.com/search/${encodeURIComponent(s.a + ' ' + s.t)}`;
const dec = y => y < 1960 ? 1950 : Math.floor(y / 10) * 10;
const decName = d => d === 1950 ? "'50-es évek vagy korábbi" : ({ 1960: "'60-as", 1970: "'70-es", 1980: "'80-as", 1990: "'90-es", 2000: '2000-es', 2010: '2010-es', 2020: '2020-as' }[d]) + ' évek';

// a /gitaros/ oldal ugyanez a játék, másik főszereplővel
const hero = document.documentElement.dataset.fig === 'gitaros' && typeof gitaros !== 'undefined' ? gitaros : huszar;
const DEV = store.get('dev') || (d => (store.set('dev', d), d))(rid());
const prefs = Object.assign({ svc: 'apple', origins: Object.keys(ORIGINS), genres: Object.keys(GENRES), goal: 8, entry: 'decade', names: ['', ''], me: [''] }, store.get('prefs', {}));
if (![6, 8, 10].includes(prefs.goal)) prefs.goal = prefs.goal >= 9 ? 10 : prefs.goal >= 7 ? 8 : 6; // régi 5-7-9-es beállítás
if (!SVC[prefs.svc]) prefs.svc = 'apple';
const savePrefs = () => store.set('prefs', prefs);
// a nevekhez tartozó figurák (nő vagy férfi, és melyik arc)
const figs = key => { const f = prefs[key + 'F'] ||= []; prefs[key].forEach((_, i) => { if (!f[i]) f[i] = { sx: i % 2 ? 'm' : 'f', lk: i % LOOKS }; }); f.length = prefs[key].length; return f; };
const people = key => { const f = figs(key); return prefs[key].map((n, i) => ({ name: n.trim(), sx: f[i].sx, lk: f[i].lk })).filter(x => x.name); };
const cleanFig = p => { p.sx = p.sx === 'f' ? 'f' : 'm'; p.lk = Math.abs(Math.trunc(Number(p.lk ?? p.c) || 0)) % LOOKS; if (p.helps) p.helps.skip = Math.min(3, Math.max(0, Math.trunc(Number(p.helps.skip) || 0))); return p; };
let G = null;                                   // a közös játékállás
const ui = { screen: 'home', pick: null, year: null, over: '', code: '', wait: '' };
const seen = {};                                // eszköz -> mikor jelentkezett utoljára

/* ---------- pakli ---------- */
const pool = (o = prefs.origins, g = prefs.genres) => SONGS.filter(s => o.includes(s.o) && g.includes(s.g));
function buildDeck(cfg) {
  const played = new Set(store.get('played', [])), p = pool(cfg.origins, cfg.genres).map(s => s.i);
  return [...shuffle(p.filter(i => !played.has(i))), ...shuffle(p.filter(i => played.has(i)))];
}
const need = n => Math.max(2, n) * prefs.goal + 5;
function markPlayed(id) { const p = store.get('played', []).filter(x => x !== id); p.push(id); store.set('played', p.slice(-2000)); }

/* ---------- játékmenet ---------- */
const cur = () => G.players[G.turn];
const dj = () => {
  if (G.phase === 'duel') return G.players.find(p => !G.duel.ids.includes(p.id)) || null;
  return G.players.length > 1 ? G.players[(G.turn + 1) % G.players.length] : null;
};
const mine = p => !G.online || p?.dev === DEV;
const actor = () => G.phase === 'duel' ? G.players.find(p => p.id === G.duel.ids[Math.min(G.duel.i, G.duel.ids.length - 1)]) : cur();
const canAct = () => mine(actor()) || ui.over === actor().id + G.song;
const seenNow = d => d === DEV || Date.now() - (seen[d] || 0) < 40000;
const isHost = () => !G.online || G.host === DEV;

function commit() { G.v++; G.by = DEV; store.set('game', G); if (G.online) Net.state(G); render(); }
function draw() {
  if (!G.deck.length) { G.deck = shuffle(G.discard); G.discard = []; }
  G.song = G.deck.shift() ?? null; G.used = {}; G.res = null; G.step = 'guess';
  if (G.song) markPlayed(G.song);
}
const insert = (p, id) => { const y = song(id).y; let i = p.cards.findIndex(c => song(c).y > y); if (i < 0) i = p.cards.length; p.cards.splice(i, 0, id); return i; };
function newGame(online, names) {
  G = {
    v: 1, by: DEV, online, host: DEV, code: online ? ui.code : null, phase: 'lobby', round: 1, turn: 0, first: 0, step: 'guess', song: null, deck: [], discard: [], used: {}, res: null, duel: null, winner: null, sing: null,
    cfg: { goal: prefs.goal, entry: prefs.entry, origins: [...prefs.origins], genres: [...prefs.genres] },
    players: names.map((n, i) => ({ id: rid(6), name: n.name ?? n, sx: n.sx ?? (i % 2 ? 'm' : 'f'), lk: n.lk ?? i % LOOKS, c: i, dev: DEV, cards: [], helps: freshHelps(prefs.goal) }))
  };
}
function deal() {
  G.phase = 'play'; G.round = 1; G.log = []; G.discard = []; G.duel = G.winner = G.sing = null; G.deck = buildDeck(G.cfg);
  G.players.forEach(p => { p.cards = []; p.helps = freshHelps(G.cfg.goal); if (G.cfg.entry === 'card') { p.cards.push(G.deck.shift()); markPlayed(p.cards[0]); } });
  G.turn = G.first = Math.floor(Math.random() * G.players.length);
  draw(); ui.pick = null;
}
const note = e => { (G.log ||= []).push({ ...e, s: G.song, r: G.round }); if (G.log.length > 300) G.log.shift(); };
function place() {
  const p = cur(), s = song(G.song), i = ui.pick; if (i === null || G.step !== 'guess') return;
  let ok;
  if (!p.cards.length) ok = dec(s.y) === i;
  else ok = (i === 0 || song(p.cards[i - 1]).y <= s.y) && (i === p.cards.length || s.y <= song(p.cards[i]).y);
  note(p.cards.length ? { p: p.id, k: 'i', a: i ? song(p.cards[i - 1]).y : null, b: i < p.cards.length ? song(p.cards[i]).y : null, ok } : { p: p.id, k: 'd', a: i, ok });
  if (ok) p.cards.length ? p.cards.splice(i, 0, s.i) : p.cards.push(s.i); else G.discard.push(s.i);
  G.res = { ok }; G.step = 'reveal'; ui.pick = null; commit(); if (ok) setTimeout(confetti, 650);
}
function next() {
  G.turn = (G.turn + 1) % G.players.length;
  if (G.turn === G.first) {
    const w = G.players.filter(p => p.cards.length >= G.cfg.goal);
    if (w.length === 1) return finish(w[0].id);
    if (w.length > 1) { G.phase = 'duel'; G.duel = { ids: w.map(p => p.id), i: 0, g: {} }; draw(); return commit(); }
    G.round++;
  }
  draw(); if (!G.song) return finish([...G.players].sort((a, b) => b.cards.length - a.cards.length)[0].id);
  commit();
}
function finish(id) { G.phase = 'end'; G.winner = id; G.song = null; G.step = 'guess'; commit(); }
function duelGuess(y) {
  const d = G.duel; d.g[d.ids[d.i]] = y; d.i++; ui.year = null;
  if (d.i >= d.ids.length) {
    const s = song(G.song), diff = id => Math.abs(d.g[id] - s.y), min = Math.min(...d.ids.map(diff));
    d.best = d.ids.filter(id => diff(id) === min); G.step = 'reveal';
    d.ids.forEach(id => note({ p: id, k: 'y', a: d.g[id], ok: diff(id) === min }));
  }
  commit();
}
function duelNext() {
  const d = G.duel; if (d.best.length === 1) return finish(d.best[0]);
  G.discard.push(G.song); G.duel = { ids: d.best, i: 0, g: {} }; draw(); commit();
}

/* ---------- több eszköz ---------- */
function valid(o) {
  return o && Number.isInteger(o.v) && Array.isArray(o.players) && o.players.length <= MAXP && ['lobby', 'play', 'duel', 'end'].includes(o.phase)
    && Array.isArray(o.deck) && Array.isArray(o.discard) && o.players.every(p => typeof p.id === 'string' && Array.isArray(p.cards) && p.helps) && o.cfg && Number.isInteger(o.turn) && o.turn < Math.max(1, o.players.length);
}
let healTimer;
function onState(o) {
  if (!valid(o)) return;
  o.players.forEach((p, i) => { p.name = String(p.name).slice(0, 18); p.c = Number(p.c) || i; cleanFig(p); });
  if (!Array.isArray(o.log)) o.log = [];
  o.log = o.log.filter(l => l && typeof l === 'object').slice(-300);
  if (G && G.online && G.code === o.code) {
    if (o.v < G.v) { clearTimeout(healTimer); healTimer = setTimeout(() => G && Net.state(G), 400 + Math.random() * 1500); return; }
    if (o.v === G.v && o.by <= G.by) return;
  }
  const old = G?.song, was = G ? G.phase + G.song + G.step : null; G = o;
  if (G.song !== old) { ui.pick = ui.year = null; if (G.song) markPlayed(G.song); }
  const iAmIn = G.players.some(p => p.dev === DEV); if (iAmIn) store.set('game', G);
  if (G.song !== old && dlg.open && dlg.dataset.k === 'full') dlg.close();
  if (ui.screen === 'join') {
    if (iAmIn) { ui.wait = ''; clearInterval(joinTimer); return go('game'); }
    ui.wait = G.players.length >= MAXP ? 'Betelt a szoba, legfeljebb 10 játékos fér bele.' : G.phase === 'duel' || G.phase === 'end' ? 'Épp véget ér egy játék. Maradj itt, a visszavágónál automatikusan beszállsz!' : 'Megvan a szoba, mindjárt beengedünk…';
    const w = $('#wait'); if (w) w.textContent = ui.wait; return;
  }
  if (was !== null && was !== G.phase + G.song + G.step && ui.screen === 'game') { if (G.phase === 'play' && G.step === 'reveal' && G.res?.ok) setTimeout(confetti, 650); }
  if (ui.screen === 'game') { if (!iAmIn) { toast('Kikerültél a játékból.'); return leave(); } render(); }
}
function onReq(r) {
  if (!r) return;
  if (r.t === 'hi') { if (!seen[r.dev] && r.dev !== DEV) Net.req({ t: 'hi', dev: DEV }); seen[r.dev] = Date.now(); return dots(); }
  if (r.t !== 'join' || !G || !G.online || G.host !== DEV || !Array.isArray(r.players)) return;
  let ch = false;
  for (const q of r.players.slice(0, 6)) {
    if (typeof q.id !== 'string' || !String(q.name || '').trim() || G.players.some(p => p.id === q.id) || G.players.length >= MAXP || G.phase === 'duel' || G.phase === 'end') continue;
    const p = { id: q.id.slice(0, 12), name: String(q.name).trim().slice(0, 18), ...cleanFig({ sx: q.sx, lk: q.lk }), c: Math.max(-1, ...G.players.map(p => p.c)) + 1, dev: String(r.dev), cards: [], helps: freshHelps(G.cfg.goal) };
    if (G.phase === 'play' && G.cfg.entry === 'card' && G.deck.length) { p.cards.push(G.deck.shift()); markPlayed(p.cards[0]); }
    G.players.push(p); ch = true;
  }
  if (ch) commit(); else Net.state(G);
}
const net = code => Net.open(code, {
  state: onState, req: onReq, down: up => dots(up),
  up() { dots(); Net.req({ t: 'hi', dev: DEV }); setTimeout(() => { if (G?.online && G.code === Net.code && G.by === DEV) Net.state(G); }, 1500); }
}).catch(() => toast('Nem sikerült kapcsolódni. Van internet?'));
setInterval(() => { if (Net.code && !document.hidden) { Net.req({ t: 'hi', dev: DEV }); dots(); } }, 12000);
function dots() {
  document.querySelectorAll('[data-dev]').forEach(e => e.classList.toggle('off', e.dataset.dev !== DEV && Date.now() - (seen[e.dataset.dev] || 0) > 40000));
  const o = $('#offline'); if (o) o.hidden = !G?.online || Net.online();
}
let joinTimer;
function join() {
  const names = people('me');
  const code = ui.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) return toast('A kód 6 karakter.');
  if (!names.length) return toast('Írd be a neved!');
  savePrefs(); ui.code = code; G = null; ui.wait = 'Kapcsolódás…'; render();
  const players = names.map(n => ({ id: rid(6), ...n })), t0 = Date.now();
  net(code);
  clearInterval(joinTimer);
  joinTimer = setInterval(() => {
    if (Net.online()) Net.req({ t: 'join', dev: DEV, players });
    if (Date.now() - t0 > 12000 && !G) { ui.wait = 'Még nem kaptunk választ. Nézd meg a kódot, és hogy a házigazdánál nyitva van-e a játék.'; const w = $('#wait'); if (w) w.textContent = ui.wait; }
  }, 2000);
}
const inviteUrl = () => location.origin + location.pathname + '#' + G.code;

/* ---------- zene ---------- */
function playClip() {
  const s = song(G.song);
  if (au.dataset.id !== String(s.i)) { au.dataset.id = s.i; au.src = s.p || ''; }
  if (!au.paused) return au.pause();
  if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: 'Titkos dal', artist: 'Daliás idők' });
  au.play().catch(e => { if (e.name !== 'AbortError') { delete au.dataset.id; toast('Ez a részlet most nem szól. Próbáljátok újra, vagy indítsátok el a teljes dalt!'); } });
}
function syncAudio() {
  const c = $('#clip2'); if (c) c.textContent = au.paused || au.ended ? 'Szóljon még!' : 'Zene leállítása';
  const e = $('.player'); if (!e) return;
  const on = !au.paused && !au.ended; e.classList.toggle('on', on);
  document.body.classList.toggle('music', on);
  e.style.setProperty('--t', au.dataset.id === String(G?.song) && au.duration ? au.currentTime / au.duration : 0);
  const b = $('#clip'); if (b) { b.innerHTML = on ? ICON.pause : ICON.play; b.setAttribute('aria-label', on ? 'Részlet megállítása' : 'Részlet lejátszása'); }
}
['play', 'pause', 'ended', 'timeupdate'].forEach(e => au.addEventListener(e, syncAudio));
let lock; const wake = async () => { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch { /* nem támogatott */ } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && ui.screen === 'game') wake(); });

/* ---------- nézetek ---------- */
const head = (title, back) => `<header class="top">${back ? `<button class="ghost" data-act="${back}">Vissza</button>` : ''}<h1>${title}</h1></header>`;
const seg = (name, opts, val) => `<div class="seg" role="group">${Object.entries(opts).map(([k, l]) => `<button data-act="set" data-k="${name}" data-v="${k}" aria-pressed="${String(val) === k}">${l}</button>`).join('')}</div>`;

function home() {
  const s = store.get('game'), resume = s && s.phase !== 'end' && valid(s) && s.players.length;
  return `<div class="home"><div class="poster"><div class="rays"></div>${hero}</div>
  <div class="intro"><h1 class="logo"><span>Daliás</span> <span>idők</span></h1>
  <p class="lead">Szól a sláger. Te megmondod, mi volt előbb és mi később.</p>
  <div class="stack-btn">
  ${resume ? `<button class="btn gold" data-act="resume">Folytatjuk: ${esc(s.players.slice(0, 3).map(p => p.name).join(', '))}${s.players.length > 3 ? '…' : ''}</button>` : ''}
  <button class="btn ${resume ? '' : 'gold'}" data-act="local">Egy közös kijelzőn játszunk</button>
  <button class="btn" data-act="online">Mindenki a saját eszközén</button>
  <button class="btn line" data-act="joinscreen">Van meghívókódom</button></div>
  <button class="text" data-act="rules">Így kell játszani</button></div></div>`;
}
const nameList = (key, ph) => `<ul class="names">${prefs[key].map((n, i) => `<li><button class="face" data-act="look" data-k="${key}" data-i="${i}" aria-label="Másik figura">${avatar({ ...figs(key)[i], c: i }, 52)}</button><input id="${key}${i}" data-in="${key}" data-i="${i}" value="${esc(n)}" maxlength="18" placeholder="${i ? ph : ph}" aria-label="${i + 1}. név" autocomplete="off" enterkeyhint="next"><button class="sx" data-act="sex" data-k="${key}" data-i="${i}" aria-label="${figs(key)[i].sx === 'f' ? 'Nő' : 'Férfi'}, koppints a váltáshoz">${figs(key)[i].sx === 'f' ? 'Nő' : 'Férfi'}</button>${prefs[key].length > (key === 'names' ? 2 : 1) ? `<button class="icon" data-act="delname" data-k="${key}" data-i="${i}" aria-label="Név törlése">${ICON.x}</button>` : ''}</li>`).join('')}</ul><p class="note tight">Koppints a figurára, ha másik arcot szeretnél.</p>
  ${prefs[key].length < (key === 'names' ? MAXP : 6) ? `<button class="btn line small" data-act="addname" data-k="${key}">${key === 'names' ? 'Még egy játékos vagy csapat' : 'Még valaki ezen az eszközön'}</button>` : ''}`;

function setup() {
  const n = prefs.names.filter(x => x.trim()).length, count = pool().length, nd = need(ui.online ? 2 : n), few = count < nd;
  const chips = (key, all) => `<div class="chips">${key === 'genres' ? `<button data-act="allgen" aria-pressed="${prefs.genres.length === Object.keys(all).length}">Mind</button>` : ''}${Object.entries(all).map(([k, l]) => {
    const c = SONGS.filter(s => (key === 'origins' ? s.o === k && prefs.genres.includes(s.g) : s.g === k && prefs.origins.includes(s.o))).length;
    return `<button data-act="chip" data-k="${key}" data-v="${k}" aria-pressed="${prefs[key].length < Object.keys(all).length && prefs[key].includes(k)}">${esc(l)} <small>${c}</small></button>`;
  }).join('')}</div>`;
  const O = prefs.origins, preset = O.length === 1 && O[0] === 'HU' ? 'hu' : O.length === 4 && !O.includes('HU') ? 'int' : O.length === 5 ? 'all' : '';
  return `${head(ui.online ? 'Több eszközön' : 'Egy kijelzőn', 'home')}<div class="page cols">
  <section><h2>${ui.online ? 'Ki játszik ezen az eszközön?' : 'Kik játszanak?'}</h2>${nameList(ui.online ? 'me' : 'names', ui.online ? 'A neved' : 'Név vagy csapatnév')}
  <h2>Meddig játszunk?</h2>${seg('goal', { 6: '6 dalig', 8: '8 dalig', 10: '10 dalig' }, prefs.goal)}<p class="note">Mindenki ${skips(prefs.goal)} alkalommal kérhet másik dalt.</p>
  <h2>Hogyan lehet beszállni?</h2>${seg('entry', { decade: 'Évtizedtippel', card: 'Ajándéklappal' }, prefs.entry)}
  <p class="note">${prefs.entry === 'decade' ? 'Az első lapodért el kell találnod a dal évtizedét.' : 'Mindenki kap egy induló lapot, így gyorsabban indul a játék.'}</p></section>
  <section><h2>Honnan jöjjenek a dalok?</h2>${seg('preset', { all: 'Vegyesen', hu: 'Csak magyar', int: 'Csak külföldi' }, preset)}${chips('origins', ORIGINS)}
  <h2>Milyen műfaj szóljon?</h2>${chips('genres', GENRES)}
  <h2>Hol hallgatjátok?</h2>${seg('svc', SVC, prefs.svc)}<p class="note">A YouTube Music előfizetés nélkül is szól, reklámokkal.</p></section></div>
  <footer class="bar"><p class="${few ? 'warn' : ''}"><b>${count} dal</b> ${few ? `kevés, legalább ${nd} kell. Válassz még!` : 'van a pakliban'}</p><button class="btn gold" data-act="${ui.online ? 'create' : 'start'}" ${few ? 'disabled' : ''}>${ui.online ? 'Szoba nyitása' : 'Kezdjük!'}</button></footer>`;
}
// a belépőjegy: ugyanaz a rajz a meghívón és a csatlakozásnál
const emblem = () => `<svg class="emblem" viewBox="-50 -84 100 100" aria-hidden="true"><circle cy="-34" r="48" fill="#2450a8" stroke="#ffc53a" stroke-width="4"/><g transform="${hero === huszar ? '' : 'translate(0 -9) scale(1.15)'}">${kalap()}</g></svg>`;
const tiles = (code, live) => `<span class="tiles" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${code[i] ? 'full' : ''} ${live && i === Math.min(5, code.length) ? 'next' : ''}" style="--n:${i}">${esc(code[i] || '')}</i>`).join('')}</span>`;
function joinView() {
  const got = ui.code.length === 6;
  return `<div class="burst" aria-hidden="true"></div>${head('Csatlakozás', 'home')}<div class="page joinp">
  <section class="ticket one"><div class="tmain">${emblem()}<h2><label for="code">${got ? 'Meghívtak a buliba!' : 'Írd be a meghívókódot!'}</label></h2><div class="codebox">${tiles(ui.code, true)}<input id="code" data-in="code" value="${esc(ui.code)}" maxlength="6" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><p>${got ? 'Ezzel a kóddal lépsz be.' : 'A házigazda képernyőjén, a jegyen találod.'}</p></div></section>
  <section class="who1 ${prefs.me.length > 1 ? 'more' : ''}"><h2>${prefs.me.length > 1 ? 'Kik játszanak ezen az eszközön?' : 'Ki vagy te?'}</h2>${nameList('me', 'A neved')}
  <h2>Hol hallgatod a zenét?</h2>${seg('svc', SVC, prefs.svc)}<p class="note">A YouTube Music előfizetés nélkül is szól, reklámokkal.</p></section></div>
  ${ui.wait ? `<div class="waiting">${vinyl}<p id="wait" role="status">${esc(ui.wait)}</p></div>` : ''}
  <footer class="bar"><p></p><button class="btn gold" data-act="join">Beszállok</button></footer>`;
}
const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}</div>`; };
let known = null; // akiket a gyülekezőben már láttunk: az újak ugranak be
function lobby() {
  const cnt = pool(G.cfg.origins, G.cfg.genres).length, host = isHost(), n = G.players.length, fresh = known ? G.players.filter(p => !known.has(p.id)).map(p => p.id) : [];
  known = new Set(G.players.map(p => p.id)); if (fresh.length) { snd.play('hello'); setTimeout(() => confetti(14), 150); }
  const seats = n < 2 ? 2 : n < MAXP ? 1 : 0, bosses = G.players.find(p => p.dev === G.host);
  return `<div class="burst" aria-hidden="true"></div>${head('Gyülekező', 'leave')}<div class="page lobby ${host ? '' : 'guest'}">
  <section class="ticket"><div class="tmain">${emblem()}<h2>Belépő a buliba</h2><p class="codebox" aria-label="Meghívókód: ${esc(G.code)}">${tiles(G.code)}</p><p>Olvasd be, vagy írd be a kódot itt:<br><b>${esc((location.host + location.pathname).replace(/\/$/, ''))}</b></p>
  <div class="row"><button class="btn small gold" data-act="share">Meghívó küldése</button><button class="btn small line" data-act="copy">Link másolása</button></div></div><div class="stub">${qr(inviteUrl())}</div></section>
  <section class="crew"><h2>${host ? (n < 2 ? 'Várjuk a többieket…' : `Már ${['ketten', 'hárman', 'négyen', 'öten', 'hatan', 'heten', 'nyolcan', 'kilencen', 'tízen'][n - 2] || n} vagytok!`) : 'Bent vagy! Mindjárt kezdünk.'}</h2><ul>${G.players.map((p, i) => `<li data-dev="${esc(p.dev)}" class="${fresh.includes(p.id) ? 'fresh' : ''}" style="--n:${i}">${avatar(p, 104, 'ok')}<b>${esc(p.name)}</b><small>${p.dev === DEV ? 'ez az eszköz' : p === bosses ? 'házigazda' : 'csatlakozott'}</small>${host && n > 1 && !(p.dev === DEV && G.players.filter(x => x.dev === DEV).length < 2) ? `<button class="icon" data-act="kick" data-i="${esc(p.id)}" aria-label="${esc(p.name)} eltávolítása">${ICON.x}</button>` : ''}</li>`).join('')}${'<li class="seat" aria-hidden="true"><span>?</span><b>Szabad hely</b></li>'.repeat(seats)}</ul>
  <p class="note">${G.cfg.goal} dalig megy a játék, ${cnt} dal van a pakliban.</p></section></div>
  <footer class="bar">${host ? `<p>${n < 2 ? 'Legalább ketten kelletek.' : `<b>${n} játékos</b> készen áll`}</p><button class="btn gold" data-act="startonline" ${n < 2 ? 'disabled' : ''}>Kezdjük!</button>` : '<p>Várjuk, hogy a házigazda elindítsa a játékot.</p>'}</footer>`;
}
const card = (id, cls = '', n = 0) => { const s = song(id); return `<li style="--n:${n}" class="card d${dec(s.y)} ${cls}"><b>${s.y}</b><span><i>${esc(s.t)}</i>${esc(s.a)}</span></li>`; };
function timeline(p, live) {
  const c = p.cards, y = i => song(c[i]).y, out = [];
  for (let i = 0; i <= c.length; i++) {
    if (live) {
      const lab = i === 0 ? `${y(0)} előtt` : i === c.length ? `${y(i - 1)} után` : y(i - 1) === y(i) ? `${y(i)}` : `${y(i - 1)} és ${y(i)} között`;
      out.push(`<li class="slot" style="--n:${i}"><button data-act="pick" data-i="${i}" aria-pressed="${ui.pick === i}" data-lab="${lab}" aria-label="Ide: ${lab}"><span>${ui.pick === i ? 'Ide teszem' : lab}</span></button></li>`);
    }
    if (i < c.length) out.push(card(c[i], G.step === 'reveal' && c[i] === G.song ? 'new' : '', i));
  }
  return `<ol class="tl ${live ? 'live' : ''}">${out.join('')}</ol>`;
}
const scores = () => `<div class="scores">${G.players.map((p, i) => `<button data-act="peek" data-i="${i}" data-dev="${G.online ? esc(p.dev) : DEV}" class="${G.phase === 'play' && i === G.turn ? 'cur' : ''} ${G.step === 'reveal' && G.res?.ok && i === G.turn ? 'bump' : ''}" aria-label="${esc(p.name)}: ${G.cfg.goal} dalból ${p.cards.length} megvan">${avatar(p, 34)}<span>${esc(p.name)}<b>${p.cards.length}<small> / ${G.cfg.goal}</small></b></span></button>`).join('')}</div>`;
function player() {
  const d = dj(), a = actor(), iDj = G.online && d && d.dev === DEV && a.dev !== DEV;
  return `<div class="player ${au.paused ? '' : 'on'}" style="--t:0;--ph:-${Math.round(performance.now() % 2200)}ms"><div class="disc">${notes}${vinyl}<svg class="arm" viewBox="0 0 100 200" aria-hidden="true"><circle cx="70" cy="24" r="17" fill="#ffc53a"/><path d="M70 24v92L38 166" fill="none" stroke="#fff1e6" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M44 152l-20 28 12 8 18-28z" fill="#ffc53a"/></svg>
  <button id="clip" data-act="clip" aria-label="Részlet lejátszása">${ICON.play}</button></div>
  <div class="ptext"><p>${iDj ? `<b>Te vagy a DJ!</b> Indítsd el a dalt, de ne áruld el a címét.` : d ? `<b>DJ: ${esc(d.name)}</b> A lemezre koppintva részlet szól, a teljes dalt a DJ indítja.` : 'A lemezre koppintva részlet szól.'}</p>
  ${iDj ? `<a class="btn small" href="${link(song(G.song))}" target="_blank" rel="noopener">Elindítom: ${SVC[prefs.svc]}</a><button class="text" data-act="menu">Másik zeneappot használok</button>` : G.online && d && a.dev === DEV && d.dev !== DEV ? '<button class="text" data-act="full">Nincs kéznél a DJ? Teljes dal</button>' : G.phase === 'duel' && !d ? '' : `<button class="btn line small" data-act="full">Teljes dal: ${SVC[prefs.svc]}</button>`}</div></div>`;
}
function reveal() {
  const s = song(G.song), ok = G.res?.ok, w = ok ? ['Talált!', 'Daliás!', 'Ez az!'] : ['Mellé!', 'Most nem!', 'Hajszál híján!'];
  return `<div class="reveal ${G.phase === 'duel' ? '' : ok ? 'ok' : 'no'}"><div class="flip"><div class="back" aria-hidden="true">${vinyl}</div><div class="sleeve d${dec(s.y)}"><b>${s.y}</b><span><i>${esc(s.t)}</i>${esc(s.a)}</span></div></div>
  <div class="verdict">${G.phase === 'duel' ? duelVerdict() : `<h2>${w[G.v % (ok ? 3 : 2)]}</h2><p>${ok ? `${esc(cur().name)} megszerezte a dalt.` : 'Ez a dal visszakerül a pakliba.'}</p>`}
  <p><button class="text" id="clip2" data-act="clip2">${au.paused ? 'Szóljon még!' : 'Zene leállítása'}</button> <a class="text" href="${link(s)}" target="_blank" rel="noopener">Megnyitom: ${SVC[prefs.svc]}</a></p>
  ${G.phase === 'play' && !ok && cur().cards.length && canAct() ? '<p><button class="text dim" data-act="accept">Vitás volt, mégis megadjuk</button></p>' : ''}</div></div>`;
}
// közös kijelzőn mindenki folyamatosan látja a saját, már megszerzett lapjait
const board = () => `<h2 class="bh">A többiek lapjai</h2><div class="board">${G.players.map((p, i) => i === G.turn ? '' : `<button data-act="peek" data-i="${i}" aria-label="${esc(p.name)} lapjai: ${p.cards.map(c => song(c).y).join(', ') || 'még nincs'}">${avatar(p, 34)}<span class="bn">${esc(p.name)}</span><span class="by">${p.cards.map(c => `<b class="d${dec(song(c).y)}">${song(c).y}</b>`).join('') || '<small>Még nincs lapja</small>'}</span></button>`).join('')}</div>`;
const tipText = l => {
  const a = Number(l.a), b = Number(l.b), nil = v => v === null || v === undefined;
  if (l.k === 'd') return decName(a) || '';
  if (l.k === 'y') return `pontosan ${a}`;
  return nil(l.a) ? `${b} előtt` : nil(l.b) ? `${a} után` : a === b ? `${a}` : `${a} és ${b} között`;
};
const tipList = (rows, who) => rows.length ? `<ol class="tips">${[...rows].reverse().map(l => {
  const p = G.players.find(q => q.id === l.p), s = song(l.s);
  return `<li class="${l.ok ? 'hit' : ''}">${who ? avatar(p, 34) : ''}<div><p>${who ? `<b>${esc(p.name)}</b> ` : ''}${tipText(l)}</p><p class="ts"><b class="d${dec(s.y)}">${s.y}</b><span>${esc(s.t)}, ${esc(s.a)}</span></p></div><em>${l.k === 'y' ? (l.ok ? 'Legközelebb' : 'Távolabb') : l.v ? 'Megadva' : l.ok ? 'Talált' : 'Mellé'}</em></li>`;
}).join('')}</ol>` : '<p class="note">Még nincs tipp.</p>';
const tipsOf = id => (G.log || []).filter(l => G.players.some(p => p.id === l.p) && (!id || l.p === id));
const logDlg = (id = '') => {
  const rows = tipsOf(id);
  show(`<h2>Eddigi tippek</h2><div class="chips"><button data-act="log" data-i="" aria-pressed="${!id}">Mindenki</button>${G.players.map(p => { const t = tipsOf(p.id); return `<button data-act="log" data-i="${esc(p.id)}" aria-pressed="${id === p.id}">${esc(p.name)} <small>${t.filter(l => l.ok).length} / ${t.length}</small></button>`; }).join('')}</div>${tipList(rows, !id)}`, 'log');
};
const notMine = a => `<footer class="bar"><p><b>${esc(a.name)}</b> következik.</p><button class="btn line small" data-act="over">Lépek helyette</button></footer>`;
const topbar = t => `<header class="top game">${scores()}<button class="tipbtn" data-act="log" data-i="" aria-label="Eddigi tippek">${ICON.log}<span>Tippek</span></button><button class="icon" data-act="menu" aria-label="Menü">${ICON.menu}</button></header><p id="offline" class="offline" hidden>Megszakadt a kapcsolat, újrapróbáljuk…</p>`;
function play() {
  const p = cur(), s = song(G.song), act = canAct(), entry = !p.cards.length, rev = G.step === 'reveal';
  const hints = [G.used.info && `Ezt halljátok: <b>${esc(s.a)}: ${esc(s.t)}</b>`, G.used.dec && `Évtized: <b>${decName(dec(s.y))}</b>`].filter(Boolean);
  const decs = [...new Set(pool(G.cfg.origins, G.cfg.genres).map(x => dec(x.y)))].sort();
  const others = G.online && p.dev !== DEV ? G.players.filter(q => q.dev === DEV) : [];
  return `${topbar()}<div class="page play ${G.online ? '' : 'shared'}"><section class="stage"><h1 class="turn">${avatar(p, 72, rev ? (G.res?.ok ? 'ok' : 'jaj') : '')}<span>${rev ? esc(p.name) : G.online && p.dev === DEV && G.players.filter(q => q.dev === DEV).length === 1 ? 'Te jössz!' : `${esc(p.name)}${G.online && p.dev !== DEV ? ' tippel' : ', te jössz!'}`}</span></h1>
  ${rev ? reveal() : player()}${hints.length && !rev ? `<p class="hint">${hints.join('<br>')}</p>` : ''}</section>
  <section class="table"><h2>${rev ? `${esc(p.name)} idővonala` : entry ? 'Melyik évtizedből szól?' : act ? 'Hová illik ez a dal?' : `${esc(p.name)} idővonala`}</h2>
  ${entry && !rev ? `<div class="decs">${decs.map(d => `<button class="d${d}" data-act="pick" data-i="${d}" aria-pressed="${ui.pick === d}" ${act ? '' : 'disabled'}>${d === 1950 ? "'50-es évek <small>vagy korábbi</small>" : decName(d)}</button>`).join('')}</div>` : p.cards.length ? timeline(p, act && !rev) : '<p class="note">Még üres. A következő körben újra próbálkozhat.</p>'}
  ${others.map(q => `<h2>${others.length > 1 ? esc(q.name) + ' idővonala' : 'A te idővonalad'}</h2>${q.cards.length ? timeline(q) : '<p class="note">Még üres.</p>'}`).join('')}${G.online ? '' : board()}</section></div>
  ${rev ? `<footer class="bar"><p>${G.players.length > 1 ? `Jön: <b>${esc(G.players[(G.turn + 1) % G.players.length].name)}</b>` : ''}</p><button class="btn gold" data-act="next">Tovább</button></footer>`
    : act ? `<footer class="bar"><div class="helps">${Object.entries(HELPS).map(([k, [l, t]]) => `<button data-act="help" data-k="${k}" title="${t}" ${p.helps[k] && !(k === 'dec' && entry) ? '' : 'disabled'}>${l}${k === 'skip' ? ` <b class="cnt" aria-label="még ${p.helps.skip} maradt">${p.helps.skip}</b>` : ''}</button>`).join('')}</div><button class="btn gold" data-act="place" ${ui.pick === null ? 'disabled' : ''}>Erre tippelek</button></footer>` : notMine(p)}`;
}
// a szöveg jogvédett, ezért csak keresésre mutatunk
const lyrics = s => 'https://www.google.com/search?q=' + encodeURIComponent(`${s.a} ${s.t} ${s.o === 'HU' ? 'dalszöveg' : 'lyrics'}`);
function end() {
  const w = G.players.find(p => p.id === G.winner), rank = [...G.players].sort((a, b) => (b === w) - (a === w) || b.cards.length - a.cards.length), l = rank.at(-1);
  return `<div class="end"><div class="poster"><div class="rays"></div>${hero}</div><div class="intro"><p class="lead">A dalok daliája</p><h1 class="logo" style="--len:${Math.max(4, ...String(w?.name).split(/\s+/).map(x => x.length))}">${esc(w?.name)}</h1><button class="text again" data-act="party">Ünnepeljünk még egyszer!</button>
  ${l && l !== w ? `<div class="sing"><h2>${esc(l.name)} énekel!</h2>${G.sing ? `<p>Ezt kérjük, hangosan: <b>${esc(song(G.sing).a)}: ${esc(song(G.sing).t)}</b></p><div class="row"><a class="btn small gold" href="${lyrics(song(G.sing))}" target="_blank" rel="noopener">Dalszöveg</a><a class="btn small line" href="${link(song(G.sing))}" target="_blank" rel="noopener">Eredeti dal: ${SVC[prefs.svc]}</a></div>` : l.cards.length ? `<p>${esc(w.name)}, válassz egy dalt ${esc(l.name)} lapjai közül!</p><div class="chips">${l.cards.map(c => `<button data-act="sing" data-i="${c}">${esc(song(c).t)}</button>`).join('')}</div>` : '<p>Nincs lapja, úgyhogy azt énekel, amit akar.</p>'}</div>` : ''}
  <ol class="rank">${rank.map(p => `<li>${avatar(p, 46, p === w ? 'ok' : '')}<span>${esc(p.name)}</span><b>${p.cards.length} dal</b></li>`).join('')}</ol>
  <div class="row"><button class="btn gold" data-act="rematch">Visszavágó</button><button class="btn line" data-act="log" data-i="">Eddigi tippek</button><button class="btn line" data-act="quit">Főmenü</button></div></div></div>`;
}
const RULES = `<h2>Így kell játszani</h2><ol class="rules"><li><b>Szól a zene.</b> A soron lévő játékos meghallgatja a dalt. A lemezre koppintva 30 másodperces részlet indul. A teljes dalt a DJ, vagyis a következő játékos nyitja meg a saját telefonján, hogy a cím titok maradjon.</li>
<li><b>Beszállás.</b> Az első lapodért találd el, melyik évtizedből való a dal. Ha nem sikerül, a következő körben újra próbálhatod.</li>
<li><b>Idővonal.</b> Innentől azt mondd meg, hová illik a dal a lapjaid közé: melyiknél régebbi, melyiknél újabb. Az azonos évű lapok sorrendje mindegy.</li>
<li><b>Segítségek.</b> Egyszer megnézheted az előadót és a címet, és egyszer megtudhatod az évtizedet. Másik dalt a játék hosszától függően kérhetsz: 6 dalos játékban egyszer, 8 dalosban kétszer, 10 dalosban háromszor.</li>
<li><b>Győzelem.</b> Ha valaki összegyűjti a kellő számú dalt, a kört még végigjátsszátok. Ha többen is célba értek, párbaj dönt: az nyer, aki közelebb tippel a pontos évhez.</li>
<li><b>Zálog.</b> A győztes kiválaszt egy dalt az utolsó helyezett lapjai közül, és azt el kell énekelni.</li></ol><p class="note">Az évszám a dal első megjelenését jelenti. Ha vitatjátok, a „Vitás volt, mégis megadjuk” gombbal felülbírálhatjátok.</p>`;

/* ---------- ablakok ---------- */
function show(html, k = '') { dlg.dataset.k = k; dlg.innerHTML = `<button class="icon close" data-act="close" aria-label="Bezárás">${ICON.x}</button>${html}`; if (!dlg.open) dlg.showModal(); }
const fullDlg = () => {
  const s = song(G.song), d = dj();
  show(`<h2>Teljes dal a DJ-nek</h2><p>${d ? `<b>${esc(d.name)}</b>, olvasd be` : 'Olvasd be'} ezt a telefonoddal, és indítsd el a zenét. A címet ne mutasd meg senkinek!</p>${qr(link(s))}${seg('svc', SVC, prefs.svc)}
  <p><a class="btn small" href="${link(s)}" target="_blank" rel="noopener">Megnyitom ezen az eszközön</a></p><p class="note">A zeneappban látszik a cím, ezért ilyenkor csak a DJ nézze a képernyőt.</p>`, 'full');
};
const menuDlg = () => show(`<h2>Menü</h2>${G.online ? `<p>Meghívókód: <b class="incode">${esc(G.code)}</b></p>${qr(inviteUrl())}<div class="row"><button class="btn small" data-act="share">Meghívó küldése</button><button class="btn line small" data-act="copy">Link másolása</button></div>` : ''}<h3>Hol hallgatjátok?</h3>${seg('svc', SVC, prefs.svc)}<div class="row"><button class="btn line small" data-act="rules">Játékszabály</button><button class="btn line small" data-act="leave">Kilépés a főmenübe</button></div>${G.phase === 'play' && G.players.length > 2 && (isHost() || !seenNow(G.host)) ? `<details><summary>Valaki kiszállt?</summary><div class="chips">${G.players.map(p => `<button data-act="drop" data-i="${esc(p.id)}">${esc(p.name)} kivétele</button>`).join('')}</div></details>` : ''}<p class="note">A játék megmarad, a főmenüből folytathatjátok.</p>`);
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 3800); }
function confetti(n) {
  n = Number(n) || 26;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'confetti'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${Math.random() * 100}%;--x:${(Math.random() - .5) * 200}px;--r:${Math.random() * 900 - 450}deg;animation-delay:${Math.random() * .5}s;background:var(--p${i % 8})"></i>`).join('');
  document.body.append(b); setTimeout(() => b.remove(), 3500);
}

/* ---------- a soron lévő játékos színe ---------- */
const toneEl = document.createElement('div'); toneEl.id = 'tone'; toneEl.setAttribute('aria-hidden', 'true'); document.body.prepend(toneEl);
let toneNow = '', toneT;
function tone() {
  const p = ui.screen === 'game' && G && (G.phase === 'play' || G.phase === 'duel') ? (G.phase === 'duel' && G.step === 'reveal' ? null : actor()) : null;
  const t = p ? `var(--t${Math.abs(p.c) % 10})` : ''; if (t === toneNow) return;
  toneNow = t; clearTimeout(toneT);
  toneEl.style.background = t || 'var(--red)'; toneEl.classList.remove('go'); void toneEl.offsetWidth; toneEl.classList.add('go');
  toneT = setTimeout(() => { document.body.style.background = t; toneEl.classList.remove('go'); }, 750);
}

/* ---------- vezérlés ---------- */
function render() {
  const f = document.activeElement?.id, y = scrollY, sl = $('.scores')?.scrollLeft;
  const v = ui.screen === 'game' ? (G ? { lobby, play, duel, end }[G.phase] : home) : { home, setup, join: joinView }[ui.screen];
  if (!(ui.screen === 'game' && G?.phase === 'lobby')) known = null;
  app.innerHTML = v(); app.dataset.view = ui.screen === 'game' ? G.phase : ui.screen;
  const key = ui.screen + (ui.screen === 'game' && G ? G.phase + G.song + G.step : ''); app.classList.toggle('enter', key !== render.key); if (key !== render.key) { render.at = performance.now(); sceneChange(render.key); }
  if (key !== render.key) { scrollTo(0, 0); render.key = key; } else scrollTo(0, y);
  if ($('.scores')) { $('.scores').scrollLeft = sl || 0; $('.scores .cur')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  if (app.classList.contains('enter') && $('.tl .new')) { const k = key; setTimeout(() => { const n = $('.tl .new'), b = $('.bar'); if (n && render.key === k && n.getBoundingClientRect().bottom > b.getBoundingClientRect().top) n.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 1700); }
  if (f) document.getElementById(f)?.focus({ preventScroll: true });
  if (ui.screen !== 'game' || !G?.song || au.dataset.id !== String(G.song)) au.pause();
  syncAudio(); dots(); tone();
}
function go(s) { ui.screen = s; if (s === 'game') wake(); if (dlg.open) dlg.close(); render(); }
function leave() { clearInterval(joinTimer); Net.close(); au.pause(); if (location.hash) history.replaceState(null, '', location.pathname); go('home'); }
const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');

const A = {
  home: leave, leave, close: () => dlg.close(), rules: () => show(RULES), menu: menuDlg, full: fullDlg, clip: playClip, clip2: playClip, place, next, duelnext: duelNext, join,
  local() { ui.online = false; go('setup'); }, online() { ui.online = true; go('setup'); }, joinscreen() { ui.code = ''; ui.wait = ''; go('join'); },
  resume() { G = store.get('game'); G.players.forEach(p => p.cards.sort((a, b) => song(a).y - song(b).y)); if (G.online) net(G.code); go('game'); },
  quit() { store.set('game', null); leave(); },
  set(d) { if (d.k === 'preset') prefs.origins = d.v === 'hu' ? ['HU'] : d.v === 'int' ? ['US', 'UK', 'EU', 'WW'] : Object.keys(ORIGINS); else prefs[d.k] = d.k === 'goal' ? +d.v : d.v; savePrefs(); render(); if (dlg.open) dlg.dataset.k === 'full' ? fullDlg() : menuDlg(); },
  allgen() { prefs.genres = Object.keys(GENRES); savePrefs(); render(); },
  chip(d) { const all = Object.keys(d.k === 'genres' ? GENRES : ORIGINS), a = prefs[d.k]; let n = a.length === all.length ? [d.v] : a.includes(d.v) ? a.filter(x => x !== d.v) : [...a, d.v]; prefs[d.k] = n.length ? n : all; savePrefs(); render(); },
  look(d) { const f = figs(d.k)[+d.i]; f.lk = (f.lk + 1) % LOOKS; savePrefs(); render(); document.querySelector(`.face[data-i="${d.i}"] .av`)?.classList.add('hop'); },
  sex(d) { const f = figs(d.k)[+d.i]; f.sx = f.sx === 'f' ? 'm' : 'f'; savePrefs(); render(); document.querySelector(`.face[data-i="${d.i}"] .av`)?.classList.add('hop'); },
  addname(d) { prefs[d.k].push(''); render(); document.getElementById(d.k + (prefs[d.k].length - 1))?.focus(); },
  delname(d) { figs(d.k).splice(+d.i, 1); prefs[d.k].splice(+d.i, 1); savePrefs(); render(); },
  start() { const n = people('names'); if (n.length < 2) return toast('Írjátok be legalább két játékos nevét!'); if (pool().length < need(n.length)) return toast('Ennyi játékoshoz több dal kell. Válasszatok még műfajt!'); savePrefs(); newGame(false, n); deal(); ui.screen = 'game'; wake(); commit(); },
  create() { const n = people('me'); if (!n.length) return toast('Írd be a neved!'); savePrefs(); ui.code = newCode(); newGame(true, n); net(ui.code); ui.screen = 'game'; commit(); },
  startonline() { if (pool(G.cfg.origins, G.cfg.genres).length < G.players.length * G.cfg.goal + 5) return toast('Ennyi játékoshoz kevés a dal. Nyissatok új szobát több műfajjal!'); deal(); commit(); },
  kick(d) { G.players = G.players.filter(p => p.id !== d.i); commit(); },
  drop(d) {
    const i = G.players.findIndex(p => p.id === d.i); if (i < 0 || G.phase !== 'play' || G.players.length < 3) return;
    const now = i === G.turn, n = G.players.length - 1;
    G.discard.push(...G.players[i].cards.filter(c => c !== G.song)); G.players.splice(i, 1);
    if (i < G.turn) G.turn--; G.turn %= n; if (i < G.first) G.first--; G.first %= n;
    if (now) { if (!G.discard.includes(G.song)) G.discard.push(G.song); draw(); ui.pick = null; }
    dlg.close(); commit();
  },
  async share() { const u = inviteUrl(); try { if (navigator.share) return await navigator.share({ title: 'Daliás idők', text: 'Gyere, játsszunk zenés idővonalasat!', url: u }); } catch (e) { if (e.name === 'AbortError') return; } A.copy(); },
  async copy() { try { await navigator.clipboard.writeText(inviteUrl()); toast('A linket kimásoltuk.'); } catch { toast(inviteUrl()); } },
  pick(d) {
    ui.pick = ui.pick === +d.i ? null : +d.i;
    document.querySelectorAll('[data-act=pick]').forEach(b => {
      const on = +b.dataset.i === ui.pick; b.setAttribute('aria-pressed', on);
      if (b.dataset.lab) b.firstChild.textContent = on ? 'Ide teszem' : b.dataset.lab;
    });
    const g = $('[data-act=place]'); if (g) g.disabled = ui.pick === null;
  },
  over() { ui.over = actor().id + G.song; render(); },
  help(d) {
    const p = cur(); if (!p.helps[d.k] || G.step !== 'guess') return; p.helps[d.k]--;
    if (d.k === 'skip') { G.discard.push(G.song); draw(); ui.pick = null; } else G.used[d.k] = 1; commit();
  },
  accept() { const p = cur(); if (G.res.ok) return; G.discard = G.discard.filter(x => x !== G.song); insert(p, G.song); G.res = { ok: true }; const l = G.log?.at(-1); if (l) { l.ok = true; l.v = 1; } commit(); },
  log(d) { logDlg(d.i || ''); dlg.scrollTop = 0; },
  peek(d) { const p = G.players[+d.i]; show(`<h2>${esc(p.name)}</h2>${p.cards.length ? `<ol class="tl list">${p.cards.map(c => card(c)).join('')}</ol>` : '<p>Még nincs dala.</p>'}<h3>Eddigi tippjei</h3>${tipList(tipsOf(p.id), false)}`); },
  yr(d) { setYear(ui.year === null ? 1983 : ui.year + +d.v); }, partyend: partyEnd, party: celebrate,
  duelgo() { if (ui.year !== null) duelGuess(ui.year); }, sing(d) { G.sing = +d.i; commit(); },
  rematch() { G.phase = 'lobby'; if (G.online) { G.host = DEV; G.players.forEach(p => p.cards = []); commit(); } else { deal(); commit(); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (['next', 'duelnext', 'duelgo', 'place', 'rematch', 'quit'].includes(b.dataset.act) && performance.now() - render.at < 700) return;
  A[b.dataset.act]?.(b.dataset);
});
document.addEventListener('input', e => {
  const d = e.target.dataset; if (e.target.id === 'yrng') return setYear(e.target.value); if (d.in === 'code') { ui.code = e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); document.querySelectorAll('.tiles i').forEach((t, i) => { const c = ui.code[i] || ''; if (c && c !== t.textContent) t.animate?.([{ transform: 'scale(.6)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 220); t.textContent = c; t.className = `${c ? 'full' : ''} ${i === Math.min(5, ui.code.length) ? 'next' : ''}`; }); if (ui.code.length === 6) document.getElementById('me0')?.value || document.getElementById('me0')?.focus(); } else if (d.in) { prefs[d.in][+d.i] = e.target.value; savePrefs(); if (d.in === 'names') { const w = $('.bar p'), n = prefs.names.filter(x => x.trim()).length, few = pool().length < need(n); w.className = few ? 'warn' : ''; $('.bar .btn').disabled = few; w.innerHTML = `<b>${pool().length} dal</b> ${few ? `kevés, legalább ${need(n)} kell. Válassz még!` : 'van a pakliban'}`; } }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.names input')) { const i = [...document.querySelectorAll('.names input')], n = i[i.indexOf(e.target) + 1]; n ? n.focus() : e.target.blur(); } });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function route() {
  const c = location.hash.slice(1).toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) return false;
  const s = store.get('game'); if (s && valid(s) && s.code === c && s.players.some(p => p.dev === DEV)) { G = s; net(c); go('game'); return true; }
  ui.code = c; ui.wait = ''; go('join'); return true;
}
addEventListener('hashchange', route);
if (!route()) render();
