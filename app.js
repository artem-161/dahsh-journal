/* ДАХШ · Журнал преподавателя */
'use strict';
const APP_VERSION = '1.3.0';
const KEY = 'dahsh-journal';

/* ================= утилиты ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const P = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = P(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const ayOf = s => { const d = P(s); return d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; };
const ayRange = y => [`${y}-09-01`, `${y + 1}-06-30`];
const monday = s => { const d = P(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); };
const clone = o => JSON.parse(JSON.stringify(o));
const MON_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MON_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MON_SH = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const WD_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const WD_ORDER = [1, 2, 3, 4, 5, 6, 0];
const fmtLong = s => { const d = P(s); return `${WD_FULL[d.getDay()]}, ${d.getDate()} ${MON_GEN[d.getMonth()]}`; };
const fmtDM = s => { const d = P(s); return `${d.getDate()} ${MON_GEN[d.getMonth()]}`; };
const fmtShort = s => { const d = P(s); return `${WD[d.getDay()]}, ${d.getDate()} ${MON_SH[d.getMonth()]}`; };
const fmtNum = s => { const d = P(s); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`; };
const plural = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return m > 10 && m < 20 ? c : k > 1 && k < 5 ? b : k === 1 ? a : c; };
const pct = v => v == null ? '—' : Math.round(v * 100) + '%';
const pcCls = v => v == null ? 'faint' : v >= .85 ? 'pc-ok' : v >= .7 ? 'pc-mid' : 'pc-bad';
const pcColor = v => v == null ? 'var(--hair)' : v >= .85 ? 'var(--ok)' : v >= .7 ? 'var(--sick)' : 'var(--bad)';
const ageOf = b => { if (!b) return null; const d = P(b), t = new Date(); let a = t.getFullYear() - d.getFullYear(); if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a--; return a; };
const fio = s => [s.last, s.first, s.middle].filter(Boolean).join(' ');
const short = s => [s.last, s.first].filter(Boolean).join(' ');
const initials = s => ((s.last || '')[0] || '') + ((s.first || '')[0] || '');
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const phoneHref = p => String(p || '').replace(/[^\d+]/g, '');

/* ================= иконки ================= */
const ICO = {
  today: '<path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="4"/><path d="M3 10h18"/><circle cx="12" cy="15.5" r="2" fill="currentColor"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5v-2Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19"/><path d="M9 7h6M9 11h4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .7 3.2 2.5 3.5 5.4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  more: '<circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
  msg: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.4 8.4 0 1 1 21 11.5Z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="4"/><path d="M8 2v4M16 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  move: '<path d="M5 9h12l-3-3M19 15H7l3 3"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8M4 16c1.3 0 1.3-1 2.7-1s1.3 1 2.6 1 1.4-1 2.7-1 1.3 1 2.7 1 1.3-1 2.6-1 1.4 1 2.7 1M2 21h20M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1.3" fill="currentColor"/><circle cx="17.5" cy="10.5" r="1.3" fill="currentColor"/><circle cx="8.5" cy="7.5" r="1.3" fill="currentColor"/><circle cx="6.5" cy="12.5" r="1.3" fill="currentColor"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 10.8C22 5.9 17.5 2 12 2Z"/>',
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[n] || ''}</svg>`;

/* ================= справочники ================= */
const ATT = {
  P: { l: '✓', t: 'Был', d: 'Присутствовал', present: true },
  N: { l: 'Н', t: 'Не был', d: 'Не был · неуважительная', },
  B: { l: 'Б', t: 'Болел', d: 'Болел · уважительная' },
  U: { l: 'У', t: 'Уважит.', d: 'Уважительная причина' },
  O: { l: 'О', t: 'Опоздал', d: 'Опоздал (присутствовал)', present: true },
  X: { l: '—', t: 'Не начато', d: 'Обучение не начато (не учитывается)', skip: true },
};
const ATT_ORDER = ['P', 'N', 'B', 'U', 'X'];
const HWS = {
  done: { l: '✓', t: 'Сдал' }, late: { l: '◷', t: 'С опозд.' }, no: { l: '✕', t: 'Не сдал' }, ex: { l: '—', t: 'Освоб.' },
};
const HW_ORDER = ['done', 'late', 'no', 'ex'];
const KINDS = { regular: { t: 'Занятие' }, makeup: { t: 'Отработка', s: 'отр', c: '#e07a2e' }, extra: { t: 'Доп. занятие', s: 'доп', c: '#2f7de1' }, moved: { t: 'Перенос', s: 'пер', c: '#8b5cf6' }, single: { t: 'Разовое', s: '', c: '#16a085' } };
const LEVELS = { school: { t: 'Внутренний / школьный', k: 1 }, city: { t: 'Городской', k: 1.5 }, region: { t: 'Областной', k: 2 }, russia: { t: 'Всероссийский', k: 3 }, intl: { t: 'Международный', k: 4 } };
const RESULTS = { part: { t: 'Участник', p: 1, m: '' }, cert: { t: 'Лауреат / диплом', p: 2, m: '🎖️' }, p3: { t: '3 место', p: 3, m: '🥉' }, p2: { t: '2 место', p: 4, m: '🥈' }, p1: { t: '1 место', p: 5, m: '🥇' }, gp: { t: 'Гран-при', p: 6, m: '🏆' } };
const PALETTE = ['#d9468f', '#5b5bd6', '#16a085', '#8b5cf6', '#e07a2e', '#2f7de1', '#e0435a', '#0c97a3', '#b8860b', '#6b4ce6'];

function defaultGroups() {
  const bat = 'Батайск, мкр. Авиагородок, 44А · МАОУ Школа № 15, корп. 2';
  return [
    { id: 'g-sculpt-bat', name: 'Скульптура · Батайск', short: 'Скульптура Б', full: 'Спецкурс «Основы станковой скульптуры и мелкая пластика»', program: 'sculpt', place: bat, ages: '8–14 лет', color: '#d9468f', schedule: [{ wd: 4, start: '16:00', end: '19:00' }] },
    { id: 'g-izo-bat', name: 'Базовый ИЗО · Батайск', short: 'Базовый ИЗО', full: 'Базовый курс ИЗО / Углублённый курс ИЗО', program: 'izo', place: bat, ages: '11–15 лет', color: '#5b5bd6', schedule: [{ wd: 6, start: '09:00', end: '12:00' }] },
    { id: 'g-nhsh-bat', name: 'НХШ · Батайск', short: 'НХШ', full: 'Начальная художественная школа', program: 'izo', place: bat, ages: '7–10 лет', color: '#16a085', schedule: [{ wd: 6, start: '12:00', end: '15:00' }] },
    { id: 'g-prep-bat', name: 'Подготовительный · Батайск', short: 'Подготовит.', full: 'Подготовительный курс ИЗО', program: 'izo', place: bat, ages: '5–6 лет', color: '#8b5cf6', schedule: [{ wd: 4, start: '17:00', end: '18:30' }] },
    { id: 'g-sculpt-rnd', name: 'Скульптура · Ростов', short: 'Скульптура Р', full: 'Спецкурс «Основы станковой скульптуры и мелкая пластика»', program: 'sculpt', place: 'Ростов-на-Дону, ул. Горького, 75', ages: '', color: '#e07a2e', schedule: [{ wd: 6, start: '15:45', end: '18:45' }] },
  ];
}
function defaultHolidays(y) {
  const a = [`${y}-11-04`, `${y}-12-31`, `${y + 1}-02-23`, `${y + 1}-03-08`, `${y + 1}-05-01`, `${y + 1}-05-09`];
  for (let d = 1; d <= 8; d++) a.push(`${y + 1}-01-${pad(d)}`);
  return a;
}

/* ================= состояние ================= */
function blank() {
  return { v: 1, teacher: '', groups: defaultGroups(), students: [], lessons: [], att: {}, hw: [], hwm: {}, contests: [], holidays: [], years: {}, settings: { juneAuto: false }, lastBackup: null, created: today() };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) return s; } catch (e) { } return null; }
let S = load();
const firstRun = !S;
if (!S) S = blank();
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 120); }
let wiping = false;
function saveNow() { if (wiping) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Не удалось сохранить: ' + e.message); } if (typeof schedulePush === 'function') schedulePush(); }
window.addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });

const G = id => S.groups.find(g => g.id === id);
const ST = id => S.students.find(s => s.id === id);
const L = id => S.lessons.find(l => l.id === id);
const H = id => S.hw.find(h => h.id === id);
const activeGroups = () => S.groups.filter(g => !g.archived);
const isLive = l => l.status !== 'cancelled' && l.status !== 'moved';
const byDT = (a, b) => (a.date + a.start).localeCompare(b.date + b.start);
const byName = (a, b) => fio(a).localeCompare(fio(b), 'ru');
const isHoliday = d => S.holidays.includes(d);
function lessonsOf(gid, from, to, all) { return S.lessons.filter(l => (!gid || l.groupId === gid) && (!from || l.date >= from) && (!to || l.date <= to) && (all || isLive(l))).sort(byDT); }
function membersOf(gid, arch) { return S.students.filter(s => s.groupIds.includes(gid) && (arch || !s.archived)).sort(byName); }
function markCount(l) { const m = S.att[l.id] || {}; return membersOf(l.groupId).filter(s => m[s.id]?.c).length; }

/* ---------- генерация расписания ---------- */
function genGroup(g, y, from) {
  const [ys] = ayRange(y);
  const end = S.settings.juneAuto ? `${y + 1}-06-30` : `${y + 1}-05-31`;
  const ids = new Set(S.lessons.map(l => l.id));
  let d = from && from > ys ? from : ys;
  while (d <= end) {
    const wd = P(d).getDay();
    for (const sl of g.schedule || []) {
      if (sl.wd !== wd || isHoliday(d)) continue;
      const id = `r_${g.id}_${d}_${sl.start.replace(':', '')}`;
      if (!ids.has(id)) { S.lessons.push({ id, groupId: g.id, date: d, start: sl.start, end: sl.end, kind: 'regular', status: 'planned' }); ids.add(id); }
    }
    d = addD(d, 1);
  }
}
function ensureYear(y) {
  if (S.years[y]) return;
  for (const h of defaultHolidays(y)) if (!S.holidays.includes(h)) S.holidays.push(h);
  activeGroups().forEach(g => genGroup(g, y));
  S.years[y] = true; save();
}
function hasMarks(l) { return Object.values(S.att[l.id] || {}).some(m => m.c || m.n); }
function applySchedule(g, from) {
  const keep = new Set((g.schedule || []).map(sl => `${sl.wd}|${sl.start}|${sl.end}`));
  S.lessons = S.lessons.filter(l => {
    if (l.groupId !== g.id || l.kind !== 'regular' || l.date < from || l.status !== 'planned' || hasMarks(l)) return true;
    return keep.has(`${P(l.date).getDay()}|${l.start}|${l.end}`);
  });
  Object.keys(S.years).forEach(y => { y = +y; if (ayRange(y)[1] >= from) genGroup(g, y, from); });
}

/* ---------- статистика ---------- */
function stStats(sid, gid, from, to) {
  const s = ST(sid), t = today();
  const r = { total: 0, marked: 0, P: 0, O: 0, N: 0, B: 0, U: 0, hwT: 0, hwD: 0, hwL: 0, hwN: 0, grades: [] };
  if (!s) return r;
  const gids = gid ? [gid] : s.groupIds;
  for (const g of gids) {
    for (const l of lessonsOf(g, from, to)) {
      if (l.date > t) continue;
      r.total++;
      const m = S.att[l.id]?.[sid];
      if (m?.c === 'X') { r.total--; r.X = (r.X || 0) + 1; }
      else if (m?.c) { r.marked++; r[m.c]++; }
    }
    for (const h of S.hw) {
      if (h.groupId !== g) continue;
      const d = h.due || h.date;
      if ((from && d < from) || (to && d > to)) continue;
      const m = S.hwm[h.id]?.[sid];
      if (m?.s && m.s !== 'ex') { r.hwT++; if (m.s === 'done') r.hwD++; else if (m.s === 'late') r.hwL++; else r.hwN++; }
      if (m?.g) r.grades.push(m.g);
    }
  }
  r.att = r.marked ? (r.P + r.O) / r.marked : null;
  r.hw = r.hwT ? (r.hwD + r.hwL * .7) / r.hwT : null;
  r.avg = r.grades.length ? r.grades.reduce((a, b) => a + b, 0) / r.grades.length : null;
  r.score = r.att == null && r.hw == null ? null : r.att == null ? r.hw : r.hw == null ? r.att : r.att * .6 + r.hw * .4;
  return r;
}
function category(r) {
  if (r.att == null && r.hw == null) return 'none';
  if ((r.att ?? 1) < .7 || (r.hw ?? 1) < .6 || r.N >= 3) return 'risk';
  if ((r.att ?? 1) >= .9 && (r.hw ?? 1) >= .85 && r.N <= 1) return 'great';
  return 'ok';
}
const CAT = { great: { t: 'Всё отлично', c: 'var(--ok)' }, ok: { t: 'Хорошо', c: 'var(--exc)' }, risk: { t: 'Требует внимания', c: 'var(--bad)' }, none: { t: 'Нет данных', c: 'var(--ink-3)' } };
function riskReasons(r) {
  const a = [];
  if (r.att != null && r.att < .7) a.push(`посещаемость ${pct(r.att)}`);
  if (r.N >= 3) a.push(`${r.N} ${plural(r.N, 'пропуск', 'пропуска', 'пропусков')} без причины`);
  if (r.hw != null && r.hw < .6) a.push(`ДЗ ${pct(r.hw)}`);
  return a.join(' · ');
}
function contestStats(sid, from, to) {
  const r = { n: 0, wins: 0, pts: 0, list: [] };
  for (const c of S.contests) {
    if ((from && c.date < from) || (to && c.date > to)) continue;
    for (const p of c.parts || []) if (p.sid === sid) {
      const res = RESULTS[p.res] || RESULTS.part, lv = LEVELS[c.level] || LEVELS.school;
      r.n++; if (['p1', 'p2', 'p3', 'gp'].includes(p.res)) r.wins++; r.pts += res.p * lv.k; r.list.push({ c, p });
    }
  }
  r.pts = Math.round(r.pts * 10) / 10;
  return r;
}

/* ================= UI-состояние ================= */
const ui = {
  tab: 'today', day: today(), monthView: false, year: ayOf(today()),
  jg: null, jm: null, jmode: 'att',
  sq: '', sg: 'all', ag: 'all', ap: 'year', asort: 'score', more: null,
  exp: { groups: null, past: true, notes: true },
};
let stack = [];
let pop = null;

/* ================= тосты и окна ================= */
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400); }
function openSheet(e) { e.shown = false; stack.push(e); closePop(true); renderSheets(); }
function closeSheet() { stack.pop(); renderSheets(); }
function confirmBox(o) { return new Promise(res => openSheet({ type: 'confirm', o, res })); }

/* ================= рендер ================= */
function keepScroll(fn) {
  const m = {}; document.querySelectorAll('[data-ks]').forEach(el => m[el.dataset.ks] = [el.scrollLeft, el.scrollTop]);
  fn();
  document.querySelectorAll('[data-ks]').forEach(el => { const v = m[el.dataset.ks]; if (v) { el.scrollLeft = v[0]; el.scrollTop = v[1]; } });
}
function refresh() { keepScroll(() => { renderView(); renderSheets(true); renderPop(); }); }
function renderView() {
  const V = { today: vToday, journal: vJournal, students: vStudents, analytics: vAnalytics, more: vMore }[ui.tab];
  $('#view').innerHTML = V();
  document.querySelectorAll('#tabbar .tab').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  movePill();
  const fab = $('#fab');
  const fabFor = { today: 'addLesson', students: 'newStudent', journal: ui.jmode === 'hw' ? 'newHw' : 'addLesson' };
  if (ui.tab === 'more' && ui.more === 'contests') fabFor.more = 'newContest';
  fab.classList.toggle('hidden', !fabFor[ui.tab]);
  fab.dataset.a = fabFor[ui.tab] || '';
}
function movePill() {
  const on = $('#tabbar .tab.on'), pill = $('#tabbar .pill');
  if (on && pill) { pill.style.left = on.offsetLeft + 'px'; pill.style.width = on.offsetWidth + 'px'; }
}
function renderSheets(inner) {
  const layer = $('#layer');
  if (!inner) keepScroll(() => doRender()); else doRender();
  function doRender() {
    layer.innerHTML = stack.map((e, i) => {
      const r = SHEETS[e.type](e);
      const top = i === stack.length - 1;
      const cls = `sw ${e.shown ? '' : 'enter'} ${top ? '' : 'under'}`;
      e.shown = true;
      const left = r.left || `<button class="sh-btn" data-a="closeSheet">${r.cancel || 'Закрыть'}</button>`;
      const right = r.right || '<span class="sh-btn"></span>';
      return `<div class="${cls}" data-si="${i}"><div class="scrim" data-a="closeSheet"></div>
        <section class="sheet ${r.cls || ''}" data-draft="${i}"><div class="grab"></div>
        <header class="sheet-h">${left}<h3>${esc(r.title || '')}</h3>${right}</header>
        <div class="sheet-b" data-ks="sh${i}-${e.type}">${r.body}</div></section></div>`;
    }).join('');
  }
}

/* ---------- общие куски ---------- */
function avatar(s, cls = '') {
  const g = G(s.groupIds[0]); const c = g ? g.color : '#8b8b9e'; const c2 = s.groupIds[1] && G(s.groupIds[1]) ? G(s.groupIds[1]).color : c;
  return `<span class="av ${cls}" style="background:linear-gradient(140deg,${c},${c2 === c ? shade(c) : c2})">${esc(initials(s))}</span>`;
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * .78))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
function ring(v, size = 38, color) {
  const r = size / 2 - 4, c = 2 * Math.PI * r, val = v == null ? 0 : v;
  return `<svg class="progress-ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--hair)" stroke-width="4"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color || pcColor(v)}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c * val} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  <text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle" class="ring-txt" font-size="${size * .27}" fill="currentColor">${v == null ? '—' : Math.round(v * 100)}</text></svg>`;
}
function groupChips(sel, act, extra = '') {
  return `<div class="chips">${extra}${activeGroups().map(g => `<button class="chip ${sel === g.id ? 'on' : ''}" style="--c:${g.color}" data-a="${act}" data-v="${g.id}"><span class="dot" style="background:${g.color}"></span>${esc(g.short || g.name)}</button>`).join('')}</div>`;
}
function empty(icon, title, text, btn = '') { return `<div class="empty"><div class="em-ico">${ic(icon)}</div><b>${title}</b><div>${text}</div>${btn ? `<div style="margin-top:14px">${btn}</div>` : ''}</div>`; }
function lessonCard(l) {
  const g = G(l.groupId); if (!g) return '';
  const n = membersOf(g.id).length, mc = markCount(l), past = l.date <= today(), dead = !isLive(l);
  const tags = [];
  if (l.kind !== 'regular') tags.push(`<span class="badge" style="background:${KINDS[l.kind].c}22;color:${KINDS[l.kind].c}">${KINDS[l.kind].t}</span>`);
  if (l.status === 'cancelled') tags.push(`<span class="badge bad">Отменено</span>`);
  if (l.status === 'moved') { const t = L(l.movedTo); tags.push(`<span class="badge gray">Перенесено${t ? ' на ' + fmtShort(t.date) + ' ' + t.start : ''}</span>`); }
  if (!dead && past && n) tags.push(mc >= n ? `<span class="badge ok">${ic('check')} Отмечено</span>` : mc ? `<span class="badge warn">Отмечено ${mc}/${n}</span>` : `<span class="badge warn">Не отмечено</span>`);
  const hwc = S.hw.filter(h => h.lessonId === l.id).length;
  if (hwc) tags.push(`<span class="badge info">ДЗ задано</span>`);
  if (l.topic) tags.push(`<span class="badge gray">${esc(l.topic)}</span>`);
  return `<button class="lesson-card glass shine ${dead ? 'dead' : ''}" data-a="openLesson" data-id="${l.id}">
    <div class="lc-time"><b>${l.start}</b><span>${l.end}</span></div><div class="lc-bar" style="background:${g.color}"></div>
    <div class="lc-main"><div class="lc-title">${esc(g.name)}</div><div class="lc-sub">${esc(g.ages ? g.ages + ' · ' : '')}${n} ${plural(n, 'ученик', 'ученика', 'учеников')}</div>
    ${tags.length ? `<div class="lc-tags">${tags.join('')}</div>` : ''}</div>
    ${!dead && past && n ? ring(mc / n, 40, mc >= n ? 'var(--ok)' : 'var(--sick)').replace(/>\d+</, `>${mc}<`) : `<span class="lc-chev">${ic('right')}</span>`}</button>`;
}

