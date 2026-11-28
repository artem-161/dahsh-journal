/* Синхронизация журнала между устройствами через Firebase (Auth + Firestore) */
'use strict';
const FB_VER = '10.14.1';
const SYNC_KEY = 'dahsh-journal-sync';
const COLS = ['meta', 'groups', 'students', 'lessons', 'att', 'hw', 'hwm', 'contests'];
const ARR = { groups: 'groups', students: 'students', lessons: 'lessons', hw: 'hw', contests: 'contests' };
const META_FIELDS = ['teacher', 'teacherFull', 'holidays', 'years', 'settings', 'migr'];

const Sync = {
  fb: null, user: null, status: 'off', error: '', lastSync: null, unsubs: [], pushT: null, applying: false,
  base: (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } })(),
  configured: () => !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey),
};
function syncSaveBase() { try { localStorage.setItem(SYNC_KEY, JSON.stringify({ uid: Sync.base.uid, h: Sync.base.h || {} })); } catch (e) { } }
function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v ?? null);
}
const clean = v => JSON.parse(JSON.stringify(v ?? null));

/* --- представление состояния в виде документов --- */
function docsOf(st) {
  const d = {};
  const m = {}; META_FIELDS.forEach(k => { if (st[k] !== undefined) m[k] = st[k]; }); d['meta/main'] = m;
  for (const [col, key] of Object.entries(ARR)) for (const x of st[key] || []) d[`${col}/${x.id}`] = x;
  for (const [lid, v] of Object.entries(st.att || {})) if (v && Object.keys(v).length) d[`att/${lid}`] = v;
  for (const [hid, v] of Object.entries(st.hwm || {})) if (v && Object.keys(v).length) d[`hwm/${hid}`] = v;
  return d;
}
function applyDoc(st, path, data) {
  const [col, id] = path.split('/');
  if (col === 'meta') { if (data) META_FIELDS.forEach(k => { if (data[k] !== undefined) st[k] = data[k]; }); return; }
  if (col === 'att' || col === 'hwm') { if (data) st[col][id] = data; else delete st[col][id]; return; }
  const key = ARR[col]; if (!key) return;
  const i = st[key].findIndex(x => x.id === id);
  if (!data) { if (i >= 0) st[key].splice(i, 1); return; }
  data.id = id;
  if (i >= 0) st[key][i] = data; else st[key].push(data);
}

/* --- Firebase --- */
async function fbLoad() {
  if (Sync.fb) return Sync.fb;
  const u = n => `https://www.gstatic.com/firebasejs/${FB_VER}/firebase-${n}.js`;
  const [app, auth, fs] = await Promise.all([import(u('app')), import(u('auth')), import(u('firestore'))]);
  const a = app.initializeApp(window.FIREBASE_CONFIG);
  const au = auth.getAuth(a);
  try { await auth.setPersistence(au, auth.indexedDBLocalPersistence); } catch (e) { }
  let db;
  try { db = fs.initializeFirestore(a, { localCache: fs.persistentLocalCache() }); } catch (e) { db = fs.getFirestore(a); }
  Sync.fb = { auth, fs, au, db };
  return Sync.fb;
}
function setStatus(s, err) { Sync.status = s; Sync.error = err || ''; if (ui.tab === 'more' && ui.more === 'sync') refresh(); else updateSyncDot(); }
function updateSyncDot() { const el = document.querySelector('[data-sync-dot]'); if (el) el.outerHTML = syncDot(); }
function syncDot() {
  const map = { off: ['gray', 'Выключена'], wait: ['gray', 'Подключение…'], synced: ['ok', 'Синхронизировано'], pending: ['warn', 'Отправка…'], offline: ['warn', 'Нет сети — сохранится позже'], error: ['bad', 'Ошибка'] };
  const [c, t] = map[Sync.status] || map.off;
  return `<span class="badge ${c}" data-sync-dot>${t}</span>`;
}

async function syncStart() {
  if (!Sync.configured()) return;
  try {
    const { auth, au } = await fbLoad();
    auth.onAuthStateChanged(au, user => {
      Sync.user = user;
      if (user) connect(user); else { stopListeners(); setStatus('off'); }
    });
  } catch (e) { setStatus('error', 'Не удалось загрузить Firebase: ' + e.message); }
}
function stopListeners() { Sync.unsubs.forEach(f => f()); Sync.unsubs = []; }
const colRef = (c) => Sync.fb.fs.collection(Sync.fb.db, 'users', Sync.user.uid, c);
const docRef = (p) => { const [c, id] = p.split('/'); return Sync.fb.fs.doc(Sync.fb.db, 'users', Sync.user.uid, c, id); };

