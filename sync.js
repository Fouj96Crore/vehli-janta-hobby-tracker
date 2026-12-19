/* Vehli Janta cloud sync (Supabase).
   How it works, in short:
   - The app keeps reading and writing localStorage exactly as before, so it still works offline.
   - This file notices every save, and shortly after copies your data to your own row in Supabase.
   - When you open or switch back to the app, it checks the cloud. If another device saved something
     newer, it copies that in and reloads the page.
   - If BOTH devices changed things since they last synced (for example one was offline), it asks you
     which copy to keep instead of guessing.
   - Shelf photos live in IndexedDB on each device, so they are copied to a separate "photos" table.
   Needs sync-config.js (your URL and key) and vendor/supabase.js loaded before this file, and must load before app.js. */
(() => {
  const KEY = 'hhm.v1';          // where app.js keeps everything
  const META = 'hhm.sync';       // what this file remembers: { uid, base, snap, photos }
  const cfg = window.HHM_SUPABASE || {};
  if (!cfg.url || !cfg.publishableKey || !window.supabase) return; // not set up: the app stays offline-only

  // Only the base address is needed (https://xxxx.supabase.co). Strip anything pasted after it, like /rest/v1/.
  const baseUrl = (() => { try { return new URL(String(cfg.url).trim()).origin; } catch (e) { return String(cfg.url).trim(); } })();
  const sb = window.supabase.createClient(baseUrl, String(cfg.publishableKey).trim(), {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
  });
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let user = null;
  let status = 'out';            // out | idle | syncing | waiting | offline | error | conflict
  let errMsg = '';
  let lastOk = 0;
  let busy = false, again = false, pushTimer = null;
  let pending = null;            // the cloud row we are asking about when status === 'conflict'

  /* ---------- small helpers ---------- */
  const origSet = Storage.prototype.setItem;
  const meta = () => { try { return JSON.parse(localStorage.getItem(META) || '{}'); } catch (e) { return {}; } };
  const setMeta = m => origSet.call(localStorage, META, JSON.stringify(m));
  // A fingerprint of the data that ignores key order (the database may reorder keys).
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
    : JSON.stringify(v);
  const fingerprint = obj => { const s = canon(obj); let h1 = 0x811c9dc5, h2 = 0x01000193; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519); } return s.length + '.' + (h1 >>> 0).toString(36) + '.' + (h2 >>> 0).toString(36); };
  const localState = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const safeToReload = () => $('#sheetWrap')?.hidden !== false && $('#flyWrap')?.hidden !== false && !document.activeElement?.matches?.('input,textarea,select,[contenteditable]');
  const friendly = e => {
    const m = String(e?.message || e || '');
    if (/relation .*does not exist|Could not find the table/i.test(m)) return 'The database tables are missing. Run the SQL from the setup guide.';
    if (/permission denied/i.test(m)) return 'The database said "permission denied". Run the whole SQL from the setup guide again (it includes the grants).';
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Could not reach Supabase. Check your internet, or the project might be paused.';
    return m || 'Something went wrong.';
  };

  /* ---------- notice every save the app makes ---------- */
  Storage.prototype.setItem = function (k, v) {
    origSet.call(this, k, v);
    if (k === KEY && this === window.localStorage) changed();
  };
  function changed() {
    if (!user || status === 'conflict') return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(sync, 800);
  }

  /* ---------- photos (IndexedDB 'hhm-photos', same store app.js uses) ---------- */
  let dbp;
  const idb = () => dbp ??= new Promise((res, rej) => { const r = indexedDB.open('hhm-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbDo = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('img', mode); const q = fn(t.objectStore('img')); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); };
  const imgGet = k => idbDo('readonly', s => s.get(k));
  const imgPut = (k, v) => idbDo('readwrite', s => s.put(v, k));
  const imgIds = (o, out = new Set()) => { if (Array.isArray(o)) o.forEach(x => imgIds(x, out)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'img' && typeof v === 'string' && v) out.add(v); else imgIds(v, out); } return out; };

  async function pullPhotos(state) {
    const missing = [];
    for (const id of imgIds(state)) { let have = null; try { have = await imgGet(id); } catch (e) { } if (!have) missing.push(id); }
    for (let i = 0; i < missing.length; i += 10) {
      const { data, error } = await sb.from('photos').select('id, data').in('id', missing.slice(i, i + 10));
      if (error) throw error;
      for (const p of data) await imgPut(p.id, p.data);
    }
  }
  async function pushPhotos() {
    const m = meta(); const done = new Set(m.photos || []);
    for (const id of imgIds(localState())) {
      if (done.has(id)) continue;
      let data = null; try { data = await imgGet(id); } catch (e) { }
      if (!data) continue;
      const { error } = await sb.from('photos').upsert({ user_id: user.id, id, data });
      if (error) throw error;
      done.add(id); setMeta({ ...meta(), photos: [...done] });
    }
  }

  /* ---------- the main sync step ---------- */
  async function sync(manual) {
    if (!user) return;
    if (status === 'conflict' && !manual) return;
    if (busy) { again = true; return; }
    if (!navigator.onLine) { setStatus('offline'); return; }
    busy = true; setStatus('syncing');
    try {
      let m = meta();
      if (m.uid !== user.id) { m = { uid: user.id }; setMeta(m); } // a different account: link from scratch
      const local = localState();
      const dirty = !!local && m.snap !== fingerprint(local);

      const { data: row, error } = await sb.from('app_state').select('state, updated_at').eq('user_id', user.id).maybeSingle();
      if (error) throw error;

      if (!row) {                                   // cloud is empty: upload this device
        if (local) await insertRow(local);
      } else if (row.updated_at === m.base) {       // cloud unchanged since our last sync
        if (dirty) await updateRow(local, m.base);
      } else if (local && fingerprint(row.state) === fingerprint(local)) {
        setMeta({ ...meta(), base: row.updated_at, snap: fingerprint(local) }); // same data, just remember it
      } else if (!m.base) {                         // first sync on this device and both have data
        if (!local) await adopt(row); else askWhich(row, true);
      } else if (!dirty) {                          // another device saved something newer
        await adopt(row);
      } else {                                      // both changed: let the person choose
        askWhich(row, false);
      }
      if (status === 'syncing') { await pushPhotos(); lastOk = Date.now(); setStatus('idle'); }
    } catch (e) {
      console.warn('sync', e); errMsg = friendly(e); setStatus(navigator.onLine ? 'error' : 'offline');
    } finally {
      busy = false;
      if (again) { again = false; setTimeout(sync, 300); }
    }
  }

  async function insertRow(state) {
    const { data, error } = await sb.from('app_state').insert({ user_id: user.id, state }).select('updated_at').single();
    if (error) { if (error.code === '23505') { again = true; return; } throw error; }
    setMeta({ ...meta(), base: data.updated_at, snap: fingerprint(state) });
  }
  // Only overwrites the cloud if nobody else saved since `base`. Otherwise sync runs again and sees the newer data.
  async function updateRow(state, base) {
    let q = sb.from('app_state').update({ state }).eq('user_id', user.id);
    if (base) q = q.eq('updated_at', base);
    const { data, error } = await q.select('updated_at');
    if (error) throw error;
    if (!data.length) { again = true; return; }
    setMeta({ ...meta(), base: data[0].updated_at, snap: fingerprint(state) });
  }
  // Copy the cloud data onto this device, then reload so the app shows it.
  async function adopt(row) {
    if (!safeToReload()) { setStatus('waiting'); setTimeout(sync, 5000); return; } // don't reload while you're typing
    await pullPhotos(row.state);
    origSet.call(localStorage, KEY, JSON.stringify(row.state));
    setMeta({ ...meta(), base: row.updated_at, snap: fingerprint(row.state) });
    try { sessionStorage.setItem('hhm.sync.msg', 'Updated from your other device'); } catch (e) { }
    location.reload();
  }

  /* ---------- "which copy should I keep?" ---------- */
  function askWhich(row, first) {
    pending = { row, first }; setStatus('conflict');
    if (safeToReload()) openSheet(conflictHTML());
  }
  function conflictHTML() {
    const when = pending ? new Date(pending.row.updated_at).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    return `<div data-sync-sheet="conflict"><h2>Which copy should I keep?</h2>
      <p class="muted">${pending?.first
        ? 'This device and your cloud account both already have data. They can\'t be mixed together, so pick one. The other one gets replaced.'
        : 'Things changed on this device <b>and</b> on another device since they last synced (maybe one was offline). Pick the copy to keep. The other one gets replaced.'}</p>
      <div class="stack" style="margin-top:14px">
        <button class="btn primary" data-sync="use-cloud">Use the cloud copy <span class="sync-sub">saved ${esc(when)}</span></button>
        <button class="btn" data-sync="use-local">Use this device's copy</button>
        <button class="link" data-sync="backup">Save a backup of this device first</button>
      </div></div>`;
  }

  /* ---------- account sheet ---------- */
  function openSheet(html) {
    const w = $('#sheetWrap'), sh = $('#sheet'); if (!w || !sh) return;
    sh.innerHTML = '<div class="grab"></div>' + html; w.hidden = false;
    setTimeout(() => (sh.querySelector('[autofocus]') || sh).focus?.(), 30);
  }
  const closeSheet = () => { $('#sheetWrap').hidden = true; $('#sheet').innerHTML = ''; };
  const STATUS_TEXT = { out: 'Not signed in', idle: 'All synced', syncing: 'Syncing…', waiting: 'Newer data is waiting. It loads when you close this.', offline: 'Offline. Changes are saved on this device and sync when you\'re back online.', error: 'Sync problem', conflict: 'Needs you to pick a copy' };
  function accountHTML(msg = '') {
    if (status === 'conflict' && pending) return conflictHTML();
    if (!user) return `<div data-sync-sheet="account"><h2>Sync between devices</h2>
      <p class="muted">Sign in with the same account on your phone and computer and your data follows you. Everything still works offline.</p>
      <div class="stack" style="margin-top:14px">
        <label class="f">Email<input type="email" id="syE" autocomplete="email" autofocus></label>
        <label class="f">Password<input type="password" id="syP" autocomplete="current-password" minlength="6" placeholder="At least 6 characters"></label>
        ${msg ? `<p class="small sync-msg">${esc(msg)}</p>` : ''}
        <div class="row wrap"><button class="btn primary grow" data-sync="login">Log in</button><button class="btn" data-sync="signup">Create account</button></div>
      </div></div>`;
    const ago = lastOk ? new Date(lastOk).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
    return `<div data-sync-sheet="account"><h2>Sync between devices</h2>
      <p class="muted">Signed in as <b>${esc(user.email)}</b></p>
      <p class="sync-line"><span class="sync-dot" data-s="${status}"></span>${esc(STATUS_TEXT[status] || '')}${status === 'idle' && ago ? ` <span class="muted">· last at ${ago}</span>` : ''}</p>
      ${status === 'error' ? `<p class="small sync-msg">${esc(errMsg)}</p>` : ''}
      ${msg ? `<p class="small sync-msg">${esc(msg)}</p>` : ''}
      <div class="row wrap" style="margin-top:14px"><button class="btn primary" data-sync="now">Sync now</button><button class="btn ghost" data-sync="logout">Log out</button></div>
      <p class="muted small" style="margin-top:12px">Logging out keeps everything on this device. It just stops syncing.</p></div>`;
  }
  const refreshSheet = () => { const open = $('#sheet [data-sync-sheet="account"]'); if (open) { $('#sheet').innerHTML = '<div class="grab"></div>' + accountHTML(); } };

  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.innerHTML = `<span>${esc(msg)}</span>`; el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 2800);
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-sync]'); if (!b) return;
    const act = b.dataset.sync;
    if (act === 'open') { openSheet(accountHTML()); return; }
    if (act === 'login' || act === 'signup') {
      const email = $('#syE')?.value.trim(), password = $('#syP')?.value || '';
      if (!email || password.length < 6) { openSheet(accountHTML('Enter your email and a password of at least 6 characters.')); return; }
      b.disabled = true;
      const res = act === 'login'
        ? await sb.auth.signInWithPassword({ email, password })
        : await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      b.disabled = false;
      if (res.error) {
        const m = res.error.message || '';
        openSheet(accountHTML(/invalid login/i.test(m) ? 'That email and password don\'t match. New here? Tap "Create account".'
          : /not confirmed/i.test(m) ? 'Please click the link in the email Supabase sent you first, then log in.'
          : /already registered/i.test(m) ? 'That email already has an account. Tap "Log in" instead.' : m));
        return;
      }
      if (act === 'signup' && !res.data.session) { openSheet(accountHTML('Almost there! Check your email and click the link. Then come back here and log in.')); return; }
      closeSheet(); toast('Signed in. Syncing…');
      return;
    }
    if (act === 'now') { if (status === 'error') status = 'idle'; await sync(true); refreshSheet(); return; }
    if (act === 'logout') { await sb.auth.signOut(); setMeta({}); closeSheet(); toast('Logged out. Your data stays on this device.'); return; }
    if (act === 'backup') {
      const blob = new Blob([JSON.stringify({ app: 'holiday-hobby-manager', exported: new Date().toISOString(), state: localState() })], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `hobby-backup-before-sync-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return;
    }
    if ((act === 'use-cloud' || act === 'use-local') && pending) {
      const { row } = pending; pending = null; closeSheet(); setStatus('syncing');
      try {
        if (act === 'use-cloud') await adopt(row);
        else { const local = localState(); await updateRow(local, null); await pushPhotos(); lastOk = Date.now(); setStatus('idle'); toast('This device\'s copy is now in the cloud'); }
      } catch (err) { errMsg = friendly(err); setStatus('error'); }
    }
  });

  /* ---------- the little cloud button in the header ---------- */
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sync-btn'; btn.dataset.sync = 'open';
  btn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5h10.2a4.3 4.3 0 0 0 .6-8.56A6 6 0 0 0 6.3 9.1 4.7 4.7 0 0 0 7 18.5Z"/></svg><span class="sync-dot"></span>`;
  const today = $('#todayLabel');
  if (today) { const wrap = document.createElement('div'); wrap.className = 'top-right'; today.replaceWith(wrap); wrap.append(btn, today); }

  function setStatus(s) {
    status = s;
    btn.querySelector('.sync-dot').dataset.s = s;
    const label = 'Cloud sync: ' + (STATUS_TEXT[s] || s);
    btn.title = label; btn.setAttribute('aria-label', label);
    refreshSheet();
  }
  setStatus('out');

  /* ---------- start up ---------- */
  sb.auth.onAuthStateChange((ev, session) => {
    const was = user?.id; user = session?.user || null;
    if (!user) { pending = null; setStatus('out'); return; }
    if (user.id !== was) setTimeout(() => sync(), 0); // never await Supabase calls inside this callback
  });
  // Tidy the address bar after clicking the email link (?code=...).
  if (/[?&](code|error_description)=/.test(location.search)) setTimeout(() => history.replaceState(null, '', location.pathname + location.hash), 1500);

  document.addEventListener('visibilitychange', () => sync()); // check when you come back, push when you leave
  addEventListener('online', () => sync());
  addEventListener('offline', () => user && setStatus('offline'));
  setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 60000);
  document.addEventListener('click', e => { if (status === 'waiting' && e.target.closest('[data-close]')) setTimeout(sync, 200); });

  try { const msg = sessionStorage.getItem('hhm.sync.msg'); if (msg) { sessionStorage.removeItem('hhm.sync.msg'); addEventListener('load', () => setTimeout(() => toast(msg), 400)); } } catch (e) { }
})();