/* ================= Сегодня ================= */
function vToday() {
  const t = today(), sel = ui.day;
  const h = new Date().getHours();
  const hello = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
  let html = `<div class="page-head"><div><div class="eyebrow">${esc(fmtLong(t))}</div><div class="title" style="font-size:30px">${hello}${S.teacher ? `,<br><span style="color:var(--accent-ink)">${esc(S.teacher)}</span>` : ''}</div></div>
    <div class="head-actions"><button class="icon-btn glass" data-a="toggleMonth" title="Календарь">${ic('cal')}</button></div></div>`;
  // напоминание о бэкапе
  const lb = S.lastBackup; const daysNo = lb ? Math.floor((Date.now() - new Date(lb)) / 864e5) : null;
  if (S.students.length && (lb == null || daysNo >= 14)) html += `<div class="alert">${ic('save')}<div class="small"><b>Сохраните резервную копию</b><br>${lb ? `Последняя — ${daysNo} дн. назад` : 'Данные хранятся только на этом устройстве'}</div><button class="btn btn-sm btn-glass" data-a="backup">Сохранить</button></div>`;
  // календарь
  html += ui.monthView ? monthCal(sel) : weekStrip(sel);
  // занятия дня
  const dayL = S.lessons.filter(l => l.date === sel).sort(byDT);
  html += `<div class="section"><div class="section-h"><h2>${sel === t ? 'Занятия сегодня' : esc(fmtLong(sel)).replace(/^./, c => c.toUpperCase())}</h2>${sel !== t ? `<button class="link" data-a="pickDay" data-d="${t}">Сегодня</button>` : ''}</div>`;
  if (dayL.length) html += `<div class="grid2">${dayL.map(lessonCard).join('')}</div>`;
  else {
    const next = S.lessons.filter(l => l.date > sel && isLive(l)).sort(byDT)[0];
    html += `<div class="card glass">${empty('sun', isHoliday(sel) ? 'Праздничный день' : 'Занятий нет', next ? `Ближайшее — ${esc(fmtShort(next.date))}, ${next.start} · ${esc(G(next.groupId)?.name || '')}` : 'Можно отдыхать', `<button class="btn btn-soft btn-sm" data-a="addLesson">${ic('plus')} Добавить занятие</button>`)}</div>`;
  }
  html += `</div>`;
  // не отмечено
  const from = addD(t, -21);
  const unmarked = S.lessons.filter(l => isLive(l) && l.date >= from && l.date < t && membersOf(l.groupId).length && markCount(l) < membersOf(l.groupId).length).sort(byDT).reverse();
  if (unmarked.length) html += `<div class="section"><div class="section-h"><h2>Нужно отметить</h2><span class="badge warn">${unmarked.length}</span></div><div class="grid2">${unmarked.slice(0, 6).map(lessonCard).join('')}</div></div>`;
  // ближайшие
  const upcoming = S.lessons.filter(l => isLive(l) && l.date > t && l.date <= addD(t, 7)).sort(byDT);
  if (upcoming.length && sel === t) html += `<div class="section"><div class="section-h"><h2>На неделе</h2></div><div class="list glass">${upcoming.map(l => { const g = G(l.groupId); return `<button class="li btnish noav" data-a="openLesson" data-id="${l.id}"><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${g?.color}"></span><div class="li-main"><div class="li-t">${esc(g?.name)}</div><div class="li-s">${esc(fmtShort(l.date))} · ${l.start}–${l.end}${l.kind !== 'regular' ? ' · ' + KINDS[l.kind].t : ''}</div></div><span class="li-r">${ic('right')}</span></button>`; }).join('')}</div></div>`;
  // внимание
  const risk = [];
  for (const s of S.students.filter(s => !s.archived)) { const r = stStats(s.id, null, addD(t, -45), t); if (category(r) === 'risk') risk.push([s, r]); }
  if (risk.length) html += `<div class="section"><div class="section-h"><h2>Требуют внимания</h2><button class="link" data-a="tab" data-tab="analytics">Анализ</button></div><div class="list glass">${risk.slice(0, 6).map(([s, r]) => `<button class="li btnish" data-a="openStudent" data-id="${s.id}">${avatar(s)}<div class="li-main"><div class="li-t">${esc(short(s))}</div><div class="li-s" style="color:var(--bad)">${esc(riskReasons(r))}</div></div><span class="li-r">${ic('right')}</span></button>`).join('')}</div></div>`;
  // дни рождения
  const bd = S.students.filter(s => !s.archived && s.birth).map(s => { const b = P(s.birth), n = new Date(); let d = new Date(n.getFullYear(), b.getMonth(), b.getDate()); if (iso(d) < t) d = new Date(n.getFullYear() + 1, b.getMonth(), b.getDate()); return [s, iso(d)]; }).filter(x => x[1] <= addD(t, 30)).sort((a, b) => a[1].localeCompare(b[1]));
  if (bd.length) html += `<div class="section"><div class="section-h"><h2>Дни рождения</h2></div><div class="list glass">${bd.map(([s, d]) => `<button class="li btnish" data-a="openStudent" data-id="${s.id}">${avatar(s)}<div class="li-main"><div class="li-t">${esc(short(s))}</div><div class="li-s">${d === t ? '🎉 Сегодня!' : esc(fmtDM(d))} · исполнится ${ageOf(s.birth) + (d === t ? 0 : 1)}</div></div><span class="li-r">${ic('cake')}</span></button>`).join('')}</div></div>`;
  if (!S.students.length) html += `<div class="section"><div class="card glass">${empty('users', 'Пока нет учеников', 'Импортируйте файл со списком групп или добавьте учеников вручную', `<div class="row-btns" style="justify-content:center"><button class="btn btn-primary" data-a="importFile">${ic('upload')} Импорт</button><button class="btn btn-glass" data-a="tab" data-tab="students">Добавить</button></div>`)}</div></div>`;
  return html;
}
function dayDots(d) {
  const ls = S.lessons.filter(l => l.date === d && isLive(l));
  return `<span class="dots">${ls.slice(0, 4).map(l => `<i style="background:${G(l.groupId)?.color || '#999'}"></i>`).join('')}</span>`;
}
function weekStrip(sel) {
  const m = monday(sel), t = today();
  const days = [...Array(7)].map((_, i) => addD(m, i));
  const d0 = P(days[0]), d6 = P(days[6]);
  const label = d0.getMonth() === d6.getMonth() ? `${MON_NOM[d0.getMonth()]} ${d0.getFullYear()}` : `${MON_SH[d0.getMonth()]} – ${MON_SH[d6.getMonth()]} ${d6.getFullYear()}`;
  return `<div class="week glass shine"><div class="week-top"><button class="icon-btn" data-a="shiftDay" data-n="-7">${ic('left')}</button><b>${label}</b><button class="icon-btn" data-a="shiftDay" data-n="7">${ic('right')}</button></div>
  <div class="week-days">${days.map(d => { const dd = P(d); return `<button class="wday ${d === sel ? 'sel' : ''} ${d === t ? 'today' : ''} ${isHoliday(d) ? 'off' : ''}" data-a="pickDay" data-d="${d}"><small>${WD[dd.getDay()]}</small><b>${dd.getDate()}</b>${dayDots(d)}</button>`; }).join('')}</div></div>`;
}
function monthCal(sel) {
  const s = P(sel), first = new Date(s.getFullYear(), s.getMonth(), 1), t = today();
  const start = monday(iso(first));
  const cells = [...Array(42)].map((_, i) => addD(start, i));
  const rows = cells[35] && P(cells[35]).getMonth() !== s.getMonth() ? cells.slice(0, 35) : cells;
  return `<div class="week glass shine"><div class="week-top"><button class="icon-btn" data-a="shiftMonth" data-n="-1">${ic('left')}</button><b>${MON_NOM[s.getMonth()]} ${s.getFullYear()}</b><button class="icon-btn" data-a="shiftMonth" data-n="1">${ic('right')}</button></div>
  <div class="month-grid">${WD_ORDER.map(w => `<div class="mh">${WD[w]}</div>`).join('')}${rows.map(d => { const dd = P(d); return `<button class="mday ${dd.getMonth() !== s.getMonth() ? 'out' : ''} ${d === sel ? 'sel' : ''} ${d === t ? 'today' : ''} ${isHoliday(d) ? 'hol' : ''}" data-a="pickDay" data-d="${d}"><b>${dd.getDate()}</b>${dayDots(d)}</button>`; }).join('')}</div></div>`;
}