async function connect(user) {
  setStatus('wait');
  const { fs } = Sync.fb;
  try {
    if (Sync.base.uid !== user.uid) {
      // первое подключение этого устройства к аккаунту
      const remote = {};
      for (const c of COLS) { const snap = await fs.getDocs(colRef(c)); snap.forEach(d => remote[`${c}/${d.id}`] = d.data()); }
      const hasRemote = Object.keys(remote).some(p => p.startsWith('students/') || p.startsWith('lessons/'));
      Sync.base = { uid: user.uid, h: {} };
      if (hasRemote) {
        let replace = true;
        if (S.students.length) replace = await confirmBox({ title: 'В облаке уже есть журнал', text: `В облаке: учеников — ${Object.keys(remote).filter(p => p.startsWith('students/')).length}. На этом устройстве: ${S.students.length}.<br><br><b>Заменить</b> — взять журнал из облака (рекомендуется для второго устройства).<br>Отмена — объединить: облачные записи + то, чего нет в облаке.`, ok: 'Заменить данными из облака' });
        Sync.applying = true;
        if (replace) { const b = blank(); b.groups = []; Object.entries(remote).forEach(([p, d]) => applyDoc(b, p, clean(d))); if (!b.groups.length) b.groups = defaultGroups(); S = b; }
        else Object.entries(remote).forEach(([p, d]) => applyDoc(S, p, clean(d)));
        Object.entries(remote).forEach(([p, d]) => Sync.base.h[p] = stable(d));
        Sync.applying = false;
        ensureYear(ayOf(today())); saveNow(); stack = []; refresh();
      }
      syncSaveBase();
    }
    listen();
    await syncPush();
  } catch (e) { setStatus('error', e.message); }
}

function listen() {
  stopListeners();
  const { fs } = Sync.fb;
  for (const c of COLS) {
    Sync.unsubs.push(fs.onSnapshot(colRef(c), { includeMetadataChanges: false }, snap => {
      let changed = false;
      snap.docChanges().forEach(ch => {
        if (ch.doc.metadata.hasPendingWrites) return;
        const p = `${c}/${ch.doc.id}`;
        if (ch.type === 'removed') { if (Sync.base.h[p] === undefined) return; delete Sync.base.h[p]; applyDoc(S, p, null); changed = true; return; }
        const data = ch.doc.data(), h = stable(data);
        if (Sync.base.h[p] === h) return;
        Sync.base.h[p] = h; applyDoc(S, p, clean(data)); changed = true;
      });
      if (changed) { syncSaveBase(); saveNow(); clearTimeout(Sync.rT); Sync.rT = setTimeout(() => { if (!pop && !document.activeElement?.matches('input,textarea')) refresh(); }, 150); }
      Sync.lastSync = new Date(); if (Sync.status !== 'pending') setStatus(navigator.onLine ? 'synced' : 'offline');
    }, err => setStatus('error', err.code === 'permission-denied' ? 'Нет доступа к базе — проверьте правила Firestore' : err.message)));
  }
}

function schedulePush() { if (!Sync.user || Sync.applying) return; clearTimeout(Sync.pushT); Sync.pushT = setTimeout(syncPush, 700); }
async function syncPush() {
  if (!Sync.user || !Sync.fb) return;
  const { fs } = Sync.fb;
  const cur = docsOf(S), ops = [];
  for (const [p, d] of Object.entries(cur)) { const h = stable(d); if (Sync.base.h[p] !== h) ops.push([p, clean(d), h]); }
  for (const p of Object.keys(Sync.base.h)) if (!(p in cur)) ops.push([p, null, null]);
  if (!ops.length) { if (Sync.status === 'wait') setStatus('synced'); return; }
  setStatus(navigator.onLine ? 'pending' : 'offline');
  try {
    for (let i = 0; i < ops.length; i += 450) {
      const b = fs.writeBatch(Sync.fb.db);
      for (const [p, d, h] of ops.slice(i, i + 450)) {
        if (d) { b.set(docRef(p), d); Sync.base.h[p] = h; } else { b.delete(docRef(p)); delete Sync.base.h[p]; }
      }
      syncSaveBase();
      const commit = b.commit();
      if (navigator.onLine) await commit; else commit.catch(() => { });
    }
    if (navigator.onLine) await fs.waitForPendingWrites(Sync.fb.db);
    Sync.lastSync = new Date(); setStatus(navigator.onLine ? 'synced' : 'offline');
  } catch (e) { setStatus('error', e.code === 'permission-denied' ? 'Нет доступа к базе — проверьте правила Firestore' : e.message); }
}
window.addEventListener('online', () => { if (Sync.user) syncPush(); });
window.addEventListener('offline', () => { if (Sync.user) setStatus('offline'); });

