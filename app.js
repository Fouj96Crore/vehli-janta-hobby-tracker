/* Vehli Janta — plain JS, no frameworks. Data lives in localStorage (+ IndexedDB for photos). */
{
const { iconSVG, tints: TINTS, keys: ICON_KEYS, list: ICON_LIST } = window.HHM_ICONS;
const ASKV = window.HHM_ASKV || [];
const PANKTIS = [...(window.HHM_PANKTIS || []), ...(window.HHM_PANKTIS_MORE || [])];
const KEY = 'hhm.v1';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const BANIS = window.HHM_BANIS || [];
const BLIB = id => BANIS.find(b => b.id === id);
const NITNEM = ['JAPJ', 'JAAP', 'TPSS', 'BNCP', 'ANND', 'RHRS', 'SHLA'];
const NIT_ALT = ['RHBD']; // other versions of a Nitnem bani: shown under Nitnem, not added by default
const isNit = src => NITNEM.includes(src) || NIT_ALT.includes(src);
// Rehras Sahib became the Damdami Taksal version (23 parts, was 12). Old part -> new part, so progress carries over.
const RHRS_MAP = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 7, 6: 17, 7: 18, 8: 19, 9: 20, 10: 21, 11: 22 };
const BGROUPS = [['nitnem', 'Nitnem · the 7 banis'], ['kirtan', 'Aarti and kirtan'], ['more', 'More banis']];
function newBani(src) { const L = BLIB(src); return { id: uid(), src, name: L.name, g: L.g, by: L.by, lv: {}, added: ymd(), ...(src === 'RHRS' ? { rv: 'T' } : {}) }; }
const seedBanis = () => NITNEM.filter(BLIB).map(newBani);
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDay = s => parseYmd(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const monthKey = s => s.slice(0, 7);
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------------- seed data ---------------- */
// step format: "minutes|energy|text"  energy: c = cozy/tired, n = normal, i = inspired
const SEED = [
  ['museum', 'Art Museum', 'rose', [
    '15|c|Browse one painting in the Belvedere or KHM online collection and note one detail you love',
    '15|n|Write down three artworks in Vienna you want to see in person',
    '45|c|Watch one short video about Klimt, Schiele or Kolo Moser',
    '45|n|Pick a museum for the break and check opening times (federal museums are free under 19)',
    '120|i|Go: Belvedere, KHM, Albertina or Leopold. Sketch one artwork small in your notebook']],
  ['globe', 'GeoGuessr', 'sky', [
    '15|c|One relaxed round on a world map, no pressure, just look around',
    '15|n|Learn one country\'s bollards or road lines, then try to spot it',
    '45|n|Play three rounds and write down the one clue that helped most',
    '45|i|Study one region (say the Balkans): plates, language, poles. Then play a regional map',
    '120|i|Draw your own cheat-sheet page for one region']],
  ['phone', 'DIY Phone Case', 'mint', [
    '15|c|Save five phone-case pictures you love as references',
    '15|n|Check your supplies and note what is missing',
    '45|n|Sketch three designs at real Pixel size',
    '45|i|Press a few flowers or leaves between heavy books for later',
    '120|i|Make it: paint, decoupage or pressed flowers on a clear case, then seal it']],
  ['crochet', 'Crochet', 'peach', [
    '15|c|Crochet three rows of whatever is on your hook. Nothing new',
    '15|n|Practise one stitch you feel unsure about on a tiny swatch',
    '45|n|Make one granny square',
    '45|i|Follow one pattern step for a small amigurumi part (a leg, an ear)',
    '120|i|Finish a small thing from start to end: a coaster or a flower']],
  ['knit', 'Knitting', 'lilac', [
    '15|c|Knit two rows of plain garter stitch, cozy mode',
    '45|n|Swatch a new stitch, seed or rib, 20 stitches wide',
    '45|i|Learn a new cast-on (long-tail or cable)',
    '120|i|Two hours on a scarf or headband with a podcast on']],
  ['sewing', 'Sewing', 'clay', [
    '15|c|Sort your fabric scraps by colour. It counts',
    '15|n|Practise a hand stitch on scrap: running, back or ladder stitch',
    '45|n|Sew a tiny pouch or scrunchie from scraps',
    '120|i|Trace or draft a simple pattern and cut the pieces']],
  ['tablet', 'Adobe Fresco / Drawing with Math', 'sky', [
    '15|c|Warm up: ten circles and ten straight lines, freehand',
    '15|n|Draw a curve from a formula (y = sin x, a spiral) by eye',
    '45|n|Build a pattern with the symmetry or rotation tools',
    '45|i|Try a golden-spiral or Fibonacci composition',
    '120|i|Finish a piece mixing math (grids, curves, tessellations) with watercolour brushes']],
  ['pot', 'Cooking', 'butter', [
    '15|c|Choose one recipe for this week and check the ingredients',
    '45|n|Cook one simple dish and give it one new twist',
    '45|n|Practise one knife skill: dice an onion evenly',
    '45|i|Cook a dish from a country you met in GeoGuessr',
    '120|i|Cook a full meal for your family, maybe Punjabi and Austrian fusion']],
  ['piano', 'Piano', 'lilac', [
    '15|c|Play something you already know, just for the sound',
    '15|n|Scales: C, G and F major, hands separately then together',
    '45|n|Learn four new bars of a piece, slowly',
    '45|i|Pick a song you love and find its chords by ear',
    '120|i|Learn a full section and record yourself playing it']],
  ['hand', 'Sign Language (ÖGS)', 'mint', [
    '15|c|Learn five signs for things in your room',
    '15|n|Fingerspell your name and three friends\' names',
    '45|n|Watch one ÖGS lesson video and copy along',
    '45|i|Learn a mini dialogue: greet, ask a name, say thanks',
    '120|i|Sign along to a short song or story']],
  ['calendar', 'Doomsday Algorithm', 'butter', [
    '15|c|Do three dates in the built-in trainer',
    '15|n|Memorise the doomsday dates: 4/4, 6/6, 8/8, 10/10, 12/12, 9/5, 5/9, 7/11, 11/7',
    '45|n|Learn the "odd + 11" rule for a year\'s anchor day',
    '45|i|Ten random dates in a row in the trainer, no stress']],
  ['bee', 'Watercolour + Calligraphy', 'butter', [
    '15|c|Paint a page of loose colour swatches',
    '15|n|Write the alphabet once in your calligraphy hand',
    '45|n|Paint one small bee with wet-on-wet stripes',
    '45|i|Letter one word you love and add a painted bee',
    '120|i|Make a finished card: bees, flowers and a lettered quote']],
  ['headphones', 'Songs / Beats', 'rose', [
    '15|c|Listen to one song closely and tap along to the beat',
    '15|n|Make a four-bar drum loop',
    '45|n|Recreate a beat from a song you love',
    '45|i|Write four lines of lyrics or one melody hook',
    '120|i|Finish a one-minute beat and export it']]
];
const parseStep = s => { const [t, e, ...rest] = s.split('|'); return { id: uid(), t: +t, e, text: rest.join('|') }; };

function freshState() {
  const hobbies = SEED.map(([icon, name, tint, steps]) => ({ id: uid(), name, icon, tint, active: false, steps: steps.map(parseStep) }));
  ['Crochet', 'Piano', 'Watercolour + Calligraphy'].forEach(n => { const h = hobbies.find(x => x.name === n); if (h) h.active = true; });
  const byName = n => hobbies.find(h => h.name === n)?.id;
  return {
    v: 1,
    settings: { theme: 'light', includeSikhi: true, includeLearn: true, lightDefault: true, name: '', nameAsked: false },
    hobbies,
    projects: [{
      id: uid(), name: 'Gatra Loopi', icon: 'bag', tint: 'peach', how: 'undecided', status: 'dreaming',
      hobbyIds: [byName('Sewing'), byName('Crochet'), byName('Knitting')].filter(Boolean),
      steps: ['15|c|Collect five inspiration pictures', '45|n|Decide: sew, crochet or knit? Make a tiny test swatch of each', '45|i|Sketch the design with rough measurements', '120|i|Start making it'].map(s => ({ ...parseStep(s), done: false })),
      note: ''
    }],
    log: [],
    events: [],
    shelf: [],
    plan: {},
    memories: [],
    breaks: [christmasBreak(new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear())],
    learn: {
      topics: [
        ['hand', 'Austrian Sign Language and Deaf culture in Vienna', 'Language', 'Find one ÖGS video channel you like'],
        ['museum', 'Vienna 1900: Klimt, Schiele and the Secession', 'Art', 'Look up why the Secession building has a golden cabbage on top'],
        ['map', 'Why roads look different around the world', 'Geography', 'Compare road lines in three countries'],
        ['calendar', 'How our calendar works (the Gregorian reform)', 'History & math', 'Find out which ten days disappeared in 1582'],
        ['bee', 'How a beehive makes decisions', 'Nature', 'Read about the waggle dance'],
        ['pot', 'Punjab: its history through food', 'History', 'Ask a family member about one dish and its story']
      ].map(([icon, title, area, next]) => ({ id: uid(), icon, title, area, next, status: 'curious', notes: '' })),
      wonders: []
    },
    sikhi: {
      books: [], shabads: [],
      sehaj: { ang: 0, sessions: [], current: null, history: [] },
      askv: {}, banis: seedBanis()
    },
    last: {}
  };
}

/* ---------------- storage ---------------- */
let S;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); migrate(); return; } } catch (e) { console.warn(e); }
  S = freshState(); save();
}
function migrate() {
  const f = freshState();
  for (const k of Object.keys(f)) if (S[k] === undefined) S[k] = f[k];
  S.settings = { ...f.settings, ...S.settings };
  if (!S.settings.lightDefault) { S.settings.theme = 'light'; S.settings.lightDefault = true; }
  S.sikhi = { ...f.sikhi, ...S.sikhi };
  if (!Array.isArray(S.sikhi.banis)) S.sikhi.banis = seedBanis();
  S.sikhi.banis.forEach(b => { const L = b.src && BLIB(b.src); if (L) b.g = L.g; });
  S.sikhi.banis.forEach(b => {
    if (b.src !== 'RHRS' || b.rv === 'T') return;
    const lv = {}; for (const [o, n] of Object.entries(RHRS_MAP)) if (b.lv[o]) lv[n] = b.lv[o];
    if (lv[7] === 2) lv[7] = 1; // Benti Chaupai now runs on to 403 here, so the new lines start as "learning"
    b.lv = lv; b.rv = 'T';
  });
  S.learn = { ...f.learn, ...S.learn };
  const old = S.sikhi.sehaj || {};
  const sp = S.sikhi.sehaj = { ...f.sikhi.sehaj, ...old };
  if (old.current === undefined) sp.current = (old.ang > 0) ? { id: uid(), start: old.sessions?.[0]?.d || ymd(), target: '', goal: 0, place: '', notes: '', ang: old.ang, sessions: old.sessions || [], hukam: {}, end: null } : null;
  sp.history ||= [];
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Storage might be full.'); } }

// IndexedDB for photos
const idb = (() => {
  let dbp;
  const open = () => dbp ??= new Promise((res, rej) => {
    try {
      const r = indexedDB.open('hhm-photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('img');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('img', mode); const st = t.objectStore('img'); const out = fn(st); t.oncomplete = () => res(out?.result); t.onerror = () => rej(t.error); }); };
  return {
    put: (k, v) => tx('readwrite', s => s.put(v, k)),
    get: k => tx('readonly', s => s.get(k)),
    del: k => tx('readwrite', s => s.delete(k)),
    clear: () => tx('readwrite', s => s.clear())
  };
})();
const imgCache = new Map();
async function imgURL(id) { if (imgCache.has(id)) return imgCache.get(id); let v = null; try { v = await idb.get(id); } catch (e) { } imgCache.set(id, v); return v; }

/* ---------------- helpers ---------------- */
const hobby = id => S.hobbies.find(h => h.id === id);
const actives = () => S.hobbies.filter(h => h.active);
const MAX_ACTIVE = 3;
const SPECIAL = { sikhi: { name: 'Sikhi', icon: 'lamp', tint: 'butter' }, learn: { name: 'Learning', icon: 'telescope', tint: 'sky' }, rest: { name: 'Rest', icon: 'moon', tint: 'lilac' }, memory: { name: 'Memory page', icon: 'star', tint: 'butter' } };
const who = id => hobby(id) || S.projects.find(p => p.id === id) || SPECIAL[id] || { name: 'Something', icon: 'star', tint: 'peach' };
const ico = (o, size = 48) => iconSVG(o.icon, o.tint, size);
const TIMES = [[15, '15 min', 'a little window'], [45, '45 min', 'a proper session'], [120, '2 h+', 'a big afternoon']];
const ENERGY = [['c', 'Cozy / tired'], ['n', 'Normal'], ['i', 'Inspired']];
const KINDS = [['practiced', 'Practised'], ['made', 'Made something'], ['learned', 'Learned'], ['rested', 'Rested']];
const KIND_LABEL = { reflected: 'Reflection' };
const LEVEL = ['Not yet', 'Learning', 'Kanth'];
function addEvent(t, k, text, n = 1) { S.events.push({ id: uid(), d: ymd(), t, k, text, n }); }

/* ---------------- toast & sheet ---------------- */
let toastTimer;
function toast(msg, undo) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>` + (undo ? '<button type="button">Undo</button>' : '');
  el.hidden = false;
  if (undo) $('button', el).onclick = () => { undo(); el.hidden = true; };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, undo ? 5000 : 2600);
}
function openSheet(html, onMount) {
  const w = $('#sheetWrap'), sh = $('#sheet');
  sh.innerHTML = '<div class="grab"></div>' + html;
  w.hidden = false;
  onMount && onMount(sh);
  setTimeout(() => (sh.querySelector('[autofocus]') || sh).focus?.(), 30);
}
function closeSheet() { $('#sheetWrap').hidden = true; $('#sheet').innerHTML = ''; }
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheetWrap').hidden) closeSheet(); });

/* ---------------- theme ---------------- */
function applyTheme() {
  const t = S.settings.theme;
  // Inline color-scheme wins over any data-theme the host page (e.g. an embedding viewer) puts on <html>.
  const r = document.documentElement;
  r.dataset.hhmTheme = t;
  r.style.colorScheme = t === 'auto' ? '' : t;
  if (t !== 'auto') r.setAttribute('data-theme', t);
  document.querySelectorAll('meta[name=theme-color]').forEach(m => m.media = t === 'auto' ? m.dataset.media || m.media : (m.dataset.media ||= m.media, (m.content === '#191218') === (t === 'dark') ? 'all' : 'not all'));
}

/* ---------------- routing ---------------- */
const TABS = [['now', 'Now', 'star', 'peach'], ['hobbies', 'Hobbies', 'crochet', 'peach'], ['journal', 'Journal', 'book', 'peach'], ['sikhi', 'Sikhi', 'lamp', 'peach'], ['more', 'More', 'plant', 'peach']];
const ROUTES = { now: viewNow, hobbies: viewHobbies, journal: viewJournal, shelf: viewJournal, sikhi: viewSikhi, 'asa-di-vaar': viewAskv, bani: viewBani, 'sehaj-path': viewSehaj, more: viewMore, plan: viewPlan, breaks: viewBreaks, learn: viewLearn, recap: viewRecap, doomsday: viewDoomsday, backup: viewBackup };
const PARENT = { shelf: 'journal', 'asa-di-vaar': 'sikhi', 'sehaj-path': 'sikhi', plan: 'more', breaks: 'more', learn: 'more', recap: 'more', doomsday: 'more', backup: 'more' };
let route = 'now';
function renderTabs() {
  const cur = PARENT[route] || route;
  $('#tabs').innerHTML = `<div class="tab-brand">${iconSVG('crochet', 'peach', 36)}<span>Vehli Janta</span></div>` + TABS.map(([id, label, icon]) => `<a href="#${id}" ${cur === id ? 'aria-current="page"' : ''}>${iconSVG(icon, 'peach', 28, { noBlob: true, ink: 'currentColor' })}<span>${label}</span></a>`).join('');
}
function render() {
  route = (location.hash.slice(1) || 'now');
  if (route.startsWith('plan-')) { ROUTES[route] = viewPlan; PARENT[route] = 'more'; }
  if (route.startsWith('bani-')) { ROUTES[route] = viewBani; PARENT[route] = 'sikhi'; }
  if (!ROUTES[route]) route = 'now';
  const v = $('#view');
  v.className = PARENT[route] === 'sikhi' || route === 'sikhi' ? 'sikhi' : '';
  v.innerHTML = ROUTES[route]();
  renderTabs();
  mounters.forEach(f => f()); mounters = [];
}
let mounters = [];
const onMount = f => mounters.push(f);
function rerender() { const y = scrollY; render(); scrollTo(0, y); }
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* delegated actions: data-act="name" data-id=... */
const ACTS = {};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const f = ACTS[b.dataset.act]; if (f) { e.preventDefault(); f(b.dataset, b); }
});

/* =============== NOW =============== */
const M = { time: 45, energy: 'n', pick: null };
// The user's own name, asked on first open and changeable in Settings.
const userName = () => (S.settings.name || '').trim();
function askName() {
  openSheet(`<h2>Welcome to Vehli Janta!</h2><p class="muted">What should the app call you?</p>
    <label class="f">Your name<input type="text" id="nmIn" maxlength="40" autocomplete="given-name" autofocus value="${esc(userName())}"></label>
    <div class="row"><button class="btn primary grow" id="nmOk">Save</button><button class="btn ghost" data-close>Skip</button></div>
    <p class="muted small">You can change it any time in More, Settings & backup.</p>`, sh => {
    const done = () => { S.settings.name = $('#nmIn', sh).value.trim().slice(0, 40); save(); closeSheet(); rerender(); if (userName()) toast(`Nice to meet you, ${userName()}`); };
    $('#nmOk', sh).onclick = done;
    $('#nmIn', sh).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); done(); } });
  });
  S.settings.nameAsked = true; save();
}
function greeting() { const h = new Date().getHours(); return h < 5 ? 'Still up?' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 22 ? 'Good evening' : 'Cozy night'; }
// Shuffled deck: no pankti repeats until you've seen them all.
function nextPankti() {
  let deck = []; try { deck = JSON.parse(localStorage.getItem('hhm.pdeck') || '[]'); } catch (e) { }
  deck = deck.filter(i => i < PANKTIS.length);
  if (!deck.length) { deck = PANKTIS.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
  const i = deck.pop(); try { localStorage.setItem('hhm.pdeck', JSON.stringify(deck)); } catch (e) { }
  return i ?? 0;
}
let panktiIdx = nextPankti();
function panktiCard() {
  const p = PANKTIS[panktiIdx]; if (!p) return '';
  return `<div class="pankti">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><span class="tag" style="background:var(--saff);color:var(--saff-deep)">Pankti for today</span>
    <button class="iconbtn" data-act="pankti" aria-label="Show another pankti" title="Another">↻</button></div>
    <div class="gm" lang="pa" style="margin-top:6px">${esc(p.g)}</div>
    <div class="tr">${esc(p.tr)}</div>
    <div class="en">${esc(p.en)}</div>
    <div class="meta">${p.src.startsWith('gur') ? 'Sri Guru Granth Sahib Ji' : esc(p.src)}${p.ang ? `, ang ${p.ang}` : ''}</div>
  </div>`;
}
ACTS.pankti = () => { panktiIdx = nextPankti(); $('.pankti').outerHTML = panktiCard(); };

function viewNow() {
  const a = actives();
  const t = new Date();
  const fb = focusBreak();
  return `<div class="band now">
    <div class="greet"><div><p class="hand">${greeting()}${userName() ? ', ' + esc(userName()) : ''}</p><h1>${breakLine(fb)}</h1></div></div>
    <div class="matcher" id="matcher">${matcherInner()}</div>
  </div>
  ${memoryHomeCard()}
  <div class="cols"><div>
  <section class="block">${panktiCard()}</section>
  <section class="block"><div class="row wrap">
    <button class="btn" data-act="quicklog">${iconSVG('pencil', 'butter', 26)} Jot something down</button>
    <a class="btn ghost" href="#journal">Open journal</a>
  </div>
  <p class="hand muted" style="margin-top:18px">Rest is part of making things. Nothing here is counting against you.</p></section>
  </div><div>
  <section class="block">
    <div class="block-head"><h2>This season</h2><a href="#hobbies">Swap</a></div>
    <div class="active-row">${a.map(h => `<a class="mini-h" href="#hobbies">${ico(h, 56)}<span>${esc(h.name)}</span></a>`).join('')}
    ${Array.from({ length: MAX_ACTIVE - a.length }, () => `<a class="mini-h" href="#hobbies" style="border-style:dashed;color:var(--soft)">${iconSVG('star', 'lilac', 56)}<span>Free slot</span></a>`).join('')}</div>
  </section>
  ${breakCard(fb)}
  </div></div>`;
}
function matcherInner() {
  return `<h2>What should I do right now?</h2>
  <div class="q">How much time do you have?</div>
  <div class="chips">${TIMES.map(([v, l]) => `<button class="chip" aria-pressed="${M.time === v}" data-act="mtime" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="q">How's your energy?</div>
  <div class="chips">${ENERGY.map(([v, l]) => `<button class="chip" aria-pressed="${M.energy === v}" data-act="menergy" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="q">Also suggest from</div>
  <div class="chips"><button class="chip small-chip" aria-pressed="${S.settings.includeSikhi}" data-act="toggleInc" data-k="includeSikhi">Sikhi</button>
  <button class="chip small-chip" aria-pressed="${S.settings.includeLearn}" data-act="toggleInc" data-k="includeLearn">Learning</button></div>
  <button class="btn primary" style="margin-top:16px;width:100%" data-act="suggest">${M.pick ? 'Suggest another' : 'Suggest one thing'}</button>
  ${M.pick ? suggestionCard(M.pick) : ''}`;
}
function suggestionCard(p) {
  const o = who(p.hid);
  return `<div class="suggest">
    <div class="row">${ico(o, 52)}<div class="grow"><div class="who">${esc(p.label || o.name)} · ${p.t >= 120 ? '2 h+' : p.t + ' min'}</div><div class="what">${esc(p.text)}</div></div></div>
    <div class="row wrap"><button class="btn primary small" data-act="didit">I did it</button>
    <button class="btn small" data-act="suggest">Something else</button>
    <button class="btn ghost small" data-act="rest">Rest instead</button></div>
  </div>`;
}
const energyOK = (se, me) => me === 'i' ? true : me === 'n' ? se !== 'i' : se === 'c';
function buildPool() {
  const pool = [];
  const push = (hid, s, label, extra = {}) => {
    if (s.t > M.time || !energyOK(s.e, M.energy)) return;
    let w = 1 + (s.e === M.energy ? 2 : 0) + (s.t === M.time ? 1.5 : 0);
    pool.push({ hid, t: s.t, e: s.e, text: s.text, label, w, ...extra });
  };
  for (const h of actives()) h.steps.forEach(s => push(h.id, s));
  for (const p of S.projects) if (p.status !== 'done' && p.hobbyIds.some(id => hobby(id)?.active)) p.steps.filter(s => !s.done).forEach(s => push(p.id, s, p.name, { stepId: s.id }));
  if (S.settings.includeSikhi) sikhiSteps().forEach(s => push('sikhi', s));
  if (S.settings.includeLearn) S.learn.topics.filter(t => t.status !== 'familiar').forEach(t => push('learn', { t: 15, e: 'c', text: `${t.title}: ${t.next || 'read one short article'}` }, 'Learning'));
  return pool;
}
function sikhiSteps() {
  const n = nextAskv();
  const out = [];
  if (n) {
    const u = ASKV[n.i];
    const part = n.part === 'c' ? `chhakka ${u.n}` : n.part === 's' ? `the saloks of pauri ${u.n}` : `pauri ${u.n}`;
    out.push({ t: 15, e: 'c', text: `Listen to ${part} of Asa di Vaar twice while resting` });
    out.push({ t: 15, e: 'n', text: `Recite ${part} from memory, then check it against the text` });
    out.push({ t: 45, e: 'i', text: `Sing ${part} with the harmonium until it flows without looking` });
  }
  if (spCur()) { const g = spStats(spCur()).goal || 5; out.push({ t: 45, e: 'n', text: `Read ${g} angs of Sehaj Path (you're on ang ${spCur().ang})` }); }
  out.push({ t: 15, e: 'c', text: 'Read one shabad slowly with its meaning' });
  const learning = S.sikhi.shabads.find(s => s.status === 'learning');
  if (learning) out.push({ t: 15, e: 'n', text: `Practise the shabad "${learning.title}" once through` });
  const book = S.sikhi.books.find(b => b.status === 'reading');
  if (book) out.push({ t: 45, e: 'c', text: `Read a chapter of "${book.title}"` });
  return out;
}
ACTS.mtime = d => { M.time = +d.v; M.pick = null; $('#matcher').innerHTML = matcherInner(); };
ACTS.menergy = d => { M.energy = d.v; M.pick = null; $('#matcher').innerHTML = matcherInner(); };
ACTS.toggleInc = d => { S.settings[d.k] = !S.settings[d.k]; save(); $('#matcher').innerHTML = matcherInner(); };
ACTS.suggest = () => {
  let pool = buildPool();
  if (M.pick && pool.length > 1) pool = pool.filter(p => p.text !== M.pick.text);
  if (!pool.length) M.pick = { hid: 'rest', t: M.time, text: actives().length ? 'Nothing fits that exactly. Make tea and look out of the window for a bit. That counts.' : 'Pick up to three hobbies for this season first, then ask again.' };
  else {
    let r = Math.random() * pool.reduce((a, p) => a + p.w, 0);
    M.pick = pool.find(p => (r -= p.w) <= 0) || pool[0];
  }
  $('#matcher').innerHTML = matcherInner();
};
ACTS.rest = () => { M.pick = { hid: 'rest', t: M.time, text: 'Rest. Lie down, stretch, put on a song. You can log it if you like.' }; $('#matcher').innerHTML = matcherInner(); };
ACTS.didit = () => {
  const p = M.pick; if (!p) return;
  if (p.stepId) { const pr = S.projects.find(x => x.id === p.stepId || x.id === p.hid); const st = pr?.steps.find(s => s.id === p.stepId); if (st) st.done = true; }
  quickLog({ hid: p.hid, text: p.text, kind: p.hid === 'rest' ? 'rested' : 'practiced' });
};

/* quick log sheet */
function hobbyOptions(sel) {
  const groups = [['Active', actives()], ['Vault', S.hobbies.filter(h => !h.active)], ['Projects', S.projects]];
  return groups.map(([g, list]) => list.length ? `<optgroup label="${g}">${list.map(h => `<option value="${h.id}" ${h.id === sel ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}</optgroup>` : '').join('') +
    `<optgroup label="Other">${Object.entries(SPECIAL).filter(([k]) => k !== 'memory').map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v.name}</option>`).join('')}</optgroup>`;
}
function quickLog(pre = {}) {
  const kind = pre.kind || 'practiced';
  openSheet(`<h2>Jot it down</h2>
    <label class="f">What for?<select id="qlH">${hobbyOptions(pre.hid || actives()[0]?.id)}</select></label>
    <div class="chips" id="qlK">${KINDS.map(([k, l]) => `<button class="chip" type="button" aria-pressed="${k === kind}" data-k="${k}">${l}</button>`).join('')}</div>
    <label class="f">A few words (optional)<textarea id="qlT" placeholder="What did you make, notice or enjoy?">${esc(pre.text || '')}</textarea></label>
    <label class="f">Day<input type="date" id="qlD" value="${ymd()}"></label>
    <div class="row"><button class="btn primary grow" id="qlSave">Save to journal</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
    let k = kind;
    $('#qlK', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; k = b.dataset.k; $$('#qlK .chip', sh).forEach(c => c.setAttribute('aria-pressed', c === b)); };
    $('#qlSave', sh).onclick = () => {
      const e = { id: uid(), d: $('#qlD', sh).value || ymd(), hid: $('#qlH', sh).value, kind: k, text: $('#qlT', sh).value.trim(), at: Date.now() };
      S.log.push(e); save(); closeSheet(); M.pick = null;
      toast(k === 'made' ? 'Saved. Add a photo to your shelf?' : 'Saved to your journal', () => { S.log = S.log.filter(x => x.id !== e.id); save(); rerender(); });
      rerender();
    };
  });
}
ACTS.quicklog = () => quickLog();

/* =============== HOBBIES =============== */
function viewHobbies() {
  const a = actives(), v = S.hobbies.filter(h => !h.active);
  return `<div class="page-title"><h1>Hobbies</h1><p>Up to three get to be "in season". The rest wait in the vault, with no guilt and no expiry date.</p></div>
  <section class="block"><div class="block-head"><h2>Active this season</h2><div class="slots" aria-label="${a.length} of 3 slots used">${[0, 1, 2].map(i => `<i class="${i < a.length ? 'on' : ''}"></i>`).join('')}</div></div>
  <div class="stack">${a.map(h => `<div class="card hcard">${ico(h, 60)}<div><h3>${esc(h.name)}</h3><p class="muted small">${h.steps.length} micro-steps · ${S.log.filter(l => l.hid === h.id).length} journal notes</p></div>
    <div class="row" style="gap:4px"><button class="btn small" data-act="rest-h" data-id="${h.id}">Rest it</button><button class="iconbtn" data-act="edit-h" data-id="${h.id}" aria-label="Edit ${esc(h.name)}">✎</button></div></div>`).join('') || '<div class="empty">No active hobbies. Bring one in from the vault below.</div>'}</div></section>
  <section class="block"><div class="block-head"><h2>Someday vault</h2><button class="link" data-act="new-h">+ Add hobby</button></div>
  <div class="vault">${v.map(h => `<div class="vitem">${ico(h, 56)}<span>${esc(h.name)}</span><div class="row" style="gap:2px"><button class="btn small" data-act="activate" data-id="${h.id}">Bring in</button><button class="iconbtn" data-act="edit-h" data-id="${h.id}" aria-label="Edit ${esc(h.name)}">✎</button></div></div>`).join('')}</div></section>
  <section class="block"><div class="block-head"><h2>Projects</h2><button class="link" data-act="new-p">+ Add project</button></div>
  <div class="stack">${S.projects.map(projectCard).join('') || '<div class="empty">Projects are things you want to make, like a bag or a gift.</div>'}</div></section>`;
}
function projectCard(p) {
  const done = p.steps.filter(s => s.done).length;
  const HOW = [['undecided', 'Undecided'], ...p.hobbyIds.map(id => hobby(id)).filter(Boolean).map(h => [h.id, h.name])];
  return `<div class="card"><div class="row">${ico(p, 60)}<div class="grow"><h3>${esc(p.name)}</h3><p class="muted small">${done}/${p.steps.length} tiny steps · ${esc({ dreaming: 'Dreaming', making: 'Making', done: 'Finished' }[p.status])}</p></div><button class="iconbtn" data-act="edit-p" data-id="${p.id}" aria-label="Edit project">✎</button></div>
    <div class="q">Make it by…</div>
    <div class="chips">${HOW.map(([k, l]) => `<button class="chip" aria-pressed="${p.how === k}" data-act="p-how" data-id="${p.id}" data-v="${k}">${esc(l)}</button>`).join('')}</div>
    <div class="steps" style="margin-top:12px">${p.steps.map(s => `<label class="step"><span>${esc(s.text)}</span><input type="checkbox" style="width:24px;height:24px" data-act="p-step" data-id="${p.id}" data-s="${s.id}" ${s.done ? 'checked' : ''}></label>`).join('')}</div>
    <div class="chips" style="margin-top:12px">${['dreaming', 'making', 'done'].map(k => `<button class="chip" aria-pressed="${p.status === k}" data-act="p-status" data-id="${p.id}" data-v="${k}">${{ dreaming: 'Dreaming', making: 'Making', done: 'Finished' }[k]}</button>`).join('')}</div>
  </div>`;
}
ACTS['p-how'] = d => { const p = S.projects.find(x => x.id === d.id); p.how = d.v; save(); rerender(); };
ACTS['p-status'] = d => { const p = S.projects.find(x => x.id === d.id); if (d.v === 'done' && p.status !== 'done') S.log.push({ id: uid(), d: ymd(), hid: p.id, kind: 'made', text: `Finished ${p.name}`, at: Date.now() }); p.status = d.v; save(); rerender(); if (d.v === 'done') toast('Finished! It counts towards your next memory page.'); };
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset?.act !== 'p-step') return;
  const p = S.projects.find(x => x.id === t.dataset.id); const s = p.steps.find(x => x.id === t.dataset.s); s.done = t.checked; save(); rerender();
});
ACTS['rest-h'] = d => { const h = hobby(d.id); h.active = false; save(); rerender(); toast(`${h.name} is resting in the vault`, () => { h.active = true; save(); rerender(); }); };
ACTS.activate = d => {
  const h = hobby(d.id);
  if (actives().length < MAX_ACTIVE) { h.active = true; save(); rerender(); toast(`${h.name} is in season`); return; }
  openSheet(`<h2>Bring in ${esc(h.name)}</h2><p class="muted">Three is plenty. Which one gets a rest for now?</p>
    <div class="stack">${actives().map(a => `<button class="card hcard" style="text-align:left;cursor:pointer" data-act="swap" data-out="${a.id}" data-in="${h.id}">${ico(a, 48)}<div><h3>${esc(a.name)}</h3><p class="muted small">Moves to the vault</p></div><span>→</span></button>`).join('')}</div>
    <button class="btn ghost" data-close>Keep things as they are</button>`);
};
ACTS.swap = d => { hobby(d.out).active = false; hobby(d.in).active = true; save(); closeSheet(); rerender(); toast(`${hobby(d.in).name} swapped in`); };

function iconPicker(sel, tint) { return `<div class="iconpick" id="ipick">${ICON_KEYS.map(k => `<button type="button" aria-pressed="${k === sel}" data-k="${k}" title="${esc(ICON_LIST[k][0])}" aria-label="${esc(ICON_LIST[k][0])}">${iconSVG(k, tint, 44)}</button>`).join('')}</div>`; }
function tintPicker(sel) { return `<div class="tintpick" id="tpick">${Object.entries(TINTS).map(([k, [bg]]) => `<button type="button" aria-pressed="${k === sel}" data-t="${k}" style="background:${bg}" aria-label="${k}"></button>`).join('')}</div>`; }
function stepRow(s) {
  return `<div class="step" data-sid="${s.id}"><div><div>${esc(s.text)}</div><div class="tags">${s.t >= 120 ? '2 h+' : s.t + ' min'} · ${ENERGY.find(e => e[0] === s.e)?.[1]}</div></div><button class="iconbtn" type="button" data-del-step="${s.id}" aria-label="Remove step">×</button></div>`;
}
function editThing(obj, kind) {
  // kind: 'h' hobby or 'p' project
  const isNew = !obj;
  const o = obj ? JSON.parse(JSON.stringify(obj)) : { id: uid(), name: '', icon: kind === 'p' ? 'bag' : 'star', tint: 'peach', active: false, steps: [], ...(kind === 'p' ? { how: 'undecided', status: 'dreaming', hobbyIds: [], note: '' } : {}) };
  const drawSteps = sh => $('#stepList', sh).innerHTML = o.steps.map(stepRow).join('') || '<p class="muted small">No micro-steps yet. Add small, concrete ones.</p>';
  openSheet(`<h2>${isNew ? (kind === 'p' ? 'New project' : 'New hobby') : 'Edit ' + esc(o.name)}</h2>
    <label class="f">Name<input type="text" id="eName" value="${esc(o.name)}" placeholder="${kind === 'p' ? 'e.g. Gatra Loopi' : 'e.g. Embroidery'}" autofocus></label>
    <div class="f"><b class="small">Icon</b>${iconPicker(o.icon, o.tint)}</div>
    <div class="f"><b class="small">Colour</b>${tintPicker(o.tint)}</div>
    ${kind === 'p' ? `<div class="f"><b class="small">Linked hobbies</b><div class="chips" id="eLinks">${S.hobbies.map(h => `<button type="button" class="chip" data-h="${h.id}" aria-pressed="${o.hobbyIds.includes(h.id)}">${esc(h.name)}</button>`).join('')}</div></div>` : ''}
    <div class="f"><b class="small">Micro-steps (the "what should I do" ideas)</b><div class="steps" id="stepList"></div></div>
    <div class="card stack" style="padding:12px"><input type="text" id="nsText" placeholder="New micro-step, e.g. Practise 5 minutes of …">
      <div class="row wrap"><select id="nsT" style="width:auto">${TIMES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><select id="nsE" style="width:auto">${ENERGY.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><button class="btn small" type="button" id="nsAdd">Add step</button></div></div>
    <div class="row"><button class="btn primary grow" id="eSave">Save</button><button class="btn ghost" data-close>Cancel</button></div>
    ${isNew ? '' : `<button class="btn ghost small" id="eDel" style="justify-self:start;color:var(--soft)">Delete ${kind === 'p' ? 'project' : 'hobby'}</button>`}`, sh => {
    drawSteps(sh);
    $('#ipick', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; o.icon = b.dataset.k; $$('#ipick button', sh).forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#tpick', sh).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; o.tint = b.dataset.t; $$('#tpick button', sh).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#ipick', sh).outerHTML = iconPicker(o.icon, o.tint); $('#ipick', sh).onclick = e2 => { const b2 = e2.target.closest('[data-k]'); if (!b2) return; o.icon = b2.dataset.k; $$('#ipick button', sh).forEach(x => x.setAttribute('aria-pressed', x === b2)); }; };
    $('#eLinks', sh)?.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); o.hobbyIds = on ? [...o.hobbyIds, b.dataset.h] : o.hobbyIds.filter(x => x !== b.dataset.h); });
    $('#stepList', sh).onclick = e => { const b = e.target.closest('[data-del-step]'); if (!b) return; o.steps = o.steps.filter(s => s.id !== b.dataset.delStep); drawSteps(sh); };
    $('#nsAdd', sh).onclick = () => { const t = $('#nsText', sh).value.trim(); if (!t) return; o.steps.push({ id: uid(), t: +$('#nsT', sh).value, e: $('#nsE', sh).value, text: t, ...(kind === 'p' ? { done: false } : {}) }); $('#nsText', sh).value = ''; drawSteps(sh); };
    $('#eSave', sh).onclick = () => {
      o.name = $('#eName', sh).value.trim() || (kind === 'p' ? 'Untitled project' : 'New hobby');
      const list = kind === 'p' ? S.projects : S.hobbies;
      const i = list.findIndex(x => x.id === o.id);
      if (i >= 0) list[i] = o; else list.push(o);
      save(); closeSheet(); rerender(); toast('Saved');
    };
    $('#eDel', sh)?.addEventListener('click', () => {
      const list = kind === 'p' ? S.projects : S.hobbies; const i = list.findIndex(x => x.id === o.id); const old = list[i];
      list.splice(i, 1); save(); closeSheet(); rerender();
      toast(`Deleted ${old.name}`, () => { list.splice(i, 0, old); save(); rerender(); });
    });
  });
}
ACTS['edit-h'] = d => editThing(hobby(d.id), 'h');
ACTS['new-h'] = () => editThing(null, 'h');
ACTS['edit-p'] = d => editThing(S.projects.find(p => p.id === d.id), 'p');
ACTS['new-p'] = () => editThing(null, 'p');

/* =============== JOURNAL & SHELF =============== */
function viewJournal() {
  const tab = route === 'shelf' ? 'shelf' : 'log';
  return `<div class="page-title"><h1>${tab === 'log' ? 'Memory & progress' : 'Finished shelf'}</h1><p>${tab === 'log' ? 'Little notes about what you made, practised and noticed. No streaks, no gaps, just memories.' : 'Only the things you finished. At the end of each month it turns into a collage.'}</p></div>
  <div class="seg" style="margin-top:12px"><button aria-pressed="${tab === 'log'}" data-act="go" data-h="journal">Journal</button><button aria-pressed="${tab === 'shelf'}" data-act="go" data-h="shelf">Shelf</button></div>
  ${tab === 'log' ? journalBody() : shelfBody()}`;
}
ACTS.go = d => location.hash = d.h;
function journalBody() {
  const by = {};
  [...S.log].sort((a, b) => b.d.localeCompare(a.d) || (b.at || 0) - (a.at || 0)).forEach(e => (by[e.d] ||= []).push(e));
  const days = Object.keys(by);
  return `<div class="row wrap" style="margin-top:16px"><button class="btn primary" data-act="quicklog">+ New note</button></div>
  ${days.length ? days.map(d => `<div class="day"><h3>${d === ymd() ? 'Today' : fmtDay(d)}</h3>${by[d].map(e => {
    const o = who(e.hid);
    return `<div class="entry">${ico(o, 42)}<div><div class="row wrap" style="gap:6px"><b>${esc(o.name)}</b><span class="tag ${e.kind === 'made' ? 'gold' : e.kind === 'rested' ? '' : 'plum'}">${esc(KINDS.find(k => k[0] === e.kind)?.[1] || KIND_LABEL[e.kind] || e.kind)}</span></div>${e.text ? `<p>${esc(e.text)}</p>` : ''}</div><button class="iconbtn" data-act="del-log" data-id="${e.id}" aria-label="Delete note">×</button></div>`;
  }).join('')}</div>`).join('') : `<div class="empty" style="margin-top:18px">${iconSVG('pencil', 'butter', 64)}<p>Your journal is empty and that's fine. Tap "I did it" on a suggestion, or jot a note whenever you like.</p></div>`}`;
}
ACTS['del-log'] = d => { const i = S.log.findIndex(x => x.id === d.id); const old = S.log[i]; S.log.splice(i, 1); save(); rerender(); toast('Note removed', () => { S.log.splice(i, 0, old); save(); rerender(); }); };

function shelfBody() {
  const items = [...S.shelf].sort((a, b) => b.d.localeCompare(a.d));
  onMount(async () => { for (const it of items) { const u = await imgURL(it.img); const el = document.querySelector(`[data-ph="${it.id}"]`); if (el && u) { el.style.backgroundImage = `url("${u}")`; el.innerHTML = ''; } } });
  return `<div class="row wrap" style="margin-top:16px"><button class="btn primary" data-act="add-shelf">+ Add a finished thing</button><a class="btn ghost" href="#recap">Monthly collage</a></div>
  ${items.length ? `<div class="shelf">${items.map((it, i) => `<button class="polaroid" style="--rot:${[-2.5, 1.8, -1, 2.6, -1.8, 1][i % 6]}deg" data-act="view-shelf" data-id="${it.id}"><div class="ph" data-ph="${it.id}">${ico(who(it.hid), 56)}</div><div class="cap">${esc(it.title)}</div></button>`).join('')}</div>` :
      `<div class="empty" style="margin-top:18px">${iconSVG('camera', 'peach', 64)}<p>Snap a photo of something you finished: a square, a card, a dish. It'll show up here and in your monthly collage.</p></div>`}`;
}
async function downscale(file, max = 1200, q = .82) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const r = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  } finally { URL.revokeObjectURL(url); }
}
ACTS['add-shelf'] = () => {
  openSheet(`<h2>Add to your shelf</h2>
    <label class="f">Photo<input type="file" id="shF" accept="image/*"></label>
    <div id="shPrev"></div>
    <label class="f">What is it?<input type="text" id="shT" placeholder="e.g. First granny square"></label>
    <label class="f">Which hobby?<select id="shH">${hobbyOptions(actives()[0]?.id)}</select></label>
    <label class="f">Finished on<input type="date" id="shD" value="${ymd()}"></label>
    <div class="row"><button class="btn primary grow" id="shSave">Put it on the shelf</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
    let data = null;
    $('#shF', sh).onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#shPrev', sh).innerHTML = '<p class="muted small">Shrinking the photo…</p>'; data = await downscale(f); $('#shPrev', sh).innerHTML = `<img src="${data}" alt="" style="max-width:160px;border-radius:10px">`; };
    $('#shSave', sh).onclick = async () => {
      const it = { id: uid(), title: $('#shT', sh).value.trim() || 'Something I made', hid: $('#shH', sh).value, d: $('#shD', sh).value || ymd(), img: null };
      if (data) { it.img = 'img-' + it.id; try { await idb.put(it.img, data); imgCache.set(it.img, data); } catch (e) { toast('Could not store the photo'); it.img = null; } }
      S.shelf.push(it);
      S.log.push({ id: uid(), d: it.d, hid: it.hid, kind: 'made', text: it.title, at: Date.now(), shelf: it.id });
      save(); closeSheet(); location.hash = 'shelf'; rerender(); toast('On the shelf');
    };
  });
};
ACTS['view-shelf'] = async d => {
  const it = S.shelf.find(x => x.id === d.id); const u = it.img ? await imgURL(it.img) : null;
  openSheet(`${u ? `<img src="${u}" alt="${esc(it.title)}" style="width:100%;border-radius:14px">` : ico(who(it.hid), 96)}
    <h2>${esc(it.title)}</h2><p class="muted">${esc(who(it.hid).name)} · ${fmtDay(it.d)}</p>
    <div class="row"><button class="btn ghost" data-close>Close</button><button class="btn ghost" id="shDel" style="margin-left:auto">Remove</button></div>`, sh => {
    $('#shDel', sh).onclick = async () => { S.shelf = S.shelf.filter(x => x.id !== it.id); S.log = S.log.filter(l => l.shelf !== it.id); if (it.img) { try { await idb.del(it.img); } catch (e) { } imgCache.delete(it.img); } save(); closeSheet(); rerender(); toast('Removed from shelf'); };
  });
};

/* =============== BREAKS & FREE DAYS =============== */
function christmasBreak(y) {
  const n = y + 1;
  return { id: 'xmas-' + y, name: 'Christmas break', start: `${y}-12-24`, end: `${n}-01-06`, icon: 'snow', tint: 'sky',
    rest: [`${y}-12-24`, `${y}-12-25`, `${y}-12-31`, `${n}-01-01`],
    labels: { [`${y}-12-24`]: 'Christmas Eve', [`${y}-12-25`]: 'Christmas Day', [`${y}-12-26`]: 'Stefanitag', [`${y}-12-31`]: "New Year's Eve", [`${n}-01-01`]: "New Year's Day", [`${n}-01-06`]: 'Epiphany' } };
}
// Vienna school holidays 2026/27 (source: vienna.at school dates article)
const VIENNA_2627 = [
  ['Semester break', '2027-02-01', '2027-02-06', 'snow', 'lilac', {}],
  ['Easter break', '2027-03-20', '2027-03-29', 'flower', 'butter', { '2027-03-28': 'Easter Sunday', '2027-03-29': 'Easter Monday' }],
  ['Ascension Day', '2027-05-06', '2027-05-06', 'balloon', 'sky', {}],
  ['Pentecost break', '2027-05-15', '2027-05-17', 'balloon', 'mint', { '2027-05-17': 'Whit Monday' }],
  ['Corpus Christi', '2027-05-27', '2027-05-27', 'balloon', 'peach', {}],
  ['Summer holidays', '2027-07-03', '2027-09-05', 'balloon', 'peach', {}]
];
const breakLen = b => dayDiff(b.start, b.end) + 1;
function breakDays(b) {
  const out = []; const d = parseYmd(b.start); const n = breakLen(b);
  for (let i = 0; i < n; i++) { const k = ymd(d); out.push({ key: k, date: new Date(d), family: (b.rest || []).includes(k), label: b.labels?.[k] || '' }); d.setDate(d.getDate() + 1); }
  return out;
}
const sortedBreaks = () => [...S.breaks].sort((a, b) => a.start.localeCompare(b.start));
function focusBreak() { const t = ymd(); return sortedBreaks().find(b => b.start <= t && t <= b.end) || sortedBreaks().find(b => b.start > t) || null; }
const fmtRange = b => { const o = { day: 'numeric', month: 'short' }; const s = parseYmd(b.start), e = parseYmd(b.end); return b.start === b.end ? s.toLocaleDateString('en-GB', { weekday: 'short', ...o }) : `${s.toLocaleDateString('en-GB', o)} – ${e.toLocaleDateString('en-GB', o)}${s.getFullYear() !== e.getFullYear() || s.getFullYear() !== new Date().getFullYear() ? ' ' + e.getFullYear() : ''}`; };
function breakLine(b) {
  if (!b) return 'Make one small thing today.';
  const today = ymd(); const nm = b.name.toLowerCase();
  if (today < b.start) { const n = dayDiff(today, b.start); return n === 1 ? `${b.name} starts tomorrow.` : `${n} days until ${b.start === b.end ? nm : 'the ' + nm}.`; }
  if (b.start === b.end) return `Free day today: ${b.name}.`;
  return `Day ${dayDiff(b.start, today) + 1} of your ${nm}. Go gently.`;
}
function breakCard(b) {
  if (!b) return `<section class="block"><a class="card" href="#breaks" style="display:block;text-decoration:none;color:inherit"><div class="row"><div class="grow"><h3>No break planned</h3><p class="muted small">Add holidays and free days to plan them gently.</p></div>${iconSVG('balloon', 'peach', 44)}</div></a></section>`;
  const days = breakDays(b); const busy = days.filter(d => S.plan[d.key]?.hid).length;
  const strip = days.length <= 21 ? `<div class="strip" style="grid-template-columns:repeat(${Math.max(7, days.length)},minmax(0,1fr))">${days.map(d => `<span class="${S.plan[d.key]?.hid ? 'b' : d.family ? 'f' : ''}" title="${esc(d.label)}">${d.date.getDate()}</span>`).join('')}</div>` : `<div class="meter" style="margin-top:12px"><i style="width:${(days.length - busy) / days.length * 100}%"></i></div>`;
  return `<section class="block"><a class="card" href="#plan-${esc(b.id)}" style="display:block;text-decoration:none;color:inherit">
    <div class="row"><div class="grow"><h3>${esc(b.name)}</h3><p class="muted small">${fmtRange(b)} · ${days.length - busy} of ${days.length} ${days.length === 1 ? 'day' : 'days'} left open</p></div>${iconSVG(b.icon, b.tint, 44)}</div>${strip}</a></section>`;
}
const PARTS = [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']];
let planId = null;
function viewPlan() {
  const list = sortedBreaks(); const t = ymd();
  const hashId = route.startsWith('plan-') ? route.slice(5) : null;
  const b = S.breaks.find(x => x.id === (hashId || planId)) || focusBreak() || list[list.length - 1];
  if (!b) return `<div class="page-title"><a href="#more" class="link">← More</a><h1>Holiday planner</h1><p>No breaks yet.</p></div><a class="btn primary" href="#breaks">Add a break or free day</a>`;
  planId = b.id;
  const days = breakDays(b); const busy = days.filter(d => S.plan[d.key]?.hid).length; const free = days.length - busy;
  const upcoming = list.filter(x => x.end >= t);
  return `<div class="page-title"><a href="#breaks" class="link">← Breaks & free days</a>
    <div class="row" style="margin-top:6px">${iconSVG(b.icon, b.tint, 56)}<h1 class="grow">${esc(b.name)}</h1></div>
    <p>${fmtRange(b)}. Every day starts as a rest day. Give a day at most one light hobby block, only if you want to.</p></div>
  ${upcoming.length > 1 ? `<div class="chips" style="margin-top:8px">${upcoming.map(x => `<a class="chip small-chip" href="#plan-${esc(x.id)}" aria-pressed="${x.id === b.id}" style="text-decoration:none;color:inherit">${esc(x.name)}</a>`).join('')}</div>` : ''}
  <div class="card" style="margin-top:12px"><div class="row"><div class="grow"><b style="font-family:var(--head);font-size:28px">${free}</b> <span class="muted">of ${days.length} ${days.length === 1 ? 'day' : 'days'} open</span></div>${iconSVG('mug', 'peach', 48)}</div>
  <div class="meter" style="margin-top:10px"><i style="width:${(free / days.length) * 100}%"></i></div>
  ${free < days.length / 2 ? '<p class="note" style="margin-top:12px">More than half of this break is planned. Maybe give a few days back to doing nothing?</p>' : '<p class="muted small" style="margin-top:8px">Plenty of room to rest. Lovely.</p>'}</div>
  <div class="days" style="margin-top:16px">${days.map(d => {
    const p = S.plan[d.key]; const o = p?.hid ? who(p.hid) : null;
    return `<button class="pday ${o ? '' : 'rest'} ${d.family ? 'family' : ''}" data-act="plan-day" data-k="${d.key}" data-b="${esc(b.id)}">
      <div class="dn"><span>${d.date.toLocaleDateString('en-GB', { weekday: 'short' })}</span><b>${d.date.getDate()}</b><span>${d.date.toLocaleDateString('en-GB', { month: 'short' })}</span></div>
      <div>${d.label ? `<div class="small" style="font-weight:800;color:var(--plum)">${esc(d.label)}</div>` : ''}<div>${o ? `<b>${esc(o.name)}</b> <span class="muted small">· ${PARTS.find(x => x[0] === p.part)?.[1]}</span>` : `<span class="muted">${d.family ? 'Family day · rest' : 'Rest / unscheduled'}</span>`}</div>${p?.note ? `<div class="muted small">${esc(p.note)}</div>` : ''}</div>
      ${o ? ico(o, 40) : iconSVG(d.family ? 'heart' : 'moon', d.family ? 'rose' : 'lilac', 40)}</button>`;
  }).join('')}</div>`;
}
ACTS['plan-day'] = d => {
  const b = S.breaks.find(x => x.id === d.b); const day = breakDays(b).find(x => x.key === d.k); const p = S.plan[d.k] || {};
  const opts = [...actives(), ...S.projects.filter(x => x.status !== 'done'), { id: 'sikhi', ...SPECIAL.sikhi }, { id: 'learn', ...SPECIAL.learn }];
  let sel = p.hid || null, part = p.part || 'afternoon';
  openSheet(`<h2>${fmtDay(d.k)}</h2>${day.label ? `<p class="muted">${esc(day.label)}</p>` : ''}
    <div class="q">One light block (or none)</div>
    <div class="chips" id="pdH"><button class="chip" data-h="" aria-pressed="${!sel}">Rest day</button>${opts.map(o => `<button class="chip" data-h="${o.id}" aria-pressed="${sel === o.id}">${esc(o.name)}</button>`).join('')}</div>
    <div class="q">When?</div><div class="seg" id="pdP">${PARTS.map(([k, l]) => `<button data-p="${k}" aria-pressed="${part === k}">${l}</button>`).join('')}</div>
    <label class="f">Note<input type="text" id="pdN" value="${esc(p.note || '')}" placeholder="e.g. with cousins, visit Belvedere"></label>
    <label class="f">Day name (optional)<input type="text" id="pdL" value="${esc(day.label)}" placeholder="e.g. Gurpurab, Mum's birthday"></label>
    <label class="row small" style="font-weight:700"><input type="checkbox" id="pdF" style="width:24px;height:24px" ${day.family ? 'checked' : ''}> Family / rest day (keep it free)</label>
    <div class="row"><button class="btn primary grow" id="pdS">Save</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
    $('#pdH', sh).onclick = e => { const x = e.target.closest('[data-h]'); if (!x) return; sel = x.dataset.h || null; $$('#pdH .chip', sh).forEach(c => c.setAttribute('aria-pressed', c === x)); };
    $('#pdP', sh).onclick = e => { const x = e.target.closest('[data-p]'); if (!x) return; part = x.dataset.p; $$('#pdP button', sh).forEach(c => c.setAttribute('aria-pressed', c === x)); };
    $('#pdS', sh).onclick = () => {
      const note = $('#pdN', sh).value.trim(), label = $('#pdL', sh).value.trim(), fam = $('#pdF', sh).checked;
      if (!sel && !note) delete S.plan[d.k]; else S.plan[d.k] = { hid: sel, part, note };
      b.labels ||= {}; if (label) b.labels[d.k] = label; else delete b.labels[d.k];
      b.rest = (b.rest || []).filter(x => x !== d.k); if (fam) b.rest.push(d.k);
      save(); closeSheet(); rerender();
    };
  });
};
function viewBreaks() {
  const t = ymd(); const list = sortedBreaks();
  const now = list.filter(b => b.end >= t), past = list.filter(b => b.end < t);
  const hasVienna = VIENNA_2627.every(([n, s]) => S.breaks.some(b => b.start === s));
  const row = b => { const n = breakLen(b); const planned = breakDays(b).filter(d => S.plan[d.key]?.hid).length; const live = b.start <= t && t <= b.end;
    return `<div class="listitem"><a href="#plan-${esc(b.id)}" style="display:contents;color:inherit;text-decoration:none">${iconSVG(b.icon, b.tint, 52)}<div><b>${esc(b.name)}</b>${live ? ' <span class="tag gold">now</span>' : ''}<div class="muted small">${fmtRange(b)} · ${n} ${n === 1 ? 'day' : 'days'}${planned ? ` · ${planned} planned` : ''}</div></div></a><button class="iconbtn" data-act="edit-break" data-id="${esc(b.id)}" aria-label="Edit ${esc(b.name)}">✎</button></div>`; };
  return `<div class="page-title"><a href="#more" class="link">← More</a><h1>Breaks & free days</h1><p>Add any holiday, long weekend or single free day. Each one gets its own gentle planner, and the home page follows whichever is now or next.</p></div>
  <div class="row wrap" style="margin-top:12px"><button class="btn primary" data-act="edit-break">+ Add a break or free day</button>${hasVienna ? '' : '<button class="btn" data-act="vienna">Add Vienna school holidays 2026/27</button>'}</div>
  <section class="block"><h2 style="margin-bottom:12px">Now & coming up</h2><div class="stack two">${now.map(row).join('') || '<div class="empty">Nothing coming up yet.</div>'}</div></section>
  ${past.length ? `<section class="block"><h2 style="margin-bottom:12px">Past</h2><div class="stack two">${past.reverse().map(row).join('')}</div></section>` : ''}`;
}
ACTS.vienna = () => {
  let n = 0;
  for (const [name, start, end, icon, tint, labels] of VIENNA_2627) if (!S.breaks.some(b => b.start === start)) { S.breaks.push({ id: uid(), name, start, end, icon, tint, rest: [], labels }); n++; }
  save(); rerender(); toast(`Added ${n} breaks and free days`);
};
ACTS['edit-break'] = d => {
  const old = d.id ? S.breaks.find(b => b.id === d.id) : null;
  const o = old ? { ...old } : { id: uid(), name: '', start: ymd(), end: ymd(), icon: 'balloon', tint: 'peach', rest: [], labels: {} };
  openSheet(`<h2>${old ? 'Edit ' + esc(o.name) : 'New break or free day'}</h2>
    <label class="f">Name<input type="text" id="bkN" value="${esc(o.name)}" placeholder="e.g. Easter break, Long weekend, Free day" autofocus></label>
    <div class="row"><label class="f grow">From<input type="date" id="bkS" value="${o.start}"></label><label class="f grow">To<input type="date" id="bkE" value="${o.end}"></label></div>
    <p class="muted small">For a single free day, use the same date twice.</p>
    <div class="f"><b class="small">Icon</b>${iconPicker(o.icon, o.tint)}</div>
    <div class="f"><b class="small">Colour</b>${tintPicker(o.tint)}</div>
    <div class="row"><button class="btn primary grow" id="bkOk">Save</button><button class="btn ghost" data-close>Cancel</button></div>
    ${old ? '<button class="btn ghost small" id="bkDel" style="justify-self:start;color:var(--soft)">Delete this break</button>' : ''}`, sh => {
    const bindIcons = () => { $('#ipick', sh).onclick = e => { const x = e.target.closest('[data-k]'); if (!x) return; o.icon = x.dataset.k; $$('#ipick button', sh).forEach(y => y.setAttribute('aria-pressed', y === x)); }; };
    bindIcons();
    $('#tpick', sh).onclick = e => { const x = e.target.closest('[data-t]'); if (!x) return; o.tint = x.dataset.t; $$('#tpick button', sh).forEach(y => y.setAttribute('aria-pressed', y === x)); $('#ipick', sh).outerHTML = iconPicker(o.icon, o.tint); bindIcons(); };
    $('#bkS', sh).onchange = e => { if ($('#bkE', sh).value < e.target.value) $('#bkE', sh).value = e.target.value; };
    $('#bkOk', sh).onclick = () => {
      let s = $('#bkS', sh).value || ymd(), e = $('#bkE', sh).value || s; if (e < s) [s, e] = [e, s];
      if (dayDiff(s, e) > 120) { toast('That is longer than 4 months. Check the dates?'); return; }
      Object.assign(o, { name: $('#bkN', sh).value.trim() || (s === e ? 'Free day' : 'Break'), start: s, end: e });
      const i = S.breaks.findIndex(b => b.id === o.id); if (i >= 0) S.breaks[i] = o; else S.breaks.push(o);
      save(); closeSheet(); rerender(); toast('Saved');
    };
    $('#bkDel', sh)?.addEventListener('click', () => { const i = S.breaks.findIndex(b => b.id === o.id); const gone = S.breaks.splice(i, 1)[0]; save(); closeSheet(); rerender(); toast(`Deleted ${gone.name}`, () => { S.breaks.splice(i, 0, gone); save(); rerender(); }); });
  });
};

/* =============== SIKHI =============== */
const askvState = i => S.sikhi.askv[i] ||= { c: 0, s: 0, p: 0 };
function nextAskv() {
  for (let i = 0; i < ASKV.length; i++) { const st = S.sikhi.askv[i] || { c: 0, s: 0, p: 0 }; for (const part of ['c', 's', 'p']) if (st[part] < 2) return { i, part }; }
  return null;
}
function askvProgress() {
  let pts = 0, kanth = { c: 0, s: 0, p: 0 };
  ASKV.forEach((u, i) => { const st = S.sikhi.askv[i] || {}; for (const k of ['c', 's', 'p']) { pts += st[k] || 0; if (st[k] === 2) kanth[k]++; } });
  return { pct: ASKV.length ? Math.round(pts / (ASKV.length * 6) * 100) : 0, kanth };
}
function viewSikhi() {
  const pr = askvProgress(); const n = nextAskv();
  return `<div class="band"><p class="hand" style="color:var(--saff-deep)">Waheguru</p><h1>Sikhi</h1><p class="muted">Paath, kirtan and the books you want to read. Go at your own pace.</p></div>
  <section class="block"><a class="card" href="#asa-di-vaar" style="display:block;text-decoration:none;color:inherit;background:var(--saff)">
    <div class="row"><div class="ring" style="--p:${pr.pct}"><b>${pr.pct}%</b></div><div class="grow"><h2>Asa di Vaar</h2><p class="small">Kanth kirtan: ${pr.kanth.c}/24 chhakke, ${pr.kanth.s}/24 salok groups, ${pr.kanth.p}/24 pauris</p>
    ${n ? `<p class="small" style="margin-top:6px"><b>Next:</b> ${n.part === 'c' ? 'Chhakka' : n.part === 's' ? 'Saloks of pauri' : 'Pauri'} ${ASKV[n.i].n}</p>` : '<p class="small"><b>All kanth. Waheguru!</b></p>'}</div></div>
  </a></section>
  ${baniSection()}
  <section class="block">${sehajCard()}</section>
  <section class="block"><div class="block-head"><h2>Shabads to learn</h2><button class="link" data-act="add-shabad">+ Add</button></div>
  <div class="stack">${S.sikhi.shabads.map(s => `<div class="listitem">${iconSVG('harmonium', s.status === 'can' ? 'butter' : 'sky', 44)}<div><b>${esc(s.title)}</b>${s.note ? `<div class="muted small">${esc(s.note)}</div>` : ''}
    <div class="chips" style="margin-top:6px">${[['want', 'Want to learn'], ['learning', 'Learning'], ['can', 'Learned with kirpa']].map(([k, l]) => `<button class="chip" style="min-height:36px;padding:4px 12px;font-size:13px" aria-pressed="${s.status === k}" data-act="shabad-st" data-id="${s.id}" data-v="${k}">${l}</button>`).join('')}</div></div>
    <button class="iconbtn" data-act="del-shabad" data-id="${s.id}" aria-label="Remove">×</button></div>`).join('') || '<div class="empty">Add the shabads you want to learn for kirtan, with the raag or a note.</div>'}</div></section>
  <section class="block"><div class="block-head"><h2>Books</h2><button class="link" data-act="add-book">+ Add</button></div>
  <div class="stack">${S.sikhi.books.map(b => `<div class="listitem">${iconSVG('book', b.status === 'done' ? 'butter' : 'sky', 44)}<div><b>${esc(b.title)}</b>${b.author ? `<span class="muted small"> · ${esc(b.author)}</span>` : ''}
    ${b.pages ? `<div class="meter" style="margin-top:8px"><i style="width:${Math.min(100, (b.read || 0) / b.pages * 100)}%"></i></div><div class="muted small">${b.read || 0} / ${b.pages} pages</div>` : ''}</div>
    <div style="display:grid;gap:4px"><button class="btn small" data-act="book-read" data-id="${b.id}">Update</button></div></div>`).join('') || '<div class="empty">Books about Sikh history, Gurbani or the Gurus that you want to read.</div>'}</div></section>`;
}
/* ---- Banis to learn ---- */
const bani = id => S.sikhi.banis.find(b => b.id === id);
const baniParts = b => b.src && BLIB(b.src) ? BLIB(b.src).parts : Array.from({ length: b.n || 1 }, (_, i) => ({ t: `${b.unit || 'Part'} ${i + 1}` }));
function baniProg(b) {
  const P = baniParts(b); let k = 0, l = 0;
  P.forEach((_, i) => { const v = b.lv[i] || 0; if (v === 2) k++; else if (v === 1) l++; });
  return { total: P.length, kanth: k, learning: l, pct: Math.round((k + l * 0.4) / P.length * 100), all: k === P.length };
}
function baniCard(b) {
  const p = baniProg(b);
  return `<div class="unit bcard ${p.all ? 'done' : ''}"><div class="unit-h">
    <a href="#bani-${b.id}" class="grow" style="text-decoration:none;color:inherit;display:flex;gap:12px;align-items:center;min-width:0">
      <div class="ring sm" style="--p:${p.pct}"><b>${p.all ? '✓' : p.kanth}</b></div>
      <div style="min-width:0"><h3>${esc(b.name)}</h3>${b.g ? `<div class="gm" lang="pa" style="font-size:17px;line-height:1.3">${esc(b.g)}</div>` : ''}
      <div class="muted small">${p.all ? 'Kanth, with kirpa' : `${p.kanth}/${p.total} kanth${p.learning ? ` · ${p.learning} learning` : ''}`}</div></div></a>
    <button class="tick ${p.all ? 'on' : ''}" data-act="bani-all" data-id="${b.id}" aria-pressed="${p.all}" aria-label="Mark ${esc(b.name)} kanth" title="Whole bani kanth">✓</button></div></div>`;
}
let kanthOpen = false;
function baniSection() {
  const L = S.sikhi.banis;
  const done = L.filter(b => baniProg(b).all), act = L.filter(b => !baniProg(b).all);
  const nit = act.filter(b => isNit(b.src)); const rest = act.filter(b => !isNit(b.src));
  return `<section class="block"><div class="block-head"><h2>Banis to learn</h2><button class="link" data-act="bani-lib">+ Add bani</button></div>
    ${nit.length ? `<p class="muted small" style="margin:-4px 0 8px">Nitnem</p><div class="units bunits">${nit.map(baniCard).join('')}</div>` : ''}
    ${rest.length ? `<p class="muted small" style="margin:14px 0 8px">Also learning</p><div class="units bunits">${rest.map(baniCard).join('')}</div>` : ''}
    ${L.length ? (act.length ? '' : '<div class="empty">Every bani on your list is kanth. Waheguru! Add another when you feel ready.</div>') : '<div class="empty">Add a bani you want to make kanth.</div>'}
    ${done.length ? `<details class="kanth-box"${kanthOpen ? ' open' : ''}><summary data-act="kanth-toggle"><span class="grow"><b>Kanth</b> <span class="muted small">· ${done.length} ${done.length === 1 ? 'bani' : 'banis'}, with kirpa</span></span><span class="muted">${kanthOpen ? '▴' : '▾'}</span></summary>
      <p class="muted small" style="margin:4px 0 10px">Untick a bani or any of its parts to move it back up for revision.</p>
      <div class="units bunits">${done.map(baniCard).join('')}</div></details>` : ''}</section>`;
}
ACTS['kanth-toggle'] = () => { kanthOpen = !kanthOpen; rerender(); };
ACTS['bani-all'] = d => {
  const b = bani(d.id); const P = baniParts(b); const all = baniProg(b).all;
  P.forEach((_, i) => b.lv[i] = all ? 0 : 2);
  if (!all) addEvent('sikhi', 'bani-done', `${b.name} kanth`, 1);
  save(); rerender(); if (!all) toast(`${b.name} kanth. Waheguru!`);
};
ACTS['bani-tick'] = d => {
  const b = bani(d.id), i = +d.i; const prev = b.lv[i] || 0; const nx = (prev + 1) % 3; b.lv[i] = nx;
  const P = baniParts(b); const name = `${b.name}, ${P[i].t}`;
  if (nx > prev) addEvent('sikhi', 'bani-' + (nx === 2 ? 'kanth' : 'learning'), `${name}: ${LEVEL[nx].toLowerCase()}`);
  if (nx === 2 && baniProg(b).all) { addEvent('sikhi', 'bani-done', `${b.name} kanth`, 1); toast(`${b.name} kanth. Waheguru!`); }
  else if (nx === 2) toast(`${P[i].t} kanth. Waheguru!`);
  save(); rerender();
};
ACTS['bani-lib'] = () => {
  const have = new Set(S.sikhi.banis.map(b => b.src).filter(Boolean));
  const row = L => {
    const isLink = !!L.link; const added = have.has(L.id);
    return `<div class="listitem">${iconSVG(L.grp === 'nitnem' ? 'pothi' : L.grp === 'kirtan' ? 'harmonium' : 'lamp', L.grp === 'kirtan' ? 'butter' : 'sky', 40)}
      <div><b>${esc(L.name)}</b> <span class="gm" lang="pa" style="font-size:16px">${esc(L.g)}</span><div class="muted small">${esc(L.by)}${L.parts ? ` · ${L.parts.length} parts` : ''}${L.note ? ` · ${esc(L.note)}` : ''}</div></div>
      ${isLink ? `<a class="btn small" href="${L.link}" data-close>Open</a>` : added ? '<span class="small-chip">Added</span>' : `<button class="btn small" data-lib="${L.id}">Add</button>`}</div>`;
  };
  openSheet(`<h2>Add a bani</h2><p class="muted small">Gurmukhi from the open Shabad OS database (the Budha Dal Rehras from BaniDB). Tap Add, and it gets its own kanth tracker with the full bani to read along.</p>
    ${BGROUPS.map(([g, l]) => `<h3 style="margin:16px 0 8px;font-size:15px">${l}</h3><div class="stack" style="gap:8px">${BANIS.filter(b => b.grp === g).map(row).join('')}</div>`).join('')}
    <div class="card skycard" style="margin-top:18px"><b>Not in the list?</b><p class="small">Add any other bani yourself and split it into parts.</p><button class="btn primary small" style="margin-top:8px" id="libOwn">Add my own bani</button></div>
    <div class="row" style="margin-top:14px"><button class="btn ghost grow" data-close>Done</button></div>`, sh => {
    sh.querySelectorAll('[data-lib]').forEach(btn => btn.onclick = () => {
      S.sikhi.banis.push(newBani(btn.dataset.lib)); save(); rerender();
      btn.outerHTML = '<span class="small-chip">Added</span>'; toast(`${BLIB(btn.dataset.lib).name} added`);
    });
    $('#libOwn', sh).onclick = () => { closeSheet(); editBani(); };
  });
};
const UNITS = ['Part', 'Pauri', 'Shabad', 'Savaiya', 'Ashtapadi', 'Chhand', 'Salok'];
function editBani(b) {
  const nw = !b; const o = b || { name: '', g: '', by: '', n: 10, unit: 'Part', note: '' };
  openSheet(`<h2>${nw ? 'Add your own bani' : 'Edit bani'}</h2>
    <label class="f">Name<input type="text" id="bnN" value="${esc(o.name)}" placeholder="e.g. Baarah Maah Tukhari"></label>
    <label class="f">Name in Gurmukhi (optional)<input type="text" id="bnG" lang="pa" class="gm" value="${esc(o.g || '')}" placeholder="ਬਾਣੀ"></label>
    <div class="row"><label class="f grow">How many parts<input type="number" id="bnC" min="1" max="200" value="${o.n || 10}"></label>
    <label class="f grow">Each part is a<select id="bnU">${UNITS.map(u => `<option ${u === (o.unit || 'Part') ? 'selected' : ''}>${u}</option>`).join('')}</select></label></div>
    <label class="f">Note (who wrote it, where to find it)<input type="text" id="bnB" value="${esc(o.note || '')}"></label>
    <div class="row"><button class="btn primary grow" id="bnS">${nw ? 'Add' : 'Save'}</button>${nw ? '' : '<button class="btn ghost" id="bnD">Remove</button>'}<button class="btn ghost" data-close>Cancel</button></div>`, sh => {
    $('#bnS', sh).onclick = () => {
      const name = $('#bnN', sh).value.trim(); if (!name) return;
      const t = b || { id: uid(), src: null, lv: {}, added: ymd() };
      Object.assign(t, { name, g: $('#bnG', sh).value.trim(), n: Math.max(1, Math.min(200, +$('#bnC', sh).value || 1)), unit: $('#bnU', sh).value, note: $('#bnB', sh).value.trim(), by: '' });
      if (nw) S.sikhi.banis.push(t); save(); closeSheet(); nw ? (location.hash = '#bani-' + t.id) : rerender();
    };
    if (!nw) $('#bnD', sh).onclick = () => removeBani(b.id);
  });
}
function removeBani(id) {
  const i = S.sikhi.banis.findIndex(x => x.id === id); const old = S.sikhi.banis.splice(i, 1)[0]; save(); closeSheet();
  location.hash = '#sikhi'; toast(`${old.name} removed`, () => { S.sikhi.banis.splice(i, 0, old); save(); rerender(); });
}
ACTS['bani-edit'] = d => { const b = bani(d.id); b.src ? openSheet(`<h2>${esc(b.name)}</h2><p class="small">Remove it from your list? Your progress goes with it (you can undo right after).</p><div class="row"><button class="btn primary grow" id="bnD">Remove</button><button class="btn ghost" data-close>Keep</button></div>`, sh => { $('#bnD', sh).onclick = () => removeBani(b.id); }) : editBani(b); };
const openParts = new Set(); let BF = 'all';
function viewBani() {
  const b = bani(route.slice(5));
  if (!b) return `<div class="band"><a href="#sikhi" class="link">← Sikhi</a><h1>Bani not found</h1></div>`;
  const P = baniParts(b); const p = baniProg(b); const L = b.src && BLIB(b.src);
  return `<div class="band"><a href="#sikhi" class="link" style="color:var(--sky-deep)">← Sikhi</a>
    <div class="row" style="margin-top:6px;align-items:start"><div class="grow"><h1>${esc(b.name)}</h1>${b.g ? `<div class="gm" lang="pa" style="font-size:24px">${esc(b.g)}</div>` : ''}
    <p class="muted small">${esc([b.by, L?.note || b.note].filter(Boolean).join(' · '))}</p></div><button class="iconbtn" data-act="bani-edit" data-id="${b.id}" aria-label="Edit or remove" title="${b.src ? 'Remove' : 'Edit'}">${b.src ? '×' : '✎'}</button></div>
    <p class="muted small" style="margin-top:6px">Tap a part once for "learning", twice for "kanth".${L ? ' Tap + to read it in Gurmukhi.' : ''}</p></div>
  <section class="block"><div class="card row"><div class="ring" style="--p:${p.pct}"><b>${p.pct}%</b></div><div class="grow">
    <p><b>${p.kanth}</b> of ${p.total} kanth${p.learning ? `, ${p.learning} learning` : ''}</p>
    <div class="row" style="margin-top:10px;gap:10px"><button class="tick ${p.all ? 'on' : ''}" data-act="bani-all" data-id="${b.id}" aria-pressed="${p.all}" aria-label="Whole bani kanth">✓</button><span class="small">${p.all ? 'Whole bani kanth. Waheguru!' : 'Already kanth? Tick the whole bani.'}</span></div>
    ${L ? `<button class="link" data-act="bani-openall" data-id="${b.id}" style="margin-top:8px">${P.every((_, i) => openParts.has(b.id + i)) ? 'Close all' : 'Read the whole bani'}</button>` : ''}</div></div></section>
  ${L ? memModeBar() : ''}
  ${P.length > 6 ? `<div class="seg" style="margin-top:16px">${[['all', 'All'], ['todo', 'Still learning'], ['kanth', 'Kanth']].map(([k, l]) => `<button data-act="bani-f" data-v="${k}" aria-pressed="${BF === k}">${l}</button>`).join('')}</div>` : ''}
  <div class="units parts" style="margin-top:12px">${P.map((pt, i) => {
    const v = b.lv[i] || 0; if (BF === 'todo' && v === 2) return ''; if (BF === 'kanth' && v !== 2) return '';
    const open = openParts.has(b.id + i);
    return `<div class="unit ${v === 2 ? 'done' : ''}" id="p${i}"><div class="unit-h">
      <div class="grow" style="min-width:0"><h3>${esc(pt.t)}</h3>${pt.l ? `<div class="gm prev" lang="pa">${esc(firstLine(pt.l))}</div>` : ''}</div>
      <button class="pill one" data-l="${v}" data-act="bani-tick" data-id="${b.id}" data-i="${i}">${LEVEL[v]}</button>
      ${pt.l ? `<button class="iconbtn" data-act="bani-open" data-k="${b.id + i}" aria-expanded="${open}" aria-label="Show bani">${open ? '−' : '+'}</button>` : ''}</div>
      ${open ? baniLines(b.id + i, pt.l) : ''}</div>`;
  }).join('')}</div>
  ${L ? `<p class="muted small" style="margin-top:18px">Gurmukhi from ${esc(L.cred || 'the open Shabad OS database')}. Please check with your gutka or SikhiToTheMax when learning.</p>` : ''}`;
}
const firstLine = ls => (ls.find(x => !/^(ੴ|ਸਲੋਕ|ਪਉੜੀ|ਅਸਟਪਦੀ|ਸ੍ਵੈਯਾ|ਸਵੈਯਾ|ਦੋਹਰਾ|ਚੌਪਈ|ਛੰਦ|ਛਪੈ|ਪਾਤਿਸਾਹੀ|ਸ੍ਰੀ ਵਾਹਿਗੁਰੂ|ਜਪੁ|ਸੋ ਦਰੁ|ਸੋਹਿਲਾ|ਰਾਗੁ|ਸਿਰੀਰਾਗੁ|ਆਸਾ|ਗਉੜੀ|ਧਨਾਸਰੀ|ਰਾਮਕਲੀ|ਸੂਹੀ|ਮਾਝ|ਪ੍ਰਭਾਤੀ|ਧੰਨਾ|ਸ੍ਰੀ ਸੈਣੁ|ਤ੍ਵ ਪ੍ਰਸਾਦਿ|ਰਹਾਉ|ਅਥ|ਕਬਯੋ)/.test(x) && x.length > 8) || ls[0]).replace(/\s*॥.*$/, '');
ACTS['bani-open'] = d => { openParts.has(d.k) ? openParts.delete(d.k) : openParts.add(d.k); rerender(); };
ACTS['bani-openall'] = d => { const b = bani(d.id); const P = baniParts(b); const all = P.every((_, i) => openParts.has(b.id + i)); P.forEach((_, i) => all ? openParts.delete(b.id + i) : openParts.add(b.id + i)); if (!all) BF = 'all'; rerender(); };
ACTS['bani-f'] = d => { BF = d.v; rerender(); };
/* ---- Memorise modes (optional): fade-out hides more words each pass, first-letter shows only each word's first akhar. Tap a hidden word to peek. ---- */
const MEM_MODES = [['read', 'Read'], ['fade', 'Fade out'], ['first', 'First letter']];
const FADE_STEPS = 5; const fadeLv = {};
const memMode = () => S.settings.memMode || 'read';
function memModeBar() {
  const m = memMode();
  const hint = { read: 'Want help memorising? Try a practice mode. Your normal reading view stays the default.', fade: 'Open a part and recite it. Each time you tap "Hide more", more words disappear. Tap any blank to peek.', first: 'Only the first letter of each word is shown. Recite from the letters, and tap a word to check it.' }[m];
  return `<section class="block"><div class="block-head"><h2>Memorise mode</h2></div>
    <div class="seg">${MEM_MODES.map(([k, l]) => `<button data-act="mem-mode" data-v="${k}" aria-pressed="${m === k}">${l}</button>`).join('')}</div>
    <p class="muted small" style="margin-top:8px">${hint}</p></section>`;
}
// Stable per-word "random" order, so the same words stay hidden between passes, each pass hides a few more, and every line fades evenly.
const hash = t => { let h = 2166136261; for (let k = 0; k < t.length; k++) { h ^= t.charCodeAt(k); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
function hiddenSet(line, words, cut) {
  const idx = words.map((w, j) => j).filter(j => !isMark(words[j])).sort((a, b) => hash(line + '|' + a) - hash(line + '|' + b));
  return new Set(idx.slice(0, Math.round(idx.length * cut)));
}
const isMark = w => w === 'ੴ' || !/[\u0A05-\u0A39\u0A59-\u0A5E\u0A72-\u0A74]/.test(w); // ॥, numbers and other punctuation stay visible
const firstAkhar = w => { const m = w.match(/^[\u0A00-\u0A7F]\u0A3C?/); return m ? m[0] : w.slice(0, 1); };
function memWord(w, hide, mode) {
  if (!hide || isMark(w)) return esc(w);
  const shown = mode === 'first' ? `${esc(firstAkhar(w))}<span class="mw-rest">…</span>` : '';
  return `<button class="mw ${mode}" data-act="mw" data-w="${esc(w)}" aria-label="Hidden word, tap to show">${shown}</button>`;
}
function baniLines(key, lines) {
  const m = memMode();
  if (m === 'read') return `<div class="bani">${lines.map(x => `<div class="gm" lang="pa">${esc(x)}</div>`).join('')}</div>`;
  const lv = fadeLv[key] || 0, cut = lv / FADE_STEPS;
  const body = lines.map(x => { const ws = x.split(/\s+/).filter(Boolean); const hid = m === 'fade' ? hiddenSet(x, ws, cut) : null;
    return `<div class="gm" lang="pa">${ws.map((w, j) => memWord(w, m === 'first' || hid.has(j), m)).join(' ')}</div>`; }).join('');
  const ctl = m === 'fade'
    ? `<div class="row wrap" style="gap:8px"><button class="btn primary small" data-act="mem-fade" data-k="${key}" data-d="1" ${lv >= FADE_STEPS ? 'disabled' : ''}>Hide more</button>${lv ? `<button class="btn small" data-act="mem-fade" data-k="${key}" data-d="-1">Show more</button><button class="btn small" data-act="mem-fade" data-k="${key}" data-d="0">Start over</button>` : ''}<span class="muted small">${lv >= FADE_STEPS ? 'All hidden. Recite it fully from memory!' : `Pass ${lv + 1} of ${FADE_STEPS + 1}`}</span></div>`
    : `<div class="row wrap" style="gap:8px"><button class="btn small" data-act="mw-all">Show all words</button><span class="muted small">Recite from the letters, then check.</span></div>`;
  return `<div class="bani mem">${ctl}${body}</div>`;
}
ACTS['mem-mode'] = d => { S.settings.memMode = d.v; save(); rerender(); };
ACTS['mem-fade'] = d => { const v = +d.d; fadeLv[d.k] = v === 0 ? 0 : Math.max(0, Math.min(FADE_STEPS, (fadeLv[d.k] || 0) + v)); rerender(); };
ACTS.mw = (d, el) => { const on = el.classList.toggle('peek'); el.innerHTML = on ? esc(d.w) : (el.classList.contains('first') ? `${esc(firstAkhar(d.w))}<span class="mw-rest">…</span>` : ''); el.setAttribute('aria-label', on ? d.w : 'Hidden word, tap to show'); };
ACTS['mw-all'] = (d, el) => { const box = el.closest('.bani'); const ws = [...box.querySelectorAll('.mw')]; const show = ws.some(w => !w.classList.contains('peek')); ws.forEach(w => { if (w.classList.contains('peek') !== show) ACTS.mw(w.dataset, w); }); el.textContent = show ? 'Hide words again' : 'Show all words'; };
/* ---- Sehaj Path ---- */
const TOTAL_ANGS = 1430;
const HUK = [['arambh', 'Arambh', 'Opening ardaas, when the path starts'], ['madh', 'Madh', 'Halfway ardaas, around ang 715'], ['bhog', 'Bhog', 'Closing ardaas, when the path is complete']];
const spCur = () => S.sikhi.sehaj.current;
const dayDiff = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const shortDay = s => parseYmd(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function syncSehaj() { const c = spCur(); S.sikhi.sehaj.ang = c ? c.ang : 0; }
function spStats(p, today = ymd()) {
  const end = p.end || today;
  const remaining = TOTAL_ANGS - p.ang;
  const elapsed = Math.max(1, dayDiff(p.start, end) + 1);
  const readDays = new Set(p.sessions.map(s => s.d)).size;
  const avg = p.ang / elapsed;
  const daysLeft = p.target ? dayDiff(today, p.target) + 1 : null;
  const needed = p.target ? (daysLeft > 0 ? Math.ceil(remaining / daysLeft) : remaining) : null;
  const goal = p.goal || needed || 0;
  const daysAtGoal = goal ? Math.ceil(remaining / goal) : null;
  const paceDays = avg > 0 ? Math.ceil(remaining / avg) : null;
  const todayAngs = p.sessions.filter(s => s.d === today).reduce((a, s) => a + s.to - s.from, 0);
  return { remaining, elapsed, readDays, avg, daysLeft, needed, goal, daysAtGoal, finishAtGoal: daysAtGoal != null ? addDays(today, Math.max(0, daysAtGoal - 1)) : null, paceFinish: paceDays != null ? addDays(today, Math.max(0, paceDays - 1)) : null, todayAngs };
}
function sehajCard() {
  const p = spCur();
  if (!p) return `<div class="card skycard"><div class="row">${iconSVG('pothi', 'sky', 52)}<div class="grow"><h2>Sehaj Path</h2><p class="small">No path running right now.${S.sikhi.sehaj.history.length ? ` ${S.sikhi.sehaj.history.length} completed so far.` : ''}</p></div></div>
    <div class="row wrap" style="margin-top:12px"><a class="btn primary small" href="#sehaj-path">Start or view Sehaj Path</a></div></div>`;
  const st = spStats(p);
  return `<a class="card skycard" href="#sehaj-path" style="display:block;text-decoration:none;color:inherit">
    <div class="row">${iconSVG('pothi', 'sky', 52)}<div class="grow"><h2>Sehaj Path</h2><p class="small">Ang ${p.ang} of ${TOTAL_ANGS} · ${st.remaining} to go</p></div><span class="muted">›</span></div>
    <div class="meter" style="margin-top:12px"><i style="width:${p.ang / TOTAL_ANGS * 100}%"></i></div>
    <p class="small" style="margin-top:8px">${st.goal ? `Daily goal ${st.goal} angs · today ${st.todayAngs}` : `Started ${shortDay(p.start)}`}</p></a>`;
}
function hukamCard(p, k, label, hint, ro) {
  const h = p.hukam?.[k];
  return `<div class="listitem" style="align-items:start">${iconSVG(k === 'bhog' ? 'flower' : k === 'madh' ? 'lamp' : 'pothi', k === 'madh' ? 'butter' : 'sky', 44)}
    <div><b>${label} hukamnama</b>${h ? `<div class="small muted">${shortDay(h.d)}${h.ang ? ` · ang ${esc(h.ang)}` : ''}${h.place ? ` · ${esc(h.place)}` : ''}</div>${h.line ? `<div class="gm" lang="pa" style="font-size:18px;margin-top:6px;white-space:pre-wrap">${esc(h.line)}</div>` : ''}${h.notes ? `<p class="small" style="white-space:pre-wrap">${esc(h.notes)}</p>` : ''}` : `<div class="small muted">${hint}</div>`}</div>
    ${ro ? '' : `<button class="btn small" data-act="hukam" data-k="${k}">${h ? 'Edit' : 'Log'}</button>`}</div>`;
}
function viewSehaj() {
  const p = spCur(); const H = S.sikhi.sehaj.history;
  const head = `<div class="band"><a href="#sikhi" class="link" style="color:var(--sky-deep)">← Sikhi</a><h1 style="margin-top:6px">Sehaj Path</h1><p class="muted">Read at your own pace, from arambh to bhog. Every ang counts.</p></div>`;
  const hist = `<section class="block"><div class="block-head"><h2>History</h2><span class="muted small">${H.length} completed</span></div>
    ${H.length ? `<div class="stack">${H.slice().reverse().map(h => { const s = spStats(h); return `<details class="card"><summary style="cursor:pointer;list-style:none"><div class="row">${iconSVG('flower', 'butter', 44)}<div class="grow"><b>${shortDay(h.start)} – ${shortDay(h.end)}</b><div class="small muted">${s.elapsed} days · about ${Math.round(s.avg * 10) / 10} angs a day${h.place ? ' · ' + esc(h.place) : ''}</div></div><span class="muted">▾</span></div></summary>
      <div class="stack" style="margin-top:12px">${HUK.map(([k, l, hint]) => hukamCard(h, k, l, 'Not logged', true)).join('')}${h.notes ? `<p class="small" style="white-space:pre-wrap">${esc(h.notes)}</p>` : ''}</div></details>`; }).join('')}</div>` : '<div class="empty">Completed Sehaj Paths will be kept here with their hukamnamas.</div>'}</section>`;
  if (!p) return head + `<section class="block"><div class="card skycard"><h2>Start a new Sehaj Path</h2><p class="small">Set a start date, and if you like a date you'd love to finish by. The app works out the daily goal for you.</p><button class="btn primary" data-act="sp-start" style="margin-top:12px">Start Sehaj Path</button></div></section>` + hist;
  const st = spStats(p);
  const pct = Math.round(p.ang / TOTAL_ANGS * 100);
  const tile = (n, l) => `<div class="bignum"><b>${n}</b><span>${l}</span></div>`;
  let pace = '';
  if (p.target && st.paceFinish) pace = st.paceFinish <= p.target ? `At your pace so far you'd finish around <b>${shortDay(st.paceFinish)}</b>, before your target. Lovely.` : `At your pace so far you'd finish around <b>${shortDay(st.paceFinish)}</b>. To make ${shortDay(p.target)}, read about <b>${st.needed} angs a day</b>, or move the date. Both are fine.`;
  else if (st.paceFinish) pace = `At your pace so far you'd finish around <b>${shortDay(st.paceFinish)}</b>.`;
  const madhDue = p.ang >= 700 && !p.hukam?.madh;
  return head + `<section class="block"><div class="card row"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div><div class="grow">
      <h2>Ang ${p.ang}</h2><p class="small muted">of ${TOTAL_ANGS} · started ${shortDay(p.start)}${p.place ? ` · ${esc(p.place)}` : ''}</p>
      <div class="row wrap" style="margin-top:10px"><button class="btn primary small" data-act="sehaj">Log reading</button><button class="btn small" data-act="sp-edit">Edit plan</button></div></div></div></section>
    <section class="block"><div class="bignums">
      ${tile(st.remaining, 'angs to go')}
      ${tile(st.elapsed, st.elapsed === 1 ? 'day since arambh' : 'days since arambh')}
      ${p.target ? tile(Math.max(0, st.daysLeft), `days until ${shortDay(p.target)}`) : ''}
      ${st.needed != null ? tile(st.needed, 'angs a day needed for your target') : ''}
      ${st.goal ? tile(st.daysAtGoal, `days at ${st.goal} angs a day`) : ''}
      ${tile(Math.round(st.avg * 10) / 10, 'angs a day so far')}
      ${tile(st.todayAngs, st.goal ? `of ${st.goal} angs today` : 'angs today')}
      ${tile(st.readDays, 'days you read')}
    </div>
    ${st.goal ? `<p class="small" style="margin-top:12px">At <b>${st.goal} angs a day</b> you'd reach bhog on <b>${shortDay(st.finishAtGoal)}</b>.</p>` : '<p class="small muted" style="margin-top:12px">Add a target date or a daily goal under "Edit plan" to see when you would finish.</p>'}
    ${pace ? `<p class="small" style="margin-top:6px">${pace}</p>` : ''}
    ${madhDue ? '<p class="note" style="margin-top:12px">You\'re close to the halfway point. Remember to log the madh hukamnama after the ardaas.</p>' : ''}
    ${p.ang >= TOTAL_ANGS && !p.hukam?.bhog ? '<p class="note" style="margin-top:12px">All 1430 angs read. Waheguru! Log the bhog hukamnama to complete this path.</p>' : ''}</section>
    <section class="block"><h2 style="margin-bottom:12px">Hukamnamas</h2><div class="stack">${HUK.map(([k, l, hint]) => hukamCard(p, k, l, hint)).join('')}</div></section>
    <section class="block"><h2 style="margin-bottom:12px">Reading log</h2>
    ${p.sessions.length ? `<div class="stack" style="gap:6px">${p.sessions.slice().reverse().slice(0, 30).map(s => `<div class="step"><span><b>Ang ${s.from + 1}–${s.to}</b> <span class="muted small">· ${s.to - s.from} angs</span></span><span class="muted small">${shortDay(s.d)}</span></div>`).join('')}</div>` : '<div class="empty">Log your first reading after the arambh ardaas.</div>'}</section>` + hist;
}
function spPlanSheet(p) {
  const isNew = !p;
  openSheet(`<h2>${isNew ? 'Start a Sehaj Path' : 'Edit plan'}</h2>
    <label class="f">Start date (arambh)<input type="date" id="spSt" value="${p?.start || ymd()}"></label>
    <label class="f">Finish by (optional)<input type="date" id="spTg" value="${p?.target || ''}"></label>
    <label class="f">Daily goal in angs (optional)<input type="number" id="spGo" inputmode="numeric" min="0" value="${p?.goal || ''}" placeholder="Leave empty to work it out from the date"></label>
    <p class="small muted" id="spCalc"></p>
    <label class="f">Gurdwara or place of ardaas<input type="text" id="spPl" value="${esc(p?.place || '')}"></label>
    ${isNew ? '' : `<label class="f">Already read up to ang<input type="number" id="spAn" inputmode="numeric" min="0" max="1430" value="${p.ang}"></label>`}
    <label class="f">Notes (for whom, intention…)<textarea id="spNo">${esc(p?.notes || '')}</textarea></label>
    <div class="row"><button class="btn primary grow" id="spOk">${isNew ? 'Start' : 'Save'}</button><button class="btn ghost" data-close>Cancel</button></div>
    ${isNew ? '' : '<button class="btn ghost small" id="spDel" style="justify-self:start;color:var(--soft)">Stop this path without bhog</button>'}`, sh => {
    const calc = () => {
      const st = $('#spSt', sh).value || ymd(), tg = $('#spTg', sh).value, go = +$('#spGo', sh).value, ang = p ? +($('#spAn', sh)?.value || p.ang) : 0, rem = TOTAL_ANGS - ang;
      const from = st > ymd() ? st : ymd(); const bits = [];
      if (tg) { const d = dayDiff(from, tg) + 1; bits.push(d > 0 ? `${d} days left → about ${Math.ceil(rem / d)} angs a day.` : 'That date is in the past.'); }
      if (go > 0) { const n = Math.ceil(rem / go); bits.push(`${go} angs a day → ${n} days, bhog around ${shortDay(addDays(from, n - 1))}.`); }
      $('#spCalc', sh).textContent = bits.join(' ');
    };
    ['#spSt', '#spTg', '#spGo', '#spAn'].forEach(s => $(s, sh)?.addEventListener('input', calc)); calc();
    $('#spOk', sh).onclick = () => {
      const o = p || { id: uid(), ang: 0, sessions: [], hukam: {}, end: null };
      Object.assign(o, { start: $('#spSt', sh).value || ymd(), target: $('#spTg', sh).value, goal: +$('#spGo', sh).value || 0, place: $('#spPl', sh).value.trim(), notes: $('#spNo', sh).value });
      if (!isNew) o.ang = Math.max(0, Math.min(TOTAL_ANGS, +$('#spAn', sh).value || 0));
      if (isNew) { S.sikhi.sehaj.current = o; addEvent('sikhi', 'sehaj-start', 'Started a Sehaj Path'); }
      syncSehaj(); save(); closeSheet(); rerender(); if (isNew) toast('Sehaj Path started. Log the arambh hukamnama when you have it.');
    };
    $('#spDel', sh)?.addEventListener('click', () => { const old = S.sikhi.sehaj.current; S.sikhi.sehaj.current = null; syncSehaj(); save(); closeSheet(); rerender(); toast('Path stopped', () => { S.sikhi.sehaj.current = old; syncSehaj(); save(); rerender(); }); });
  });
}
ACTS['sp-start'] = () => spPlanSheet(null);
ACTS['sp-edit'] = () => spPlanSheet(spCur());
ACTS.hukam = d => {
  const p = spCur(); const k = d.k; const h = p.hukam?.[k] || {}; const [, label] = HUK.find(x => x[0] === k);
  openSheet(`<h2>${label} hukamnama</h2><p class="muted small">The hukamnama that came after the ${label.toLowerCase()} ardaas.</p>
    <label class="f">Date<input type="date" id="hkD" value="${h.d || ymd()}"></label>
    <label class="f">Ang<input type="number" id="hkA" inputmode="numeric" min="1" max="1430" value="${esc(h.ang || '')}"></label>
    <label class="f">The whole shabad (Gurmukhi or Roman)<textarea id="hkL" lang="pa" style="min-height:180px;font-family:var(--guru);font-size:18px;line-height:1.7" placeholder="Paste or type the full shabad, one pankti per line">${esc(h.line || '')}</textarea></label>
    <label class="f">Gurdwara<input type="text" id="hkP" value="${esc(h.place || p.place || '')}"></label>
    <label class="f">Meaning or what it said to you<textarea id="hkN">${esc(h.notes || '')}</textarea></label>
    ${k === 'bhog' ? `<label class="row small" style="font-weight:700"><input type="checkbox" id="hkDone" style="width:24px;height:24px" ${p.ang >= TOTAL_ANGS ? 'checked' : ''}> Complete this Sehaj Path and move it to history</label>` : ''}
    <div class="row"><button class="btn primary grow" id="hkS">Save</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
    $('#hkS', sh).onclick = () => {
      p.hukam ||= {};
      const isNew = !p.hukam[k];
      p.hukam[k] = { d: $('#hkD', sh).value || ymd(), ang: $('#hkA', sh).value, line: $('#hkL', sh).value.replace(/\s+$/,'').replace(/^\s+/,''), place: $('#hkP', sh).value.trim(), notes: $('#hkN', sh).value };
      if (isNew) addEvent('sikhi', 'hukam', `${label} hukamnama${p.hukam[k].ang ? ', ang ' + p.hukam[k].ang : ''}`);
      let done = false;
      if (k === 'bhog' && $('#hkDone', sh)?.checked) {
        p.end = p.hukam.bhog.d; if (p.ang < TOTAL_ANGS) p.ang = TOTAL_ANGS;
        S.sikhi.sehaj.history.push(p); S.sikhi.sehaj.current = null; done = true;
        addEvent('sikhi', 'sehaj-bhog', 'Sehaj Path bhog');
        S.log.push({ id: uid(), d: p.end, hid: 'sikhi', kind: 'made', text: 'Sehaj Path bhog. Waheguru!', at: Date.now() });
      }
      syncSehaj(); save(); closeSheet(); rerender(); toast(done ? 'Sehaj Path complete. Waheguru!' : 'Hukamnama saved');
    };
  });
};
ACTS.sehaj = () => {
  const p = spCur(); if (!p) return spPlanSheet(null);
  const st = spStats(p);
  openSheet(`<h2>Log reading</h2><p class="muted">You're on ang ${p.ang}.${st.goal ? ` Today's goal is ${st.goal} angs. You've read ${st.todayAngs} so far today.` : ''}</p>
    <label class="f">Read up to ang<input type="number" id="spA" inputmode="numeric" min="1" max="1430" value="${Math.min(TOTAL_ANGS, p.ang + (st.goal || 5))}" autofocus></label>
    <label class="f">Day<input type="date" id="spD" value="${ymd()}"></label>
    <div class="row"><button class="btn primary grow" id="spS">Save</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
    $('#spS', sh).onclick = () => {
      const to = Math.max(0, Math.min(TOTAL_ANGS, +$('#spA', sh).value || 0)); const from = p.ang; const d = $('#spD', sh).value || ymd();
      if (to > from) { p.sessions.push({ d, from, to }); S.events.push({ id: uid(), d, t: 'sikhi', k: 'ang', text: `Sehaj Path ang ${from + 1}–${to}`, n: to - from }); S.log.push({ id: uid(), d, hid: 'sikhi', kind: 'practiced', text: `Sehaj Path: ang ${from + 1} to ${to}`, at: Date.now() }); }
      p.ang = to; syncSehaj(); save(); closeSheet(); rerender();
      toast(to >= TOTAL_ANGS ? 'All 1430 angs read. Waheguru! Log the bhog hukamnama.' : to >= 715 && from < 715 ? 'Halfway! Time for the madh ardaas.' : 'Saved');
    };
  });
};
ACTS['add-shabad'] = () => openSheet(`<h2>Add a shabad</h2>
  <label class="f">Title or first line<input type="text" id="sbT" placeholder="e.g. Mitar Pyare Nu" autofocus></label>
  <label class="f">Note (raag, who you heard it from)<input type="text" id="sbN"></label>
  <div class="row"><button class="btn primary grow" id="sbS">Add</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
  $('#sbS', sh).onclick = () => { const t = $('#sbT', sh).value.trim(); if (!t) return; S.sikhi.shabads.push({ id: uid(), title: t, note: $('#sbN', sh).value.trim(), status: 'want' }); save(); closeSheet(); rerender(); };
});
ACTS['shabad-st'] = d => { const s = S.sikhi.shabads.find(x => x.id === d.id); if (s.status !== d.v) { s.status = d.v; if (d.v !== 'want') addEvent('sikhi', d.v === 'can' ? 'shabad-can' : 'shabad', `${d.v === 'can' ? 'Learned with kirpa' : 'Learning'} "${s.title}"`); } save(); rerender(); };
ACTS['del-shabad'] = d => { const i = S.sikhi.shabads.findIndex(x => x.id === d.id); const old = S.sikhi.shabads.splice(i, 1)[0]; save(); rerender(); toast('Removed', () => { S.sikhi.shabads.splice(i, 0, old); save(); rerender(); }); };
ACTS['add-book'] = () => openSheet(`<h2>Add a book</h2>
  <label class="f">Title<input type="text" id="bkT" autofocus></label><label class="f">Author<input type="text" id="bkA"></label>
  <label class="f">Pages (optional)<input type="number" id="bkP" inputmode="numeric"></label>
  <div class="row"><button class="btn primary grow" id="bkS">Add</button><button class="btn ghost" data-close>Cancel</button></div>`, sh => {
  $('#bkS', sh).onclick = () => { const t = $('#bkT', sh).value.trim(); if (!t) return; S.sikhi.books.push({ id: uid(), title: t, author: $('#bkA', sh).value.trim(), pages: +$('#bkP', sh).value || 0, read: 0, status: 'reading' }); save(); closeSheet(); rerender(); };
});
ACTS['book-read'] = d => {
  const b = S.sikhi.books.find(x => x.id === d.id);
  openSheet(`<h2>${esc(b.title)}</h2>
    ${b.pages ? `<label class="f">Page you're on<input type="number" id="brP" value="${b.read || 0}" inputmode="numeric" autofocus></label>` : ''}
    <div class="chips" id="brS">${[['reading', 'Reading'], ['paused', 'Paused'], ['done', 'Finished']].map(([k, l]) => `<button class="chip" data-s="${k}" aria-pressed="${b.status === k}">${l}</button>`).join('')}</div>
    <div class="row"><button class="btn primary grow" id="brOk">Save</button><button class="btn ghost" data-close>Cancel</button></div>
    <button class="btn ghost small" id="brDel" style="justify-self:start;color:var(--soft)">Remove book</button>`, sh => {
    let st = b.status;
    $('#brS', sh).onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; st = x.dataset.s; $$('#brS .chip', sh).forEach(c => c.setAttribute('aria-pressed', c === x)); };
    $('#brOk', sh).onclick = () => {
      const p = $('#brP', sh) ? +$('#brP', sh).value || 0 : b.read;
      if (p > (b.read || 0)) addEvent('sikhi', 'pages', `Read "${b.title}"`, p - (b.read || 0));
      if (st === 'done' && b.status !== 'done') addEvent('sikhi', 'book-done', `Finished "${b.title}"`);
      b.read = p; b.status = st; save(); closeSheet(); rerender();
    };
    $('#brDel', sh).onclick = () => { S.sikhi.books = S.sikhi.books.filter(x => x.id !== b.id); save(); closeSheet(); rerender(); };
  });
};

/* Asa di Vaar */
const openUnits = new Set();
function viewAskv() {
  const pr = askvProgress(); const n = nextAskv();
  const filters = AF;
  return `<div class="band"><a href="#sikhi" class="link" style="color:var(--sky-deep)">← Sikhi</a><h1 style="margin-top:6px">Asa di Vaar</h1>
    <p class="muted">Kanth kirtan tracker. In kirtan each pauri comes as a set: <b>chhakka</b> (Guru Ram Das Ji's chhant), then the <b>saloks</b>, then the <b>pauri</b>. 24 sets, 59 saloks in all. Tap a part once for "learning", twice for "kanth".</p></div>
  <section class="block"><div class="card row"><div class="ring" style="--p:${pr.pct}"><b>${pr.pct}%</b></div><div class="grow">
    <div class="bars">${[['c', 'Chhakke'], ['s', 'Saloks'], ['p', 'Pauris']].map(([k, l]) => `<div class="bar" style="grid-template-columns:minmax(0,5.5em) minmax(0,1fr) 3em"><span>${l}</span><span class="t"><i style="width:${pr.kanth[k] / 24 * 100}%;background:var(--saff-deep)"></i></span><span>${pr.kanth[k]}/24</span></div>`).join('')}</div>
    ${n ? `<p class="small" style="margin-top:10px">Next up: <b>${n.part === 'c' ? 'chhakka' : n.part === 's' ? 'saloks' : 'pauri'} ${ASKV[n.i].n}</b> <button class="link" data-act="askv-jump" data-i="${n.i}">Open</button></p>` : ''}</div></div></section>
  <div class="seg" style="margin-top:16px">${[['all', 'All'], ['todo', 'Still learning'], ['kanth', 'Kanth']].map(([k, l]) => `<button data-act="askv-f" data-v="${k}" aria-pressed="${filters === k}">${l}</button>`).join('')}</div>
  <div class="units" style="margin-top:12px">${ASKV.map((u, i) => {
    const st = S.sikhi.askv[i] || { c: 0, s: 0, p: 0 }; const all = st.c === 2 && st.s === 2 && st.p === 2;
    if (filters === 'todo' && all) return ''; if (filters === 'kanth' && !all) return '';
    return `<div class="unit ${all ? 'done' : ''}" id="u${i}">
      <div class="unit-h"><h3 class="grow">Pauri ${u.n}</h3><span class="muted small">ang ${u.pauri.ang}</span><button class="tick ${all ? 'on' : ''}" data-act="askv-all" data-i="${i}" aria-pressed="${all}" aria-label="Mark whole set ${u.n} kanth" title="Whole set kanth">✓</button><button class="iconbtn" data-act="askv-open" data-i="${i}" aria-expanded="${openUnits.has(i)}" aria-label="Show bani">${openUnits.has(i) ? '−' : '+'}</button></div>
      <div class="gm" lang="pa" style="font-size:18px;margin-top:2px">${esc(u.chhakka.lines[0].replace(/\s*॥.*$/, ''))}</div>
      <div class="pills">${[['c', 'Chhakka ' + u.n], ['s', u.saloks.length + ' saloks'], ['p', 'Pauri']].map(([k, l]) => `<button class="pill" data-l="${st[k] || 0}" data-act="askv-tick" data-i="${i}" data-k="${k}">${l}<small>${LEVEL[st[k] || 0]}</small></button>`).join('')}</div>
      ${openUnits.has(i) ? baniBlock(u) : ''}
    </div>`;
  }).join('')}</div>
  <p class="muted small" style="margin-top:18px">Gurmukhi and English from the open Shabad OS database (Manmohan Singh translation, reworded into modern English). Roman lines are an approximate guide. Please check with your Gurmukhi gutka or SikhiToTheMax when learning.</p>`;
}
let AF = 'all';
function baniBlock(u) {
  const lines = a => a.map(l => `<div class="gm" lang="pa">${esc(l)}</div>`).join('');
  return `<div class="bani">
    <div><h4>Chhakka ${u.n} · Asa Mahalla 4 Chhant · ang ${u.chhakka.ang}</h4>${lines(u.chhakka.lines)}<div class="tr">${esc(u.chhakka.tr)}</div><div class="en small">${esc(u.chhakka.en)}</div></div>
    ${u.saloks.map((s, j) => `<div><h4>Salok ${j + 1} · ${esc(s.by)}</h4>${lines(s.lines)}<div class="tr">${esc(s.tr)}</div></div>`).join('')}
    <div><h4>Pauri ${u.n}</h4>${lines(u.pauri.lines)}<div class="en small">${esc(u.pauri.en)}</div></div>
  </div>`;
}
ACTS['askv-f'] = d => { AF = d.v; rerender(); };
ACTS['askv-open'] = d => { const i = +d.i; openUnits.has(i) ? openUnits.delete(i) : openUnits.add(i); rerender(); };
ACTS['askv-jump'] = d => { const i = +d.i; openUnits.add(i); AF = 'all'; rerender(); document.getElementById('u' + i)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
ACTS['askv-all'] = d => {
  const i = +d.i; const st = askvState(i); const all = st.c === 2 && st.s === 2 && st.p === 2;
  const nx = all ? 0 : 2; st.c = st.s = st.p = nx;
  if (nx) addEvent('sikhi', 'askv-set', `Chhakka ${ASKV[i].n} kanth`, 1);
  save(); rerender(); if (nx) toast(`Set ${ASKV[i].n} is kanth. Waheguru!`);
};
ACTS['askv-tick'] = d => {
  const i = +d.i, k = d.k; const st = askvState(i); const prev = st[k] || 0; st[k] = (prev + 1) % 3;
  const name = { c: 'Chhakka', s: 'Saloks of pauri', p: 'Pauri' }[k] + ' ' + ASKV[i].n;
  if (st[k] > prev) addEvent('sikhi', 'askv-' + (st[k] === 2 ? 'kanth' : 'learning'), `${name}: ${LEVEL[st[k]].toLowerCase()}`);
  if (st[k] === 2 && st.c === 2 && st.s === 2 && st.p === 2) addEvent('sikhi', 'askv-set', `Chhakka ${ASKV[i].n} kanth`, 1);
  save(); rerender();
  if (st[k] === 2) toast(`${name} is kanth. Waheguru!`);
};

/* =============== LEARN THE WORLD =============== */
const LSTAT = [['curious', 'Curious'], ['exploring', 'Exploring'], ['familiar', 'Feels familiar']];
function viewLearn() {
  const L = S.learn;
  return `<div class="page-title"><a href="#more" class="link">← More</a><h1>Learn the world</h1><p>A personal curriculum with no deadlines. Follow what makes you curious, one tiny step at a time. Your hobbies count as doors into the world.</p></div>
  <section class="block"><div class="card" style="background:var(--gold-bg)"><div class="row">${iconSVG('star', 'butter', 48)}<div class="grow"><h3>Wonder jar</h3><p class="small">Any question that pops into your head. No need to answer it now.</p></div></div>
    <div class="row" style="margin-top:12px"><input type="text" id="wonderIn" placeholder="Why do Austrian roads have…?"><button class="btn small" data-act="add-wonder">Drop in</button></div>
    ${L.wonders.length ? `<div class="stack" style="margin-top:12px;gap:8px">${L.wonders.slice().reverse().map(w => `<div class="step"><span class="hand" style="font-size:21px">${esc(w.q)}</span><div class="row" style="gap:0"><button class="iconbtn" data-act="wonder-topic" data-id="${w.id}" aria-label="Make it a topic" title="Make it a topic">↗</button><button class="iconbtn" data-act="del-wonder" data-id="${w.id}" aria-label="Remove">×</button></div></div>`).join('')}</div>` : ''}
  </div></section>
  <section class="block"><div class="block-head"><h2>Topics</h2><button class="link" data-act="edit-topic">+ Add topic</button></div>
  <div class="stack two">${L.topics.map(t => `<div class="card"><div class="row">${iconSVG(t.icon, ({ curious: 'butter', exploring: 'sky', familiar: 'sage' })[t.status], 52)}<div class="grow"><span class="tag">${esc(t.area)}</span><h3 style="margin-top:4px">${esc(t.title)}</h3></div><button class="iconbtn" data-act="edit-topic" data-id="${t.id}" aria-label="Edit topic">✎</button></div>
    ${t.next ? `<p class="small" style="margin-top:10px"><b>Tiny next step:</b> ${esc(t.next)}</p>` : ''}${t.notes ? `<p class="small muted" style="white-space:pre-wrap">${esc(t.notes)}</p>` : ''}
    <div class="chips" style="margin-top:10px">${LSTAT.map(([k, l]) => `<button class="chip" style="min-height:38px;font-size:14px" aria-pressed="${t.status === k}" data-act="topic-st" data-id="${t.id}" data-v="${k}">${l}</button>`).join('')}</div></div>`).join('')}</div></section>`;
}
ACTS['add-wonder'] = () => { const el = $('#wonderIn'); const q = el.value.trim(); if (!q) return; S.learn.wonders.push({ id: uid(), q, d: ymd() }); addEvent('learn', 'wonder', q); save(); rerender(); };
ACTS['del-wonder'] = d => { S.learn.wonders = S.learn.wonders.filter(w => w.id !== d.id); save(); rerender(); };
ACTS['wonder-topic'] = d => { const w = S.learn.wonders.find(x => x.id === d.id); editTopic({ id: uid(), icon: 'telescope', title: w.q, area: 'Wonder', next: '', notes: '', status: 'curious', _new: true, _from: w.id }); };
ACTS['topic-st'] = d => { const t = S.learn.topics.find(x => x.id === d.id); if (t.status !== d.v) { t.status = d.v; addEvent('learn', 'topic-' + d.v, `${t.title}: ${LSTAT.find(s => s[0] === d.v)[1].toLowerCase()}`); } save(); rerender(); };
ACTS['edit-topic'] = d => editTopic(d.id ? S.learn.topics.find(t => t.id === d.id) : { id: uid(), icon: 'telescope', title: '', area: '', next: '', notes: '', status: 'curious', _new: true });
function editTopic(t) {
  const o = { ...t };
  openSheet(`<h2>${o._new ? 'New topic' : 'Edit topic'}</h2>
    <label class="f">Topic<input type="text" id="tT" value="${esc(o.title)}" autofocus></label>
    <label class="f">Area<input type="text" id="tA" value="${esc(o.area)}" placeholder="History, Nature, Language…"></label>
    <label class="f">Tiny next step<input type="text" id="tN" value="${esc(o.next)}" placeholder="Something you could do in 15 minutes"></label>
    <label class="f">Notes and things you found<textarea id="tNo">${esc(o.notes)}</textarea></label>
    <div class="f"><b class="small">Icon</b>${iconPicker(o.icon, 'sky')}</div>
    <div class="row"><button class="btn primary grow" id="tS">Save</button><button class="btn ghost" data-close>Cancel</button></div>
    ${o._new ? '' : '<button class="btn ghost small" id="tD" style="justify-self:start;color:var(--soft)">Delete topic</button>'}`, sh => {
    $('#ipick', sh).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; o.icon = b.dataset.k; $$('#ipick button', sh).forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#tS', sh).onclick = () => {
      Object.assign(o, { title: $('#tT', sh).value.trim() || 'Untitled', area: $('#tA', sh).value.trim() || 'Anything', next: $('#tN', sh).value.trim(), notes: $('#tNo', sh).value });
      const from = o._from; delete o._new; delete o._from;
      const i = S.learn.topics.findIndex(x => x.id === o.id); if (i >= 0) S.learn.topics[i] = o; else S.learn.topics.unshift(o);
      if (from) S.learn.wonders = S.learn.wonders.filter(w => w.id !== from);
      save(); closeSheet(); rerender();
    };
    $('#tD', sh)?.addEventListener('click', () => { S.learn.topics = S.learn.topics.filter(x => x.id !== o.id); save(); closeSheet(); rerender(); });
  });
}

/* =============== RECAP & COLLAGE =============== */
let recapMonth = ymd().slice(0, 7);
function monthLabel(mk) { const [y, m] = mk.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); }
function recapData(mk) {
  const log = S.log.filter(l => monthKey(l.d) === mk);
  const ev = S.events.filter(e => monthKey(e.d) === mk);
  const made = S.shelf.filter(s => monthKey(s.d) === mk);
  const per = {};
  log.filter(l => l.kind !== 'rested' && l.kind !== 'reflected').forEach(l => per[l.hid] = (per[l.hid] || 0) + 1);
  const sum = k => ev.filter(e => e.k === k).reduce((a, e) => a + (e.n || 1), 0);
  return {
    log, made, per,
    rests: log.filter(l => l.kind === 'rested').length,
    angs: sum('ang'), kanth: sum('askv-set'), learning: 0,
    shabads: ev.filter(e => e.k === 'shabad-can').length, pages: sum('pages'), books: ev.filter(e => e.k === 'book-done').length,
    wonders: ev.filter(e => e.k === 'wonder').length, explored: ev.filter(e => e.k?.startsWith('topic-')).length,
    bhogs: ev.filter(e => e.k === 'sehaj-bhog').length, hukams: ev.filter(e => e.k === 'hukam').length,
    days: new Set(log.map(l => l.d)).size
  };
}
function viewRecap() {
  const r = recapData(recapMonth);
  const rows = Object.entries(r.per).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(x => x[1]));
  const sikhiBits = [[r.angs, 'angs of Sehaj Path'], [r.kanth, r.kanth === 1 ? 'chhakka kanth' : 'chhakke kanth'], [r.shabads, 'shabads learned with kirpa'], [r.pages, 'pages of Sikhi books'], [r.books, 'books finished'], [r.hukams, 'hukamnamas logged'], [r.bhogs, 'Sehaj Path bhog']].filter(x => x[0]);
  const words = r.log.length === 0 ? 'A quiet month. Quiet months are allowed.' : r.days >= 15 ? 'You showed up for yourself a lot this month.' : r.made.length ? 'You made real things with your hands this month.' : 'Small steps, and they all count.';
  return `<div class="page-title"><a href="#more" class="link">← More</a>
    <div class="row" style="margin-top:6px"><button class="iconbtn" data-act="rm" data-v="-1" aria-label="Previous month">‹</button><h1 class="grow" style="text-align:center">${monthLabel(recapMonth)}</h1><button class="iconbtn" data-act="rm" data-v="1" aria-label="Next month">›</button></div>
    <p class="hand" style="text-align:center;color:var(--plum)">${words}</p></div>
  <div class="bignums" style="margin-top:10px">
    <div class="bignum"><b>${r.log.length - r.rests}</b><span>moments with hobbies</span></div>
    <div class="bignum"><b>${r.made.length}</b><span>things finished</span></div>
    <div class="bignum"><b>${r.days}</b><span>days with a note</span></div>
    ${r.rests ? `<div class="bignum"><b>${r.rests}</b><span>rests you logged</span></div>` : ''}
  </div>
  <section class="block"><h2 style="margin-bottom:12px">Where your time went</h2>
  ${rows.length ? `<div class="bars">${rows.map(([id, n]) => { const o = who(id); return `<div class="bar">${ico(o, 30)}<span>${esc(o.name)}</span><span class="t"><i style="width:${n / max * 100}%"></i></span><span>${n}</span></div>`; }).join('')}</div>` : '<div class="empty">Nothing logged yet for this month.</div>'}</section>
  <section class="block"><div class="card skycard"><div class="row">${iconSVG('lamp', 'butter', 48)}<h2 class="grow">Sikhi this month</h2></div>
  ${sikhiBits.length ? `<div class="bignums" style="margin-top:12px">${sikhiBits.map(([n, l]) => `<div class="bignum saffron"><b>${n}</b><span>${l}</span></div>`).join('')}</div>` : '<p class="muted small" style="margin-top:8px">Nothing logged here yet. Even listening to one shabad is enough.</p>'}</div></section>
  ${r.wonders || r.explored ? `<section class="block"><div class="card" style="background:var(--gold-bg)"><h3>Learning the world</h3><p class="small">${r.wonders} new wonders in the jar · ${r.explored} topic steps</p></div></section>` : ''}
  ${memoryArchive()}
  <section class="block"><div class="block-head"><h2>Monthly collage</h2></div>
    <p class="muted small">Builds a scrapbook page from this month's shelf photos and numbers.</p>
    <div class="row wrap" style="margin-top:10px"><button class="btn gold" data-act="collage">Make my collage</button></div>
    <div class="collage-out" id="collageOut" style="margin-top:14px"></div></section>`;
}
ACTS.rm = d => { const [y, m] = recapMonth.split('-').map(Number); const dt = new Date(y, m - 1 + (+d.v), 1); recapMonth = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`; rerender(); };
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const svgImg = (key, tint) => loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSVG(key, tint, 200)));
function sikhiSummary(evs) {
  const sum = k => evs.filter(e => e.k === k).reduce((a, e) => a + (e.n || 1), 0);
  const cnt = k => evs.filter(e => e.k === k).length;
  return [sum('ang') && `${sum('ang')} angs of Sehaj Path`, cnt('sehaj-bhog') && 'Sehaj Path bhog', cnt('hukam') && `${cnt('hukam')} hukamnama${cnt('hukam') > 1 ? 's' : ''}`,
    sum('askv-set') && `${sum('askv-set')} ${sum('askv-set') === 1 ? 'chhakka' : 'chhakke'} kanth`,
    (() => { const d = [...new Set(evs.filter(e => e.k === 'bani-done').map(e => e.text.replace(/ kanth$/, '')))]; return d.length ? (d.length <= 2 ? `${d.join(' and ')} kanth` : `${d.length} banis kanth`) : ''; })(),
    cnt('bani-kanth') && `${cnt('bani-kanth')} bani part${cnt('bani-kanth') > 1 ? 's' : ''} kanth`,
    cnt('shabad-can') && `${cnt('shabad-can')} shabad${cnt('shabad-can') > 1 ? 's' : ''} learned`, cnt('shabad') && `${cnt('shabad')} shabad${cnt('shabad') > 1 ? 's' : ''} in progress`,
    sum('pages') && `${sum('pages')} pages of Sikhi books`, cnt('book-done') && `${cnt('book-done')} book${cnt('book-done') > 1 ? 's' : ''} finished`].filter(Boolean);
}
/* ---- shared collage renderer ---- */
async function drawCollage({ seed = 'x', title, sub, photos = [], perRows = [], bits = [], note = '', sikhi = [], emptyText = 'A quiet, restful stretch.' }) {
  try { await Promise.all(['600 80px Fraunces', '50px Caveat', '700 30px "Nunito Sans"'].map(f => document.fonts.load(f))); } catch (e) { }
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const rnd = (() => { let s = [...seed].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const footH = note ? 230 : 170;
  x.font = '700 28px "Nunito Sans", sans-serif';
  const sLines = []; { let line = ''; for (const s of sikhi) { const tt = line ? line + '  ·  ' + s : s; if (x.measureText(tt).width > W - 260) { sLines.push(line); line = s; } else line = tt; } if (line) sLines.push(line); }
  const sikhH = sLines.length ? 92 + sLines.length * 40 : 0;
  const bottom = footH + sikhH;
  x.fillStyle = '#FBF1EC'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(94,43,83,${rnd() * .05})`; x.fillRect(rnd() * W, rnd() * H, 1.6, 1.6); }
  x.fillStyle = '#EEDDF1'; x.fillRect(0, 0, W, 250);
  x.fillStyle = '#4A2142'; x.font = '600 112px Fraunces, Georgia, serif'; x.textBaseline = 'alphabetic';
  let tt = title; while (x.measureText(tt).width > W - 300 && tt.length > 4) { x.font = `600 ${parseInt(x.font) - 6}px Fraunces, Georgia, serif`; if (parseInt(x.font) < 64) tt = tt.slice(0, -2); }
  x.fillText(tt, 64, 165);
  x.font = '600 46px Caveat, cursive'; x.fillStyle = '#B4578C'; x.fillText(sub, 68, 222);
  const tapes = ['rgba(240,168,48,.75)', 'rgba(127,169,194,.75)', 'rgba(220,135,150,.75)'];
  const drawPolaroid = (img, cap, cx, cy, size, rot) => {
    x.save(); x.translate(cx, cy); x.rotate(rot);
    x.shadowColor = 'rgba(40,20,30,.28)'; x.shadowBlur = 24; x.shadowOffsetY = 10;
    x.fillStyle = '#fff'; x.fillRect(-size / 2 - 16, -size / 2 - 16, size + 32, size + 96);
    x.shadowColor = 'transparent';
    if (img) { const s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, -size / 2, -size / 2, size, size); }
    x.fillStyle = '#2B1B27'; x.font = '600 38px Caveat, cursive'; x.textAlign = 'center';
    let t = cap || ''; while (x.measureText(t).width > size && t.length > 3) t = t.slice(0, -2); if (t !== cap) t += '…';
    x.fillText(t, 0, size / 2 + 56);
    x.fillStyle = tapes[Math.floor(rnd() * 3)]; x.rotate(-.08 + rnd() * .16); x.fillRect(-60, -size / 2 - 34, 120, 36);
    x.restore(); x.textAlign = 'left';
  };
  if (photos.length) {
    const n = photos.length; const cols = n === 1 ? 1 : 2; const rows = Math.ceil(n / cols);
    const areaTop = 285, areaH = H - bottom - areaTop - 10; const cellW = W / cols, cellH = areaH / rows;
    const size = Math.min(cellW - 90, cellH - 125, 640);
    photos.forEach((p, i) => {
      const col = i % cols, row = Math.floor(i / cols); const lastOdd = n % 2 && i === n - 1 && cols === 2;
      const cx = (lastOdd ? W / 2 : cellW * col + cellW / 2) + (rnd() - .5) * 24; const cy = areaTop + cellH * row + cellH / 2 - 34 + (rnd() - .5) * 14;
      drawPolaroid(p.img, p.title, cx, cy, size, (rnd() - .5) * .14);
    });
  } else {
    const rows = perRows.slice(0, 6);
    if (!rows.length) { x.fillStyle = '#5E2B53'; x.font = '600 60px Caveat, cursive'; x.fillText(emptyText, 120, 600); }
    for (let i = 0; i < rows.length; i++) {
      const [id, n] = rows[i]; const o = who(id); const col = i % 2, row = Math.floor(i / 2);
      const cx = 280 + col * 520, cy = 400 + row * 250;
      x.drawImage(await svgImg(o.icon, o.tint), cx - 190, cy - 90, 180, 180);
      x.fillStyle = '#2B1B27'; x.font = '600 64px Fraunces, serif'; x.fillText(String(n), cx + 10, cy + 8);
      x.font = '700 28px "Nunito Sans", sans-serif'; x.fillStyle = '#76606D'; let nm = o.name; while (x.measureText(nm).width > 260) nm = nm.slice(0, -2); x.fillText(nm, cx + 10, cy + 48);
    }
  }
  if (sikhH) {
    const top = H - bottom;
    x.fillStyle = '#FFE6CA'; x.fillRect(0, top, W, sikhH);
    x.drawImage(await svgImg('lamp', 'butter'), 52, top + 22, 96, 96);
    x.fillStyle = '#C96A10'; x.font = '600 46px Fraunces, Georgia, serif'; x.fillText('Sikhi', 168, top + 66); { const w0 = x.measureText('Sikhi').width; x.font = '600 38px Caveat, cursive'; x.fillStyle = '#B4578C'; x.fillText('· by Maharaj\'s kirpa', 168 + w0 + 16, top + 64); }
    x.fillStyle = '#7A4A12'; x.font = '700 28px "Nunito Sans", sans-serif';
    sLines.forEach((l, i) => x.fillText(l, 168, top + 112 + i * 40));
  }
  x.fillStyle = '#E1EDF8'; x.fillRect(0, H - footH, W, footH); x.fillStyle = '#FFE6CA'; x.beginPath(); x.arc(W - 40, H - footH, 90, 0, Math.PI * 2); x.fill();
  let ly = H - footH + 66;
  if (note) {
    x.fillStyle = '#4A2142'; x.font = '600 44px Caveat, cursive';
    let t = '“' + note.replace(/\s+/g, ' ').trim() + '”'; while (x.measureText(t).width > W - 160 && t.length > 6) t = t.slice(0, -3) + '…”';
    x.fillText(t, 64, ly); ly += 60;
  }
  x.fillStyle = '#2C5282'; x.font = '700 32px "Nunito Sans", sans-serif';
  let line = ''; for (const b of bits) { const t = line ? line + '  ·  ' + b : b; if (x.measureText(t).width > W - 140) { x.fillText(line, 64, ly); ly += 46; line = b; } else line = t; } x.fillText(line, 64, ly);
  x.drawImage(await svgImg('bee', 'butter'), W - 200, 55, 140, 140);
  return c;
}
ACTS.collage = async () => {
  const out = $('#collageOut'); out.innerHTML = '<p class="muted">Arranging your photos…</p>';
  const r = recapData(recapMonth);
  const photos = [];
  for (const it of r.made.slice().sort((a, b) => b.d.localeCompare(a.d))) { if (it.img) { const u = await imgURL(it.img); if (u) photos.push({ title: it.title, img: await loadImg(u) }); } if (photos.length >= 6) break; }
  const [mn, yr] = monthLabel(recapMonth).split(' ');
  const bits = [`${r.log.length - r.rests} hobby moments`, r.made.length && `${r.made.length} finished`, r.wonders && `${r.wonders} wonders`, 'all by His kirpa'].filter(Boolean);
  const sikhi = sikhiSummary(S.events.filter(e => e.t === 'sikhi' && monthKey(e.d) === recapMonth));
  const c = await drawCollage({ sikhi, seed: recapMonth, title: mn, sub: `${yr} · with Waheguru Ji's kirpa`, photos, perRows: Object.entries(r.per).sort((a, b) => b[1] - a[1]), bits, emptyText: 'A quiet, restful month.' });
  const url = c.toDataURL('image/jpeg', .92);
  out.innerHTML = `<img src="${url}" alt="Collage for ${monthLabel(recapMonth)}"><div class="row wrap" style="margin-top:10px"><a class="btn primary" href="${url}" download="vehli-janta-${recapMonth}.jpg">Download JPG</a><span class="muted small">Or long-press the image to save it.</span></div>`;
};

/* =============== MEMORY PAGES (auto collage after 3 different hobbies) =============== */
const MEM_THEMES = 3;
function memoryProgress() {
  const last = S.memories[S.memories.length - 1];
  const since = last ? last.created : 0;
  const items = S.log.filter(l => l.kind === 'made' && l.hid !== 'rest' && l.hid !== 'memory' && (l.at ? l.at > since : !last || l.d > last.to));
  const themes = [...new Set(items.map(l => l.hid))];
  return { items, themes, ready: themes.length >= MEM_THEMES, n: S.memories.length + 1 };
}
function memoryHomeCard() {
  const pending = S.memories.find(m => !m.seen);
  if (pending) {
    onMount(async () => { const u = await imgURL(pending.img); const el = $('#memImg'); if (el && u) { el.src = u; $('#memDl').href = u; } });
    return `<section class="block"><div class="card" style="background:var(--gold-bg)">
      <div class="row">${iconSVG('star', 'butter', 48)}<div class="grow"><h2>${esc(pending.title)}</h2><p class="small muted">Your memory page is ready · ${fmtRange({ start: pending.from, end: pending.to })}</p></div></div>
      <img id="memImg" alt="Memory page ${esc(pending.title)}" style="width:100%;border-radius:14px;margin-top:12px;box-shadow:var(--shadow);background:var(--card2);aspect-ratio:1080/1350">
      <div class="row wrap" style="margin-top:12px"><a class="btn primary" id="memDl" download="vehli-janta-${esc(pending.title.replace(/[^\w-]+/g, '-').toLowerCase())}.jpg">Download JPG</a><button class="btn" data-act="mem-seen" data-id="${pending.id}">✓ Tick it off</button></div>
      <p class="muted small" style="margin-top:8px">It stays here until you tick it off. You can always find it again under Monthly recap → Memory pages.</p></div></section>`;
  }
  const mp = memoryProgress();
  if (mp.ready) return `<section class="block"><div class="card" style="background:var(--gold-bg)"><div class="row">${iconSVG('star', 'butter', 48)}<div class="grow"><h2>Time for a memory page!</h2><p class="small">You finished things in ${mp.themes.length} different hobbies: ${mp.themes.map(h => esc(who(h).name)).join(', ')}.</p></div></div>
    <div class="row" style="gap:6px;margin-top:10px">${mp.themes.slice(0, 6).map(h => ico(who(h), 40)).join('')}</div>
    <button class="btn primary" data-act="mem-start" style="margin-top:12px">Make my memory page</button></div></section>`;
  if (mp.themes.length) return `<section class="block"><div class="card row" style="padding:14px">${iconSVG('star', 'butter', 40)}<p class="small grow">Next memory page: ${mp.themes.length} of ${MEM_THEMES} hobbies with something finished. ${mp.themes.map(h => ico(who(h), 28)).join('')}</p></div></section>`;
  return '';
}
ACTS['mem-seen'] = d => { const m = S.memories.find(x => x.id === d.id); m.seen = true; save(); rerender(); toast('Ticked off. It lives on in Memory pages.', () => { m.seen = false; save(); rerender(); }); };
ACTS['mem-start'] = () => {
  const mp = memoryProgress();
  const shelfOf = l => l.shelf ? S.shelf.find(s => s.id === l.shelf) : null;
  const draw = sh => {
    $('#memItems', sh).innerHTML = mp.items.map(l => { const s = shelfOf(l); const has = s?.img;
      return `<div class="listitem">${ico(who(l.hid), 40)}<div><b>${esc(l.text || who(l.hid).name)}</b><div class="muted small">${esc(who(l.hid).name)} · ${fmtDay(l.d)}</div></div>
      ${has ? `<img data-th="${s.img}" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:10px">` : `<label class="btn small" style="cursor:pointer">+ Photo<input type="file" accept="image/*" data-memph="${l.id}" hidden></label>`}</div>`; }).join('');
    $$('[data-th]', sh).forEach(async im => { im.src = await imgURL(im.dataset.th) || ''; });
  };
  openSheet(`<h2>Your memory page</h2>
    <p class="muted">Step 1: add a photo to anything that doesn't have one yet. It's optional, but the collage loves photos.</p>
    <div class="stack" id="memItems" style="gap:8px"></div>
    <p class="muted" style="margin-top:6px">Step 2: a few words for your journal.</p>
    <label class="f">Title<input type="text" id="memT" value="Chapter ${mp.n}"></label>
    <label class="f">What are you proud of? What did you enjoy?<textarea id="memN" placeholder="e.g. I finally finished the granny square and the bee card turned out so cute"></textarea></label>
    <div class="row"><button class="btn primary grow" id="memGo">Make my memory page</button><button class="btn ghost" data-close>Later</button></div>
    <p class="muted small" id="memMsg"></p>`, sh => {
    draw(sh);
    $('#memItems', sh).addEventListener('change', async e => {
      const inp = e.target.closest('[data-memph]'); if (!inp || !inp.files[0]) return;
      const l = S.log.find(x => x.id === inp.dataset.memph); const data = await downscale(inp.files[0]);
      let s = shelfOf(l);
      if (!s) { s = { id: uid(), title: l.text || who(l.hid).name, hid: l.hid, d: l.d, img: null }; S.shelf.push(s); l.shelf = s.id; }
      s.img = 'img-' + s.id; await idb.put(s.img, data); imgCache.set(s.img, data); save(); draw(sh);
    });
    $('#memGo', sh).onclick = async () => {
      const btn = $('#memGo', sh); btn.disabled = true; $('#memMsg', sh).textContent = 'Arranging your photos…';
      const note = $('#memN', sh).value.trim(); const title = $('#memT', sh).value.trim() || `Chapter ${mp.n}`;
      // one photo per hobby first, then the rest
      const withImg = mp.items.map(l => ({ l, s: shelfOf(l) })).filter(o => o.s?.img);
      const order = [...mp.themes.map(h => withImg.find(o => o.l.hid === h)).filter(Boolean), ...withImg].filter((o, i, a) => a.indexOf(o) === i).slice(0, 6);
      const photos = []; for (const o of order) { const u = await imgURL(o.s.img); if (u) photos.push({ title: o.s.title, img: await loadImg(u) }); }
      const dates = mp.items.map(l => l.d).sort(); const from = dates[0] || ymd(), to = ymd();
      const per = {}; mp.items.forEach(l => per[l.hid] = (per[l.hid] || 0) + 1);
      const sikhi = sikhiSummary(S.events.filter(e => e.t === 'sikhi' && e.d >= from && e.d <= to));
      const c = await drawCollage({ sikhi, seed: title + to, title, sub: `${fmtRange({ start: from, end: to })} · with Waheguru Ji's kirpa`, photos, perRows: Object.entries(per).sort((a, b) => b[1] - a[1]), note,
        bits: [`${userName() || 'Daas'} was blessed to finish ${mp.items.length} things`, ...mp.themes.slice(0, 4).map(h => who(h).name)] });
      const m = { id: uid(), n: mp.n, title, note, from, to, themes: mp.themes, itemIds: mp.items.map(l => l.id), created: Date.now(), seen: false, img: null };
      m.img = 'mem-' + m.id; const url = c.toDataURL('image/jpeg', .9);
      try { await idb.put(m.img, url); imgCache.set(m.img, url); } catch (e) { toast('Could not store the image'); }
      S.memories.push(m);
      if (note) S.log.push({ id: uid(), d: ymd(), hid: 'memory', kind: 'reflected', text: `${title}: ${note}`, at: Date.now() });
      save(); closeSheet(); location.hash = 'now'; rerender(); scrollTo(0, 0); toast('Your memory page is ready');
    };
  });
};
function memoryArchive() {
  if (!S.memories.length) return '';
  onMount(async () => { for (const m of S.memories) { const el = document.querySelector(`[data-mem="${m.id}"]`); const u = await imgURL(m.img); if (el && u) el.style.backgroundImage = `url("${u}")`; } });
  return `<section class="block"><div class="block-head"><h2>Memory pages</h2><span class="muted small">${S.memories.length}</span></div>
    <div class="shelf">${S.memories.slice().reverse().map((m, i) => `<button class="polaroid" style="--rot:${[-2, 1.6, -1, 2][i % 4]}deg" data-act="mem-view" data-id="${m.id}"><div class="ph" data-mem="${m.id}" style="aspect-ratio:1080/1350"></div><div class="cap">${esc(m.title)}</div></button>`).join('')}</div></section>`;
}
ACTS['mem-view'] = async d => {
  const m = S.memories.find(x => x.id === d.id); const u = await imgURL(m.img);
  openSheet(`${u ? `<img src="${u}" alt="" style="width:100%;border-radius:14px">` : ''}<h2>${esc(m.title)}</h2><p class="muted">${fmtRange({ start: m.from, end: m.to })}</p>${m.note ? `<p class="hand">${esc(m.note)}</p>` : ''}
    <div class="row wrap">${u ? `<a class="btn primary" href="${u}" download="vehli-janta-${esc(m.title.replace(/[^\w-]+/g, '-').toLowerCase())}.jpg">Download JPG</a>` : ''}<button class="btn ghost" data-close>Close</button></div>`);
};

/* =============== DOOMSDAY TRAINER =============== */
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DD = { score: 0, tries: 0, date: null, answered: false, timer: null, left: 30 };
function newDD() {
  const y = 1900 + Math.floor(Math.random() * 200), m = Math.floor(Math.random() * 12), dmax = new Date(y, m + 1, 0).getDate();
  DD.date = new Date(y, m, 1 + Math.floor(Math.random() * dmax)); DD.answered = false; DD.left = 30;
}
function ddExplain(d) {
  const y = d.getFullYear(), c = Math.floor(y / 100), yy = y % 100;
  const anchor = { 18: 5, 19: 3, 20: 2, 21: 0 }[c];
  let t = yy; if (t % 2) t += 11; t /= 2; if (t % 2) t += 11; t = (7 - t % 7) % 7;
  const dday = (anchor + t) % 7;
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const ref = { 0: leap ? 4 : 3, 1: leap ? 29 : 28, 2: 14, 3: 4, 4: 9, 5: 6, 6: 11, 7: 8, 8: 5, 9: 10, 10: 7, 11: 12 }[d.getMonth()];
  const diff = d.getDate() - ref;
  return `Century anchor ${c}00s: <b>${WD[anchor]}</b>. Odd+11 on ${pad(yy)} gives +${t}, so ${y}'s doomsday is <b>${WD[dday]}</b>${leap ? ' (leap year)' : ''}. The doomsday date this month is the ${ref}th, and ${d.getDate()} is ${diff >= 0 ? diff + ' after' : -diff + ' before'} it, so it's a <b>${WD[d.getDay()]}</b>.`;
}
function viewDoomsday() {
  if (!DD.date) newDD();
  onMount(startTimer);
  return `<div class="page-title"><a href="#more" class="link">← More</a><h1>Doomsday trainer</h1><p>What weekday was it? No pressure: the timer just turns into a hint.</p></div>
  <div class="card" style="margin-top:12px">
    <div class="dd-date">${DD.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
    <div class="timer"><i id="ddT" style="width:${DD.left / 30 * 100}%"></i></div>
    <div class="wk" style="margin-top:14px">${WD.map((w, i) => `<button data-act="dd" data-v="${i}">${w.slice(0, 3)}</button>`).join('')}<button data-act="dd-next" style="background:var(--blush)">Skip</button></div>
    <div id="ddOut" style="margin-top:14px"></div>
    <p class="muted small" style="margin-top:10px">This session: ${DD.score} of ${DD.tries}</p>
  </div>
  <details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:800;min-height:32px">How the method works</summary>
    <p>Each year, these dates all fall on the same weekday, the year's "doomsday": 4/4, 6/6, 8/8, 10/10, 12/12, 9/5, 5/9, 7/11, 11/7, 14 March and the last day of February. January 3 (or 4 in leap years).</p>
    <p>Century anchors: 1800s Friday, 1900s Wednesday, 2000s Tuesday, 2100s Sunday.</p>
    <p>Odd + 11: take the last two digits. If odd, add 11. Halve it. If odd, add 11. Take it mod 7, then count that many days back from 7. Add that to the anchor.</p>
  </details>`;
}
function startTimer() {
  clearInterval(DD.timer);
  DD.timer = setInterval(() => {
    if (route !== 'doomsday' || DD.answered) return clearInterval(DD.timer);
    DD.left--; const el = $('#ddT'); if (el) el.style.width = Math.max(0, DD.left / 30 * 100) + '%';
    if (DD.left <= 0) { clearInterval(DD.timer); const o = $('#ddOut'); if (o && !DD.answered) o.innerHTML = `<p class="note">Hint: ${ddExplain(DD.date).split('. ')[0]}.</p>`; }
  }, 1000);
}
ACTS.dd = (d, b) => {
  if (DD.answered) return; DD.answered = true; DD.tries++;
  const right = +d.v === DD.date.getDay(); if (right) DD.score++;
  $$('.wk button[data-v]').forEach(x => { if (+x.dataset.v === DD.date.getDay()) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
  $('#ddOut').innerHTML = `<p><b>${right ? 'Yes!' : 'Close one.'}</b> ${ddExplain(DD.date)}</p><div class="row wrap" style="margin-top:10px"><button class="btn primary small" data-act="dd-next">Next date</button><button class="btn small" data-act="dd-log">Log practice</button></div>`;
};
ACTS['dd-next'] = () => { newDD(); rerender(); };
ACTS['dd-log'] = () => { const h = S.hobbies.find(x => x.icon === 'calendar'); quickLog({ hid: h?.id, text: `Doomsday trainer: ${DD.score}/${DD.tries}`, kind: 'practiced' }); };

/* =============== MORE & BACKUP =============== */
function viewMore() {
  const items = [['plan', focusBreak()?.icon || 'balloon', focusBreak()?.tint || 'peach', focusBreak() ? focusBreak().name + ' planner' : 'Holiday planner', focusBreak() ? fmtRange(focusBreak()) + ', rest first' : 'Plan your next break'], ['breaks', 'balloon', 'peach', 'Breaks & free days', 'Add holidays, long weekends and free days'], ['learn', 'telescope', 'sky', 'Learn the world', 'Your personal curriculum & wonder jar'], ['recap', 'star', 'butter', 'Monthly recap', 'Gentle stats and a photo collage'], ['doomsday', 'calendar', 'butter', 'Doomsday trainer', 'Guess the weekday of any date'], ['shelf', 'camera', 'peach', 'Finished shelf', 'Photos of things you made'], ['backup', 'leaf', 'sage', 'Settings & backup', 'Theme, export and import']];
  return `<div class="page-title"><h1>More</h1></div><div class="menu" style="margin-top:12px">${items.map(([h, i, t, b, s]) => `<a href="#${h}">${iconSVG(i, t, 52)}<div><b>${b}</b><span>${s}</span></div><span class="muted">›</span></a>`).join('')}</div>`;
}
function viewBackup() {
  return `<div class="page-title"><a href="#more" class="link">← More</a><h1>Settings & backup</h1><p>Everything stays on this phone. Export a backup now and then, especially before clearing your browser.</p></div>
  <section class="block"><h2 style="margin-bottom:10px">Your name</h2><div class="row wrap"><input type="text" id="setNm" maxlength="40" class="grow" placeholder="What should the app call you?" value="${esc(userName())}" aria-label="Your name"><button class="btn" data-act="set-name">Save name</button></div></section>
  <section class="block"><h2 style="margin-bottom:10px">Look</h2><div class="seg">${[['auto', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button aria-pressed="${S.settings.theme === k}" data-act="theme" data-v="${k}">${l}</button>`).join('')}</div></section>
  <section class="block"><h2 style="margin-bottom:10px">Backup</h2><div class="stack">
    <div class="row wrap"><button class="btn primary" data-act="export">Download backup (.json)</button><button class="btn" data-act="copy-export">Copy backup text</button></div>
    <label class="f">Restore from a file<input type="file" id="impF" accept="application/json,.json"></label>
    <label class="f">…or paste backup text<textarea id="impT" placeholder='{"state": …}'></textarea></label>
    <button class="btn" data-act="import-text" style="justify-self:start">Restore from pasted text</button>
  </div></section>
  <section class="block"><h2 style="margin-bottom:10px">Start over</h2><p class="muted small">Puts back the starting hobbies and clears your journal, shelf and Sikhi progress.</p><button class="btn ghost" data-act="reset" style="margin-top:8px">Reset everything…</button></section>`;
}
ACTS['set-name'] = () => { S.settings.name = $('#setNm').value.trim().slice(0, 40); save(); toast(userName() ? `Saved. Hi, ${userName()}!` : 'Name cleared'); rerender(); };
ACTS.theme = d => { S.settings.theme = d.v; save(); applyTheme(); rerender(); };
async function buildExport() {
  const images = {};
  for (const it of S.shelf) if (it.img) { const u = await imgURL(it.img); if (u) images[it.img] = u; }
  return JSON.stringify({ app: 'holiday-hobby-manager', exported: new Date().toISOString(), state: S, images });
}
ACTS.export = async () => {
  const blob = new Blob([await buildExport()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hobby-backup-${ymd()}.json`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Backup downloaded');
};
ACTS['copy-export'] = async () => { try { await navigator.clipboard.writeText(await buildExport()); toast('Backup copied. Paste it somewhere safe.'); } catch (e) { toast('Copy did not work here. Try the download.'); } };
async function doImport(text) {
  try {
    const data = JSON.parse(text); const st = data.state || data; if (!st.hobbies) throw new Error('Not a backup');
    S = st; migrate();
    if (data.images) for (const [k, v] of Object.entries(data.images)) { await idb.put(k, v); imgCache.set(k, v); }
    save(); applyTheme(); toast('Backup restored'); location.hash = 'now'; render();
  } catch (e) { toast('That doesn\'t look like a backup file'); }
}
document.addEventListener('change', async e => { if (e.target.id === 'impF' && e.target.files[0]) doImport(await e.target.files[0].text()); });
ACTS['import-text'] = () => doImport($('#impT').value);
ACTS.reset = () => openSheet(`<h2>Reset everything?</h2><p class="muted">This clears your journal, shelf photos, plan and Sikhi progress on this device. Export a backup first if you might want it back.</p>
  <div class="row"><button class="btn primary grow" id="rsYes">Yes, start fresh</button><button class="btn ghost" data-close>Keep my things</button></div>`, sh => {
  $('#rsYes', sh).onclick = async () => { try { await idb.clear(); } catch (e) { } imgCache.clear(); S = freshState(); save(); closeSheet(); applyTheme(); location.hash = 'now'; render(); toast('Fresh start'); askName(); };
});

/* =============== DATE FLYOUT (calendar) =============== */
let flyMonth = null;
function flyoutHTML() {
  const today = ymd(); const now = new Date();
  const [y, m] = flyMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1); const lead = (first.getDay() + 6) % 7; // Monday first
  const dim = new Date(y, m, 0).getDate();
  const brk = k => S.breaks.find(b => b.start <= k && k <= b.end);
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span></span>');
  for (let d = 1; d <= dim; d++) {
    const k = `${y}-${pad(m)}-${pad(d)}`; const b = brk(k); const p = S.plan[k];
    const fam = b && (b.rest || []).includes(k);
    const bg = b ? TINTS[b.tint]?.[0] : '';
    cells.push(`<button class="cal-d ${k === today ? 'today' : ''} ${b ? 'inb' : ''} ${b && k === b.start ? 'bs' : ''} ${b && k === b.end ? 'be' : ''}" ${b ? `style="--bt:${bg}" data-b="${esc(b.id)}"` : ''} data-act="fly-day" data-k="${k}" title="${esc([b?.name, b?.labels?.[k], p?.hid ? who(p.hid).name : ''].filter(Boolean).join(' · '))}">${d}${fam ? '<i class="fam"></i>' : p?.hid ? '<i class="blk"></i>' : ''}</button>`);
  }
  const fb = focusBreak();
  const inMonth = S.breaks.filter(b => b.start.slice(0, 7) <= flyMonth && b.end.slice(0, 7) >= flyMonth).sort((a, b) => a.start.localeCompare(b.start));
  const away = fb ? (fb.start <= today ? `Day ${dayDiff(fb.start, today) + 1} of ${breakLen(fb)}` : `${dayDiff(today, fb.start)} days away`) : '';
  return `<div class="fly-time"><b>${now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</b><span>${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
    <div class="row" style="justify-content:space-between;margin-top:10px"><b style="font-family:var(--head);font-size:20px">${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b>
      <div class="row" style="gap:0"><button class="iconbtn" data-act="fly-m" data-v="-1" aria-label="Previous month">‹</button><button class="iconbtn" data-act="fly-today" aria-label="Back to today" style="font-size:14px;width:auto;padding:0 8px;border-radius:12px">Today</button><button class="iconbtn" data-act="fly-m" data-v="1" aria-label="Next month">›</button></div></div>
    <div class="cal">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(w => `<span class="cal-w">${w}</span>`).join('')}${cells.join('')}</div>
    <div class="cal-legend"><span><i class="lg-b"></i>break</span><span><i class="fam"></i>family / rest</span><span><i class="blk"></i>hobby block</span></div>
    ${inMonth.length ? `<div class="stack" style="gap:6px;margin-top:10px">${inMonth.map(b => `<a class="fly-break" href="#plan-${esc(b.id)}" data-close-fly>${iconSVG(b.icon, b.tint, 36)}<div class="grow"><b>${esc(b.name)}</b><div class="muted small">${fmtRange(b)} · ${breakLen(b)} ${breakLen(b) === 1 ? 'day' : 'days'}</div></div><span class="muted">›</span></a>`).join('')}</div>` : ''}
    ${fb && !inMonth.includes(fb) ? `<div class="fly-next"><span class="muted small">Next up</span><a class="fly-break" href="#plan-${esc(fb.id)}" data-close-fly>${iconSVG(fb.icon, fb.tint, 36)}<div class="grow"><b>${esc(fb.name)}</b><div class="muted small">${fmtRange(fb)} · ${away}</div></div><span class="muted">›</span></a></div>` : fb ? `<p class="muted small" style="margin-top:8px">${esc(fb.name)}: ${away}</p>` : ''}
    <a class="btn small" href="#breaks" data-close-fly style="margin-top:12px">Breaks & free days</a>`;
}
function openFlyout() {
  flyMonth ||= ymd().slice(0, 7);
  const f = $('#flyout'); f.innerHTML = flyoutHTML(); $('#flyWrap').hidden = false; $('#todayLabel').setAttribute('aria-expanded', 'true');
}
function closeFlyout() { $('#flyWrap').hidden = true; $('#todayLabel').setAttribute('aria-expanded', 'false'); }
document.addEventListener('click', e => {
  if (e.target.closest('#todayLabel')) { $('#flyWrap').hidden ? (flyMonth = ymd().slice(0, 7), openFlyout()) : closeFlyout(); return; }
  if (e.target.closest('[data-close-fly]') || e.target.id === 'flyWrap') closeFlyout();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#flyWrap').hidden) closeFlyout(); });
ACTS['fly-m'] = d => { const [y, m] = flyMonth.split('-').map(Number); const dt = new Date(y, m - 1 + (+d.v), 1); flyMonth = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`; openFlyout(); };
ACTS['fly-today'] = () => { flyMonth = ymd().slice(0, 7); openFlyout(); };
ACTS['fly-day'] = d => {
  const b = S.breaks.find(x => x.start <= d.k && d.k <= x.end);
  closeFlyout();
  if (b) { location.hash = 'plan-' + b.id; setTimeout(() => ACTS['plan-day']({ k: d.k, b: b.id }), 60); }
  else { const j = S.log.filter(l => l.d === d.k).length; toast(j ? `${fmtDay(d.k)}: ${j} journal ${j === 1 ? 'note' : 'notes'}` : `${fmtDay(d.k)}: no break planned`); }
};

/* =============== boot =============== */
load(); applyTheme();
new MutationObserver(() => { const t = S.settings.theme; if (t !== 'auto' && document.documentElement.getAttribute('data-theme') !== t) applyTheme(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] });
$('#brandIcon').innerHTML = iconSVG('crochet', 'peach', 30);
$('#todayLabel').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
render();
if (!S.settings.nameAsked && !userName()) askName();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  try { navigator.serviceWorker?.register('sw.js').catch(() => { }); } catch (e) { }
}
}