/* ================= Журнал ================= */
function yearMonths(y) { return [8, 9, 10, 11, 0, 1, 2, 3, 4, 5].map(m => [m >= 8 ? y : y + 1, m]); }
function monthRange(ym) { const [y, m] = ym; const last = new Date(y, m + 1, 0).getDate(); return [`${y}-${pad(m + 1)}-01`, `${y}-${pad(m + 1)}-${pad(last)}`]; }
function curJM() {
  if (ui.jm) return ui.jm;
  const t = today(), d = P(t);
  return ayOf(t) === ui.year && d.getMonth() !== 6 && d.getMonth() !== 7 ? `${d.getFullYear()}-${d.getMonth()}` : `${ui.year}-8`;
}
function vJournal() {
  const groups = activeGroups();
  if (!ui.jg || !G(ui.jg)) ui.jg = groups[0]?.id;
  const g = G(ui.jg);
  let html = `<div class="page-head"><div><div class="eyebrow">${ui.year}/${ui.year + 1} учебный год</div><div class="title">Журнал</div></div>
    <div class="head-actions"><button class="icon-btn glass" data-a="more" data-v="export" title="Экспорт в Excel">${ic('download')}</button></div></div>`;
  html += groupChips(ui.jg, 'jGroup');
  if (!g) return html + `<div class="card glass">${empty('layers', 'Нет групп', 'Создайте группу в разделе «Ещё»')}</div>`;
  const jm = curJM();
  html += `<div class="chips">${yearMonths(ui.year).map(([y, m]) => `<button class="chip chip-sm ${jm === `${y}-${m}` ? 'on' : ''}" data-a="jMonth" data-v="${y}-${m}">${MON_NOM[m]}</button>`).join('')}<button class="chip chip-sm ${jm === 'all' ? 'on' : ''}" data-a="jMonth" data-v="all">Весь год</button></div>`;
  html += `<div class="jbar"><div class="seg" style="flex:1;max-width:420px"><button class="${ui.jmode === 'att' ? 'on' : ''}" data-a="jMode" data-v="att">Посещаемость</button><button class="${ui.jmode === 'hw' ? 'on' : ''}" data-a="jMode" data-v="hw">Домашние работы</button></div></div>`;
  const [from, to] = jm === 'all' ? ayRange(ui.year) : monthRange(jm.split('-').map(Number));
  const studs = membersOf(g.id);
  if (!studs.length) return html + `<div class="card glass">${empty('users', 'В группе нет учеников', 'Добавьте учеников, чтобы вести журнал', `<button class="btn btn-primary" data-a="newStudent" data-g="${g.id}">${ic('plus')} Добавить ученика</button>`)}</div>`;
  return html + (ui.jmode === 'att' ? attGrid(g, studs, from, to) : hwGrid(g, studs, from, to));
}
function attGrid(g, studs, from, to) {
  const ls = lessonsOf(g.id, from, to), t = today();
  if (!ls.length) return `<div class="card glass">${empty('cal', 'В этом месяце нет занятий', g.schedule?.length ? 'Можно добавить отработку или доп. занятие' : 'Для группы не задано расписание', `<div class="row-btns" style="justify-content:center"><button class="btn btn-soft btn-sm" data-a="addLesson" data-g="${g.id}">${ic('plus')} Занятие</button>${g.schedule?.length ? '' : `<button class="btn btn-glass btn-sm" data-a="editGroup" data-id="${g.id}">Расписание</button>`}</div>`)}</div>`;
  let mPrev = -1;
  const head = ls.map(l => {
    const d = P(l.date), k = KINDS[l.kind]; const showM = d.getMonth() !== mPrev; mPrev = d.getMonth();
    return `<th class="col ${l.date === t ? 'today' : ''} ${l.date > t ? 'future' : ''}"><button data-a="openLesson" data-id="${l.id}"><small>${showM ? MON_SH[d.getMonth()] : WD[d.getDay()]}</small><b>${d.getDate()}</b>${k.s ? `<span class="kind" style="background:${k.c}">${k.s}</span>` : ''}</button></th>`;
  }).join('');
  const rows = studs.map(s => {
    let pr = 0, mk = 0;
    const cells = ls.map(l => {
      const m = S.att[l.id]?.[s.id]; const c = m?.c;
      if (c && !ATT[c].skip) { mk++; if (ATT[c].present) pr++; }
      return `<td class="c"><button class="cell ${c || 'e'} ${l.date > t ? 'future' : ''} ${m?.n ? 'has-note' : ''}" data-a="cell" data-l="${l.id}" data-s="${s.id}" data-cell="${l.id}|${s.id}">${c ? ATT[c].l : ''}</button></td>`;
    }).join('');
    const v = mk ? pr / mk : null;
    return `<tr><td class="nm"><button data-a="openStudent" data-id="${s.id}">${avatar(s)}<span class="nmt">${esc(s.last)}<small>${esc(s.first)}</small></span></button></td>${cells}<td class="sum ${pcCls(v)}">${pct(v)}</td></tr>`;
  }).join('');
  const foot = ls.map(l => { const m = S.att[l.id] || {}; const n = studs.filter(s => m[s.id]?.c && ATT[m[s.id].c].present).length; const k = studs.filter(s => m[s.id]?.c).length; return `<td>${k ? n : ''}</td>`; }).join('');
  return `<div class="grid-card glass"><div class="grid-wrap" data-ks="jatt"><table class="jt"><thead><tr><th class="nm"><span style="display:block;padding:0 12px;font-size:12px;color:var(--ink-3);font-weight:700">УЧЕНИК</span></th>${head}<th class="sum faint" style="font-size:11px">%</th></tr></thead>
  <tbody>${rows}</tbody><tfoot><tr><td class="nm">Присутствовало</td>${foot}<td></td></tr></tfoot></table></div></div>
  <div class="legend">${ATT_ORDER.map(c => `<span><i class="cell ${c}">${ATT[c].l}</i>${ATT[c].d}</span>`).join('')}</div>`;
}
function hwGrid(g, studs, from, to) {
  const hs = S.hw.filter(h => h.groupId === g.id && (h.due || h.date) >= from && (h.due || h.date) <= to).sort((a, b) => (a.due || a.date).localeCompare(b.due || b.date));
  if (!hs.length) return `<div class="card glass">${empty('note', 'Домашних заданий нет', 'Задайте ДЗ на занятии или создайте здесь', `<button class="btn btn-primary btn-sm" data-a="newHw" data-g="${g.id}">${ic('plus')} Задание</button>`)}</div>`;
  const head = hs.map(h => `<th class="col hwcol"><button data-a="editHw" data-id="${h.id}"><small>до ${esc(fmtNum(h.due || h.date).slice(0, 5))}</small><span class="hwt">${esc(h.title)}</span></button></th>`).join('');
  const rows = studs.map(s => {
    let ok = 0, tot = 0;
    const cells = hs.map(h => {
      const m = S.hwm[h.id]?.[s.id]; const st = m?.s;
      if (st && st !== 'ex') { tot++; if (st === 'done') ok++; else if (st === 'late') ok += .7; }
      return `<td class="c"><button class="cell ${st || 'e'} ${m?.n ? 'has-note' : ''}" style="margin:auto" data-a="hcell" data-h="${h.id}" data-s="${s.id}" data-cell="${h.id}|${s.id}">${st ? HWS[st].l : ''}${m?.g ? `<span class="g">${m.g}</span>` : ''}</button></td>`;
    }).join('');
    const v = tot ? ok / tot : null;
    return `<tr><td class="nm"><button data-a="openStudent" data-id="${s.id}">${avatar(s)}<span class="nmt">${esc(s.last)}<small>${esc(s.first)}</small></span></button></td>${cells}<td class="sum ${pcCls(v)}">${pct(v)}</td></tr>`;
  }).join('');
  return `<div class="grid-card glass"><div class="grid-wrap" data-ks="jhw"><table class="jt"><thead><tr><th class="nm"><span style="display:block;padding:0 12px;font-size:12px;color:var(--ink-3);font-weight:700">УЧЕНИК</span></th>${head}<th class="sum faint" style="font-size:11px">%</th></tr></thead><tbody>${rows}</tbody></table></div></div>
  <div class="legend">${HW_ORDER.map(c => `<span><i class="cell ${c}">${HWS[c].l}</i>${HWS[c].t}</span>`).join('')}<span>Цифра — оценка</span></div>`;
}

/* ================= Ученики ================= */
function vStudents() {
  let html = `<div class="page-head"><div><div class="eyebrow">${S.students.filter(s => !s.archived).length} ${plural(S.students.filter(s => !s.archived).length, 'ученик', 'ученика', 'учеников')}</div><div class="title">Ученики</div></div>
  <div class="head-actions"><button class="icon-btn glass" data-a="bulkAdd" title="Добавить списком">${ic('list')}</button></div></div>
  <label class="search glass">${ic('search')}<input type="search" placeholder="Поиск по имени, родителю, телефону" value="${esc(ui.sq)}" data-live="studentSearch" autocomplete="off"></label>`;
  html += groupChips(ui.sg, 'sGroup', `<button class="chip ${ui.sg === 'all' ? 'on' : ''}" data-a="sGroup" data-v="all">Все</button>`).replace('</div>', `<button class="chip ${ui.sg === 'arch' ? 'on' : ''}" data-a="sGroup" data-v="arch" style="--c:#8b8b9e">Отчисленные</button></div>`);
  return html + `<div id="slist">${studentList()}</div>`;
}
function studentList() {
  const q = ui.sq.trim().toLowerCase();
  let list = S.students.filter(s => ui.sg === 'arch' ? s.archived : !s.archived && (ui.sg === 'all' || s.groupIds.includes(ui.sg)));
  if (q) list = list.filter(s => [fio(s), s.school, s.notes, ...(s.parents || []).flatMap(p => [p.name, p.phone, phoneHref(p.phone)])].join(' ').toLowerCase().includes(q));
  list.sort(byName);
  if (!list.length) return `<div class="card glass">${empty('users', q ? 'Никого не нашли' : 'Список пуст', q ? 'Попробуйте изменить запрос' : 'Добавьте ученика кнопкой «+»')}</div>`;
  const [f, t] = ayRange(ui.year);
  return `<div class="list glass">${list.map(s => {
    const r = stStats(s.id, ui.sg !== 'all' && ui.sg !== 'arch' ? ui.sg : null, f, t), a = ageOf(s.birth);
    const sub = [a != null ? `${a} ${plural(a, 'год', 'года', 'лет')}` : '', s.groupIds.map(id => G(id)?.short).filter(Boolean).join(', ')].filter(Boolean).join(' · ');
    return `<button class="li btnish" data-a="openStudent" data-id="${s.id}">${avatar(s)}<div class="li-main"><div class="li-t">${esc(fio(s))}</div><div class="li-s">${esc(sub)}</div></div><span class="li-r">${r.att != null ? `<span class="${pcCls(r.att)}" style="font-weight:750">${pct(r.att)}</span>` : ''}${ic('right')}</span></button>`;
  }).join('')}</div>`;
}

/* ================= Анализ ================= */
function periodRange() {
  const t = today();
  if (ui.ap === 'month') { const d = P(t); return monthRange([d.getFullYear(), d.getMonth()]); }
  if (ui.ap === '30') return [addD(t, -30), t];
  if (ui.ap === 'custom') { if (!ui.af) ui.af = monthRange([P(t).getFullYear(), P(t).getMonth()])[0]; if (!ui.at) ui.at = t; return ui.af <= ui.at ? [ui.af, ui.at] : [ui.at, ui.af]; }
  return ayRange(ui.year);
}
function vAnalytics() {
  const [from, to] = periodRange(), t = today();
  const gsel = ui.ag === 'all' ? null : ui.ag;
  let html = `<div class="page-head"><div><div class="eyebrow">Успеваемость и посещаемость</div><div class="title">Анализ</div></div></div>`;
  html += groupChips(ui.ag, 'aGroup', `<button class="chip ${ui.ag === 'all' ? 'on' : ''}" data-a="aGroup" data-v="all">Все группы</button>`);
  html += `<div class="seg" style="max-width:440px;margin:2px 0 14px">${[['month', 'Месяц'], ['30', '30 дней'], ['year', 'Уч. год'], ['custom', 'Период']].map(([v, l]) => `<button class="${ui.ap === v ? 'on' : ''}" data-a="aPeriod" data-v="${v}">${l}</button>`).join('')}</div>`;
  if (ui.ap === 'custom') html += `<div class="form-group" style="max-width:440px"><div class="field"><label>С</label><input type="date" value="${from}" data-on="aFrom"></div><div class="field"><label>По</label><input type="date" value="${to}" data-on="aTo"></div></div>`;
  const studs = (gsel ? membersOf(gsel) : S.students.filter(s => !s.archived)).slice();
  if (!studs.length) return html + `<div class="card glass">${empty('chart', 'Пока нечего анализировать', 'Добавьте учеников и отметьте посещаемость')}</div>`;
  const rows = studs.map(s => { const r = stStats(s.id, gsel, from, to); r.cs = contestStats(s.id, from, to); r.cat = category(r); return [s, r]; });
  const sum = rows.reduce((a, [, r]) => { a.pr += r.P + r.O; a.mk += r.marked; a.N += r.N; a.B += r.B; a.U += r.U; a.hd += r.hwD + r.hwL * .7; a.ht += r.hwT; return a; }, { pr: 0, mk: 0, N: 0, B: 0, U: 0, hd: 0, ht: 0 });
  const held = lessonsOf(gsel, from, to < t ? to : t).filter(l => !gsel ? G(l.groupId) && !G(l.groupId).archived : true).length;
  const att = sum.mk ? sum.pr / sum.mk : null, hw = sum.ht ? sum.hd / sum.ht : null;
  html += `<div class="grid3">
    ${kpi('Посещаемость', pct(att), `${sum.pr} из ${sum.mk} отметок`, att)}
    ${kpi('Сдача ДЗ', pct(hw), sum.ht ? `${Math.round(sum.hd)} из ${sum.ht}` : 'нет отметок', hw)}
    ${kpi('Пропуски «Н»', sum.N, `«Б» — ${sum.B}, «У» — ${sum.U}`)}
    ${kpi('Занятий', held, 'проведено за период')}</div>`;
  // сравнение групп
  if (!gsel) {
    html += `<div class="section"><div class="section-h"><h2>По группам</h2></div><div class="card glass">${activeGroups().map(g => {
      let pr = 0, mk = 0, hd = 0, ht = 0; membersOf(g.id).forEach(s => { const r = stStats(s.id, g.id, from, to); pr += r.P + r.O; mk += r.marked; hd += r.hwD + r.hwL * .7; ht += r.hwT; });
      const v = mk ? pr / mk : null, hv = ht ? hd / ht : null;
      return `<div class="hbar"><span class="hb-l" style="color:${g.color}">${esc(g.short || g.name)}</span><div style="flex:1"><div class="hb-t"><i style="width:${(v || 0) * 100}%;background:${g.color}"></i></div>${hv != null ? `<div class="hb-t" style="height:6px;margin-top:4px"><i style="width:${hv * 100}%;background:${g.color};opacity:.45"></i></div>` : ''}</div><span class="hb-v ${pcCls(v)}">${pct(v)}</span></div>`;
    }).join('')}<div class="small faint" style="margin-top:6px">Толстая полоса — посещаемость, тонкая — сдача ДЗ</div></div></div>`;
  }
  // по месяцам
  if (ui.ap === 'year') {
    const ms = yearMonths(ui.year).map(ym => {
      const [a, b] = monthRange(ym); let pr = 0, mk = 0;
      studs.forEach(s => { const r = stStats(s.id, gsel, a, b); pr += r.P + r.O; mk += r.marked; });
      return [ym[1], mk ? pr / mk : null];
    });
    html += `<div class="section"><div class="section-h"><h2>Посещаемость по месяцам</h2></div><div class="card glass"><div class="bars">${ms.map(([m, v]) => `<div class="bar"><em>${v == null ? '' : Math.round(v * 100)}</em><i class="${v == null ? 'na' : ''}" style="height:${v == null ? 3 : Math.max(4, v * 100)}%"></i><small>${MON_SH[m]}</small></div>`).join('')}</div></div></div>`;
  }
  // молодцы / внимание
  const great = rows.filter(r => r[1].cat === 'great').sort((a, b) => b[1].score - a[1].score);
  const risk = rows.filter(r => r[1].cat === 'risk').sort((a, b) => a[1].score - b[1].score);
  html += `<div class="grid2 section">
   <div class="card glass"><div class="section-h" style="margin:0 0 10px"><h2>🌟 Всё отлично</h2><span class="badge ok">${great.length}</span></div>${great.length ? `<div class="tag-list">${great.map(([s, r]) => `<button class="ptag" data-a="openStudent" data-id="${s.id}">${avatar(s)}${esc(short(s))}<small>${pct(r.att)}</small></button>`).join('')}</div>` : '<div class="muted small">Пока никого — нужно больше отметок</div>'}</div>
   <div class="card glass"><div class="section-h" style="margin:0 0 10px"><h2>⚠️ Требуют внимания</h2><span class="badge bad">${risk.length}</span></div>${risk.length ? `<div class="list">${risk.map(([s, r]) => `<button class="li btnish" style="padding:8px 0" data-a="openStudent" data-id="${s.id}">${avatar(s)}<div class="li-main"><div class="li-t">${esc(short(s))}</div><div class="li-s" style="color:var(--bad)">${esc(riskReasons(r))}</div></div></button>`).join('')}</div>` : '<div class="muted small">Все молодцы 👏</div>'}</div></div>`;
  // рейтинг
  const sk = ui.asort;
  const val = r => sk === 'name' ? 0 : sk === 'att' ? r.att ?? -1 : sk === 'hw' ? r.hw ?? -1 : sk === 'N' ? r.N : sk === 'cs' ? r.cs.pts : r.score ?? -1;
  rows.sort((a, b) => sk === 'name' ? byName(a[0], b[0]) : val(b[1]) - val(a[1]) || byName(a[0], b[0]));
  const th = (k, l) => `<th class="${sk === k ? 'on' : ''}" data-a="aSort" data-v="${k}">${l}</th>`;
  html += `<div class="section"><div class="section-h"><h2>Рейтинг учеников</h2></div><div class="card glass card-pad0 rank-scroll"><table class="rank"><thead><tr>${th('name', 'Ученик')}${th('att', 'Посещ.')}${th('hw', 'ДЗ')}${th('N', 'Н / Б')}${th('cs', '🏆')}${th('score', 'Итог')}</tr></thead><tbody>
   ${rows.map(([s, r]) => `<tr data-a="openStudent" data-id="${s.id}" style="cursor:pointer"><td><span class="who"><i class="cat" style="background:${CAT[r.cat].c}"></i><b>${esc(short(s))}</b></span></td><td class="${pcCls(r.att)}">${pct(r.att)}</td><td class="${pcCls(r.hw)}">${pct(r.hw)}</td><td>${r.N} / ${r.B}</td><td>${r.cs.pts || '—'}</td><td class="${pcCls(r.score)}">${pct(r.score)}</td></tr>`).join('')}
  </tbody></table></div><div class="legend">${Object.values(CAT).map(c => `<span><i class="cat" style="width:9px;height:9px;border-radius:50%;background:${c.c};display:inline-block"></i>${c.t}</span>`).join('')}<span>Итог = 60% посещаемость + 40% ДЗ</span></div></div>`;
  // конкурсы
  const cr = rows.filter(([, r]) => r.cs.n).sort((a, b) => b[1].cs.pts - a[1].cs.pts);
  html += `<div class="section"><div class="section-h"><h2>Рейтинг конкурсов</h2><button class="link" data-a="more" data-v="contests">Все конкурсы</button></div>`;
  html += cr.length ? `<div class="list glass">${cr.slice(0, 10).map(([s, r], i) => `<button class="li btnish" data-a="openStudent" data-id="${s.id}"><span class="medal">${['🥇', '🥈', '🥉'][i] || `<b style="font-size:15px;color:var(--ink-3)">${i + 1}</b>`}</span><div class="li-main"><div class="li-t">${esc(short(s))}</div><div class="li-s">${r.cs.n} ${plural(r.cs.n, 'конкурс', 'конкурса', 'конкурсов')} · призовых мест: ${r.cs.wins}</div></div><span class="li-r"><b style="color:var(--accent-ink)">${r.cs.pts}</b> балл.</span></button>`).join('')}</div>`
    : `<div class="card glass">${empty('trophy', 'Конкурсов пока нет', 'Добавьте участие в конкурсах — здесь появится рейтинг', `<button class="btn btn-soft btn-sm" data-a="newContest">${ic('plus')} Конкурс</button>`)}</div>`;
  return html + '</div>';
}
function kpi(l, v, sub, p) { return `<div class="kpi glass shine"><small>${l}</small><b class="${p !== undefined ? pcCls(p) : ''}">${v}</b><span>${sub}</span>${p !== undefined ? `<div class="meter"><i style="width:${(p || 0) * 100}%;background:${pcColor(p)}"></i></div>` : ''}</div>`; }