/* --- экран «Синхронизация» --- */
function vSync() {
  let h = `${backBtn()}<div class="page-head"><div><div class="title">Синхронизация</div><div class="subtitle">iPhone и iPad видят один и тот же журнал</div></div></div>`;
  if (!Sync.configured()) return h + `<div class="card glass">${empty('info', 'Облако ещё не подключено', 'Проект Firebase пока не настроен в приложении.')}</div>`;
  if (!Sync.user) {
    return h + `<div class="card glass"><p class="muted" style="margin:0 0 12px">Войдите одним и тем же аккаунтом на iPhone и на iPad — журнал будет обновляться сам. Без интернета всё работает как раньше и отправится, когда появится сеть.</p>
    ${Sync.status === 'error' ? `<div class="note-line" style="background:var(--bad-soft);color:var(--bad)">${esc(Sync.error)}</div>` : ''}
    <div class="form-group"><div class="field"><label>Почта</label><input type="email" id="syEmail" autocomplete="username" inputmode="email" placeholder="name@mail.ru"></div><div class="field"><label>Пароль</label><input type="password" id="syPass" autocomplete="current-password" placeholder="не короче 6 символов"></div></div>
    <div class="grid2"><button class="btn btn-primary" data-a="syIn">Войти</button><button class="btn btn-glass" data-a="syUp">Создать аккаунт</button></div>
    <button class="btn btn-sm" style="margin-top:10px;color:var(--accent-ink)" data-a="syReset">Забыли пароль?</button></div>
    <p class="hint" style="margin-top:14px">Аккаунт создаётся один раз (на первом устройстве). На втором устройстве нажмите «Войти» с той же почтой и паролем.</p>`;
  }
  return h + `<div class="card glass"><div class="kv" style="padding:4px 0 12px"><span>Статус</span>${syncDot()}</div>
    ${Sync.status === 'error' ? `<div class="note-line" style="background:var(--bad-soft);color:var(--bad)">${esc(Sync.error)}</div>` : ''}
    <div class="form-group" style="margin-bottom:12px"><div class="kv"><span>Аккаунт</span><b>${esc(Sync.user.email || '')}</b></div><div class="kv"><span>Последняя синхронизация</span><b>${Sync.lastSync ? Sync.lastSync.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '—'}</b></div></div>
    <div class="grid2"><button class="btn btn-primary" data-a="syNow">Синхронизировать</button><button class="btn btn-glass" data-a="syOut">Выйти</button></div></div>
    <p class="hint" style="margin-top:14px">При выходе журнал остаётся на устройстве, просто перестаёт обновляться.</p>`;
}
const syErr = e => ({ 'auth/invalid-credential': 'Неверная почта или пароль', 'auth/wrong-password': 'Неверный пароль', 'auth/user-not-found': 'Такого аккаунта нет — нажмите «Создать аккаунт»', 'auth/email-already-in-use': 'Аккаунт с этой почтой уже есть — нажмите «Войти»', 'auth/weak-password': 'Пароль слишком короткий (минимум 6 символов)', 'auth/invalid-email': 'Неверный адрес почты', 'auth/network-request-failed': 'Нет интернета', 'auth/too-many-requests': 'Слишком много попыток, попробуйте позже', 'auth/operation-not-allowed': 'Вход по почте не включён в Firebase' }[e.code] || e.message);
async function syAuth(kind) {
  const email = $('#syEmail').value.trim(), pass = $('#syPass').value;
  if (!email || !pass) return toast('Введите почту и пароль');
  try {
    const { auth, au } = await fbLoad();
    setStatus('wait');
    if (kind === 'up') await auth.createUserWithEmailAndPassword(au, email, pass);
    else await auth.signInWithEmailAndPassword(au, email, pass);
    toast('Вход выполнен');
  } catch (e) { setStatus('error', syErr(e)); toast(syErr(e)); }
}
Object.assign(A, {
  syIn: () => syAuth('in'),
  syUp: () => syAuth('up'),
  async syReset() {
    const email = $('#syEmail').value.trim(); if (!email) return toast('Сначала введите почту');
    try { const { auth, au } = await fbLoad(); await auth.sendPasswordResetEmail(au, email); toast('Письмо для сброса отправлено'); } catch (e) { toast(syErr(e)); }
  },
  syNow() { syncPush(); toast('Синхронизация…'); },
  async syOut() {
    if (!await confirmBox({ title: 'Выйти из аккаунта?', text: 'Журнал останется на этом устройстве, но перестанет синхронизироваться.', ok: 'Выйти' })) return refresh();
    const { auth, au } = await fbLoad(); stopListeners(); await auth.signOut(au); Sync.base = {}; syncSaveBase(); refresh();
  },
});
syncStart();
