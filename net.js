// Közös játék több eszközön: a teljes játékállás titkosítva megy át két nyilvános
// MQTT-közvetítőn; a kulcs a meghívókódból készül, a közvetítő csak zagyvaságot lát.
const Net = (() => {
  const URLS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  let clients = [], key, topic, code = null, cb = {}, loading, ready = Promise.resolve();
  const enc = new TextEncoder(), dec = new TextDecoder();
  const lib = () => loading ||= new Promise((ok, no) => {
    if (window.mqtt) return ok();
    const s = document.createElement('script'); s.src = 'vendor/mqtt.min.js';
    s.onload = ok; s.onerror = () => { loading = null; no(new Error('mqtt')); }; document.head.append(s);
  });
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  async function derive(c) {
    const base = await crypto.subtle.importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('dalias-idok-1'), iterations: 150000 }, base, 512);
    key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    topic = 'dalias-idok/' + hex(bits.slice(32, 48));
  }
  async function seal(o) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(o))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
  }
  async function unseal(b) {
    b = new Uint8Array(b);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
  }
  async function open(c, handlers) {
    close(); code = c; cb = handlers;
    ready = Promise.all([lib(), derive(c)]); await ready;
    if (code !== c) return;
    const T = topic;
    clients = URLS.map(u => {
      const m = mqtt.connect(u, { reconnectPeriod: 2000, connectTimeout: 8000, keepalive: 30, clean: true });
      m.on('connect', () => m.subscribe([T + '/s', T + '/r'], { qos: 1 }, () => cb.up?.()));
      m.on('close', () => cb.down?.(online()));
      m.on('error', () => {});
      m.on('message', async (t, p) => {
        if (!p.length || code !== c) return;
        try { const o = await unseal(p); t.endsWith('/s') ? cb.state?.(o) : cb.req?.(o); } catch { /* idegen üzenet */ }
      });
      return m;
    });
  }
  async function send(sub, o, retain) {
    const c = code; if (!c) return;
    try { await ready; } catch { return; }
    if (code !== c && o !== null) return;
    const cs = clients, p = o === null ? '' : await seal(o), t = topic + sub;
    for (const m of cs) if (m.connected || retain) m.publish(t, p, { qos: 1, retain });
  }
  const online = () => clients.some(m => m.connected);
  function close() { clients.forEach(m => m.end(true)); clients = []; code = null; }
  // telefonon a háttérbe került kapcsolat némán meghalhat: visszatéréskor újra csatlakozunk
  let hid = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (code && Date.now() - hid > 3000) open(code, cb); });
  return { open, close, online, state: s => send('/s', s, true), req: r => send('/r', r, false), wipe: () => send('/s', null, true), get code() { return code; } };
})();