/* ================= Ещё ================= */
function vMore() {
  if (ui.more) return ({ contests: vContests, groups: vGroups, holidays: vHolidays, export: vExport, backup: vBackup, settings: vSettings, sync: vSync })[ui.more]();
  const item = (v, icon, color, t, s) => `<button class="li btnish" data-a="more" data-v="${v}"><span class="li-ico" style="background:${color}">${ic(icon)}</span><div class="li-main"><div class="li-t">${t}</div>${s ? `<div class="li-s">${s}</div>` : ''}</div><span class="li-r">${ic('right')}</span></button>`;
  const cs = S.contests.length;
  return `<div class="page-head"><div><div class="eyebrow">ДАХШ ААИ ЮФУ</div><div class="title">Ещё</div></div></div>
  <div class="list glass">${item('contests', 'trophy', 'linear-gradient(140deg,#ffb547,#e07a2e)', 'Конкурсы', cs ? `${cs} ${plural(cs, 'конкурс', 'конкурса', 'конкурсов')}` : 'Участие и призовые места')}
  ${item('groups', 'layers', 'linear-gradient(140deg,#9b84ff,#5a3ce0)', 'Группы и расписание', `${activeGroups().length} групп`)}
  ${item('holidays', 'sun', 'linear-gradient(140deg,#ff7a8a,#e0435a)', 'Праздники и каникулы', 'Дни без занятий')}</div>
  <div class="list glass" style="margin-top:16px">${item('export', 'table', 'linear-gradient(140deg,#34c98e,#17996a)', 'Экспорт в Excel', 'Посещаемость по группам за год')}
  ${item('sync', 'undo', 'linear-gradient(140deg,#5ac8fa,#2f7de1)', 'Синхронизация iPhone ↔ iPad', typeof Sync === 'undefined' ? '' : Sync.user ? 'Включена · ' + esc(Sync.user.email || '') : 'Выключена')}
  ${item('backup', 'save', 'linear-gradient(140deg,#64a6ff,#2f7de1)', 'Резервная копия', S.lastBackup ? 'Сохранена ' + fmtNum(S.lastBackup.slice(0, 10)) : 'Ещё не сохранялась')}
  ${item('settings', 'gear', 'linear-gradient(140deg,#a3a3b8,#6c6c86)', 'Настройки', `Учебный год ${ui.year}/${ui.year + 1}`)}</div>
  <p class="small faint" style="text-align:center;margin-top:22px">Журнал преподавателя ДАХШ · версия ${APP_VERSION}<br>Данные хранятся только на этом устройстве</p>`;
}
const backBtn = () => `<button class="back" data-a="more" data-v="">${ic('left')}Ещё</button>`;
function vContests() {
  const list = S.contests.slice().sort((a, b) => b.date.localeCompare(a.date));
  let html = `${backBtn()}<div class="page-head"><div><div class="title">Конкурсы</div></div><div class="head-actions"><button class="btn btn-primary btn-sm" data-a="newContest">${ic('plus')} Конкурс</button></div></div>`;
  if (!list.length) return html + `<div class="card glass">${empty('trophy', 'Конкурсов пока нет', 'Отмечайте участие учеников и призовые места — в «Анализе» появится рейтинг')}</div>`;
  const parts = list.reduce((a, c) => a + (c.parts || []).length, 0), wins = list.reduce((a, c) => a + (c.parts || []).filter(p => ['p1', 'p2', 'p3', 'gp'].includes(p.res)).length, 0);
  html += `<div class="grid3" style="margin-bottom:14px">${kpi('Конкурсов', list.length, 'всего')}${kpi('Участий', parts, 'работ отправлено')}${kpi('Призовых', wins, '1–3 места и Гран-при')}${kpi('Лауреатов', list.reduce((a, c) => a + (c.parts || []).filter(p => p.res === 'cert').length, 0), 'дипломы')}</div>`;
  return html + list.map(c => {
    const m = {}; (c.parts || []).forEach(p => m[p.res] = (m[p.res] || 0) + 1);
    return `<button class="contest-card glass shine" data-a="editContest" data-id="${c.id}"><div class="cc-top"><b>${esc(c.title)}</b><span class="badge">${esc(LEVELS[c.level]?.t || '')}</span></div>
    <div class="cc-meta"><span class="small muted">${esc(fmtNum(c.date))}${c.org ? ' · ' + esc(c.org) : ''}</span></div>
    <div class="cc-meta">${['gp', 'p1', 'p2', 'p3', 'cert', 'part'].filter(k => m[k]).map(k => `<span class="badge ${k === 'part' ? 'gray' : 'warn'}">${RESULTS[k].m} ${RESULTS[k].t}: ${m[k]}</span>`).join('')}${!(c.parts || []).length ? '<span class="badge gray">Нет участников</span>' : ''}</div></button>`;
  }).join('');
}
function vGroups() {
  let html = `${backBtn()}<div class="page-head"><div><div class="title">Группы</div><div class="subtitle">Постоянное расписание на учебный год</div></div><div class="head-actions"><button class="btn btn-primary btn-sm" data-a="editGroup">${ic('plus')} Группа</button></div></div>`;
  return html + `<div class="list glass">${S.groups.map(g => `<button class="li btnish" data-a="editGroup" data-id="${g.id}" style="${g.archived ? 'opacity:.5' : ''}"><span class="li-ico" style="background:${g.color}">${ic('palette')}</span><div class="li-main"><div class="li-t">${esc(g.name)}</div><div class="li-s">${g.schedule?.length ? g.schedule.map(sl => `${WD[sl.wd]} ${sl.start}–${sl.end}`).join(', ') : '⚠️ расписание не задано'} · ${membersOf(g.id).length} уч.</div></div><span class="li-r">${ic('right')}</span></button>`).join('')}</div>
  <p class="hint" style="margin-top:12px">Занятия на год создаются автоматически с 1 сентября по 31 мая (июнь — по желанию в настройках). Разовые переносы, отработки и доп. занятия добавляются из карточки занятия или кнопкой «+» на экране «Сегодня».</p>`;
}
function vHolidays() {
  const [f, t] = ayRange(ui.year);
  const hs = S.holidays.filter(d => d >= f && d <= t).sort();
  return `${backBtn()}<div class="page-head"><div><div class="title">Праздники</div><div class="subtitle">В эти дни занятия не ставятся</div></div></div>
  <div class="fg-title">Добавить день или период</div><div class="form-group"><div class="field"><label>С</label><input type="date" id="hFrom"></div><div class="field"><label>По (необяз.)</label><input type="date" id="hTo"></div></div>
  <button class="btn btn-primary btn-block" data-a="addHoliday">${ic('plus')} Добавить</button>
  <div class="fg-title" style="margin-top:22px">${ui.year}/${ui.year + 1}</div>
  ${hs.length ? `<div class="list glass">${hs.map(d => `<div class="li noav"><div class="li-main"><div class="li-t">${esc(fmtLong(d))}</div><div class="li-s">${P(d).getFullYear()}</div></div><button class="icon-btn" data-a="delHoliday" data-d="${d}" style="color:var(--bad)">${ic('trash')}</button></div>`).join('')}</div>` : '<div class="muted">Нет праздников</div>'}`;
}
function vExport() {
  const e = ui.exp; if (!e.groups) e.groups = activeGroups().map(g => g.id);
  return `${backBtn()}<div class="page-head"><div><div class="title">Экспорт в Excel</div><div class="subtitle">Посещаемость по группам за ${ui.year}/${ui.year + 1} учебный год</div></div></div>
  <div class="fg-title">Группы — каждая на отдельном листе</div><div class="form-group">${activeGroups().map(g => `<button class="check-row ${e.groups.includes(g.id) ? 'on' : ''}" data-a="expToggle" data-v="${g.id}"><span class="cbox">${ic('check')}</span><span style="flex:1">${esc(g.name)}</span><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${g.color}"></span></button>`).join('')}</div>
  <div class="form-group"><div class="field"><label style="width:auto;flex:1">Только прошедшие занятия</label><span class="toggle"><input type="checkbox" ${e.past ? 'checked' : ''} data-on="expPast"><span></span></span></div>
  <div class="field"><label style="width:auto;flex:1">Добавить примечания к пропускам</label><span class="toggle"><input type="checkbox" ${e.notes ? 'checked' : ''} data-on="expNotes"><span></span></span></div></div>
  <button class="btn btn-primary btn-block" data-a="doExport" ${e.groups.length ? '' : 'disabled style="opacity:.5"'}>${ic('download')} Скачать .xlsx</button>
  <p class="hint" style="margin-top:14px">Файл содержит лист «Сводка» и по листу на каждую группу: ученики × даты занятий (сентябрь — июнь), итоги по каждому ученику и легенду. На iPhone откроется меню «Поделиться» — выберите «Сохранить в Файлы» или отправьте.</p>`;
}
function vBackup() {
  return `${backBtn()}<div class="page-head"><div><div class="title">Резервная копия</div><div class="subtitle">${S.lastBackup ? 'Последняя: ' + fmtNum(S.lastBackup.slice(0, 10)) : 'Копия ещё не сохранялась'}</div></div></div>
  <div class="card glass"><p style="margin:0 0 14px" class="muted">Все данные журнала хранятся только на этом устройстве. Сохраняйте копию раз в 1–2 недели в «Файлы» / iCloud — так данные не потеряются, а журнал можно перенести на iPad.</p>
  <div class="grid2"><button class="btn btn-primary" data-a="backup">${ic('save')} Сохранить копию</button><button class="btn btn-glass" data-a="importFile">${ic('upload')} Восстановить / импорт</button></div></div>
  <p class="hint" style="margin-top:14px">Импорт понимает два типа файлов: полную резервную копию (заменит все данные) и список учеников (добавит недостающих учеников в группы).</p>
  <div class="fg-title" style="margin-top:28px">Опасная зона</div><button class="btn btn-danger btn-block" data-a="wipe">${ic('trash')} Удалить все данные</button>`;
}
function vSettings() {
  const years = [...new Set([ayOf(today()), ...Object.keys(S.years).map(Number)])].sort();
  return `${backBtn()}<div class="page-head"><div><div class="title">Настройки</div></div></div>
  <div class="fg-title">Преподаватель</div><div class="form-group"><div class="field"><label>Обращение</label><input value="${esc(S.teacher)}" placeholder="Имя Отчество" data-on="setTeacher"></div>
  <div class="field"><label>ФИО полностью</label><input value="${esc(S.teacherFull || '')}" placeholder="Для шапки Excel" data-on="setTeacherFull"></div></div>
  <div class="fg-title">Учебный год</div><div class="form-group"><div class="field"><label>Показывать</label><select data-on="setYear">${years.map(y => `<option value="${y}" ${y === ui.year ? 'selected' : ''}>${y}/${y + 1}</option>`).join('')}${!years.includes(ayOf(today()) + 1) ? `<option value="${ayOf(today()) + 1}">${ayOf(today()) + 1}/${ayOf(today()) + 2} — создать</option>` : ''}</select></div>
  <div class="field"><label style="width:auto;flex:1">Ставить занятия в июне автоматически</label><span class="toggle"><input type="checkbox" ${S.settings.juneAuto ? 'checked' : ''} data-on="setJune"><span></span></span></div></div>
  <p class="hint">По умолчанию в июне расписание свободное: добавляйте занятия и отработки вручную, как удобно.</p>
  <div class="fg-title">Приложение</div><div class="form-group"><div class="kv"><span>Версия</span><b>${APP_VERSION}</b></div><div class="kv"><span>Учеников / занятий</span><b>${S.students.length} / ${S.lessons.length}</b></div></div>
  <button class="btn btn-glass btn-block" data-a="checkUpdate">${ic('undo')} Проверить обновления</button>`;
}

/* ================= Шторки ================= */
const SHEETS = {
  confirm(e) {
    const o = e.o;
    return { title: o.title, left: `<button class="sh-btn" data-a="confirmNo">Отмена</button>`, body: `<p style="margin:6px 4px 18px;font-size:16px;line-height:1.45">${o.text || ''}</p><button class="btn ${o.danger ? 'btn-danger' : 'btn-primary'} btn-block" data-a="confirmYes">${esc(o.ok || 'OK')}</button>` };
  },
  welcome() {
    return { title: '', left: '<span class="sh-btn"></span>', body: `<div class="welcome"><img class="logo" src="icons/icon-192.png" alt=""><h2>Журнал преподавателя</h2><p>Посещаемость, домашние работы, расписание с переносами и отработками, ученики, конкурсы и аналитика — всё в одном месте.</p>
      <div class="feat"><div><span class="li-ico" style="background:linear-gradient(140deg,#9b84ff,#5a3ce0)">${ic('check')}</span>Отметка «Н / Б / У» в одно касание</div><div><span class="li-ico" style="background:linear-gradient(140deg,#ffb547,#e07a2e)">${ic('move')}</span>Переносы, отмены и отработки</div><div><span class="li-ico" style="background:linear-gradient(140deg,#34c98e,#17996a)">${ic('table')}</span>Экспорт посещаемости в Excel</div></div>
      <button class="btn btn-primary btn-block" data-a="importFile">${ic('upload')} Импортировать список учеников</button><div style="height:10px"></div><button class="btn btn-glass btn-block" data-a="closeSheet">Начать с пустого журнала</button>
      <p class="small faint" style="margin-top:16px">Добавьте приложение на экран «Домой»: «Поделиться» → «На экран „Домой“».</p></div>` };
  },
  lesson(e) {
    const l = L(e.id); if (!l) return { title: 'Занятие удалено', body: '' };
    const g = G(l.groupId), studs = membersOf(l.groupId), m = S.att[l.id] || {}, d = P(l.date), dead = !isLive(l);
    const mode = e.mode || 'att';
    let b = `<div class="lesson-head"><div class="lh-ico" style="background:linear-gradient(140deg,${g.color},${shade(g.color)})"><div><small>${WD[d.getDay()]}</small><b>${d.getDate()}</b></div></div><div style="min-width:0"><b style="font-size:17px;display:block">${esc(g.name)}</b><span class="muted small">${esc(fmtLong(l.date))} · ${l.start}–${l.end}</span>
      <div class="lc-tags">${l.kind !== 'regular' ? `<span class="badge" style="background:${KINDS[l.kind].c}22;color:${KINDS[l.kind].c}">${KINDS[l.kind].t}</span>` : ''}${l.status === 'cancelled' ? '<span class="badge bad">Отменено</span>' : ''}${l.status === 'moved' ? '<span class="badge gray">Перенесено</span>' : ''}</div></div></div>`;
    if (l.movedFrom && L(l.movedFrom)) { const o = L(l.movedFrom); b += `<div class="note-line">Перенесено с ${esc(fmtShort(o.date))}, ${o.start}${l.note ? ' · ' + esc(l.note) : ''}</div>`; }
    if (l.status === 'moved' && L(l.movedTo)) { const n = L(l.movedTo); b += `<button class="note-line" style="width:100%;text-align:left" data-a="openLesson" data-id="${n.id}">→ Перенесено на ${esc(fmtShort(n.date))}, ${n.start}–${n.end}${l.reason ? ' · ' + esc(l.reason) : ''}</button>`; }
    if (l.status === 'cancelled') b += `<div class="note-line" style="background:var(--bad-soft);color:var(--bad)">Занятие отменено${l.reason ? ': ' + esc(l.reason) : ''}</div>`;
    if (!dead) {
      b += `<div class="seg" style="margin-bottom:12px"><button class="${mode === 'att' ? 'on' : ''}" data-a="lMode" data-v="att">Посещаемость</button><button class="${mode === 'hw' ? 'on' : ''}" data-a="lMode" data-v="hw">Домашние работы</button></div>`;
      if (mode === 'att') {
        const cnt = { P: 0, N: 0, B: 0, U: 0, O: 0, X: 0 }; let none = 0; studs.forEach(s => m[s.id]?.c ? cnt[m[s.id].c]++ : none++);
        b += `<div class="counters">${[...ATT_ORDER, 'O'].filter(c => cnt[c]).map(c => `<span class="badge ${c === 'P' || c === 'O' ? 'ok' : c === 'N' ? 'bad' : c === 'B' ? 'warn' : 'info'}">${ATT[c].l} ${ATT[c].t}: ${cnt[c]}</span>`).join('')}${none ? `<span class="badge gray">Не отмечено: ${none}</span>` : ''}</div>`;
        if (studs.length) b += `<div class="row-btns" style="margin-bottom:12px"><button class="btn btn-soft btn-sm" data-a="allPresent" data-id="${l.id}">${ic('check')} Остальные присутствуют</button>${Object.keys(m).length ? `<button class="btn btn-glass btn-sm" data-a="clearMarks" data-id="${l.id}">Сбросить</button>` : ''}</div>`;
        b += studs.length ? `<div class="form-group">${studs.map(s => {
          const c = m[s.id]?.c, n = m[s.id]?.n;
          return `<div class="mark-row">${avatar(s)}<button class="mr-name" data-a="openStudent" data-id="${s.id}"><b>${esc(s.last)}</b>${n ? `<small class="note">${esc(n)}</small>` : `<small>${esc(s.first)}${c ? ' · ' + ATT[c].t.toLowerCase() : ''}</small>`}</button>
          <div class="marks">${['P', 'N', 'B'].map(k => `<button class="mk ${k} ${c === k ? 'on' : ''}" data-a="mark" data-l="${l.id}" data-s="${s.id}" data-c="${k}">${k === 'P' ? ic('check') : ATT[k].l}</button>`).join('')}<button class="mk more ${c === 'U' || c === 'O' || c === 'X' || n ? 'on' : ''}" data-a="cell" data-l="${l.id}" data-s="${s.id}" data-cell="${l.id}|${s.id}">${c === 'U' || c === 'O' || c === 'X' ? ATT[c].l : ic('dots')}</button></div></div>`;
        }).join('')}</div>` : empty('users', 'В группе нет учеников', '');
      } else {
        const given = S.hw.filter(h => h.lessonId === l.id);
        const due = S.hw.filter(h => h.groupId === l.groupId && h.lessonId !== l.id && (h.due || h.date) <= l.date && (h.due || h.date) >= addD(l.date, -35)).sort((a, b) => (b.due || b.date).localeCompare(a.due || a.date));
        const all = [...due, ...given];
        const hid = e.hid && all.some(h => h.id === e.hid) ? e.hid : due[0]?.id || given[0]?.id;
        b += `<div class="fg-title">Задано на этом занятии</div>${given.length ? `<div class="list glass" style="margin-bottom:10px">${given.map(h => `<button class="li btnish noav" data-a="editHw" data-id="${h.id}"><div class="li-main"><div class="li-t">${esc(h.title)}</div><div class="li-s">сдать до ${esc(fmtShort(h.due || h.date))}</div></div><span class="li-r">${ic('edit')}</span></button>`).join('')}</div>` : ''}
          <button class="btn btn-soft btn-sm" data-a="newHw" data-g="${l.groupId}" data-l="${l.id}">${ic('plus')} Задать домашнюю работу</button>`;
        b += `<div class="fg-title" style="margin-top:20px">Сдача работ</div>`;
        if (!all.length) b += `<div class="muted small" style="padding:0 6px">Нет заданий со сроком сдачи к этому занятию</div>`;
        else {
          b += `<div class="chips">${all.map(h => `<button class="chip chip-sm ${h.id === hid ? 'on' : ''}" data-a="lHw" data-v="${h.id}">${esc(h.title.length > 26 ? h.title.slice(0, 25) + '…' : h.title)}</button>`).join('')}</div>`;
          const hm = S.hwm[hid] || {};
          b += `<div class="form-group">${studs.map(s => { const st = hm[s.id]?.s; return `<div class="mark-row">${avatar(s)}<div class="mr-name"><b>${esc(s.last)}</b>${hm[s.id]?.n ? `<small class="note">${esc(hm[s.id].n)}</small>` : `<small>${esc(s.first)}${st ? ' · ' + HWS[st].t.toLowerCase() : ''}${hm[s.id]?.g ? ' · оценка ' + hm[s.id].g : ''}</small>`}</div>
            <div class="marks">${['done', 'late', 'no'].map(k => `<button class="mk ${k} ${st === k ? 'on' : ''}" data-a="hmark" data-h="${hid}" data-s="${s.id}" data-c="${k}">${k === 'done' ? ic('check') : HWS[k].l}</button>`).join('')}<button class="mk more ${st === 'ex' || hm[s.id]?.g || hm[s.id]?.n ? 'on' : ''}" data-a="hcell" data-h="${hid}" data-s="${s.id}" data-cell="${hid}|${s.id}">${hm[s.id]?.g || ic('dots')}</button></div></div>`; }).join('')}</div>`;
        }
      }
      b += `<div class="fg-title">Тема и заметки</div><div class="form-group"><div class="field"><input placeholder="Тема занятия" value="${esc(l.topic || '')}" data-on="lessonTopic" data-id="${l.id}"></div><div class="field"><textarea placeholder="Заметка к занятию" rows="2" data-on="lessonNote" data-id="${l.id}" style="min-height:60px">${esc(l.memo || '')}</textarea></div></div>`;
    }
    b += `<div class="fg-title">Действия</div><div class="grid2">`;
    if (!dead) b += `<button class="btn btn-glass" data-a="moveLesson" data-id="${l.id}">${ic('move')} Перенести</button><button class="btn btn-glass" data-a="cancelLesson" data-id="${l.id}" style="color:var(--bad)">${ic('ban')} Отменить</button>`;
    else b += `<button class="btn btn-glass" data-a="restoreLesson" data-id="${l.id}">${ic('undo')} Вернуть в расписание</button>`;
    if (l.status === 'cancelled') b += `<button class="btn btn-glass" data-a="addLesson" data-g="${l.groupId}" data-k="makeup" data-for="${l.id}">${ic('plus')} Назначить отработку</button>`;
    if (l.kind !== 'regular') b += `<button class="btn btn-danger" data-a="deleteLesson" data-id="${l.id}">${ic('trash')} Удалить</button>`;
    b += `</div>`;
    return { title: fmtShort(l.date), body: b, right: `<button class="sh-btn strong" data-a="closeSheet">Готово</button>`, left: '<span class="sh-btn"></span>' };
  },
  addLesson(e) {
    const d = e.draft, gs = activeGroups();
    return {
      title: 'Новое занятие', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveLesson">Добавить</button>`,
      body: `<div class="fg-title">Тип</div><div class="seg" style="margin-bottom:6px">${['makeup', 'extra', 'regular'].map(k => `<button class="${d.kind === k ? 'on' : ''}" data-a="dSet" data-f="kind" data-v="${k}">${k === 'regular' ? 'Обычное' : KINDS[k].t}</button>`).join('')}</div>
      <p class="hint" style="margin:8px 6px 0">${d.kind === 'makeup' ? 'Отработка — например, в январе или июне вместо пропущенного занятия.' : d.kind === 'extra' ? 'Дополнительное разовое занятие сверх расписания.' : 'Разовое занятие (например, по летнему расписанию в июне).'}</p>
      <div class="fg-title">Группа</div><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${gs.map(g => `<button class="chip chip-sm ${d.groupId === g.id ? 'on' : ''}" style="--c:${g.color}" data-a="dGroup" data-v="${g.id}"><span class="dot" style="background:${g.color}"></span>${esc(g.short || g.name)}</button>`).join('')}</div>
      <div class="fg-title">Когда</div><div class="form-group"><div class="field"><label>Дата</label><input type="date" value="${d.date}" data-f="date"></div><div class="field"><label>Начало</label><input type="time" value="${d.start}" data-f="start"></div><div class="field"><label>Конец</label><input type="time" value="${d.end}" data-f="end"></div></div>
      <div class="form-group"><div class="field"><input placeholder="Комментарий (необязательно)" value="${esc(d.note || '')}" data-f="note"></div></div>`
    };
  },
  move(e) {
    const d = e.draft, l = L(d.lid), g = G(l.groupId);
    return {
      title: 'Перенос занятия', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveMove">Перенести</button>`,
      body: `<div class="note-line">${esc(g.name)} · ${esc(fmtLong(l.date))}, ${l.start}–${l.end}</div>
      <div class="fg-title">Новое время</div><div class="form-group"><div class="field"><label>Дата</label><input type="date" value="${d.date}" data-f="date"></div><div class="field"><label>Начало</label><input type="time" value="${d.start}" data-f="start"></div><div class="field"><label>Конец</label><input type="time" value="${d.end}" data-f="end"></div></div>
      <div class="form-group"><div class="field"><input placeholder="Причина переноса" value="${esc(d.reason || '')}" data-f="reason"></div></div>
      <p class="hint">Старое занятие останется в истории с пометкой «перенесено», отметки посещаемости переедут на новую дату.</p>`
    };
  },
  student(e) {
    const s = ST(e.id); if (!s) return { title: '', body: '' };
    const a = ageOf(s.birth), [f, t] = ayRange(ui.year);
    let b = `<div class="profile">${avatar(s, 'lg')}<h2>${esc(fio(s))}</h2><p>${[a != null ? `${a} ${plural(a, 'год', 'года', 'лет')}` : '', s.grade ? s.grade + ' класс' : '', s.school].filter(Boolean).map(esc).join(' · ') || '&nbsp;'}</p>
      <div class="lc-tags" style="justify-content:center">${s.groupIds.map(id => G(id)).filter(Boolean).map(g => `<span class="badge" style="background:${g.color}22;color:${g.color}">${esc(g.name)}</span>`).join('')}${s.archived ? '<span class="badge bad">Отчислен</span>' : ''}</div></div>`;
    const ps = (s.parents || []).filter(p => p.name || p.phone);
    const p0 = ps.find(p => p.phone);
    b += `<div class="quick">${p0 ? `<a href="tel:${phoneHref(p0.phone)}">${ic('phone')}Позвонить</a><a href="sms:${phoneHref(p0.phone)}">${ic('msg')}Сообщение</a>` : ''}<button data-a="editStudent" data-id="${s.id}">${ic('edit')}Изменить</button></div>`;
    for (const gid of s.groupIds) {
      const g = G(gid); if (!g) continue; const r = stStats(s.id, gid, f, t);
      b += `<div class="fg-title" style="color:${g.color}">${esc(g.name)}</div><div class="form-group"><div class="stat-row"><div><b class="${pcCls(r.att)}">${pct(r.att)}</b><small>посещ.</small></div><div><b>${r.N}</b><small>Н</small></div><div><b>${r.B}</b><small>Б</small></div><div><b class="${pcCls(r.hw)}">${pct(r.hw)}</b><small>ДЗ${r.avg ? ' · ⌀' + r.avg.toFixed(1) : ''}</small></div></div></div>`;
    }
    // пропуски
    const abs = [];
    for (const gid of s.groupIds) for (const l of lessonsOf(gid, f, t)) { const m = S.att[l.id]?.[s.id]; if (m?.c && !ATT[m.c].present) abs.push([l, m]); }
    abs.sort((x, y) => y[0].date.localeCompare(x[0].date));
    if (abs.length) b += `<div class="fg-title">Пропуски</div><div class="form-group">${abs.slice(0, 12).map(([l, m]) => `<button class="kv" style="width:100%" data-a="openLesson" data-id="${l.id}"><span><span class="cell ${m.c}" style="display:inline-grid;width:26px;height:24px;font-size:13px;margin-right:8px;vertical-align:middle">${ATT[m.c].l}</span>${esc(fmtShort(l.date))}${G(l.groupId) && s.groupIds.length > 1 ? ' · ' + esc(G(l.groupId).short) : ''}</span><b class="small" style="font-weight:500;color:var(--ink-2)">${esc(m.n || ATT[m.c].d)}</b></button>`).join('')}</div>`;
    const cs = contestStats(s.id);
    if (cs.n) b += `<div class="fg-title">Конкурсы · ${cs.pts} балл.</div><div class="form-group">${cs.list.sort((x, y) => y.c.date.localeCompare(x.c.date)).map(({ c, p }) => `<button class="kv" style="width:100%;text-align:left" data-a="editContest" data-id="${c.id}"><span>${RESULTS[p.res]?.m || ''} ${esc(c.title)}<br><small class="faint">${esc(fmtNum(c.date))}${p.work ? ' · ' + esc(p.work) : ''}</small></span><b>${esc(RESULTS[p.res]?.t)}</b></button>`).join('')}</div>`;
    b += `<div class="fg-title">Родители</div><div class="form-group">${ps.length ? ps.map(p => `<div class="kv"><span>${esc(p.rel || 'Родитель')}</span><b>${esc(p.name || '—')}${p.phone ? `<br><a href="tel:${phoneHref(p.phone)}">${esc(p.phone)}</a>` : ''}</b></div>`).join('') : '<div class="kv"><span>Контакты не заполнены</span></div>'}</div>`;
    b += `<div class="fg-title">Данные</div><div class="form-group">${[['Дата рождения', s.birth ? fmtNum(s.birth) : ''], ['Школа', s.school], ['Класс', s.grade], ['Год обучения в ДАХШ', s.studyYear], ['Программа', s.program]].filter(x => x[1]).map(([k, v]) => `<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`).join('') || '<div class="kv"><span>Не заполнено</span></div>'}</div>`;
    if (s.notes) b += `<div class="fg-title">Заметки</div><div class="form-group"><div class="kv"><span style="color:var(--ink);white-space:pre-wrap">${esc(s.notes)}</span></div></div>`;
    return { title: short(s), body: b, right: `<button class="sh-btn" data-a="editStudent" data-id="${s.id}">Изм.</button>` };
  },
  studentEdit(e) {
    const d = e.draft;
    const f = (k, l, ph = '', type = 'text') => `<div class="field"><label>${l}</label><input type="${type}" value="${esc(d[k] || '')}" placeholder="${ph}" data-f="${k}" ${type === 'tel' ? 'inputmode="tel"' : ''}></div>`;
    let b = `<div class="fg-title">Ученик</div><div class="form-group">${f('last', 'Фамилия', 'Обязательно')}${f('first', 'Имя', 'Обязательно')}${f('middle', 'Отчество')}${f('birth', 'Дата рожд.', '', 'date')}</div>
    <div class="fg-title">Учёба</div><div class="form-group">${f('school', 'Школа', '№ школы / гимназии')}${f('grade', 'Класс', 'например, 5 «Б»')}${f('studyYear', 'Год в ДАХШ', '1, 2, 3…')}</div>
    <div class="fg-title">Группы</div><div class="form-group">${activeGroups().map(g => `<button class="check-row ${d.groupIds.includes(g.id) ? 'on' : ''}" data-a="dToggleGroup" data-v="${g.id}"><span class="cbox">${ic('check')}</span><span style="flex:1">${esc(g.name)}</span><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${g.color}"></span></button>`).join('')}</div>`;
    d.parents.forEach((p, i) => {
      b += `<div class="fg-title">Контакт ${i + 1}${i ? ` <button style="float:right;color:var(--bad);font-size:13px;text-transform:none" data-a="dDelParent" data-i="${i}">Удалить</button>` : ''}</div><div class="form-group">
      <div class="field"><label>Кем приходится</label><select data-f="parents.${i}.rel">${['мама', 'папа', 'бабушка', 'дедушка', 'опекун', 'другое'].map(o => `<option ${p.rel === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
      <div class="field"><label>ФИО</label><input value="${esc(p.name || '')}" placeholder="Фамилия Имя Отчество" data-f="parents.${i}.name"></div>
      <div class="field"><label>Телефон</label><input type="tel" inputmode="tel" value="${esc(p.phone || '')}" placeholder="+7 (9__) ___-__-__" data-f="parents.${i}.phone"></div></div>`;
    });
    if (d.parents.length < 3) b += `<button class="btn btn-soft btn-sm" data-a="dAddParent">${ic('plus')} Ещё контакт</button>`;
    b += `<div class="fg-title">Заметки</div><div class="form-group"><div class="field"><textarea placeholder="Особенности, договорённости, интересы…" data-f="notes">${esc(d.notes || '')}</textarea></div></div>`;
    if (d.id) b += `<div class="form-group"><div class="field"><label style="width:auto;flex:1">Отчислен / не занимается</label><span class="toggle"><input type="checkbox" ${d.archived ? 'checked' : ''} data-f="archived"><span></span></span></div></div>
      <button class="btn btn-danger btn-block" data-a="deleteStudent" data-id="${d.id}">${ic('trash')} Удалить ученика</button>`;
    return { title: d.id ? 'Редактирование' : 'Новый ученик', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveStudent">Готово</button>`, body: b };
  },
  bulk(e) {
    const d = e.draft;
    return {
      title: 'Добавить списком', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveBulk">Добавить</button>`,
      body: `<div class="fg-title">Группа</div><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${activeGroups().map(g => `<button class="chip chip-sm ${d.groupId === g.id ? 'on' : ''}" style="--c:${g.color}" data-a="dGroup" data-v="${g.id}"><span class="dot" style="background:${g.color}"></span>${esc(g.short || g.name)}</button>`).join('')}</div>
      <div class="fg-title">Ученики — по одному в строке</div><div class="form-group"><div class="field"><textarea rows="10" placeholder="Иванова Мария Петровна&#10;Петров Иван" data-f="text" style="min-height:220px">${esc(d.text || '')}</textarea></div></div>
      <p class="hint">Формат: Фамилия Имя Отчество. Если ученик с таким ФИО уже есть, он просто добавится в группу.</p>`
    };
  },
  hwEdit(e) {
    const d = e.draft;
    return {
      title: d.id ? 'Домашняя работа' : 'Новое задание', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveHw">Готово</button>`,
      body: `<div class="fg-title">Группа</div><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${activeGroups().map(g => `<button class="chip chip-sm ${d.groupId === g.id ? 'on' : ''}" style="--c:${g.color}" data-a="dGroup" data-v="${g.id}"><span class="dot" style="background:${g.color}"></span>${esc(g.short || g.name)}</button>`).join('')}</div>
      <div class="fg-title">Задание</div><div class="form-group"><div class="field"><input placeholder="Название (например, «Натюрморт из 3 предметов»)" value="${esc(d.title || '')}" data-f="title"></div><div class="field"><textarea placeholder="Описание, материалы, формат" data-f="desc" style="min-height:70px">${esc(d.desc || '')}</textarea></div></div>
      <div class="form-group"><div class="field"><label>Задано</label><input type="date" value="${d.date}" data-f="date"></div><div class="field"><label>Сдать до</label><input type="date" value="${d.due || ''}" data-f="due"></div></div>
      ${d.id ? `<button class="btn btn-danger btn-block" data-a="deleteHw" data-id="${d.id}">${ic('trash')} Удалить задание</button>` : ''}`
    };
  },
  groupEdit(e) {
    const d = e.draft;
    return {
      title: d.isNew ? 'Новая группа' : 'Группа', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveGroup">Готово</button>`,
      body: `<div class="fg-title">Название</div><div class="form-group"><div class="field"><label>Название</label><input value="${esc(d.name)}" data-f="name" placeholder="Скульптура · Батайск"></div><div class="field"><label>Кратко</label><input value="${esc(d.short || '')}" data-f="short" placeholder="для кнопок"></div><div class="field"><label>Программа</label><input value="${esc(d.full || '')}" data-f="full"></div><div class="field"><label>Возраст</label><input value="${esc(d.ages || '')}" data-f="ages" placeholder="7–10 лет"></div><div class="field"><label>Адрес</label><input value="${esc(d.place || '')}" data-f="place"></div></div>
      <div class="fg-title">Цвет</div><div class="form-group"><div class="colors">${PALETTE.map(c => `<button class="${d.color === c ? 'on' : ''}" style="background:${c}" data-a="dSet" data-f="color" data-v="${c}"></button>`).join('')}</div></div>
      <div class="fg-title">Расписание на неделю</div><div class="form-group">${d.schedule.map((sl, i) => `<div class="slot"><select data-f="schedule.${i}.wd" data-num="1">${WD_ORDER.map(w => `<option value="${w}" ${sl.wd === w ? 'selected' : ''}>${WD_FULL[w]}</option>`).join('')}</select><input type="time" value="${sl.start}" data-f="schedule.${i}.start"><input type="time" value="${sl.end}" data-f="schedule.${i}.end"><button class="icon-btn" style="color:var(--bad);width:36px" data-a="dDelSlot" data-i="${i}">${ic('x')}</button></div>`).join('') || '<div class="kv"><span>Нет постоянных занятий</span></div>'}</div>
      <button class="btn btn-soft btn-sm" data-a="dAddSlot">${ic('plus')} Добавить день</button>
      <div class="fg-title" style="margin-top:20px">Применить изменения расписания</div><div class="form-group"><div class="field"><label>Начиная с</label><input type="date" value="${d.from}" data-f="from"></div></div>
      <p class="hint">Будущие занятия без отметок будут пересозданы по новому расписанию. Прошедшие и отмеченные занятия не изменятся.</p>
      ${d.isNew ? '' : `<div class="form-group"><div class="field"><label style="width:auto;flex:1">Группа в архиве</label><span class="toggle"><input type="checkbox" ${d.archived ? 'checked' : ''} data-f="archived"><span></span></span></div></div>`}`
    };
  },
  contestEdit(e) {
    const d = e.draft;
    const inIds = new Set(d.parts.map(p => p.sid));
    let b = `<div class="fg-title">Конкурс</div><div class="form-group"><div class="field"><input placeholder="Название конкурса" value="${esc(d.title)}" data-f="title"></div><div class="field"><label>Дата</label><input type="date" value="${d.date}" data-f="date"></div>
      <div class="field"><label>Уровень</label><select data-f="level">${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${d.level === k ? 'selected' : ''}>${v.t}</option>`).join('')}</select></div><div class="field"><label>Организатор</label><input value="${esc(d.org || '')}" data-f="org" placeholder="необязательно"></div><div class="field"><label>Номинация</label><input value="${esc(d.nom || '')}" data-f="nom" placeholder="необязательно"></div></div>`;
    b += `<div class="fg-title">Участники · ${d.parts.length}</div><div class="form-group">${d.parts.length ? d.parts.map((p, i) => { const s = ST(p.sid); return s ? `<div class="part-row"><div class="part-top">${avatar(s)}<b>${esc(short(s))}</b><button class="icon-btn" style="color:var(--bad);width:34px;height:34px" data-a="dDelPart" data-i="${i}">${ic('x')}</button></div><div class="pr-fields"><select data-f="parts.${i}.res">${Object.entries(RESULTS).map(([k, v]) => `<option value="${k}" ${p.res === k ? 'selected' : ''}>${v.m} ${v.t}</option>`).join('')}</select><input placeholder="Название работы" value="${esc(p.work || '')}" data-f="parts.${i}.work"></div></div>` : ''; }).join('') : '<div class="kv"><span>Добавьте участников ниже</span></div>'}</div>`;
    b += `<div class="fg-title">Добавить участника</div><label class="search" style="background:var(--field);border:1px solid var(--field-stroke)">${ic('search')}<input type="search" placeholder="Поиск" data-filter="#pickList"></label>
      <div class="form-group pick-list" id="pickList">${S.students.filter(s => !s.archived && !inIds.has(s.id)).sort(byName).map(s => `<button class="check-row" data-a="dAddPart" data-v="${s.id}">${avatar(s)}<span style="flex:1;text-align:left">${esc(fio(s))}<br><small class="faint">${esc(s.groupIds.map(id => G(id)?.short).filter(Boolean).join(', '))}</small></span><span style="color:var(--accent)">${ic('plus')}</span></button>`).join('')}</div>`;
    if (d.id) b += `<button class="btn btn-danger btn-block" data-a="deleteContest" data-id="${d.id}">${ic('trash')} Удалить конкурс</button>`;
    return { title: d.id ? 'Конкурс' : 'Новый конкурс', cancel: 'Отмена', right: `<button class="sh-btn strong" data-a="saveContest">Готово</button>`, body: b };
  },
};

/* ================= поповер ================= */
function closePop(silent) { pop = null; if (!silent) renderPop(); else $('#pop').innerHTML = ''; }
function renderPop() {
  const el = $('#pop');
  if (!pop) { el.innerHTML = ''; return; }
  const s = ST(pop.sid);
  let h;
  if (pop.type === 'att') {
    const l = L(pop.lid); const m = S.att[l.id]?.[s.id] || {};
    h = `<div class="pop-h"><span>${esc(short(s))}</span><span>${esc(fmtShort(l.date))}</span></div>
    <div class="pop-codes">${ATT_ORDER.map(c => `<button class="${c} ${m.c === c ? 'on' : ''}" data-a="popMark" data-c="${c}"><b>${ATT[c].l}</b><small>${ATT[c].t}</small></button>`).join('')}</div>
    <input class="input" placeholder="Заметка: причина, справка…" value="${esc(m.n || '')}" data-on="popNote" enterkeyhint="done">
    <div class="pop-foot"><button class="clr" data-a="popMark" data-c="">Очистить</button><button data-a="closePop">Готово</button></div>`;
  } else {
    const hw = H(pop.hid); const m = S.hwm[hw.id]?.[s.id] || {};
    h = `<div class="pop-h"><span>${esc(short(s))}</span><span>${esc(hw.title.slice(0, 22))}</span></div>
    <div class="pop-codes" style="grid-template-columns:repeat(4,1fr)">${HW_ORDER.map(c => `<button class="${c} ${m.s === c ? 'on' : ''}" data-a="popHw" data-c="${c}"><b>${HWS[c].l}</b><small>${HWS[c].t}</small></button>`).join('')}</div>
    <div class="pop-grades">${[2, 3, 4, 5].map(g => `<button class="${m.g === g ? 'on' : ''}" data-a="popGrade" data-g="${g}">${g}</button>`).join('')}</div>
    <input class="input" placeholder="Комментарий к работе" value="${esc(m.n || '')}" data-on="popNote" enterkeyhint="done">
    <div class="pop-foot"><button class="clr" data-a="popHw" data-c="">Очистить</button><button data-a="closePop">Готово</button></div>`;
  }
  el.innerHTML = `<div class="pscrim" data-a="closePop"></div><div class="popover">${h}</div>`;
  const p = el.querySelector('.popover');
  const anchor = document.querySelector(`#layer .sw:last-child [data-cell="${pop.key}"]`) || document.querySelector(`#view [data-cell="${pop.key}"]`);
  const r = anchor ? anchor.getBoundingClientRect() : pop.rect;
  if (anchor) pop.rect = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
  const W = p.offsetWidth, Hh = p.offsetHeight, vw = innerWidth, vh = innerHeight;
  let left = Math.min(Math.max(10, r.left + r.width / 2 - W / 2), vw - W - 10);
  let top = r.bottom + 8; if (top + Hh > vh - 90) top = Math.max(10, r.top - Hh - 8);
  p.style.left = left + 'px'; p.style.top = top + 'px';
}

/* ================= действия ================= */
function setAtt(lid, sid, c) {
  S.att[lid] = S.att[lid] || {};
  const m = S.att[lid][sid] || {};
  if (!c) { delete m.c; } else m.c = c;
  if (!m.c && !m.n) delete S.att[lid][sid]; else S.att[lid][sid] = m;
  save();
}
function setHwm(hid, sid, patch) {
  S.hwm[hid] = S.hwm[hid] || {};
  const m = Object.assign(S.hwm[hid][sid] || {}, patch);
  Object.keys(m).forEach(k => { if (m[k] === '' || m[k] == null) delete m[k]; });
  if (Object.keys(m).length) S.hwm[hid][sid] = m; else delete S.hwm[hid][sid];
  save();
}
function topDraft() { return stack[stack.length - 1]?.draft; }
function setPath(o, path, v) { const ks = path.split('.'); let t = o; for (let i = 0; i < ks.length - 1; i++) t = t[ks[i]]; t[ks[ks.length - 1]] = v; }
function haptic() { if (navigator.vibrate) navigator.vibrate(8); }

const A = {
  tab(d) { if (ui.tab === d.tab && d.tab === 'more') ui.more = null; ui.tab = d.tab; closePop(true); refresh(); scrollTo({ top: 0 }); },
  more(d) { ui.tab = 'more'; ui.more = d.v || null; refresh(); scrollTo({ top: 0 }); },
  closeSheet() { const e = stack[stack.length - 1]; if (e?.type === 'confirm') e.res(false); closeSheet(); refresh(); },
  confirmYes() { const e = stack.pop(); renderSheets(); e.res(true); },
  confirmNo() { const e = stack.pop(); renderSheets(); e.res(false); },
  closePop() { closePop(); refresh(); },
  // Сегодня
  pickDay(d) { ui.day = d.d; refresh(); },
  shiftDay(d) { ui.day = addD(ui.day, +d.n); refresh(); },
  shiftMonth(d) { const x = P(ui.day); ui.day = iso(new Date(x.getFullYear(), x.getMonth() + +d.n, 1)); refresh(); },
  toggleMonth() { ui.monthView = !ui.monthView; refresh(); },
  // журнал
  jGroup(d) { ui.jg = d.v; refresh(); },
  jMonth(d) { ui.jm = d.v; refresh(); },
  jMode(d) { ui.jmode = d.v; refresh(); },
  cell(d, el) { pop = { type: 'att', lid: d.l, sid: d.s, key: `${d.l}|${d.s}` }; renderPop(); },
  hcell(d) { pop = { type: 'hw', hid: d.h, sid: d.s, key: `${d.h}|${d.s}` }; renderPop(); },
  popMark(d) { setAtt(pop.lid, pop.sid, d.c); haptic(); const keep = d.c && d.c !== 'P' && d.c !== 'O'; if (!keep) pop = null; refresh(); },
  popHw(d) { setHwm(pop.hid, pop.sid, { s: d.c }); if (!d.c) setHwm(pop.hid, pop.sid, { g: '', n: '' }); haptic(); refresh(); },
  popGrade(d) { const m = S.hwm[pop.hid]?.[pop.sid]; setHwm(pop.hid, pop.sid, { g: m?.g === +d.g ? '' : +d.g, s: m?.s || 'done' }); refresh(); },
  popNote(d, el) {
    if (!pop) return;
    if (pop.type === 'att') { S.att[pop.lid] = S.att[pop.lid] || {}; const m = S.att[pop.lid][pop.sid] || {}; m.n = el.value.trim(); if (!m.n) delete m.n; if (m.c || m.n) S.att[pop.lid][pop.sid] = m; else delete S.att[pop.lid][pop.sid]; save(); }
    else setHwm(pop.hid, pop.sid, { n: el.value.trim() });
  },
  // занятие
  openLesson(d) { closePop(true); const i = stack.findIndex(e => e.type === 'lesson'); if (i >= 0) { stack[i].id = d.id; stack.length = i + 1; renderSheets(); return; } openSheet({ type: 'lesson', id: d.id }); },
  lMode(d) { stack[stack.length - 1].mode = d.v; refresh(); },
  lHw(d) { stack[stack.length - 1].hid = d.v; refresh(); },
  mark(d) { const cur = S.att[d.l]?.[d.s]?.c; setAtt(d.l, d.s, cur === d.c ? '' : d.c); haptic(); refresh(); },
  hmark(d) { const cur = S.hwm[d.h]?.[d.s]?.s; setHwm(d.h, d.s, { s: cur === d.c ? '' : d.c }); haptic(); refresh(); },
  allPresent(d) { const l = L(d.id); membersOf(l.groupId).forEach(s => { if (!S.att[l.id]?.[s.id]?.c) setAtt(l.id, s.id, 'P'); }); haptic(); refresh(); },
  async clearMarks(d) { if (await confirmBox({ title: 'Сбросить отметки?', text: 'Все отметки посещаемости этого занятия будут удалены.', ok: 'Сбросить', danger: true })) { delete S.att[d.id]; save(); } refresh(); },
  lessonTopic(d, el) { const l = L(d.id); l.topic = el.value.trim(); save(); },
  lessonNote(d, el) { const l = L(d.id); l.memo = el.value.trim(); save(); },
  moveLesson(d) { const l = L(d.id); openSheet({ type: 'move', draft: { lid: l.id, date: l.date, start: l.start, end: l.end, reason: '' } }); },
  saveMove() {
    const d = topDraft(), l = L(d.lid);
    if (!d.date || !d.start || !d.end) return toast('Укажите дату и время');
    if (l.kind === 'moved' || l.kind !== 'regular') { l.date = d.date; l.start = d.start; l.end = d.end; if (d.reason) l.note = d.reason; }
    else {
      const n = { id: 'm_' + uid(), groupId: l.groupId, date: d.date, start: d.start, end: d.end, kind: 'moved', status: 'planned', movedFrom: l.id, note: d.reason };
      S.lessons.push(n); l.status = 'moved'; l.movedTo = n.id; l.reason = d.reason;
      if (S.att[l.id]) { S.att[n.id] = S.att[l.id]; delete S.att[l.id]; }
      S.hw.forEach(h => { if (h.lessonId === l.id) h.lessonId = n.id; });
      stack.pop(); const le = stack[stack.length - 1]; if (le?.type === 'lesson') le.id = n.id; save(); toast('Занятие перенесено'); refresh(); return;
    }
    stack.pop(); save(); toast('Время изменено'); refresh();
  },
  async cancelLesson(d) {
    const l = L(d.id);
    if (!await confirmBox({ title: 'Отменить занятие?', text: `${esc(G(l.groupId).name)}, ${esc(fmtLong(l.date))}. Оно останется в истории с пометкой «отменено» и не будет учитываться в статистике. Потом можно назначить отработку.`, ok: 'Отменить занятие', danger: true })) return refresh();
    l.status = 'cancelled'; save(); toast('Занятие отменено'); refresh();
  },
  restoreLesson(d) {
    const l = L(d.id);
    if (l.status === 'moved') { const n = L(l.movedTo); if (n) { if (S.att[n.id]) { S.att[l.id] = S.att[n.id]; delete S.att[n.id]; } S.hw.forEach(h => { if (h.lessonId === n.id) h.lessonId = l.id; }); S.lessons = S.lessons.filter(x => x.id !== n.id); } delete l.movedTo; }
    l.status = 'planned'; delete l.reason; save(); toast('Занятие восстановлено'); refresh();
  },
  async deleteLesson(d) {
    const l = L(d.id);
    if (!await confirmBox({ title: 'Удалить занятие?', text: 'Отметки посещаемости этого занятия тоже будут удалены.', ok: 'Удалить', danger: true })) return refresh();
    if (l.movedFrom) { const o = L(l.movedFrom); if (o) { o.status = 'cancelled'; o.reason = o.reason || 'перенос удалён'; delete o.movedTo; } }
    S.lessons = S.lessons.filter(x => x.id !== l.id); delete S.att[l.id];
    stack = stack.filter(e => !(e.type === 'lesson' && e.id === l.id)); save(); refresh();
  },
  addLesson(d) {
    const gid = d.g || (ui.tab === 'journal' ? ui.jg : null) || activeGroups()[0]?.id; const g = G(gid);
    const sl = g?.schedule?.[0];
    let date = ui.tab === 'today' ? ui.day : today();
    openSheet({ type: 'addLesson', draft: { kind: d.k || 'makeup', groupId: gid, date, start: sl?.start || '10:00', end: sl?.end || '12:00', note: '', makeupFor: d.for || null } });
  },
  dGroup(d) { const dr = topDraft(); dr.groupId = d.v; const sl = G(d.v)?.schedule?.[0]; if (sl && 'start' in dr && stack[stack.length - 1].type === 'addLesson') { dr.start = sl.start; dr.end = sl.end; } renderSheets(); },
  dSet(d) { topDraft()[d.f] = d.v; renderSheets(); },
  saveLesson() {
    const d = topDraft();
    if (!d.groupId || !d.date || !d.start) return toast('Заполните группу, дату и время');
    const l = { id: 'x_' + uid(), groupId: d.groupId, date: d.date, start: d.start, end: d.end || d.start, kind: d.kind === 'regular' ? 'single' : d.kind, status: 'planned', note: d.note };
    if (d.makeupFor) l.makeupFor = d.makeupFor;
    S.lessons.push(l); stack.pop(); save(); ui.day = d.date; toast('Занятие добавлено'); refresh();
  },
  // ученики
  sGroup(d) { ui.sg = d.v; refresh(); },
  studentSearch(d, el) { ui.sq = el.value; $('#slist').innerHTML = studentList(); },
  openStudent(d) { closePop(true); openSheet({ type: 'student', id: d.id }); },
  newStudent(d) { const g = d.g || (ui.tab === 'students' && ui.sg !== 'all' && ui.sg !== 'arch' ? ui.sg : ui.tab === 'journal' ? ui.jg : null); openSheet({ type: 'studentEdit', draft: { last: '', first: '', middle: '', birth: '', school: '', grade: '', studyYear: '', program: '', groupIds: g ? [g] : [], parents: [{ rel: 'мама', name: '', phone: '' }], notes: '', archived: false } }); },
  editStudent(d) { const s = ST(d.id); const dr = clone(s); if (!dr.parents?.length) dr.parents = [{ rel: 'мама', name: '', phone: '' }]; openSheet({ type: 'studentEdit', draft: dr }); },
  dToggleGroup(d) { const dr = topDraft(); dr.groupIds = dr.groupIds.includes(d.v) ? dr.groupIds.filter(x => x !== d.v) : [...dr.groupIds, d.v]; renderSheets(); },
  dAddParent() { topDraft().parents.push({ rel: 'папа', name: '', phone: '' }); renderSheets(); },
  dDelParent(d) { topDraft().parents.splice(+d.i, 1); renderSheets(); },
  saveStudent() {
    const d = topDraft();
    d.last = (d.last || '').trim(); d.first = (d.first || '').trim(); d.middle = (d.middle || '').trim();
    if (!d.last) return toast('Укажите фамилию');
    d.parents = d.parents.filter(p => p.name || p.phone);
    if (d.id) { const i = S.students.findIndex(s => s.id === d.id); S.students[i] = d; }
    else { d.id = uid(); S.students.push(d); }
    stack.pop(); save(); toast('Сохранено'); refresh();
  },
  async deleteStudent(d) {
    const s = ST(d.id);
    if (!await confirmBox({ title: 'Удалить ученика?', text: `${esc(fio(s))} и все его отметки будут удалены без возможности восстановления. Если ученик просто перестал ходить — лучше отметьте «Отчислен».`, ok: 'Удалить навсегда', danger: true })) return refresh();
    S.students = S.students.filter(x => x.id !== s.id);
    Object.values(S.att).forEach(m => delete m[s.id]); Object.values(S.hwm).forEach(m => delete m[s.id]);
    S.contests.forEach(c => c.parts = (c.parts || []).filter(p => p.sid !== s.id));
    stack = stack.filter(e => !((e.type === 'student' && e.id === s.id) || e.type === 'studentEdit')); save(); refresh();
  },
  bulkAdd() { openSheet({ type: 'bulk', draft: { groupId: ui.sg !== 'all' && ui.sg !== 'arch' ? ui.sg : activeGroups()[0]?.id, text: '' } }); },
  saveBulk() {
    const d = topDraft(); if (!d.groupId) return toast('Выберите группу');
    let n = 0;
    d.text.split('\n').map(x => x.trim()).filter(Boolean).forEach(line => {
      const [last, first = '', middle = ''] = line.split(/\s+/);
      const ex = S.students.find(s => s.last.toLowerCase() === last.toLowerCase() && (s.first || '').toLowerCase() === first.toLowerCase());
      if (ex) { if (!ex.groupIds.includes(d.groupId)) ex.groupIds.push(d.groupId); }
      else S.students.push({ id: uid(), last, first, middle, birth: '', school: '', grade: '', studyYear: '', program: '', groupIds: [d.groupId], parents: [], notes: '', archived: false });
      n++;
    });
    stack.pop(); save(); toast(`Добавлено: ${n}`); refresh();
  },
  // ДЗ
  newHw(d) {
    const gid = d.g || ui.jg || activeGroups()[0]?.id; const l = d.l ? L(d.l) : null;
    const date = l ? l.date : today();
    const next = lessonsOf(gid, addD(date, 1)).find(x => x.date > date);
    openSheet({ type: 'hwEdit', draft: { groupId: gid, title: '', desc: '', date, due: next ? next.date : addD(date, 7), lessonId: l ? l.id : null } });
  },
  editHw(d) { openSheet({ type: 'hwEdit', draft: clone(H(d.id)) }); },
  saveHw() {
    const d = topDraft(); d.title = (d.title || '').trim();
    if (!d.title) return toast('Введите название задания');
    if (d.id) { const i = S.hw.findIndex(h => h.id === d.id); S.hw[i] = d; } else { d.id = uid(); S.hw.push(d); }
    stack.pop(); save(); toast('Задание сохранено'); refresh();
  },
  async deleteHw(d) {
    if (!await confirmBox({ title: 'Удалить задание?', text: 'Отметки о сдаче этого задания тоже будут удалены.', ok: 'Удалить', danger: true })) return refresh();
    S.hw = S.hw.filter(h => h.id !== d.id); delete S.hwm[d.id]; stack = stack.filter(e => e.type !== 'hwEdit'); save(); refresh();
  },
  // анализ
  aGroup(d) { ui.ag = d.v; refresh(); },
  aPeriod(d) { ui.ap = d.v; refresh(); },
  aFrom(d, el) { if (el.value) { ui.af = el.value; refresh(); } },
  aTo(d, el) { if (el.value) { ui.at = el.value; refresh(); } },
  aSort(d) { ui.asort = d.v; refresh(); },
  // конкурсы
  newContest() { openSheet({ type: 'contestEdit', draft: { title: '', date: today(), level: 'city', org: '', nom: '', parts: [] } }); },
  editContest(d) { openSheet({ type: 'contestEdit', draft: clone(S.contests.find(c => c.id === d.id)) }); },
  dAddPart(d) { topDraft().parts.push({ sid: d.v, res: 'part', work: '' }); renderSheets(); },
  dDelPart(d) { topDraft().parts.splice(+d.i, 1); renderSheets(); },
  saveContest() {
    const d = topDraft(); d.title = (d.title || '').trim();
    if (!d.title) return toast('Введите название конкурса');
    if (d.id) { const i = S.contests.findIndex(c => c.id === d.id); S.contests[i] = d; } else { d.id = uid(); S.contests.push(d); }
    stack.pop(); save(); toast('Конкурс сохранён'); refresh();
  },
  async deleteContest(d) {
    if (!await confirmBox({ title: 'Удалить конкурс?', text: 'Конкурс и результаты участников будут удалены.', ok: 'Удалить', danger: true })) return refresh();
    S.contests = S.contests.filter(c => c.id !== d.id); stack = stack.filter(e => e.type !== 'contestEdit'); save(); refresh();
  },
  // группы
  editGroup(d) {
    const g = d.id ? G(d.id) : null;
    const dr = g ? clone(g) : { id: 'g-' + uid(), name: '', short: '', full: '', ages: '', place: '', color: PALETTE[S.groups.length % PALETTE.length], schedule: [], isNew: true };
    dr.from = today() > ayRange(ui.year)[0] ? today() : ayRange(ui.year)[0];
    openSheet({ type: 'groupEdit', draft: dr });
  },
  dAddSlot() { topDraft().schedule.push({ wd: 6, start: '10:00', end: '12:00' }); renderSheets(); },
  dDelSlot(d) { topDraft().schedule.splice(+d.i, 1); renderSheets(); },
  saveGroup() {
    const d = topDraft(); d.name = (d.name || '').trim();
    if (!d.name) return toast('Введите название');
    const from = d.from || today(), isNew = d.isNew; delete d.from; delete d.isNew;
    d.schedule = d.schedule.filter(s => s.start && s.end).sort((a, b) => ((a.wd + 6) % 7) - ((b.wd + 6) % 7));
    const old = G(d.id);
    if (old) Object.assign(old, d); else S.groups.push(d);
    const g = G(d.id);
    applySchedule(g, from);
    stack.pop(); save(); toast('Группа сохранена'); refresh();
  },
  // праздники
  addHoliday() {
    const f = $('#hFrom').value, t = $('#hTo').value || f;
    if (!f) return toast('Выберите дату');
    let d = f, n = 0, removed = 0;
    while (d <= t && n < 120) {
      if (!S.holidays.includes(d)) S.holidays.push(d);
      const before = S.lessons.length;
      S.lessons = S.lessons.filter(l => !(l.date === d && l.kind === 'regular' && l.status === 'planned' && !hasMarks(l)));
      removed += before - S.lessons.length; d = addD(d, 1); n++;
    }
    save(); toast(removed ? `Убрано занятий: ${removed}` : 'Добавлено'); refresh();
  },
  delHoliday(d) {
    S.holidays = S.holidays.filter(x => x !== d.d);
    const y = ayOf(d.d); if (S.years[y]) activeGroups().forEach(g => { const before = S.lessons.length; genGroup(g, y, d.d); /* генерирует с даты — лишнее не создаётся благодаря id */ });
    save(); refresh();
  },
  // экспорт
  expToggle(d) { const e = ui.exp; e.groups = e.groups.includes(d.v) ? e.groups.filter(x => x !== d.v) : [...e.groups, d.v]; refresh(); },
  expPast(d, el) { ui.exp.past = el.checked; },
  expNotes(d, el) { ui.exp.notes = el.checked; },
  doExport() { exportXlsx(); },
  // резервная копия
  backup() {
    const blob = new Blob([JSON.stringify({ app: 'dahsh-journal', kind: 'backup', version: 1, exportedAt: new Date().toISOString(), data: S })], { type: 'application/json' });
    deliver(blob, `Журнал ДАХШ — копия ${fmtNum(today())}.json`).then(ok => { if (ok) { S.lastBackup = new Date().toISOString(); save(); refresh(); toast('Копия сохранена'); } });
  },
  importFile() { $('#file').click(); },
  async wipe() {
    if (!await confirmBox({ title: 'Удалить все данные?', text: 'Будут удалены ученики, отметки, задания и конкурсы. Это действие нельзя отменить. Сначала сохраните резервную копию!', ok: 'Удалить всё', danger: true })) return refresh();
    wiping = true; localStorage.removeItem(KEY); localStorage.removeItem('dahsh-journal-sync'); location.reload();
  },
  // настройки
  setTeacher(d, el) { S.teacher = el.value.trim(); save(); },
  setTeacherFull(d, el) { S.teacherFull = el.value.trim(); save(); },
  setYear(d, el) { ui.year = +el.value; ensureYear(ui.year); ui.jm = null; save(); refresh(); },
  setJune(d, el) {
    S.settings.juneAuto = el.checked;
    Object.keys(S.years).forEach(y => {
      y = +y;
      if (el.checked) activeGroups().forEach(g => genGroup(g, y, `${y + 1}-06-01`));
      else S.lessons = S.lessons.filter(l => !(l.kind === 'regular' && l.date >= `${y + 1}-06-01` && l.date <= `${y + 1}-06-30` && l.status === 'planned' && !hasMarks(l)));
    });
    save(); toast(el.checked ? 'Июньские занятия добавлены' : 'Июнь — свободное расписание');
  },
  checkUpdate() { if (navigator.serviceWorker?.controller) navigator.serviceWorker.getRegistration().then(r => r && r.update()).then(() => toast('Проверено')); else location.reload(); },
};

/* ================= файлы ================= */
async function deliver(blob, name) {
  try {
    const file = new File([blob], name, { type: blob.type });
    if (isIOS && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return true; }
  } catch (e) { if (e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  return true;
}
$('#file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let j; try { j = JSON.parse(await f.text()); } catch (err) { return toast('Файл не читается'); }
  if (j.app !== 'dahsh-journal') return toast('Это не файл журнала');
  if (j.kind === 'backup' && j.data?.v) {
    if (!await confirmBox({ title: 'Восстановить копию?', text: `Копия от ${esc(fmtNum((j.exportedAt || '').slice(0, 10) || today()))}: учеников — ${j.data.students.length}, занятий — ${j.data.lessons.length}. Текущие данные будут заменены.`, ok: 'Восстановить' })) return refresh();
    S = j.data; ensureYear(ayOf(today())); saveNow(); stack = []; toast('Данные восстановлены'); refresh(); return;
  }
  if (j.kind === 'students-import') {
    let add = 0, upd = 0;
    for (const s of j.students || []) {
      const ex = S.students.find(x => x.last === s.last && x.first === s.first && (x.middle || '') === (s.middle || ''));
      const gids = (s.groupIds || []).filter(id => G(id));
      if (ex) { gids.forEach(id => { if (!ex.groupIds.includes(id)) ex.groupIds.push(id); }); upd++; }
      else { S.students.push({ ...s, id: s.id || uid(), groupIds: gids }); add++; }
    }
    if (j.teacher && !S.teacher) S.teacher = j.teacher;
    if (j.teacherFull && !S.teacherFull) S.teacherFull = j.teacherFull;
    saveNow(); stack = []; toast(`Добавлено учеников: ${add}${upd ? `, обновлено: ${upd}` : ''}`); refresh(); return;
  }
  toast('Неизвестный формат файла');
});

/* ================= Excel ================= */
function exportXlsx() {
  const y = ui.year, [yf, yt] = ayRange(y), t = today(), e = ui.exp;
  const to = e.past ? (t < yt ? t : yt) : yt;
  const C = { ink: '1C1636', mute: '6B6685', head: 'EDE8FF', head2: 'F6F3FF', line: 'D9D3EE', ok: '17996A', okF: 'E3F6EE', bad: 'C62E45', badF: 'FDE3E7', sick: 'B76E00', sickF: 'FFF0D6', exc: '1F63C2', excF: 'E1EDFC', late: '0B7F89', lateF: 'DDF4F6', kind: 'E07A2E' };
  const st = {
    title: { b: 1, sz: 15, color: '3B2F7A' }, sub: { sz: 10, color: C.mute },
    th: { b: 1, sz: 10, fill: C.head, border: C.line, h: 'center', wrap: 1 }, th2: { b: 1, sz: 9, fill: C.head2, border: C.line, h: 'center', color: C.mute },
    name: { sz: 11, border: C.line, h: 'left' }, num: { sz: 10, border: C.line, h: 'center', color: C.mute },
    cell: { sz: 11, border: C.line, h: 'center' },
    P: { b: 1, sz: 11, border: C.line, h: 'center', color: C.ok }, O: { b: 1, sz: 10, border: C.line, h: 'center', color: C.late, fill: C.lateF },
    N: { b: 1, sz: 11, border: C.line, h: 'center', color: C.bad, fill: C.badF }, B: { b: 1, sz: 11, border: C.line, h: 'center', color: C.sick, fill: C.sickF }, U: { b: 1, sz: 11, border: C.line, h: 'center', color: C.exc, fill: C.excF },
    tot: { b: 1, sz: 11, border: C.line, h: 'center', fill: C.head2 }, pct: { b: 1, sz: 11, border: C.line, h: 'center', fill: C.head2, numFmt: 9 },
    foot: { b: 1, sz: 10, border: C.line, h: 'center', fill: C.head2, color: C.mute }, footL: { b: 1, sz: 10, border: C.line, h: 'right', fill: C.head2, color: C.mute },
    leg: { sz: 10, color: C.mute }, legB: { b: 1, sz: 10, color: C.ink },
  };
  const XL = { P: '+', O: 'оп', N: 'н', B: 'б', U: 'у', X: '—' };
  const teacher = S.teacherFull || S.teacher || '';
  const sheets = [], summary = [];
  for (const gid of e.groups) {
    const g = G(gid); if (!g) continue;
    const ls = lessonsOf(gid, yf, to), studs = membersOf(gid, true).filter(s => !s.archived || ls.some(l => S.att[l.id]?.[s.id]));
    const rows = [], merges = [], heights = {};
    const nL = ls.length, totC = 2 + nL, last = totC + 6;
    rows[0] = [{ v: `Журнал посещаемости · ${g.name}`, s: st.title }]; merges.push([0, 0, 0, Math.max(last, 8)]); heights[0] = 24;
    rows[1] = [{ v: [g.full, g.ages, g.place].filter(Boolean).join(' · '), s: st.sub }]; merges.push([1, 0, 1, Math.max(last, 8)]);
    rows[2] = [{ v: `${y}/${y + 1} учебный год${teacher ? ' · Преподаватель: ' + teacher : ''} · Выгружено ${fmtNum(t)}`, s: st.sub }]; merges.push([2, 0, 2, Math.max(last, 8)]);
    const r4 = [], r5 = [], r6 = [];
    r4[0] = { v: '№', s: st.th }; r4[1] = { v: 'ФИО учащегося', s: st.th }; r5[0] = { v: '', s: st.th }; r5[1] = { v: '', s: st.th }; r6[0] = { v: '', s: st.th }; r6[1] = { v: '', s: st.th };
    merges.push([3, 0, 5, 0], [3, 1, 5, 1]);
    let mStart = 2, mCur = null;
    ls.forEach((l, i) => {
      const d = P(l.date), c = 2 + i;
      if (d.getMonth() !== mCur) { if (mCur != null && c - 1 > mStart) merges.push([3, mStart, 3, c - 1]); mStart = c; mCur = d.getMonth(); r4[c] = { v: MON_NOM[d.getMonth()], s: st.th }; }
      else r4[c] = { v: '', s: st.th };
      r5[c] = { v: d.getDate(), s: st.th };
      r6[c] = { v: KINDS[l.kind].s || WD[d.getDay()], s: KINDS[l.kind].s ? { ...st.th2, color: C.kind } : st.th2 };
    });
    if (nL && 1 + nL > mStart) merges.push([3, mStart, 3, 1 + nL]);
    ['Занятий', 'Был', 'н', 'б', 'у', 'Опозд.', '% посещ.'].forEach((h, k) => { r4[totC + k] = { v: h, s: st.th }; r5[totC + k] = { v: '', s: st.th }; r6[totC + k] = { v: '', s: st.th }; merges.push([3, totC + k, 5, totC + k]); });
    rows[3] = r4; rows[4] = r5; rows[5] = r6; heights[3] = 20;
    const notes = [];
    let gPr = 0, gMk = 0, gN = 0, gB = 0, gU = 0;
    studs.forEach((s, i) => {
      const r = [{ v: i + 1, s: st.num }, { v: fio(s) + (s.archived ? ' (отчисл.)' : ''), s: st.name }];
      const cnt = { P: 0, O: 0, N: 0, B: 0, U: 0, X: 0 }; let mk = 0;
      ls.forEach((l, k) => {
        const m = S.att[l.id]?.[s.id];
        if (m?.c) { cnt[m.c]++; if (m.c !== 'X') mk++; r[2 + k] = { v: XL[m.c], s: st[m.c] }; if (m.n) notes.push([l.date, fio(s), XL[m.c], m.n]); }
        else r[2 + k] = { v: '', s: st.cell };
        if (m?.n && !m?.c) notes.push([l.date, fio(s), '', m.n]);
      });
      const pr = cnt.P + cnt.O;
      r[totC] = { v: mk, s: st.tot }; r[totC + 1] = { v: pr, s: st.tot }; r[totC + 2] = { v: cnt.N, s: { ...st.tot, color: cnt.N ? C.bad : C.ink } }; r[totC + 3] = { v: cnt.B, s: st.tot }; r[totC + 4] = { v: cnt.U, s: st.tot }; r[totC + 5] = { v: cnt.O, s: st.tot };
      r[totC + 6] = mk ? { v: Math.round(pr / mk * 1000) / 1000, s: st.pct } : { v: '—', s: st.tot };
      rows.push(r); gPr += pr; gMk += mk; gN += cnt.N; gB += cnt.B; gU += cnt.U;
    });
    // итог по занятиям
    const fr = [{ v: '', s: st.foot }, { v: 'Присутствовало', s: st.footL }];
    ls.forEach((l, k) => { const m = S.att[l.id] || {}; const any = studs.some(s => m[s.id]?.c); fr[2 + k] = { v: any ? studs.filter(s => m[s.id]?.c && ATT[m[s.id].c].present).length : '', s: st.foot }; });
    for (let k = 0; k < 7; k++) fr[totC + k] = { v: k === 6 && gMk ? Math.round(gPr / gMk * 1000) / 1000 : '', s: k === 6 ? st.pct : st.foot };
    rows.push(fr);
    rows.push([]);
    rows.push([{ v: 'Обозначения:', s: st.legB }]);
    rows.push([{ v: '«+» — присутствовал;  «н» — не был, неуважительная причина;  «б» — болел (уважительная);  «у» — другая уважительная причина;  «оп» — опоздал;  «—» — обучение ещё не начато (не учитывается).', s: st.leg }]);
    rows.push([{ v: 'Под датой: «отр» — отработка, «доп» — дополнительное занятие, «пер» — перенесённое занятие. Отменённые занятия в таблицу не входят.', s: st.leg }]);
    const cancelled = lessonsOf(gid, yf, to, true).filter(l => !isLive(l));
    if (cancelled.length) rows.push([{ v: 'Отменены / перенесены: ' + cancelled.map(l => `${fmtNum(l.date).slice(0, 5)}${l.status === 'moved' && L(l.movedTo) ? '→' + fmtNum(L(l.movedTo).date).slice(0, 5) : ' (отм.)'}${l.reason ? ' — ' + l.reason : ''}`).join('; '), s: st.leg }]);
    if (e.notes && notes.length) {
      rows.push([]); rows.push([{ v: 'Примечания к отметкам:', s: st.legB }]);
      notes.sort((a, b) => a[0].localeCompare(b[0])).forEach(n => rows.push([{ v: `${fmtNum(n[0])} — ${n[1]}${n[2] ? ' («' + n[2] + '»)' : ''}: ${n[3]}`, s: st.leg }]));
    }
    sheets.push({ name: g.short || g.name, rows, merges, heights, cols: [4.5, 34, ...ls.map(() => 4.6), 8.5, 6, 5, 5, 5, 7, 9], freeze: { r: 6, c: 2 } });
    summary.push([g, studs.filter(s => !s.archived).length, ls.length, gMk ? gPr / gMk : null, gN, gB, gU]);
  }
  if (!sheets.length) return toast('Выберите группы');
  const srows = [[{ v: 'Сводка посещаемости по группам', s: st.title }], [{ v: `${y}/${y + 1} учебный год${teacher ? ' · ' + teacher : ''} · данные по ${fmtNum(to)}`, s: st.sub }], [],
  ['Группа', 'Программа', 'Учеников', 'Занятий', 'Посещаемость', 'н', 'б', 'у'].map(h => ({ v: h, s: st.th }))];
  summary.forEach(([g, n, l, a, N, B, U]) => srows.push([{ v: g.name, s: st.name }, { v: g.full || '', s: { ...st.name, sz: 10, color: C.mute } }, { v: n, s: st.cell }, { v: l, s: st.cell }, a == null ? { v: '—', s: st.cell } : { v: Math.round(a * 1000) / 1000, s: { ...st.cell, numFmt: 9, b: 1 } }, { v: N, s: st.cell }, { v: B, s: st.cell }, { v: U, s: st.cell }]));
  const blob = XLSX.build([{ name: 'Сводка', rows: srows, merges: [[0, 0, 0, 7], [1, 0, 1, 7]], heights: { 0: 24, 3: 20 }, cols: [30, 46, 10, 10, 14, 6, 6, 6] }, ...sheets]);
  deliver(blob, `Посещаемость ${y}-${y + 1}${e.groups.length === 1 ? ' — ' + (G(e.groups[0]).short || '') : ''}.xlsx`).then(ok => ok && toast('Файл Excel готов'));
}

/* ================= события ================= */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t || !t.dataset.a) return;
  const f = A[t.dataset.a]; if (!f) return;
  if (t.tagName !== 'A') e.preventDefault();
  f(t.dataset, t, e);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f != null) { const box = t.closest('[data-draft]'); const dr = box && stack[+box.dataset.draft]?.draft; if (dr) setPath(dr, t.dataset.f, t.type === 'checkbox' ? t.checked : t.dataset.num ? +t.value : t.value); }
  if (t.dataset.filter) { const q = t.value.toLowerCase(); document.querySelectorAll(t.dataset.filter + ' > *').forEach(el => el.classList.toggle('hidden', !el.textContent.toLowerCase().includes(q))); }
  if (t.dataset.live) A[t.dataset.live]?.(t.dataset, t, e);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.f != null) { const box = t.closest('[data-draft]'); const dr = box && stack[+box.dataset.draft]?.draft; if (dr) setPath(dr, t.dataset.f, t.type === 'checkbox' ? t.checked : t.dataset.num ? +t.value : t.value); }
  if (t.dataset.on) A[t.dataset.on]?.(t.dataset, t, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('#pop input')) { e.target.blur(); A.closePop(); }
  if (e.key === 'Escape') { if (pop) A.closePop(); else if (stack.length) A.closeSheet(); }
});
window.addEventListener('resize', () => { movePill(); if (pop) renderPop(); });

/* ================= старт ================= */
$('#tabbar').innerHTML = `<span class="pill"></span>` + [['today', 'today', 'Сегодня'], ['journal', 'book', 'Журнал'], ['students', 'users', 'Ученики'], ['analytics', 'chart', 'Анализ'], ['more', 'more', 'Ещё']]
  .map(([t, i, l]) => `<button class="tab" data-a="tab" data-tab="${t}">${ic(i)}<span>${l}</span></button>`).join('');
$('#fab').innerHTML = ic('plus');
ensureYear(ayOf(today()));
// миграция: расписание Ростова (суббота 15:45–18:45)
if (!(S.migr || []).includes('rnd-sat')) {
  const g = G('g-sculpt-rnd');
  if (g && !(g.schedule || []).length) { g.schedule = [{ wd: 6, start: '15:45', end: '18:45' }]; const f = ayRange(ayOf(today()))[0]; applySchedule(g, today() > f ? today() : f); }
  S.migr = [...(S.migr || []), 'rnd-sat']; save();
}
refresh();
if (firstRun) { saveNow(); openSheet({ type: 'welcome' }); }
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Доступно обновление — перезапустите приложение'); }); });
  }).catch(() => { });
}
