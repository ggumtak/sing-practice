(function () {
'use strict';

/* ================= utilities ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  let val;
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'value') val = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'disabled' || k === 'hidden' || k === 'checked' || k === 'readOnly' || k === 'multiple') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false || kid === true) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  if (val !== undefined) el.value = val;
  return el;
}
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => ymd(new Date());
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
const isDateKey = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const fmtMD = s => { const d = parseYmd(s); const y = d.getFullYear() !== new Date().getFullYear() ? `${d.getFullYear()}년 ` : ''; return `${y}${d.getMonth() + 1}월 ${d.getDate()}일`; };
const fmtMDW = s => `${fmtMD(s)} ${WD[parseYmd(s).getDay()]}요일`;
const dowClass = s => { const w = parseYmd(s).getDay(); return w === 0 ? ' sun' : w === 6 ? ' sat' : ''; };
const fmtDur = sec => { sec = Math.max(0, Math.round(sec || 0)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };
const fmtMin = m => { m = Math.round(m || 0); return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` : `${m}분`; };
const fmtSec = s => `${(+s).toFixed(1)}초`;
const fmtMB = b => b >= 1073741824 ? (b / 1073741824).toFixed(1) + 'GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round((b || 0) / 1024)) + 'KB';
const fmtHM = ts => { const d = new Date(ts); const hh = d.getHours(); return `${hh < 12 ? '오전' : '오후'} ${hh % 12 || 12}:${pad(d.getMinutes())}`; };
const fmtClock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return hh ? `${hh}:${pad(mm)}:${pad(ss)}` : `${mm}:${pad(ss)}`; };
const normKey = t => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
/* 을/를 after a word: 긁힘을, 쉰 소리를 */
const eulReul = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '을' : '를'; };
const uid = p => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const clampInt = (v, lo, hi, d) => { v = parseInt(v, 10); return isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); };
/* 'Remove animations' on the phone turns smooth scrolling off too */
const smooth = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
function debounce(fn, ms) { let t = 0; const f = () => { clearTimeout(t); t = setTimeout(fn, ms); }; f.flush = () => { if (t) { clearTimeout(t); t = 0; fn(); } }; return f; }
const vibrate = p => { if (S.settings && S.settings.haptic === false) return; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* not supported */ } };
const haptic = vibrate;
function lsGet(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

const IC = {
  diary: '<rect x="5" y="3" width="15" height="18" rx="2.5"/><path d="M8 3v18M3 7h4M3 12h4M3 17h4M13 14V8l4-1v6"/><path d="M13 14c0 2-3 2-3 .5s3-1.5 3-.5M17 13c0 2-3 2-3 .5s3-1.5 3-.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
  heart: '<path d="M20 5.5a5 5 0 00-8 1 5 5 0 00-8-1c-3 4 1 8 8 14 7-6 11-10 8-14z"/>',
  water: '<path d="M12 3C10 7 5 11 5 15a7 7 0 0014 0c0-4-5-8-7-12zM9 15a3 3 0 003 3"/>',
  shield: '<path d="M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6zM12 8v5M12 16h.01"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>',
  upload: '<path d="M12 15V4.5M7.5 9L12 4.5 16.5 9M5 15v4.5h14V15"/>',
  play: '<path d="M8.5 5.8v12.4a.6.6 0 00.9.5l9.8-6.2a.6.6 0 000-1l-9.8-6.2a.6.6 0 00-.9.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="7" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/>',
  star: '<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4.1-3.9 5.6-.7z"/>',
  more: '<circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  pin: '<path d="M9.5 4h5l-.8 5.2 2.8 2.8V14h-9v-2l2.8-2.8z"/><path d="M12 14v6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 3h4M18.3 6.7l1.4-1.4"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
  mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 10l4 4M20 10l-4 4"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  down: '<path d="M12 4.5V15M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0014 4.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  dn: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  flag: '<path d="M6 21V4.5M6 5h10.5l-2 3.8 2 3.7H6"/>',
  back5: '<path d="M4.5 12a7.5 7.5 0 107.5-7.5H8.5"/><path d="M10.5 2l-2.5 2.5L10.5 7"/>',
  fwd5: '<path d="M19.5 12A7.5 7.5 0 1112 4.5h3.5"/><path d="M13.5 2l2.5 2.5L13.5 7"/>',
  repeat: '<path d="M4.5 11V9a3 3 0 013-3h11M15.5 3l3 3-3 3M19.5 13v2a3 3 0 01-3 3h-11M8.5 21l-3-3 3-3"/>',
  share: '<circle cx="17.5" cy="5.5" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.7 10.8l6.6-4M8.7 13.2l6.6 4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2H4.5z"/><path d="M10 20.5a2 2 0 004 0"/>',
  vibe: '<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 8.5v7M19.5 8.5v7"/>',
  save: '<path d="M5 4.5h11l3 3v12H5z"/><path d="M8.5 4.5v5h6v-5M8.5 19.5v-5h7v5"/>',
  expand: '<path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5l-6 6M4.5 19.5l6-6"/>',
  send: '<path d="M20.5 3.5L10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4z"/>',
  chevd: '<path d="M6 9l6 6 6-6"/>',
  chevu: '<path d="M6 15l6-6 6 6"/>',
  undo: '<path d="M9 7.5L4.5 12 9 16.5"/><path d="M4.5 12h10a5 5 0 010 10h-2"/>',
  book: '<path d="M5 5.5a2 2 0 012-2h12v14H7a2 2 0 00-2 2z"/><path d="M5 19.5a2 2 0 002 2h12v-4"/><path d="M9 8h6"/>',
  video: '<rect x="3" y="5.5" width="18" height="13" rx="3.5"/><path d="M10.3 9.3v5.4l4.6-2.7z" fill="currentColor" stroke="none"/>',
  lyrics: '<path d="M4.5 6h15M4.5 10.5h15M4.5 15h7.5"/><path d="M17.5 13.5v6"/><circle cx="16" cy="19.5" r="1.6"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  piano: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M8 19.5v-5M12 19.5v-5M16 19.5v-5"/><path d="M6.5 4.5v10h3v-10M14.5 4.5v10h3v-10" fill="currentColor" stroke="none"/>'
};
function icon(name, size = 22) {
  const s = document.createElement('span');
  s.className = 'ic';
  s.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name]}</svg>`;
  return s;
}
const MARKS = {
  good: '<path d="M12.3 4.6c4.3.1 7.4 3.2 7.2 7.3-.2 4.2-3.7 7.3-7.9 7.1-4-.2-6.9-3.4-6.7-7.4.2-3.3 2.4-5.8 5.6-6.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
  bad: '<path d="M12 4.8l7.6 13.4H4.6L11.2 6.3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
  fb: '<path d="M5 6.2h14v9.4h-7.6L7.4 19v-3.4H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 10.9h.01M12 10.9h.01M15 10.9h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
};
function mark(kind) { return h('span', { class: 'mk mk-' + kind, 'aria-hidden': 'true', html: `<svg width="20" height="20" viewBox="0 0 24 24">${MARKS[kind]}</svg>` }); }
const NOTE_SVG = '<svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true"><ellipse cx="9" cy="23" rx="6.2" ry="4.5" transform="rotate(-20 9 23)" fill="currentColor"/><path d="M14.6 22.2V4.5c3.6 1.5 7.2 3.8 7.6 8.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>';
function rateDots(n) { const s = h('span', { class: 'rate-dots', 'aria-label': `만족도 ${n}점` }); for (let i = 1; i <= 5; i++) s.append(h('span', { class: i <= n ? '' : 'off', html: '<svg width="10" height="12" viewBox="0 0 26 30" aria-hidden="true"><ellipse cx="9" cy="23" rx="6.2" ry="4.5" transform="rotate(-20 9 23)" fill="currentColor"/><path d="M14.6 22.2V4.5c3.6 1.5 7.2 3.8 7.6 8.6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>' })); return s; }
const CUP_SVG = '<svg width="18" height="24" viewBox="0 0 18 24" aria-hidden="true"><path class="w" d="M4.1 10.5h9.8l-.95 9.6a1.5 1.5 0 01-1.5 1.35H6.55a1.5 1.5 0 01-1.5-1.35z"/><path d="M2.5 3.5h13l-1.9 16.8a1.5 1.5 0 01-1.5 1.3H5.9a1.5 1.5 0 01-1.5-1.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

/* ================= constants ================= */
const DEFAULT_DRILLS = [
  { id: 'dr_hiss', name: '히싱', target: 5, timed: true, memo: '' },
  { id: 'dr_scale', name: '스케일', target: 5, timed: false, memo: '' },
  { id: 'dr_diction', name: '발음 연습', target: 5, timed: false, memo: '' },
  { id: 'dr_pant', name: '개호흡', target: 5, timed: true, memo: '' }
];
const DEFAULT_TAGS = ['호흡', '발성', '음정', '박자', '발음', '고음', '저음', '비브라토', '감정', '자세'];
const THROAT = ['맑음', '건조함', '잠김', '가래', '쉰 소리', '긁힘', '따가움', '코막힘'];
const COND_LABELS = ['나쁨', '별로', '보통', '좋음', '최상'];
const RATE_LABELS = ['아쉬움', '그럭저럭', '괜찮음', '좋았음', '최고'];
const FROM = ['선생님', '녹음 듣고', '친구', '기타'];
const KIND = {
  good: { label: '잘 된 점', ph: '예: 후렴 고음이 편하게 올라갔다' },
  bad: { label: '아쉬웠던 점', ph: '예: 브릿지에서 숨이 모자랐다' },
  fb: { label: '받은 피드백', ph: '예: 입을 세로로 더 열어 보기' }
};
const PATTERN = [0, 1, 2, 3, 4, 3, 2, 1];
const SCALE_MIDI = [60, 62, 64, 65, 67];
const NOTE_KO = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'];
const NOTE_EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const noteName = m => `${Math.floor(m / 12) - 3}옥 ${NOTE_KO[m % 12]}`;
const noteSci = m => NOTE_EN[m % 12] + (Math.floor(m / 12) - 1);
const HIGH_MIN = 48, HIGH_MAX = 91;
const LS_TIMER = 'songdiary:v1:timer', LS_UI = 'songdiary:v1:ui';
const SONG_STATUS = ['연습 중', '거의 완성', '완성', '쉬는 중'];
const MAX_TAGS = 40;
const THEMES = [['auto', '폰 설정 따라'], ['light', '밝게'], ['dark', '어둡게']];
const { Store, makeZip, Files, App: Native, Net, safeName } = window.SD;
const SS = window.SongSearch;
const SK = window.ScaleKit;
const SCALE_LO = 36, SCALE_HI = 79; /* 0옥 도 … 3옥 솔: keys you can start a scale from (covers Soprano Ex 25 G5) */
const SCALE_TOP = 96; /* the highest note an exercise may reach (꼭대기 음) */
const PR = window.Practice;
const SORE = ['쉰 소리', '따가움', '긁힘'];
const TAG_FLIP = '뒤집힘', TAG_TIGHT = '조임';
const PH_TAG = { '뒤집힘': '뒤집힌 가사/단어  예: 사랑해 (‘해’에서)', '조임': '조인 가사/단어  예: 너를 (‘를’에서)' };

/* ================= state ================= */
const S = {
  mode: 'loading', loadErr: null,
  settings: null, days: {},
  tab: 'today', date: todayStr(), follow: true,
  cal: { y: new Date().getFullYear(), m: new Date().getMonth(), sel: todayStr(), q: '' },
  fb: { status: 'open', kinds: ['bad', 'fb'], tag: null, pinned: false },
  lib: { seg: 'journal', best: false, status: null, jq: '', jall: false, jn: 20 },
  compose: { good: { tag: null }, bad: { tag: null }, fb: { tag: null, from: '선생님' } },
  saveErr: null, openDrills: new Set(), openGroups: new Map(), recording: false, update: null,
  popNote: null, justDone: null, sheetOpen: false
};

function defaultSettings() {
  return { v: 2, title: '나의 소리일기', drills: DEFAULT_DRILLS.map(d => ({ ...d })), tags: DEFAULT_TAGS.slice(), sound: true, haptic: true, theme: 'auto', reminder: { on: false, h: 20, m: 0 }, autoBackup: true, songSearch: true, scale: normScale(null), routine: null, book: normBook(null), rounds: {}, plan: normPlan(null), songs: [], updatedAt: 0 };
}
/* scale practice: chosen exercise, speed, starting chord, room ambience, voice part, last key pressed, your own exercises */
function normScale(x) {
  x = x && typeof x === 'object' ? x : {};
  const custom = Array.isArray(x.custom) ? x.custom.filter(c => c && c.id && Array.isArray(c.steps) && c.steps.length >= 2).slice(0, 30)
    .map(c => ({ id: String(c.id), name: String(c.name || '내 스케일').slice(0, 20), steps: c.steps.slice(0, 40).map(n => clampInt(n, -12, 24, 0)) })) : [];
  const pat = typeof x.pat === 'string' && (SK.BOOK.concat(SK.PRESETS).some(p => p.id === x.pat) || custom.some(c => c.id === x.pat)) ? x.pat : 'b01';
  /* auto: one press goes up a semitone at a time to top (꼭대기 음, the exercise's highest note) and back down */
  const top = x.top == null ? 72 : clampInt(x.top, SCALE_LO + 2, SCALE_TOP, 72);
  /* starts: the 시작 음 you chose per exercise; without one a book exercise starts where the book has this voice's start */
  const starts = {};
  if (x.starts && typeof x.starts === 'object') for (const k in x.starts) if (/^[\w-]{1,40}$/.test(k) && Object.keys(starts).length < 80) starts[k] = clampInt(x.starts[k], SCALE_LO, SCALE_HI, 48);
  const voice = SK.voiceOf ? SK.voiceOf(x.voice).k : 'tenor';
  return { pat, bpm: x.tempoVersion !== 2 && x.bpm === 100 ? 80 : clampInt(x.bpm, 40, 220, 80), tempoVersion: 2, direction: x.direction === 'down' ? 'down' : 'updown', chord: x.chord !== false, echo: !!x.echo, reverb: x.reverb !== false, root: clampInt(x.root, SCALE_LO, SCALE_HI, 48), auto: x.auto !== false, top, voice, starts, custom };
}
/* 책 진도: the book exercise you are on, and its practice log (시작한 날 s / 해낸 날 a) per exercise number */
function normBook(b) {
  b = b && typeof b === 'object' ? b : {};
  const log = {};
  if (b.log && typeof b.log === 'object') for (const k in b.log) {
    const no = +k, L = b.log[k];
    if (!(no >= 1 && no <= PR.BOOK_LAST) || !L || typeof L !== 'object') continue;
    const o = {};
    if (isDateKey(L.s)) o.s = L.s;
    if (isDateKey(L.a)) o.a = L.a;
    if (o.s || o.a) log[no] = o;
  }
  return { cur: clampInt(b.cur, 1, PR.BOOK_LAST, PR.BOOK_FIRST), log };
}
/* 골고루: per exercise (5~26) the last day a whole round was sung, the day before that (prev) and how many rounds (n).
   its own key, since older apps rebuild book.log and would drop these */
const ownKey = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
/* two notes of one exercise as one (also two phones): the most rounds, the latest day, and the latest day before it */
function joinRound(a, b) {
  const ds = [], o = {};
  let n = 0;
  for (const x of [a, b]) {
    if (!x || typeof x !== 'object') continue;
    for (const f of ['last', 'prev']) if (ownKey(x, f) && isDateKey(x[f])) ds.push(x[f]);
    if (ownKey(x, 'n') && +x.n > 0) n = Math.max(n, clampInt(x.n, 0, 9999, 0));
  }
  ds.sort();
  const top = ds.pop(), pv = ds.filter(d => d < top).pop();
  if (top) o.last = top;
  if (pv) o.prev = pv;
  if (n) o.n = n;
  return o.last || o.n ? o : null;
}
function normRounds(r, book) {
  const out = {};
  const add = (k, x) => {
    const no = +k;
    if (!(Number.isInteger(no) && no >= PR.BOOK_FIRST && no <= PR.BOOK_LAST)) return;
    const j = joinRound(out[no], x);
    if (j) out[no] = j;
  };
  if (r && typeof r === 'object' && !Array.isArray(r)) for (const k in r) if (ownKey(r, k)) add(k, r[k]);
  /* once: what an earlier build of this version kept in book.log */
  const log = book && typeof book === 'object' && book.log;
  if (log && typeof log === 'object') for (const k in log) if (ownKey(log, k) && log[k] && typeof log[k] === 'object') add(k, { last: log[k].last, n: log[k].n });
  return out;
}
/* 오늘의 강도 & 약점 집중 (practice.js LEVELS, WEAKNESSES); at: when it was picked, so phones keep the latest pick. */
function normPlan(p) {
  p = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  const o = {};
  for (const k in p) if (ownKey(p, k) && k !== 'level' && k !== 'at' && k !== 'focus' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = p[k];
  o.level = PR.levelOf(p.level) ? p.level : 'base';
  o.at = Number.isFinite(+p.at) && +p.at > 0 ? +p.at : 0;
  o.focus = p.focus === 'auto' ? 'auto' : (PR.weaknessOf && PR.weaknessOf(p.focus) ? p.focus : '');
  return o;
}
/* 노래 전 루틴: start = 히싱 1주차 첫날; hiss / pant = the user's own 히싱·개호흡 items that joined ② 호흡 */
function normRoutine(r) {
  if (!r || typeof r !== 'object') return null;
  const id = v => (typeof v === 'string' ? v.slice(0, 40) : '');
  const o = { start: typeof r.start === 'string' && isDateKey(r.start) ? r.start : '', hiss: id(r.hiss), pant: id(r.pant) };
  return o.start || o.hiss || o.pant ? o : null;
}
/* 발음 찾기 result: the vowel (모음 찾기) and consonant (자음 찾기) that felt easiest */
function normPron(p) {
  if (!p || typeof p !== 'object') return null;
  const o = { v: PR.V.includes(p.v) ? p.v : '', c: PR.C.includes(p.c) ? p.c : '' };
  return o.v || o.c ? o : null;
}
/* a link to a real song from the catalog (album art, 30-second preview) */
function normCat(c) {
  if (!c || typeof c !== 'object') return null;
  const str = (v, n) => String(v || '').slice(0, n);
  const https = v => (/^https:\/\//.test(String(v || '')) ? String(v).slice(0, 400) : '');
  return { src: str(c.src, 12) || 'itunes', id: +c.id || 0, title: str(c.title, 80), artist: str(c.artist, 60), album: str(c.album, 80), art: https(c.art), prev: https(c.prev), year: +c.year || null, ms: +c.ms || null, genre: str(c.genre, 30) };
}
function normSettings(s) {
  const d = defaultSettings();
  if (!s || typeof s !== 'object') return d;
  const rm = s.reminder && typeof s.reminder === 'object' ? s.reminder : {};
  const out = {
    v: 2,
    title: ['껌딱의 노래일기', '노래일기', 'myroutine', 'MyRoutine'].includes(s.title) ? d.title : typeof s.title === 'string' && s.title.trim() ? s.title.trim().slice(0, 30) : d.title,
    drills: Array.isArray(s.drills) ? s.drills.filter(x => x && x.id).map(x => ({ ...x, id: String(x.id), name: String(x.name || '연습').slice(0, 20), target: clampInt(x.target, 1, 99, 5), timed: !!x.timed, memo: String(x.memo || '').slice(0, 60) })) : d.drills,
    tags: Array.isArray(s.tags) ? s.tags.filter(t => typeof t === 'string' && t.trim()).slice(0, MAX_TAGS) : d.tags,
    sound: s.sound !== false,
    haptic: s.haptic !== false,
    theme: ['auto', 'light', 'dark'].includes(s.theme) ? s.theme : 'auto',
    reminder: { on: !!rm.on, h: clampInt(rm.h, 0, 23, 20), m: clampInt(rm.m, 0, 59, 0) },
    autoBackup: s.autoBackup !== false,
    songSearch: s.songSearch !== false,
    scale: normScale(s.scale),
    routine: normRoutine(s.routine),
    book: normBook(s.book),
    rounds: normRounds(s.rounds, s.book),
    plan: normPlan(s.plan),
    songs: Array.isArray(s.songs) ? s.songs.filter(x => x && typeof x.k === 'string').map(x => ({ ...x, k: x.k, artist: String(x.artist || ''), memo: String(x.memo || ''), status: SONG_STATUS.includes(x.status) ? x.status : '', cat: normCat(x.cat) })) : [],
    updatedAt: +s.updatedAt || 0
  };
  /* settings a newer version of the app may add are kept as they are (phones can be on different versions) */
  const extra = {};
  for (const k in s) if (!(k in out)) extra[k] = s[k];
  return Object.assign(extra, out);
}
function blankDay(date) {
  const now = Date.now();
  return { date, v: 1, createdAt: now, updatedAt: now, cond: null, throat: [], sleep: null, water: 0, goal: '', drills: {}, songs: [], recs: [], good: [], bad: [], fb: [], memo: '', next: '', rating: null, minutes: 0, high: null, after: null, pron: null, stop: null };
}
function normDay(date, e) {
  const b = blankDay(date);
  if (!e || typeof e !== 'object') return b;
  const arr = x => (Array.isArray(x) ? x.filter(i => i && typeof i === 'object' && i.id) : []);
  const drills = {};
  if (e.drills && typeof e.drills === 'object') for (const id in e.drills) { const s = e.drills[id]; if (s && typeof s === 'object') drills[id] = { name: String(s.name || '연습'), target: clampInt(s.target, 1, 99, 5), done: clampInt(s.done, 0, 99, 0), times: Array.isArray(s.times) ? s.times.filter(n => typeof n === 'number') : [] }; if (drills[id] && s && Array.isArray(s.bk)) drills[id].bk = s.bk.slice(0, 99).map(n => (Number.isInteger(n) && n >= 1 && n <= 99 ? n : 0)); }
  return {
    ...b, ...e, date,
    cond: e.cond >= 1 && e.cond <= 5 ? e.cond : null,
    throat: Array.isArray(e.throat) ? e.throat.filter(x => typeof x === 'string') : [],
    sleep: typeof e.sleep === 'number' ? e.sleep : null,
    water: +e.water || 0, minutes: +e.minutes || 0,
    goal: String(e.goal || ''), memo: String(e.memo || ''), next: String(e.next || ''),
    rating: e.rating >= 1 && e.rating <= 5 ? e.rating : null,
    high: Number.isInteger(e.high) && e.high >= 24 && e.high <= 108 ? e.high : null, /* a MIDI note; the picker offers HIGH_MIN~HIGH_MAX */
    after: +e.after >= 1 && +e.after <= 10 ? Math.round(+e.after) : null, /* 끝난 후 목 상태 1~10 */
    pron: normPron(e.pron),
    stop: +e.stop > 0 ? +e.stop : null, /* when '그날은 끝' was pressed */
    drills, songs: arr(e.songs), recs: arr(e.recs), good: arr(e.good), bad: arr(e.bad), fb: arr(e.fb),
    createdAt: +e.createdAt || b.createdAt, updatedAt: +e.updatedAt || 0
  };
}
function hasContent(e) {
  if (!e) return false;
  return !!(e.cond || (e.throat && e.throat.length) || e.sleep != null || e.water > 0 || (e.goal && e.goal.trim()) ||
    Object.values(e.drills || {}).some(d => d.done > 0 || (d.times && d.times.length)) || e.songs.length || e.recs.length || e.good.length || e.bad.length || e.fb.length ||
    (e.memo && e.memo.trim()) || (e.next && e.next.trim()) || e.rating || e.minutes > 0 || e.high != null ||
    e.after != null || !!(e.pron && (e.pron.v || e.pron.c)) || !!e.stop);
}
const ensureDay = date => S.days[date] || (S.days[date] = blankDay(date));
function touch(date) { const e = S.days[date]; if (!e) return; e.updatedAt = Date.now(); queueWrite(date); }
function touchSettings() { S.settings.updatedAt = Date.now(); queueWrite('@s', 500); }
function entryDates() { return Object.keys(S.days).filter(d => hasContent(S.days[d])).sort(); }

/* ================= persistence (everything stays on this phone) ================= */
const WQ = { keys: new Set(), timer: 0, busy: false, again: false, warned: 0, run: null };
function queueWrite(key, delay = 400) {
  WQ.keys.add(key);
  Sync.changed();
  clearTimeout(WQ.timer);
  WQ.timer = setTimeout(runWrites, delay);
  updateSave();
}
/* resolves once nothing is queued and no write is running (or a write failed: it is tried again in 4 s) */
function flushWrites() { clearTimeout(WQ.timer); return runWrites(); }
function runWrites() {
  if (WQ.busy) { WQ.again = true; return WQ.run; } /* the running one writes again before it resolves */
  if (!WQ.keys.size || S.mode !== 'ready') { updateSave(); return Promise.resolve(); }
  WQ.busy = true;
  WQ.run = (async () => {
    try {
      let ok = true;
      do { WQ.again = false; ok = await writeQueued(); } while (ok && WQ.again && WQ.keys.size);
    } finally {
      WQ.busy = false; WQ.again = false; WQ.run = null;
    }
    updateSave();
  })();
  return WQ.run;
}
/* one write of what is queued now; false when it failed */
async function writeQueued() {
  const keys = Array.from(WQ.keys);
  WQ.keys.clear();
  updateSave();
  try {
    const days = [];
    let meta = null;
    for (const k of keys) {
      if (k === '@s') meta = [['settings', S.settings]];
      else { const e = S.days[k]; days.push([k, e && hasContent(e) ? e : undefined]); }
    }
    if (meta) await Store.write('meta', meta);
    if (days.length) await Store.write('days', days);
    S.saveErr = null;
    return true;
  } catch (err) {
    keys.forEach(k => WQ.keys.add(k));
    S.saveErr = (err && err.name) || 'error';
    // The recorder reports this failure inline. A toast would cover playback after a quick retry.
    if (Date.now() - WQ.warned > 15000 && !document.querySelector('.recorder[aria-busy="true"]')) {
      WQ.warned = Date.now();
      toast(S.saveErr === 'QuotaExceededError' ? '폰 저장 공간이 부족해서 저장하지 못했어요. 공간을 비우면 다시 저장해요.' : '저장하지 못했어요. 잠시 뒤에 다시 시도해요.');
    }
    clearTimeout(WQ.timer);
    WQ.timer = setTimeout(runWrites, 4000);
    return false;
  }
}
function retrySaves() { if (S.saveErr) flushWrites(); }
function updateSave() {
  const el = $('#save-state');
  if (!el) return;
  let text = '', err = false;
  if (S.mode === 'loading') text = '';
  else if (S.saveErr) { text = '저장 안 됨'; err = true; }
  else if (WQ.keys.size || WQ.busy) text = '저장 중…';
  else text = ''; /* saved: nothing to say */
  if (el.textContent !== text) el.textContent = text;
  el.classList.toggle('err', err);
  el.disabled = !err;
}
async function loadAll() {
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const [meta, days, auds] = await Promise.all([Store.get('meta', 'settings'), Store.all('days'), Store.keys('audio').catch(() => null)]);
    if (auds) { AUD.clear(); auds.forEach(k => AUD.add(k)); audKnown = true; }
    S.settings = normSettings(meta);
    S.days = {};
    for (const [k, v] of days) if (isDateKey(k)) S.days[k] = normDay(k, v);
    await Cloud.restore();
    await Sync.load();
    S.mode = 'ready';
    if (!meta) { queueWrite('@s', 50); S.firstRun = true; const u = lsGet(LS_UI, {}); u.seen11 = 1; u.seen12 = 1; u.seen13 = 1; u.seen15 = 1; lsSet(LS_UI, u); }
  } catch (err) {
    console.error(err);
    S.mode = 'error'; S.loadErr = err;
    if (!S.settings) S.settings = normSettings(null);
  }
  applyTheme();
  updateSave();
  render();
  /* the first real screen (also the error one) is drawn: an update being tried has started, whatever the data did */
  window.__sdBooted = true;
  afterLoad();
}
function isDark() {
  const t = S.settings ? S.settings.theme : 'auto';
  return t === 'dark' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
}
function applyTheme() {
  const t = S.settings ? S.settings.theme : 'auto';
  const root = document.documentElement;
  if (t === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
  const dark = isDark();
  const m = $('meta[name="theme-color"]');
  if (m) m.setAttribute('content', dark ? '#11141B' : '#F4F2EF');
  Native.setBars(dark);
}

/* ================= sound (check tones) ================= */
const Sound = {
  ctx: null,
  get() {
    try {
      if (!this.ctx || this.ctx.state === 'closed') { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    } catch (e) { return null; }
  },
  note(midi, when = 0, dur = 0.4, vol = 0.14) { Synth.one(midi, dur, vol, when); },
  on() { return !S.settings || S.settings.sound !== false; },
  rep(i) { if (this.on()) this.note(SCALE_MIDI[PATTERN[i % 8]]); },
  done(i) { if (!this.on()) return; this.note(SCALE_MIDI[PATTERN[i % 8]]); this.note(72, 0.16, 0.8, 0.1); },
  fanfare() { if (!this.on()) return; [60, 64, 67, 72].forEach((m, k) => this.note(m, k * 0.09, 1.1, 0.1)); this.note(76, 0.42, 1.2, 0.07); },
  rate(i) { if (this.on()) this.note(SCALE_MIDI[i - 1], 0, 0.45, 0.1); }
};

/* ================= audio storage (blobs kept in this phone's app storage) ================= */
const MAX_AUDIO = 300 * 1024 * 1024;
/* ids of recordings whose audio is on this phone — a text-only backup brings rows without their files */
const AUD = new Set();
let audKnown = false;
const hasAudio = r => !!(r && r.aud) && (!audKnown || AUD.has(r.aud) || (Sync.canFetch(r.aud) && !Sync.missed(r.aud)));
async function sniff(blob) {
  try {
    const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    if (b.length >= 8 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) return 'mp4';
    if (b.length >= 4 && b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3) return 'webm';
  } catch (e) { /* ignore */ }
  return 'other';
}
const EXT_MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac', amr: 'audio/amr', '3gp': 'audio/3gpp', webm: 'audio/webm', weba: 'audio/webm' };
function audioMime(type, name) {
  const ext = String(name || '').split('.').pop().toLowerCase();
  if (type && /^(audio|video)\//.test(type)) return type.split(';')[0].replace(/^video\//, 'audio/');
  return EXT_MIME[ext] || 'audio/mpeg';
}
function extFor(mime) {
  const m = String(mime || '');
  if (/mp4|m4a|aac/.test(m)) return m.includes('aac') ? 'aac' : 'm4a';
  if (/webm/.test(m)) return 'webm';
  if (/ogg/.test(m)) return 'ogg';
  if (/wav/.test(m)) return 'wav';
  if (/flac/.test(m)) return 'flac';
  if (/amr/.test(m)) return 'amr';
  if (/3gpp/.test(m)) return '3gp';
  return 'mp3';
}
async function storeAudio(blob, name) {
  if (blob.size > MAX_AUDIO) throw { code: 'too_large' };
  if (!blob.size) throw { code: 'empty' };
  let mime = audioMime(blob.type, name);
  const kind = await sniff(blob);
  if (kind === 'mp4' && !/mp4|m4a|aac|3gpp/.test(mime)) mime = 'audio/mp4';
  if (kind === 'webm') mime = 'audio/webm';
  const id = uid('a');
  // File wrappers may still depend on a removable document. Only a picked
  // or shared file needs a streamed copy. Leave the recorder's Blob path alone.
  const owned = blob instanceof File ? await new Response(blob.stream()).blob() : blob;
  if (owned.size !== blob.size) throw new Error('incomplete-audio');
  const b = new Blob([owned], { type: mime });
  await Store.put('audio', id, { blob: b, mime, size: b.size, name: String(name || ''), at: Date.now() });
  AUD.add(id);
  return { aud: id, mime, size: b.size };
}
/* why the last audioBlob() found nothing: null = not on this phone (nothing tried), '' = said already or cancelled,
   text = what to say instead of the backup hint */
let audioWhy = null;
async function audioBlob(r, progress) {
  audioWhy = null;
  if (!r || !r.aud) return null;
  const a = await Store.get('audio', r.aud);
  if (a && a.blob) return a.blob;
  if (Sync.on() && !Sync.st.audio) { audioWhy = '이 폰에 녹음 파일이 없어요. 다른 기기에서 만든 녹음이면 설정 > 계정·동기화에서 ‘녹음도 맞추기’를 켜면 받아 와요. 글만 백업에서 불러온 기록이면 전체 백업(녹음 포함)을 불러와 주세요.'; return null; }
  /* made on another phone: brought from the server the first time it is played */
  if (Sync.canFetch(r.aud)) {
    if (Sync.st.wifiOnly && cellular()) {
      const go = await askSheet({ title: '모바일 데이터로 받을까요?', text: `다른 기기에서 만든 녹음이에요${r.size > 1 ? ` (${fmtMB(r.size)})` : ''}. 녹음은 Wi-Fi에서만 주고받도록 해 두었어요.`, ok: '받기', no: '취소' });
      if (!go) { audioWhy = ''; return null; }
    }
    const own = !progress, t = progress || toastProgress('다른 기기의 녹음을 받아 오는 중이에요…');
    if (!own) t.set('다른 기기의 녹음을 받아 오는 중이에요…');
    try { const b = await Sync.fetchAudio(r.aud, r); if (own) t.done(); return b; }
    catch (e) {
      if (e && e.kind === 'not-found') { Sync.st.miss[r.aud] = Date.now(); Sync.save(); }
      audioWhy = e && e.kind === 'not-found' ? '이 녹음은 서버에 없어요. 녹음한 기기에서 아직 보내지 않았거나, 글만 백업에서 불러온 기록일 수 있어요.' : '녹음을 받아 오지 못했어요. 인터넷을 확인해 주세요.';
      if (own) t.done();
    }
  }
  return null;
}
function assetErrMsg(err) {
  const c = err && (typeof err.code === 'string' ? err.code : err.name);
  return ({
    too_large: '300MB보다 큰 파일은 넣을 수 없어요. 녹음을 나눠서 넣어 주세요.',
    empty: '빈 파일이에요. 다른 파일을 골라 주세요.',
    QuotaExceededError: '폰 저장 공간이 부족해요. 공간을 비운 뒤 다시 시도해 주세요.'
  })[c] || '저장하지 못했어요. 다시 시도해 주세요.';
}
async function mp4Duration(file) {
  const buf = new Uint8Array(await file.slice(0, Math.min(file.size, 8 * 1024 * 1024)).arrayBuffer());
  for (let i = 4; i < buf.length - 36; i++) {
    if (buf[i] === 0x6d && buf[i + 1] === 0x76 && buf[i + 2] === 0x68 && buf[i + 3] === 0x64) {
      const dv = new DataView(buf.buffer, buf.byteOffset + i + 4, 32);
      const ver = dv.getUint8(0);
      const ts = ver === 1 ? dv.getUint32(20) : dv.getUint32(12);
      const du = ver === 1 ? dv.getUint32(24) * 4294967296 + dv.getUint32(28) : dv.getUint32(16);
      return ts > 0 && du > 0 && du < 0xFFFFFFFF ? Math.round(du / ts * 10) / 10 : null;
    }
  }
  return null;
}
function probeDuration(file, kind) {
  return new Promise(resolve => {
    let done = false, url = null;
    const fin = v => { if (done) return; done = true; if (url) URL.revokeObjectURL(url); resolve(v); };
    const fallback = async () => { if (done) return; if (kind === 'mp4') { try { const d = await mp4Duration(file); if (d) return fin(d); } catch (e) { /* ignore */ } } fin(null); };
    try {
      const a = document.createElement('audio');
      a.preload = 'metadata';
      url = URL.createObjectURL(file);
      a.onloadedmetadata = () => {
        const d = a.duration;
        if (isFinite(d) && d > 0) { fin(Math.round(d * 10) / 10); return; }
        if (d === Infinity) { /* recorded webm: the length is known once the end has been seeked */
          a.ondurationchange = () => { if (isFinite(a.duration) && a.duration > 0) fin(Math.round(a.duration * 10) / 10); };
          try { a.currentTime = 1e101; return; } catch (e) { /* fall through */ }
        }
        fallback();
      };
      a.onerror = fallback;
      a.src = url;
    } catch (e) { fallback(); }
    setTimeout(fallback, 4000);
  });
}

/* ================= player ================= */
/* <audio> first; if the phone can't play a file through it, decode with Web Audio instead. */
class BufferEngine {
  constructor(ctx, buffer, onchange) { this.ctx = ctx; this.buffer = buffer; this.onchange = onchange; this.src = null; this.startAt = 0; this.offset = 0; this.paused = true; this.timer = 0; }
  get duration() { return this.buffer.duration; }
  get currentTime() { return this.paused ? this.offset : Math.min(this.duration, this.ctx.currentTime - this.startAt); }
  set currentTime(t) { const was = !this.paused; this.halt(); this.offset = Math.max(0, Math.min(this.duration, t)); if (was) this.play(); else this.onchange(); }
  play() {
    if (!this.paused) return Promise.resolve();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.offset >= this.duration - 0.05) this.offset = 0;
    const s = this.ctx.createBufferSource();
    s.buffer = this.buffer; s.connect(this.ctx.destination);
    s.onended = () => { if (this.src === s) { this.src = null; this.paused = true; this.offset = 0; clearInterval(this.timer); this.onchange(); } };
    this.startAt = this.ctx.currentTime - this.offset;
    s.start(0, this.offset);
    this.src = s; this.paused = false;
    clearInterval(this.timer); this.timer = setInterval(() => this.onchange(), 200);
    this.onchange();
    return Promise.resolve();
  }
  pause() { if (this.paused) return; this.offset = this.currentTime; this.halt(); this.onchange(); }
  halt() { clearInterval(this.timer); if (this.src) { const s = this.src; this.src = null; try { s.onended = null; s.stop(); } catch (e) { /* ignore */ } } this.paused = true; }
}
const Player = {
  el: null, cur: null, urls: new Map(), rate: 1, loading: null, wa: null, waFor: null, loop: null, raf: 0,
  init() {
    const a = this.el = new Audio();
    a.preload = 'auto';
    ['play', 'pause', 'loadedmetadata', 'durationchange', 'playing', 'waiting', 'seeked'].forEach(ev => a.addEventListener(ev, () => this.sync()));
    a.addEventListener('play', () => this.watch());
    a.addEventListener('durationchange', () => {
      const c = this.cur, d = a.duration;
      if (!c || c.dur || !isFinite(d) || d <= 0 || this.eng() !== a) return;
      c.dur = Math.round(d * 10) / 10;
      const at = recHomeOf(c.id);
      if (at) { const rr = findRec(at, c.id); if (rr && !rr.dur) { rr.dur = c.dur; touch(at); } }
    });
    /* backup for when animation frames are paused (screen dimmed etc.) */
    a.addEventListener('timeupdate', () => {
      const L = this.loop;
      if (L && this.cur && L.id === this.cur.id && L.b > L.a && a.currentTime >= L.b) { try { a.currentTime = L.a; } catch (e) { /* ignore */ } }
      this.syncCur();
    });
    a.addEventListener('ended', () => {
      if (this.loop && this.cur && this.loop.id === this.cur.id) { try { a.currentTime = this.loop.a; } catch (e) { /* ignore */ } a.play().catch(() => {}); return; }
      try { a.currentTime = 0; } catch (e) { /* ignore */ }
      this.sync();
    });
    a.addEventListener('error', () => {
      if (!this.cur || !a.getAttribute('src')) return;
      if (this.waFor !== this.cur.id) { this.fallbackWA(this.cur); return; }
      toast('이 녹음을 재생하지 못했어요. 폰에서 지원하지 않는 형식일 수 있어요.');
      this.loading = null; this.sync();
    });
  },
  eng() { return this.wa && this.cur && this.waFor === this.cur.id ? this.wa : this.el; },
  playing() { return !!this.cur && !this.eng().paused; },
  stopAll() { try { this.el.pause(); } catch (e) { /* ignore */ } if (this.wa) this.wa.pause(); Preview.stop(); Synth.stop(); },
  watch() {
    cancelAnimationFrame(this.raf);
    const step = () => {
      const e = this.eng();
      if (!this.cur || e.paused) { this.sync(); return; }
      const L = this.loop;
      /* <audio> loops A→end from its 'ended' handler; the decoded fallback needs it here */
      const b = L && (isFinite(L.b) ? L.b : e === this.wa ? e.duration - 0.05 : Infinity);
      if (L && L.id === this.cur.id && b > L.a && e.currentTime >= b) { try { e.currentTime = L.a; } catch (x) { /* ignore */ } }
      this.syncCur();
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  },
  async toggle(r, opts = {}) {
    Preview.stop();
    if (this.cur && this.cur.id === r.id && (this.el.getAttribute('src') || this.waFor === r.id)) {
      const e = this.eng();
      if (e.paused) { e.play().catch(() => {}); this.watch(); } else e.pause();
      this.sync();
      return;
    }
    this.stopAll();
    if (this.loop && this.loop.id !== r.id) this.loop = null;
    /* another recording: the decoded copy of the last one (tens of MB) is let go */
    if (this.wa && this.waFor !== r.id) { this.wa.halt(); this.wa = null; this.waFor = null; }
    this.cur = { id: r.id, dur: r.dur || 0, aud: r.aud, mime: r.mime };
    if (this.wa && this.waFor === r.id) {
      if (opts.at != null) this.wa.currentTime = opts.at;
      if (!opts.noplay) { await this.wa.play(); this.watch(); }
      this.sync();
      return;
    }
    this.loading = r.id;
    this.sync();
    try {
      const src = await this.srcFor(r);
      if (!this.cur || this.cur.id !== r.id) return;
      if (!src) { this.loading = null; this.cur = null; this.sync(); if (audioWhy !== '') toast(audioWhy || '녹음 파일이 이 폰에 없어요. 글만 백업에서 불러온 기록이면 전체 백업(녹음 포함)을 불러오세요.'); return; }
      this.el.src = src;
      this.el.playbackRate = this.rate;
      try { this.el.preservesPitch = true; } catch (e) { /* ignore */ }
      if (opts.at != null) { await this.ready(); try { this.el.currentTime = opts.at; } catch (e) { /* ignore */ } }
      this.loading = null;
      if (!opts.noplay) await this.el.play();
      this.watch();
    } catch (err) {
      this.loading = null;
      if (err && err.name === 'NotAllowedError') toast('한 번 더 누르면 재생돼요');
      else if (err && err.name !== 'AbortError' && err.name !== 'NotSupportedError') toast('녹음을 불러오지 못했어요. 다시 눌러 주세요.');
    }
    this.sync();
  },
  ready() {
    const a = this.el;
    return new Promise(res => {
      let settled = false, back = null;
      const fin = () => {
        if (settled) return; settled = true;
        a.removeEventListener('loadedmetadata', fixInf);
        if (back) a.removeEventListener('durationchange', back);
        res();
      };
      /* recorded webm files report an endless duration until the end has been seeked once */
      const fixInf = () => {
        if (a.duration === Infinity) {
          back = () => { a.removeEventListener('durationchange', back); try { a.currentTime = 0; } catch (e) { /* ignore */ } fin(); };
          a.addEventListener('durationchange', back);
          try { a.currentTime = 1e101; } catch (e) { fin(); }
          setTimeout(fin, 1500);
        } else fin();
      };
      if (a.readyState >= 1) fixInf(); else { a.addEventListener('loadedmetadata', fixInf); setTimeout(fin, 3000); }
    });
  },
  async srcFor(r) {
    if (!r.aud) return null;
    if (this.urls.has(r.aud)) { const u = this.urls.get(r.aud); this.urls.delete(r.aud); this.urls.set(r.aud, u); return u; } /* most recent last */
    const blob = await audioBlob(r);
    if (!blob) return null;
    if (this.urls.has(r.aud)) return this.urls.get(r.aud);
    const url = URL.createObjectURL(blob);
    this.urls.set(r.aud, url);
    /* the last few stay ready; older ones are let go (never the one in the player) */
    const inUse = this.el.getAttribute('src');
    for (const [k, u] of this.urls) {
      if (this.urls.size <= 4) break;
      if (k === r.aud || u === inUse) continue;
      URL.revokeObjectURL(u); this.urls.delete(k);
    }
    return url;
  },
  async fallbackWA(cur) {
    try {
      const ctx = Sound.get();
      if (!ctx) throw new Error('no audio');
      this.loading = cur.id; this.sync();
      const blob = await audioBlob(cur);
      if (!blob) throw new Error('missing');
      const data = await blob.arrayBuffer();
      const buf = await new Promise((res, rej) => { const p = ctx.decodeAudioData(data, res, rej); if (p && p.then) p.then(res, rej); });
      if (!this.cur || this.cur.id !== cur.id) return;
      try { this.el.pause(); this.el.removeAttribute('src'); } catch (e) { /* ignore */ }
      if (this.wa) this.wa.halt();
      this.wa = new BufferEngine(ctx, buf, () => this.sync());
      this.waFor = cur.id; this.loading = null;
      await this.wa.play();
      this.watch();
    } catch (e) {
      this.loading = null;
      toast('이 녹음을 재생하지 못했어요. 폰에서 지원하지 않는 형식일 수 있어요.');
    }
    this.sync();
  },
  dur() { const d = this.eng().duration; return isFinite(d) && d > 0 ? d : (this.cur && this.cur.dur) || 0; },
  time() { return this.cur ? this.eng().currentTime || 0 : 0; },
  isCur(id) { return !!this.cur && this.cur.id === id; },
  /* jumping out of the A-B section ends the loop */
  leaveLoop(id, t) { const L = this.loop; if (L && L.id === id && (t < L.a - 0.05 || t > L.b)) this.loop = null; },
  seek(r, ratio) {
    if (!this.cur || this.cur.id !== r.id) {
      this.toggle(r, { at: ratio * (r.dur || 0) });
      return;
    }
    const d = this.dur();
    if (d) { const t = Math.max(0, Math.min(d - 0.05, ratio * d)); this.leaveLoop(r.id, t); try { this.eng().currentTime = t; } catch (e) { /* ignore */ } }
    this.sync();
  },
  seekTo(r, sec, play = true) {
    if (!this.cur || this.cur.id !== r.id) { this.toggle(r, { at: sec, noplay: !play }); return; }
    this.leaveLoop(r.id, Math.max(0, sec));
    try { this.eng().currentTime = Math.max(0, sec); } catch (e) { /* ignore */ }
    if (play && this.eng().paused) { this.eng().play().catch(() => {}); this.watch(); }
    this.sync();
  },
  nudge(r, sec) {
    if (!this.cur || this.cur.id !== r.id) return;
    const e = this.eng(), d = this.dur();
    const t = Math.max(0, Math.min(d || 1e9, e.currentTime + sec));
    this.leaveLoop(r.id, t);
    try { e.currentTime = t; } catch (x) { /* ignore */ }
    this.sync();
  },
  setRate(v) {
    if (this.eng() !== this.el && this.cur) { toast('이 파일은 원래 속도로만 들을 수 있어요'); return; }
    this.rate = v; this.el.playbackRate = v; this.sync();
  },
  cycleRate() {
    const rates = [1, 0.75, 0.5, 1.25];
    this.setRate(rates[(rates.indexOf(this.rate) + 1) % rates.length]);
    toast(this.rate === 1 ? '원래 속도로 들어요' : `${this.rate}배 속도로 들어요 (음 높이는 그대로)`);
  },
  release(id, aud) {
    if (this.waFor === id && this.wa) { this.wa.halt(); this.wa = null; this.waFor = null; }
    if (this.cur && this.cur.id === id) { this.el.pause(); this.el.removeAttribute('src'); try { this.el.load(); } catch (e) { /* ignore */ } this.cur = null; this.sync(); }
    if (aud && this.urls.has(aud)) { URL.revokeObjectURL(this.urls.get(aud)); this.urls.delete(aud); }
    if (this.loop && this.loop.id === id) this.loop = null;
  },
  paintRow(row, on, e) {
    const id = row.dataset.rec;
    row.classList.toggle('cur', on);
    const btn = row.querySelector('.play');
    const playing = on && !e.paused;
    if (btn) {
      const st = playing ? 'pause' : 'play';
      if (btn.dataset.state !== st) { btn.dataset.state = st; btn.replaceChildren(icon(st, 22)); btn.setAttribute('aria-label', `${row.dataset.title || '녹음'} ${playing ? '일시정지' : '재생'}`); }
      btn.classList.toggle('busy', on && this.loading === id);
    }
    const d = on ? this.dur() : (+row.dataset.dur || 0);
    const t = on ? (e.currentTime || 0) : 0;
    const pct = d ? Math.min(100, (t / d) * 100) : 0;
    const prog = row.querySelector('.prog'), knob = row.querySelector('.knob'), time = row.querySelector('.rec-time'), track = row.querySelector('.track');
    if (prog) prog.style.width = pct + '%';
    if (knob) knob.style.left = pct + '%';
    if (track) { track.setAttribute('aria-valuenow', String(Math.round(pct))); track.setAttribute('aria-valuetext', `${fmtDur(t)} / ${d ? fmtDur(d) : '-:--'}`); }
    if (time) time.textContent = on ? `${fmtDur(t)} / ${d ? fmtDur(d) : '-:--'}` : (d ? fmtDur(d) : '');
    const sp = row.querySelector('.speed');
    /* shown only once the speed was changed (in the detail sheet), so the track doesn't jump when playback starts */
    if (sp) { sp.hidden = this.rate === 1; sp.style.visibility = on && e === this.el ? 'visible' : 'hidden'; sp.textContent = this.rate + '×'; }
    const lp = row.querySelector('.loop-band');
    if (lp) {
      const L = this.loop;
      const show = L && L.id === id && d && L.b > L.a;
      lp.hidden = !show;
      if (show) { const b = Math.min(L.b, d); lp.style.left = (L.a / d * 100) + '%'; lp.style.width = (Math.max(0, b - L.a) / d * 100) + '%'; }
    }
  },
  syncCur() {
    if (!this.cur) return;
    const e = this.eng();
    $$(`[data-rec="${this.cur.id}"]`).forEach(row => this.paintRow(row, true, e));
    NowPlaying.paint();
    document.dispatchEvent(new CustomEvent('player-tick'));
  },
  sync() {
    const cur = this.cur ? this.cur.id : null;
    const e = this.eng();
    $$('[data-rec]').forEach(row => this.paintRow(row, row.dataset.rec === cur, e));
    document.dispatchEvent(new CustomEvent('player-tick'));
    NowPlaying.paint();
  }
};

/* a small bar above the tabs while a recording plays, so it can be paused from any screen */
const NowPlaying = {
  el: null,
  paint() {
    const bar = this.el || (this.el = $('#now-playing'));
    if (!bar) return;
    const c = Player.cur, on = Player.playing();
    const show = !!c && (on || (Player.time() > 0.2 && Player.time() < Player.dur() - 0.3));
    bar.hidden = !show || S.sheetOpen;
    document.body.classList.toggle('np', !bar.hidden);
    if (!show) return;
    const at = recHomeOf(c.id), r = at && findRec(at, c.id);
    const title = r ? `${r.title || '녹음'}${at ? ` · ${fmtMD(at)}` : ''}` : '녹음';
    const t = $('.np-t', bar), tm = $('.np-time', bar), btn = $('.np-play', bar);
    if (t.textContent !== title) t.textContent = title;
    tm.textContent = `${fmtDur(Player.time())} / ${fmtDur(Player.dur())}`;
    const st = on ? 'pause' : 'play';
    if (btn.dataset.state !== st) { btn.dataset.state = st; btn.replaceChildren(icon(st, 20)); btn.setAttribute('aria-label', on ? '일시정지' : '재생'); }
  },
  bind() {
    const bar = $('#now-playing');
    if (!bar) return;
    $('.np-play', bar).addEventListener('click', () => {
      const c = Player.cur; if (!c) return;
      const e = Player.eng();
      if (e.paused) { e.play().catch(() => {}); Player.watch(); } else e.pause();
      Player.sync();
    });
    $('.np-t', bar).addEventListener('click', () => { const c = Player.cur; const at = c && recHomeOf(c.id); if (at) goDate(at); });
    $('.np-x', bar).addEventListener('click', () => { const c = Player.cur; if (c) Player.release(c.id); Player.sync(); });
  }
};

/* 30-second preview of the original song (streamed; needs the internet) */
const Preview = {
  a: null, btn: null,
  paint() {
    const b = this.btn, a = this.a;
    if (!b || !b.isConnected) return;
    const on = !!(a && !a.paused);
    b.classList.toggle('on', on);
    b.replaceChildren(icon(on ? 'pause' : 'play', 16), on ? '멈추기' : '원곡 미리듣기');
  },
  toggle(url, btn) {
    if (this.a && this.btn === btn) { if (this.a.paused) this.a.play().catch(() => {}); else this.a.pause(); return; }
    Player.stopAll();
    const a = this.a = new Audio();
    this.btn = btn;
    a.preload = 'auto';
    ['play', 'pause', 'ended'].forEach(ev => a.addEventListener(ev, () => this.paint()));
    a.addEventListener('error', () => { if (this.a !== a) return; toast('미리듣기를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); this.stop(); });
    a.src = url;
    btn.replaceChildren(icon('play', 16), '불러오는 중…');
    a.play().catch(err => { if (this.a === a && err && err.name !== 'AbortError') { toast('미리듣기를 재생하지 못했어요.'); this.stop(); } });
  },
  stop() {
    const a = this.a;
    if (!a) return;
    this.a = null;
    try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) { /* ignore */ }
    this.paint();
    this.btn = null;
  }
};

/* ================= toast & sheets ================= */
let toastTimer = 0;
function toast(msg, opt = {}) {
  const t = $('#toast');
  t.replaceChildren(...[h('span', null, msg), opt.action ? h('button', { onclick: () => { t.classList.remove('show'); opt.onAction(); } }, opt.action) : null].filter(Boolean));
  t.classList.add('show');
  clearTimeout(toastTimer);
  const hide = () => { t.classList.remove('show'); setTimeout(() => { if (!t.classList.contains('show')) t.replaceChildren(); }, 250); };
  toastTimer = setTimeout(hide, opt.action ? 5500 : 2600);
  t.onfocusin = () => clearTimeout(toastTimer);
  t.onfocusout = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hide, 2600); };
}
const Sheets = [];
function openSheet({ title, body, foot, onClose, beforeClose, full }) {
  const depth = Sheets.length;
  const bd = h('div', { class: 'backdrop', style: `z-index:${50 + depth * 2}` });
  const closeBtn = h('button', { class: 'icon-btn', 'aria-label': '닫기' }, icon('x', 22));
  const grab = h('div', { class: 'sheet-grab-area' }, h('div', { class: 'sheet-grab' }));
  const titleEl = h('h3', { tabindex: -1 }, title);
  const headEl = h('div', { class: 'sheet-head' }, titleEl, closeBtn);
  const sheet = h('div', { class: 'sheet' + (full ? ' full' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: `z-index:${51 + depth * 2}` },
    grab, headEl,
    h('div', { class: 'sheet-body' }, body),
    foot ? h('div', { class: 'sheet-foot' }, foot) : null);
  const obj = { bd, sheet, head: titleEl, onClose, beforeClose, prevFocus: document.activeElement };
  bd.addEventListener('click', () => closeSheet(obj));
  closeBtn.addEventListener('click', () => closeSheet(obj));
  /* drag the top of the sheet down to close it */
  [grab, headEl].forEach(el => el.addEventListener('pointerdown', ev => {
    if (ev.target.closest('button')) return;
    const y0 = ev.clientY; let dy = 0;
    sheet.style.transition = 'none';
    const mv = e2 => { dy = Math.max(0, e2.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; };
    const up = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      sheet.style.transition = ''; sheet.style.transform = '';
      if (dy > 110) closeSheet(obj);
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }));
  [$('.topbar'), $('#view'), $('.tabbar'), $('#now-playing'), ...Sheets.map(o => o.sheet)].forEach(el => { if (el) el.inert = true; });
  document.body.append(bd, sheet);
  Sheets.push(obj);
  S.sheetOpen = true;
  NowPlaying.paint();
  document.body.classList.add('noscroll');
  requestAnimationFrame(() => requestAnimationFrame(() => { bd.classList.add('open'); sheet.classList.add('open'); }));
  setTimeout(() => {
    if (obj.closed || sheet.contains(document.activeElement)) return;
    const f = sheet.querySelector('[data-autofocus]');
    (f || titleEl).focus({ preventScroll: true });
  }, 320);
  return obj;
}
function closeSheet(obj, force) {
  obj = obj || Sheets[Sheets.length - 1];
  if (!obj || obj.closed) return;
  if (!force && obj.beforeClose && obj.beforeClose() === false) return;
  const a = document.activeElement;
  if (a && obj.sheet.contains(a)) a.blur(); /* lets a typed number's change event land before onClose re-renders */
  obj.closed = true;
  const i = Sheets.indexOf(obj);
  if (i >= 0) Sheets.splice(i, 1);
  const top = Sheets[Sheets.length - 1];
  if (top) top.sheet.inert = false;
  else [$('.topbar'), $('#view'), $('.tabbar'), $('#now-playing')].forEach(el => { if (el) el.inert = false; });
  obj.bd.classList.remove('open'); obj.sheet.classList.remove('open');
  setTimeout(() => {
    obj.bd.remove(); obj.sheet.remove();
    const p = obj.prevFocus, top = Sheets[Sheets.length - 1];
    if (top) { if (!top.sheet.contains(document.activeElement)) top.head.focus({ preventScroll: true }); }
    else if (p && p !== document.body && !/^(INPUT|TEXTAREA|SELECT)$/.test(p.tagName) && !isTyping()) {
      const k = ctlKey(p);
      const all = k && !p.isConnected ? $$('button,[role="slider"],select', $('#view')) : [];
      const dr = /^dr-(.+)-[a-z]+$/.exec(k || '');
      const el = p.isConnected ? p : all.find(x => ctlKey(x) === k) || (dr && (all.find(x => (x.dataset.fk || '').startsWith(`dr-${dr[1]}-`)) || all.find(x => x.dataset.fk === `grp-${grpOf(dr[1]) || 'rx'}`)));
      if (el) el.focus({ preventScroll: true });
    }
  }, 300);
  if (!Sheets.length) { S.sheetOpen = false; document.body.classList.remove('noscroll'); NowPlaying.paint(); }
  try { if (obj.onClose) obj.onClose(); } catch (e) { console.error(e); }
  if (deferred && !Sheets.length) setTimeout(() => softRender(), 320);
  if (obj.beforeClose && Sync.settingsChanged) setTimeout(() => Sync.reopenSettings(), 340);
}
/* for beforeClose: returns true when it is fine to close now */
function guardUnsaved(isDirty, close) {
  if (!isDirty()) return true;
  confirmSheet({ title: '저장하지 않은 내용이 있어요', text: '적은 내용을 버리고 닫을까요?', ok: '버리고 닫기', danger: true, onOk: close });
  return false;
}
function confirmSheet({ title, text, ok, danger, onOk, returnFocus }) {
  let s = null;
  const yes = h('button', { class: 'btn ' + (danger ? 'redb' : 'ink'), onclick: () => { closeSheet(s, true); onOk(); } }, ok || '확인');
  const no = h('button', { class: 'btn soft', 'data-autofocus': '', onclick: () => closeSheet(s, true) }, '취소');
  s = openSheet({ title, body: h('p', { class: 'confirm-text' }, text || ''), foot: [no, yes] });
  if (returnFocus) s.prevFocus = returnFocus;
}
function field(label, control, hint) {
  return h('div', { class: 'field' }, h('span', { class: 'lbl' }, label), control, hint ? h('span', { class: 'hint' }, hint) : null);
}
function ToggleRow(label, value, onChange, hint, iconName) {
  const btn = h('button', { class: 'switch', role: 'switch', 'aria-checked': String(!!value), 'aria-label': label });
  btn.addEventListener('click', () => { const v = btn.getAttribute('aria-checked') !== 'true'; btn.setAttribute('aria-checked', String(v)); onChange(v); });
  return h('div', { class: 'toggle-row' }, h('div', { class: 'tr-l' }, h('span', { class: 'tr-t' }, iconName ? icon(iconName, 17) : null, label), hint ? h('span', { class: 'hint' }, hint) : null), btn);
}
function segBtn(label, on, fn, fk) { return h('button', { 'aria-pressed': String(!!on), 'data-fk': fk || null, onclick: fn }, label); }
function autoTA(attrs, minH) {
  const ta = h('textarea', attrs);
  const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.max(minH || 0, ta.scrollHeight + 2) + 'px'; };
  ta.addEventListener('input', fit);
  ta.addEventListener('focus', fit);
  requestAnimationFrame(fit);
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (ta.isConnected) fit(); });
  return ta;
}
/* Enter adds an item — safe with Korean IME composition (Chrome / Safari differ) */
function bindEnter(input, fn) {
  let pending = false;
  input.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' || ev.shiftKey) return;
    ev.preventDefault();
    if (ev.isComposing) { pending = true; return; }
    fn();
  });
  input.addEventListener('compositionend', () => { if (pending) { pending = false; setTimeout(fn, 0); } });
}

/* ================= render core ================= */
let deferred = false;
function isTyping() {
  const a = document.activeElement;
  if (!a) return false;
  return a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['button', 'checkbox', 'radio', 'file', 'range'].includes(a.type)) || a.isContentEditable;
}
function softRender() {
  if (isTyping() || S.sheetOpen) { deferred = true; return; }
  deferred = false;
  render();
}
document.addEventListener('focusout', () => setTimeout(() => { if (deferred && !isTyping() && !S.sheetOpen) { deferred = false; render(); } }, 80));

/* identity of a control across redraws: its data-fk, else its label */
const ctlKey = el => el && (el.dataset.fk || (el.getAttribute('aria-label') ? 'l:' + el.getAttribute('aria-label') : el.tagName === 'BUTTON' ? 't:' + el.textContent.trim() : ''));
function render(opts = {}) {
  if (S.mode === 'ready' && !Sync.applying) migrateRoutine();
  const main = $('#view');
  const y = window.scrollY;
  const act = document.activeElement;
  const keep = !opts.focus && !opts.top && act && act !== document.body && main.contains(act) && !isTyping() ? ctlKey(act) : '';
  const title = S.settings ? S.settings.title : '나의 소리일기';
  $('#tb-title').textContent = '소리일기';
  $('#tb-subtitle').textContent = title; $('#tb-subtitle').hidden = title === '나의 소리일기'; /* the default name only repeats the title */
  document.title = `${title} · 소리일기`;
  $$('.tab').forEach(b => { const active = b.dataset.tab === S.tab; b.setAttribute('aria-selected', String(active)); b.tabIndex = active ? 0 : -1; });
  main.setAttribute('role', 'tabpanel');
  main.setAttribute('aria-labelledby', `main-tab-${S.tab}`);
  let node;
  try {
    if (S.mode === 'loading') node = LoadingView();
    else if (S.mode === 'error') node = ErrorView();
    else node = ({ today: TodayView, calendar: CalendarView, feedback: FeedbackView, songs: SongsView })[S.tab]();
  } catch (err) {
    console.error(err);
    node = h('div', { class: 'page' }, h('p', { class: 'empty' }, '화면을 그리다가 문제가 생겼어요. 다른 탭을 눌렀다가 돌아와 주세요.'));
  }
  document.body.dataset.tab = S.tab;
  main.replaceChildren(node);
  window.scrollTo(0, opts.top ? 0 : y);
  if (opts.focus) { const el = main.querySelector(`[data-fk="${opts.focus}"]`); if (el) { revealPart(el); el.focus({ preventScroll: true }); } }
  else if (keep) {
    const find = k => $$('button,[role="slider"],select,.tg-t', main).find(x => ctlKey(x) === k && !x.disabled);
    const dm = /^dr-(.+)-(plus|staff|minus|fold|unfold|timer|keys|pron|rec)$/.exec(keep);
    const el = find(keep) || (dm && (find(`dr-${dm[1]}-fold`) || find(`dr-${dm[1]}-unfold`) || find(`dr-${dm[1]}-plus`) || find(`dr-${dm[1]}-minus`) || find(`grp-${grpOf(dm[1]) || 'rx'}`)));
    if (el) el.focus({ preventScroll: true });
  }
  Player.sync();
  tickTimer();
  updateSave();
  spyNav();
  S.popNote = null; S.justDone = null;
}
function go(tab) { S.tab = tab; render({ top: true }); }
/* Today, scrolled to one of its sections */
function goSection(id) {
  if (S.date !== todayStr()) { S.date = todayStr(); S.follow = true; }
  go('today');
  requestAnimationFrame(() => { const el = document.getElementById(id); if (el) { revealPart(el); scrollToEl(el); } });
}
/* where the sticky bars end: the top bar, and on 오늘 the bar of its four parts */
function stickyBottom() {
  const tb = $('.topbar'), nav = S.tab === 'today' && !document.body.classList.contains('kb') ? $('.tnav') : null;
  return (tb ? tb.getBoundingClientRect().bottom : 54) + (nav ? nav.offsetHeight : 0);
}
function scrollToEl(el, gap = 10) { window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - stickyBottom() - gap), behavior: smooth() }); }
/* 오늘 shows one of its four parts at a time; the bar above them picks which */
function curPart(date) {
  const u = lsGet(LS_UI, {});
  if (u.part && u.part.d === date && TGROUPS.some(g => g.k === u.part.k)) return u.part.k;
  const tm = lsGet(LS_TIMER, null), e = S.days[date];
  if (tm && tm.date <= date && date === todayStr()) return 'practice';
  if (e && (e.after != null || e.stop)) return 'after';
  return 'before';
}
/* show part k without drawing again (what is typed and the scroll stay) */
function showPart(k) {
  uiSet('part', { d: S.date, k });
  $$('.tgrp').forEach(g => { g.hidden = g.dataset.g !== k; });
  spyNav();
}
/* the part that holds el, if it is hidden: so a jump to a field in another part works */
function revealPart(el) {
  const g = el && el.closest && el.closest('.tgrp[hidden]');
  if (g) showPart(g.dataset.g);
}
let spyQ = 0;
function spyNav() {
  const nav = $('.tnav');
  if (!nav) return;
  const k = curPart(S.date);
  $$('button', nav).forEach(b => { const active = b.dataset.g === k; b.setAttribute('aria-selected', String(active)); b.tabIndex = active ? 0 : -1; });
  const tb = $('.topbar');
  nav.classList.toggle('stuck', window.scrollY > 0 && !!tb && nav.getBoundingClientRect().top <= tb.getBoundingClientRect().bottom + 0.5);
}
window.addEventListener('scroll', () => { if (!spyQ) spyQ = requestAnimationFrame(() => { spyQ = 0; spyNav(); }); }, { passive: true });
function TodayNav() {
  const k = curPart(S.date);
  return h('nav', { class: 'tnav jump', 'aria-label': '오늘 기록' },
    h('div', { class: 'tnav-in', role: 'tablist' }, TGROUPS.map(g => h('button', { role: 'tab', id: `tab-${g.k}`, 'aria-controls': `g-${g.k}`, 'aria-selected': String(g.k === k), tabindex: g.k === k ? 0 : -1, 'data-g': g.k, 'data-fk': `nav-${g.k}`, onclick: () => jumpPart(g.k, false) }, icon(g.ic, 18), h('span', null, g.l)))));
}
/* to one part of 오늘: shown from its top, just under the bars; focus on its heading when asked (TalkBack goes on from there) */
function jumpPart(k, focus = true) {
  const el = document.getElementById(`g-${k}`);
  if (!el) return;
  showPart(k);
  const nav = $('.tnav');
  if (nav && nav.classList.contains('stuck')) scrollToEl(el, 8);
  const t = $('.tg-t', el);
  if (focus && t) t.focus({ preventScroll: true });
}
function goDate(d) {
  if (d > todayStr()) return;
  if (d !== S.date) S.openGroups.clear();
  S.date = d; S.follow = d === todayStr(); S.tab = 'today';
  render({ top: true });
}
function Banner() { return null; }
/* gentle reminder to keep a full backup somewhere other than this phone */
function BackupNudge() {
  const u = lsGet(LS_UI, {});
  const n = entryDates().length;
  if (n < 7) return null;
  const last = u.lastFull || 0, snooze = u.nudgeSnooze || 0;
  const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
  if ((days != null && days < 30) || Date.now() < snooze) return null;
  const box = h('div', { class: 'banner nudge' },
    h('span', null, days == null ? `기록이 ${n}일치 모였어요. 폰을 잃어버려도 괜찮게 전체 백업을 한 번 해 둘까요?` : `마지막 전체 백업이 ${days}일 전이에요. 녹음까지 한 번 더 백업해 둘까요?`),
    h('div', { class: 'btn-row', style: 'margin-top:8px' },
      h('button', { class: 'btn ink sm', onclick: () => { box.remove(); exportBackup(true, 'share'); } }, icon('share', 16), '백업 보내기'),
      h('button', { class: 'btn ghost sm', onclick: () => { const v = lsGet(LS_UI, {}); v.nudgeSnooze = Date.now() + 7 * 86400000; lsSet(LS_UI, v); box.remove(); } }, '나중에')));
  return box;
}
/* one-time note about what this version added */
function WhatsNew() {
  const u = lsGet(LS_UI, {});
  if (u.seen15 || S.firstRun || !entryDates().length) return null;
  const close = () => { const v = lsGet(LS_UI, {}); v.seen11 = 1; v.seen12 = 1; v.seen13 = 1; v.seen15 = 1; lsSet(LS_UI, v); };
  const box = h('div', { class: 'banner news' },
    h('b', null, '새로워졌어요'),
    h('ul', null,
      h('li', null, '노래 전 루틴을 Singing for the Stars(세스 릭스) 책으로 새로 짰어요. 히싱·개호흡은 그대로예요.'),
      h('li', null, '책의 스케일 26개가 건반에 들어 있어요. 시작을 한 번 누르면 가장 높은 음까지 반음씩 올라갔다가 다시 내려와요.'),
      h('li', null, '‘오늘 연습 따라 하기’를 누르면 처음부터 끝까지 한 단계씩 안내해요. 건반은 0옥 도부터 있어요.'),
      !u.seen13 ? h('li', null, '맨 위 ‘목 보호 규칙’이 목 상태와 연습 시간을 보고 알려 줘요. 20~25분 부르면 쉬라고 알려 줘요.') : null,
      !u.seen12 ? h('li', null, '‘기초 연습’의 건반(🎹)으로 스케일 연습을 할 수 있어요.') : null,
      !u.seen11 ? h('li', null, '노래 제목을 몇 글자만 쳐도 실제 노래를 찾아 주고, ‘모아보기’ 탭에 일지가 모여요.') : null),
    h('div', { class: 'btn-row', style: 'margin-top:8px' },
      routineOn() ? null : h('button', { class: 'btn ink sm', onclick: () => {
        close();
        const k = $('[data-fk="rt-insert"]'); /* the banner goes away: the sheet hands focus back to the section's link */
        if (k) k.focus({ preventScroll: true });
        box.remove(); openRoutineInsert();
      } }, '노래 전 루틴 넣기'),
      h('button', { class: 'btn ghost sm', onclick: () => { close(); box.remove(); } }, '닫기')));
  return box;
}
function LoadingView() {
  return h('div', { class: 'loading' },
    h('div', { class: 'ld-staff', html: staffSVG(5, 0, false, false) }),
    h('p', { class: 'hand' }, '일기장을 펴는 중…'));
}
function ErrorView() {
  return h('div', { class: 'loading' },
    h('p', { class: 'hand' }, '일기장을 여는 데 문제가 생겼어요'),
    h('p', { class: 'hint mt' }, '기록은 지워지지 않았어요. 앱을 완전히 닫았다가 다시 열어 주세요.'),
    h('button', { class: 'btn ink mt', onclick: () => { S.mode = 'loading'; render(); loadAll(); } }, '다시 시도'));
}
/* horizontal swipe (for days and months) that leaves vertical scrolling alone */
function swipe(el, onLeft, onRight) {
  let x0 = 0, y0 = 0, t0 = 0, on = false;
  el.addEventListener('touchstart', ev => { if (ev.touches.length !== 1) { on = false; return; } const t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); on = true; }, { passive: true });
  el.addEventListener('touchend', ev => {
    if (!on) return; on = false;
    const t = ev.changedTouches[0];
    const dx = t.clientX - x0, dy = t.clientY - y0;
    if (Date.now() - t0 > 600 || Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (x0 < 24 || x0 > window.innerWidth - 24) return; /* leave the system back gesture alone */
    if (dx < 0) onLeft(); else onRight();
  }, { passive: true });
}

/* ================= practice timer ================= */
/* the practice timer also keeps the singing stretch (seg) and a rest (rest) for 멈춤 규칙 3 */
function startTimer(date, o = {}) {
  const now = Date.now();
  lsSet(LS_TIMER, { date, start: now, seg: now, rest: 0, cue: '' });
  render();
  if (o.quiet) return; /* the session sheet is open: the bar's clock says it */
  const e = S.days[date];
  if (e && e.goal.trim()) toast('연습 시간을 재기 시작했어요. 20분·25분에 쉬라고 알려 줄게요');
  else toast('연습 시간을 재기 시작했어요. 오늘 집중할 것 1개 정해 볼까요?', { action: '고르기', onAction: () => focusField('cue-0') }); /* focusField picks the open list's row */
}
/* quiet: the caller shows its own message. Returns the minutes added. */
function stopTimer(o = {}) {
  const tm = lsGet(LS_TIMER, null);
  if (!tm) return 0;
  lsSet(LS_TIMER, null);
  const add = Math.round((Date.now() - tm.start) / 60000);
  if (add > 240) { render(); editMinutes(tm.date, ((S.days[tm.date] || {}).minutes || 0) + add, '4시간 넘게 켜져 있었어요. 이 날 연습한 시간을 모두 합쳐서 확인해 주세요.', () => toast('기록하지 않았어요. 연필 버튼으로 직접 적을 수 있어요'), () => { const e = S.days[tm.date]; if (e && e.after == null && !Sheets.length) openAfterSheet(tm.date); }); return 0; }
  if (add >= 1) { const e = ensureDay(tm.date); e.minutes = (e.minutes || 0) + add; touch(tm.date); if (!o.quiet) toast(`${fmtMin(add)}을 기록했어요`); }
  else if (!o.quiet) toast('1분이 안 돼서 기록하지 않았어요');
  render();
  const e = S.days[tm.date];
  if (add >= 1 && e && e.after == null) openAfterSheet(tm.date);
  return add >= 1 ? add : 0;
}
function startRest() {
  const tm = lsGet(LS_TIMER, null);
  if (!tm) return;
  tm.rest = Date.now(); tm.cue = '';
  lsSet(LS_TIMER, tm); softRender();
  toast('쉬는 시간을 재요. 5~10분 완전히 쉬어요');
}
function resumeSing() {
  const tm = lsGet(LS_TIMER, null);
  if (!tm) return;
  tm.seg = Date.now(); tm.rest = 0; tm.cue = '';
  lsSet(LS_TIMER, tm); softRender();
  toast('다시 불러요. 20분이 되면 또 알려 줄게요');
}
function addWater(date) {
  const d = ensureDay(date);
  d.water = Math.min(8, (d.water || 0) + 1);
  touch(date); softRender();
  toast(`물 ${d.water}잔`);
}
const MIN_MS = 60000;
/* doing an exercise while '쉬는 중' means singing again */
function resumeQuiet() {
  const tm = lsGet(LS_TIMER, null);
  if (!tm || !tm.rest) return;
  tm.seg = Date.now(); tm.rest = 0; tm.cue = '';
  lsSet(LS_TIMER, tm);
}
/* 멈춤 규칙 3: 20·25분 부르면 쉬라고, 쉬는 동안 5·10분에 알려요. Each level fires once; after the phone slept only the latest one. */
function timerCue(tm, now) {
  if (!tm.seg) { tm.seg = now; tm.rest = 0; tm.cue = ''; lsSet(LS_TIMER, tm); return; } /* started before this version */
  const rank = { '': 0, s20: 1, r5: 1, s25: 2, r10: 2 };
  if (tm.rest && now - tm.rest >= 15 * MIN_MS && tm.cue === 'r10') { /* no answer to '다시 불러 볼까요?': count singing from the end of the rest */
    tm.seg = tm.rest + 10 * MIN_MS; tm.rest = 0; tm.cue = ''; lsSet(LS_TIMER, tm);
  }
  let lvl = '';
  if (tm.rest) { const r = now - tm.rest; lvl = r >= 10 * MIN_MS ? 'r10' : r >= 5 * MIN_MS ? 'r5' : ''; }
  else { const g = now - tm.seg; lvl = g >= 25 * MIN_MS ? 's25' : g >= 20 * MIN_MS ? 's20' : ''; }
  if (rank[lvl] <= (rank[tm.cue] || 0)) return;
  tm.cue = lvl;
  lsSet(LS_TIMER, tm);
  const buzz = p => { if (!S.recording && !Tuner.on()) vibrate(p); };
  const d = tm.date < todayStr() ? todayStr() : tm.date;
  if (lvl === 's20') { toast('20분 불렀어요. 25분이 되기 전에 5~10분 완전히 쉬어요', { action: '쉬기', onAction: startRest }); buzz([40, 80, 40]); }
  else if (lvl === 's25') { toast('25분이에요. 지금 5~10분 완전히 쉬어요. 물도 마셔요', { action: '쉬기', onAction: startRest }); buzz([60, 80, 60, 80, 60]); }
  else if (lvl === 'r5') { toast('5분 쉬었어요. 물 한 잔 마시고, 10분까지 쉬어도 좋아요', { action: '물 +1잔', onAction: () => addWater(d) }); buzz(40); }
  else if (lvl === 'r10') { toast('10분 쉬었어요. 다시 불러 볼까요?', { action: '다시 부르기', onAction: resumeSing }); buzz([40, 80, 40]); }
  softRender();
}
function tickTimer() {
  const tm = lsGet(LS_TIMER, null);
  const pill = $('#tb-timer');
  if (!tm) { if (pill) { pill.hidden = true; pill.classList.remove('warn', 'rest'); } return; }
  const now = Date.now();
  const t = fmtClock(now - tm.start);
  timerCue(tm, now);
  const resting = !!tm.rest, warn = !resting && tm.seg && now - tm.seg >= 20 * MIN_MS;
  if (pill) {
    pill.hidden = false; $('#tb-timer-t').textContent = t;
    pill.classList.toggle('warn', !!warn); pill.classList.toggle('rest', resting);
    pill.setAttribute('aria-label', '연습 중인 날로 가기' + (resting ? ', 쉬는 중' : warn ? ', 쉴 때예요' : ''));
  }
  const v = $('#timer-val');
  if (v) v.textContent = t;
  const sg = $('#timer-seg');
  if (sg && tm.seg) { /* after a rest, the time since singing again (the 20·25분 count) */
    sg.hidden = !resting && tm.seg - tm.start < 1000;
    sg.textContent = resting ? `쉬는 중 ${fmtClock(now - tm.rest)} · 5~10분 완전히 쉬기` : `다시 부른 지 ${fmtClock(now - tm.seg)}`;
  }
}
/* onCancel: called when the sheet is closed without saving */
function editMinutes(date, suggested, note, onCancel, onSaved) {
  const e = S.days[date];
  let val = suggested != null ? suggested : (e ? e.minutes : 0);
  const out = h('input', { class: 'input', type: 'number', inputmode: 'numeric', min: 0, max: 1440, value: val, 'aria-label': '연습 시간(분)', 'data-autofocus': '' });
  const quick = h('div', { class: 'btn-row' }, [-10, -5, 5, 10, 30].map(n => h('button', { class: 'btn soft sm', onclick: () => { out.value = Math.max(0, (parseInt(out.value, 10) || 0) + n); } }, (n > 0 ? '+' : '−') + Math.abs(n) + '분')));
  let s = null;
  let saved = false;
  const save = h('button', { class: 'btn ink', onclick: () => { const v = clampInt(out.value, 0, 1440, 0); const d = ensureDay(date); d.minutes = v; saved = true; touch(date); closeSheet(s, true); render(); toast(`연습 시간을 ${fmtMin(v)}으로 적었어요`); if (onSaved) onSaved(v); } }, '저장');
  s = openSheet({ title: `${fmtMD(date)} 연습 시간`, body: h('div', null, note ? h('p', { class: 'banner' }, note) : null, field('모두 몇 분 연습했나요?', out), quick), foot: [save], onClose: () => { if (!saved && onCancel) onCancel(); } });
}

/* ================= data helpers ================= */
function snapshotDrills(e) {
  if (e.drills && Object.keys(e.drills).length) return;
  e.drills = {};
  S.settings.drills.forEach(t => { e.drills[t.id] = { name: t.name, target: dayTarget(t, e.date || todayStr()), done: 0, times: [] }; });
}
/* a day keeps the name an item had then; the routine's renamed items show their name of today */
const OLD_DRILL_NAMES = { rs_lip: ['립롤', '입술 떨기 (립롤)'], rs_trill: ['혀 트릴', '혀 굴리기 (트릴)'], rs_book: ['책 진도 연습', '오늘의 단계 연습'] };
const dayDrillName = (id, s) => (OLD_DRILL_NAMES[id] && OLD_DRILL_NAMES[id].includes(s.name) && PR.BY_ID[id] ? PR.BY_ID[id].name : s.name) || '연습';
function drillList(date) {
  const e = S.days[date];
  const snap = (e && e.drills) || {};
  /* a past day keeps the drills it had then (adding or removing drills later doesn't rewrite it) */
  if (date !== todayStr() && Object.keys(snap).length) {
    const pos = id => { const i = S.settings.drills.findIndex(t => t.id === id); return i < 0 ? 1e3 : i; };
    return Object.keys(snap).sort((a, b) => pos(a) - pos(b)).map(id => {
      const s = snap[id], t = S.settings.drills.find(x => x.id === id);
      return { id, name: (t && t.name) || dayDrillName(id, s), memo: t ? t.memo : '', timed: !!(t && t.timed), target: s.target, done: Math.min(s.done || 0, s.target), times: s.times || [] };
    });
  }
  const list = S.settings.drills.map(t => {
    const s = snap[t.id];
    const target = s ? s.target : dayTarget(t, date);
    return { id: t.id, name: t.name, memo: t.memo, timed: t.timed, target, done: s ? Math.min(s.done || 0, target) : 0, times: (s && s.times) || [] };
  });
  for (const id in snap) {
    const s = snap[id];
    if (!list.some(x => x.id === id) && (s.done || 0) > 0) list.push({ id, name: dayDrillName(id, s), memo: '', timed: false, target: s.target, done: Math.min(s.done, s.target), times: s.times || [], orphan: true });
  }
  return list;
}
function drillsAllDone(date) {
  if (date === todayStr()) { const l = drillList(date).filter(d => !d.orphan && counts(date, d.id)); return l.length > 0 && l.every(d => d.done >= d.target); }
  const e = S.days[date];
  if (!e || !e.drills) return false;
  const v = Object.keys(e.drills).filter(id => counts(date, id)).map(id => e.drills[id]);
  return v.length > 0 && v.every(d => (d.done || 0) >= (d.target || 1));
}
/* ---------- 노래 전 루틴 (practice.js) inside 기초 연습 ---------- */
const grpLabel = k => { const g = PR.GROUPS.find(x => x.k === k); return g ? (g.n ? `${g.n} ${g.name}` : g.name) : ''; };
const routineOn = () => S.settings.drills.some(d => PR.BY_ID[d.id]);
const hissId = () => (S.settings.routine && S.settings.routine.hiss) || 'dr_hiss';
const pantId = () => (S.settings.routine && S.settings.routine.pant) || 'dr_pant';
/* which step an item belongs to; the user's own 히싱·개호흡 join ② 호흡, anything else is '그 밖의 연습' */
function grpOf(id) {
  if (PR.BY_ID[id]) return PR.BY_ID[id].g;
  if (!routineOn()) return null;
  return id === hissId() || id === pantId() ? 'r2' : 'rx';
}
const isLight = g => !!(PR.GROUPS.find(x => x.k === g) || {}).light;
/* ①~③ = 준비·호흡·입술 떨기·혀 굴리기: what a light day (멈춤 규칙 2) still does */
const LIGHT_NAMES = PR.GROUPS.filter(g => g.light).map(g => g.name).join('·');
const RT_MIN = PR.GROUPS.reduce((a, g) => a + g.min, 0);
/* 멈춤 규칙 2: the day before ended with 목 상태 5 or lower → only steps ①~③ today (returns that score) */
function restInfo(date) { const y = S.days[addDays(date, -1)]; return y && y.after != null && y.after <= 5 ? y.after : null; }
const restDay = date => restInfo(date) != null;
/* was the routine part of that day (today: the settings; a past day: its own record) */
const routineOnDay = date => (date === todayStr() ? routineOn() : !!(S.days[date] && Object.keys(S.days[date].drills || {}).some(k => PR.BY_ID[k] || PR.LEGACY_IDS.includes(k))));
/* a day sung on the lecture's routine (before the update): its own items decide it, the book's don't count yet */
const legacyDay = date => { const e = S.days[date]; return !!(e && e.drills && Object.keys(e.drills).some(k => PR.LEGACY_IDS.includes(k) && e.drills[k].done > 0)); };
/* does this item count toward the day's progress and stamp */
function counts(date, id) {
  if (PR.BY_ID[id] && legacyDay(date)) return false;
  if (!restDay(date) || !routineOnDay(date)) return true;
  if (PR.LEGACY_IDS.includes(id)) return PR.LEGACY_LIGHT.includes(id);
  return PR.BY_ID[id] ? isLight(PR.BY_ID[id].g) : id === hissId() || id === pantId();
}
/* 히싱: 1주 20초 → 2주 25초 → 3주 30초 → 4주 35초, counted from the day the routine was added */
function hissWeek(date) {
  const r = S.settings.routine;
  if (!r || !r.start || date < r.start) return null;
  return Math.min(4, Math.floor(daysBetween(r.start, date) / 7) + 1);
}
const hissSec = date => { const w = hissWeek(date); return w ? PR.HISS_SEC[w - 1] : null; };
/* '지금: 엄지 물고 (2/3)' — which part of an item the next check is, while its count is still the lecture's */
function phaseOf(d) {
  const p = PR.BY_ID[d.id];
  if (!p || !p.ph) return null;
  if (d.target !== p.ph.reduce((a, x) => a + x[1], 0) || d.done >= d.target) return null;
  let before = 0;
  for (const [label, n] of p.ph) { if (d.done < before + n) return { label, i: d.done - before + 1, n }; before += n; }
  return null;
}
const hasKeys = d => (PR.BY_ID[d.id] ? !!PR.BY_ID[d.id].keys : SCALE_DRILL.test(d.name));
function pronText(p) {
  if (!p) return '';
  return [p.v ? `모음 ${p.v}(${PR.syl('ㅁ', p.v)})` : '', p.c ? `자음 ${p.c}(${PR.syl(p.c, p.v || 'ㅓ')})` : ''].filter(Boolean).join(' · ');
}
/* the last day before this one that has a 발음 찾기 result for key 'v' or 'c' */
function lastPron(date, key) {
  const ds = Object.keys(S.days).filter(d => d < date && S.days[d].pron && S.days[d].pron[key]).sort();
  return ds.length ? { date: ds[ds.length - 1], p: S.days[ds[ds.length - 1]].pron } : null;
}
/* 멈춤 규칙 4: days with 쉰 소리·따가움·긁힘 (or '그날은 끝') running for two weeks, not broken by a clear day
   or by more than 7 days without a record */
function soreSince(date) {
  const sym = d => { const e = S.days[d]; return !!e && (e.throat.some(t => SORE.includes(t)) || !!e.stop); };
  const clear = d => { const e = S.days[d]; return !!e && hasContent(e) && !sym(d) && (e.throat.includes('맑음') || (e.cond || 0) >= 4 || (e.after || 0) >= 7); };
  let L = null;
  for (let i = 0; i <= 2; i++) { const d = addDays(date, -i); if (sym(d)) { L = d; break; } if (clear(d)) return null; }
  if (!L) return null;
  let F = L, n = 1, gap = 0;
  for (let i = 1; i <= 60; i++) {
    const d = addDays(L, -i);
    if (clear(d)) break;
    if (sym(d)) { F = d; n++; gap = 0; } else if (++gap > 7) break;
  }
  if (daysBetween(F, L) < 13 || n < 3) return null;
  const seen = new Set();
  for (let d = F; d <= L; d = addDays(d, 1)) { const e = S.days[d]; if (e) { e.throat.forEach(t => { if (SORE.includes(t)) seen.add(t); }); if (e.stop) seen.add('긁히거나 따끔함'); } }
  return { since: F, n, what: SORE.concat('긁히거나 따끔함').filter(t => seen.has(t)) };
}
function uiSet(k, v) { const u = lsGet(LS_UI, {}); if (v == null) delete u[k]; else u[k] = v; lsSet(LS_UI, u); }
function bestTime(id) {
  let best = null;
  for (const d in S.days) { const s = S.days[d].drills && S.days[d].drills[id]; if (s && s.times) for (const t of s.times) if (!best || t > best.sec) best = { sec: t, date: d }; }
  return best;
}
function bestHigh() {
  let best = null;
  for (const d in S.days) { const m = S.days[d].high; if (m != null && (!best || m > best.m)) best = { m, date: d }; }
  return best;
}
function streak() {
  let d = todayStr();
  if (!hasContent(S.days[d])) d = addDays(d, -1);
  let n = 0;
  while (hasContent(S.days[d])) { n++; d = addDays(d, -1); }
  return n;
}
function prevEntryDate(date) {
  const ds = entryDates().filter(d => d < date);
  return ds.length ? ds[ds.length - 1] : null;
}
function allItems() {
  const out = [];
  for (const d of Object.keys(S.days).sort().reverse()) {
    const e = S.days[d];
    for (const kind of ['bad', 'fb', 'good']) for (const it of e[kind]) out.push({ date: d, kind, it });
  }
  return out;
}
function findItem(date, kind, id) { const e = S.days[date]; return e ? e[kind].find(x => x.id === id) : null; }
function mutItem(date, kind, id, fn) { const it = findItem(date, kind, id); if (!it) return; fn(it); touch(date); }
function findRec(date, id) { const e = S.days[date]; return e ? e.recs.find(x => x.id === id) : null; }
/* the day a recording belongs to now (it can be moved to another date) */
function recHomeOf(id) { for (const d in S.days) if (S.days[d].recs.some(x => x.id === id)) return d; return null; }
function songLib() {
  const map = new Map();
  const get = (k, title, d) => { let L = map.get(k); if (!L) { L = { key: k, title, artist: '', tone: '', memo: '', dates: [], recs: [], notes: [], first: d, last: d }; map.set(k, L); } return L; };
  for (const d of Object.keys(S.days).sort()) {
    const e = S.days[d];
    for (const s of e.songs) {
      const k = normKey(s.title); if (!k) continue;
      const L = get(k, s.title, d);
      if (!L.dates.includes(d)) L.dates.push(d);
      L.title = s.title; L.last = d;
      if (s.artist) L.artist = s.artist;
      if (s.tone) L.tone = s.tone;
      if (s.note || s.tone) L.notes.push({ d, note: s.note || '', tone: s.tone || '' });
    }
    for (const r of e.recs) {
      if (!r.song) continue;
      const L = get(r.song, r.songTitle || r.song, d);
      L.recs.push({ d, r });
      if (!L.dates.includes(d)) L.dates.push(d);
      if (d > L.last) L.last = d;
      if (d < L.first) L.first = d;
    }
  }
  for (const m of (S.settings.songs || [])) { const L = map.get(m.k); if (L) { if (m.artist) L.artist = m.artist; L.memo = m.memo || ''; L.status = m.status || ''; L.cat = m.cat || null; } }
  return map;
}
function defaultSongKey(date) { const e = S.days[date]; return e && e.songs.length ? normKey(e.songs[e.songs.length - 1].title) : ''; }
function songTitleFor(date, key) {
  if (!key) return '';
  const e = S.days[date];
  const s = e && e.songs.find(x => normKey(x.title) === key);
  if (s) return s.title;
  const L = songLib().get(key);
  return L ? L.title : '';
}
function songSelect(date, current) {
  const sel = h('select', { class: 'input', 'aria-label': '어떤 노래의 녹음인지' });
  sel.append(h('option', { value: '' }, '노래 지정 안 함'));
  const e = S.days[date];
  const todayKeys = new Set();
  if (e && e.songs.length) {
    const g = h('optgroup', { label: '이 날 부른 노래' });
    e.songs.forEach(s => { const k = normKey(s.title); todayKeys.add(k); g.append(h('option', { value: k }, s.title)); });
    sel.append(g);
  }
  // Match songLib's title and date precedence without allocating its notes and take history.
  const choices = new Map();
  for (const day of Object.keys(S.days).sort()) {
    const entry = S.days[day];
    for (const song of entry.songs) {
      const key = normKey(song.title);
      if (key && !todayKeys.has(key)) choices.set(key, { key, title: song.title, last: day });
    }
    for (const r of entry.recs) {
      if (!r.song || todayKeys.has(r.song)) continue;
      const choice = choices.get(r.song);
      if (choice) choice.last = day;
      else choices.set(r.song, { key: r.song, title: r.songTitle || r.song, last: day });
    }
  }
  const others = Array.from(choices.values()).sort((a, b) => b.last.localeCompare(a.last));
  if (others.length) { const g = h('optgroup', { label: '다른 노래' }); others.forEach(L => g.append(h('option', { value: L.key }, L.title))); sel.append(g); }
  sel.value = current || '';
  return sel;
}

/* ================= song search: a few letters, 초성 or the singer — like a karaoke remote ================= */
function linkSong(key, cat, artist, forceArtist) {
  let m = S.settings.songs.find(x => x.k === key);
  if (!m) { m = { k: key, artist: '', memo: '', status: '', cat: null }; S.settings.songs.push(m); }
  m.cat = cat ? normCat(cat) : null;
  if (artist && (forceArtist || !m.artist)) m.artist = artist;
  touchSettings();
}
const catOf = it => normCat({ src: it.src, id: it.id, title: it.title, artist: it.artist, album: it.album, art: it.art, prev: it.prev, year: it.year, ms: it.ms, genre: it.genre });
/* the diary's song that a title means — '사건의지평선' and '사건의 지평선' are the same song */
function findSong(title, lib) {
  lib = lib || songLib();
  const L = lib.get(normKey(title));
  if (L) return L;
  const f = SS.fold(title);
  return f ? Array.from(lib.values()).find(x => SS.fold(x.title) === f) || null : null;
}
function libMatches(q, skip) {
  const out = [];
  for (const L of songLib().values()) {
    if (skip && skip.has(L.key)) continue;
    const s = Math.max(SS.match(q, L.title), SS.match(q, L.artist || '') * 0.8);
    if (s > 0) out.push({ L, s });
  }
  return out.sort((a, b) => b.s - a.s || b.L.dates.length - a.L.dates.length || b.L.last.localeCompare(a.L.last)).slice(0, 4).map(x => x.L);
}
function artThumb(url, size = 40) {
  const box = h('span', { class: 'sg-art', style: `width:${size}px;height:${size}px`, 'aria-hidden': 'true' }, icon('music', Math.round(size * 0.46)));
  if (url) {
    const img = h('img', { alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', width: size, height: size });
    img.addEventListener('load', () => box.classList.add('has'));
    img.addEventListener('error', () => img.remove());
    img.src = url;
    box.append(img);
  }
  return box;
}
/* Suggestions under a song-title input.
   opts: onPick({ title, artist, key?, cat? }), free (offer adding the typed text), onFree(text),
         skip() → keys to leave out, local (default true), online (default true), always (show without focus) */
function SongSuggest(inp, opts) {
  const box = h('div', { class: 'sg', hidden: true, role: 'listbox', id: uid('sg'), 'aria-label': '노래 찾기 결과' });
  inp.setAttribute('role', 'combobox');
  inp.setAttribute('aria-autocomplete', 'list');
  inp.setAttribute('aria-expanded', 'false');
  inp.setAttribute('aria-controls', box.id);
  let seq = 0, timer = 0, net = { q: '', state: 'idle', items: [] }, active = -1, picks = [], dirty = !!opts.always, shown = false;
  const keep = ev => ev.preventDefault(); /* tapping a suggestion keeps the keyboard up */
  const online = () => opts.online !== false && S.settings.songSearch !== false;
  const hide = () => { box.hidden = true; shown = false; active = -1; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const cancel = () => { clearTimeout(timer); seq++; if (net.state === 'loading') net = { q: '', state: 'idle', items: [] }; };
  const pick = p => {
    cancel();
    hide();
    if (p.free != null) opts.onFree(p.free); else opts.onPick(p);
  };
  /* keep the list in sight above the keyboard */
  const reveal = () => {
    const vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight;
    const r = inp.getBoundingClientRect();
    if (r.top < vh * 0.42) return;
    const sb = inp.closest('.sheet-body');
    if (sb) sb.scrollBy({ top: r.top - sb.getBoundingClientRect().top - 8, behavior: smooth() });
    else window.scrollBy({ top: r.top - stickyBottom() - 8, behavior: smooth() });
  };
  const draw = () => {
    const q = inp.value.trim();
    if (!q || !dirty || (!opts.always && document.activeElement !== inp)) { hide(); return; }
    const rows = [];
    picks = [];
    const option = (content, p, cls) => {
      const i = picks.length;
      picks.push(p);
      return h('button', { type: 'button', class: 'sg-item' + (cls ? ' ' + cls : ''), role: 'option', id: `${box.id}-${i}`, 'aria-selected': String(i === active), tabindex: -1, onpointerdown: keep, onmousedown: keep, onclick: () => pick(p) }, content);
    };
    const skipKeys = opts.skip ? opts.skip() : null;
    const local = opts.local === false ? [] : libMatches(q, skipKeys);
    if (local.length) {
      rows.push(h('div', { class: 'sg-h' }, '내가 부른 노래'));
      local.forEach(L => rows.push(option([artThumb(L.cat && L.cat.art, 40), h('span', { class: 'sg-t' }, h('b', null, L.title), h('small', null, [L.artist, `${L.dates.length}일 연습`].filter(Boolean).join(' · ')))], { title: L.title, artist: L.artist, key: L.key })));
    }
    const term = SS.onlineTerm(q);
    let items = [];
    if (online() && term) {
      const mine = new Set([...(opts.local === false ? [] : Array.from(songLib().values()).map(L => SS.fold(L.title))), ...Array.from(skipKeys || []).map(k => SS.fold(k))]);
      items = net.q === term ? net.items.filter(it => !mine.has(SS.fold(SS.cleanTitle(it.title)))).slice(0, 6) : [];
      if (items.length) {
        rows.push(h('div', { class: 'sg-h' }, '노래 찾기'));
        items.forEach(it => rows.push(option([artThumb(it.art, 40), h('span', { class: 'sg-t' }, h('b', null, it.title), h('small', null, [it.artist, it.album && it.album !== it.title ? it.album.replace(/ - (Single|EP)$/, '') : '', it.year].filter(Boolean).join(' · ')))], { title: SS.cleanTitle(it.title), artist: it.artist, cat: catOf(it) })));
      }
      const busy = net.q !== term || net.state === 'loading';
      const st = busy ? '노래 찾는 중…'
        : net.state === 'offline' ? '인터넷에 연결되지 않아서 내가 부른 노래에서만 찾았어요.'
        : net.state === 'busy' ? '검색이 잠깐 몰렸어요. 1분쯤 뒤에 다시 찾아요.'
        : net.state === 'error' ? '노래를 찾지 못했어요. 인터넷 연결을 확인해 주세요.'
        : !items.length && !local.length ? `‘${term}’에 맞는 노래를 찾지 못했어요.` : '';
      if (st) rows.push(h('div', { class: 'sg-status' + (busy ? ' busy' : ''), role: 'status' }, st));
    }
    if (opts.free) rows.push(option([h('span', { class: 'sg-art plus', 'aria-hidden': 'true' }, icon('plus', 18)), h('span', { class: 'sg-t' }, h('b', null, `‘${q}’ 그대로 추가`))], { free: q }, 'free'));
    if (items.length) rows.push(h('div', { class: 'sg-src' }, 'Apple Music 곡 정보'));
    box.replaceChildren(...rows);
    const was = shown;
    box.hidden = !rows.length;
    shown = !box.hidden;
    inp.setAttribute('aria-expanded', String(shown));
    if (shown && !was && !opts.always) setTimeout(reveal, 60);
  };
  let retry = 0;
  const search = async () => {
    if (!inp.isConnected) return;
    const term = SS.onlineTerm(inp.value.trim());
    if (!term || !online() || (net.q === term && (net.state === 'done' || net.state === 'loading'))) return;
    const my = ++seq;
    net = { q: term, state: 'loading', items: [] };
    draw();
    try {
      const items = await SS.Catalog.search(term, url => Net.getJson(url));
      if (my !== seq) return;
      net = { q: term, state: 'done', items };
    } catch (e) {
      if (my !== seq) return;
      net = { q: term, state: e && e.offline ? 'offline' : e && e.busy ? 'busy' : 'error', items: [] };
      /* rate limited: try again by itself once the pause is over */
      if (net.state === 'busy') { clearTimeout(retry); retry = setTimeout(() => { if (inp.isConnected && SS.onlineTerm(inp.value.trim()) === term) { net = { q: '', state: 'idle', items: [] }; search(); } }, Math.max(0, SS.Catalog.coolUntil - Date.now()) + 100); }
    }
    if (inp.isConnected) draw();
  };
  inp.addEventListener('input', () => {
    dirty = true; active = -1;
    draw();
    clearTimeout(timer);
    timer = setTimeout(search, 380);
  });
  inp.addEventListener('focus', () => { if (dirty && inp.value.trim()) { draw(); clearTimeout(timer); timer = setTimeout(search, 60); } });
  inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp && !opts.always) hide(); }, 160));
  inp.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && !box.hidden && !opts.always) { ev.stopPropagation(); hide(); return; }
    if (box.hidden || !picks.length || (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp')) return;
    ev.preventDefault();
    active = (active + (ev.key === 'ArrowDown' ? 1 : -1) + picks.length) % picks.length;
    draw();
    inp.setAttribute('aria-activedescendant', `${box.id}-${active}`);
  });
  /* Enter while a suggestion is highlighted picks it */
  box.takeActive = () => { if (!box.hidden && active >= 0 && picks[active]) { pick(picks[active]); return true; } return false; };
  box.search = () => { dirty = true; draw(); search(); };
  box.cancel = cancel;
  return box;
}
/* album art, singer, and quick ways to hear the original / find an MR / read the lyrics */
/* 찾아보기: the outside links for a song (preview, YouTube, MR, lyrics search, karaoke number) */
function SongLinks(L) {
  const c = L.cat;
  const q = [L.title, L.artist].filter(Boolean).join(' ');
  const enc = encodeURIComponent;
  return h('div', { class: 'hero-links' },
    c && c.prev ? h('button', { class: 'btn soft sm', onclick: ev => Preview.toggle(c.prev, ev.currentTarget) }, icon('play', 16), '원곡 미리듣기') : null,
    h('button', { class: 'btn soft sm', onclick: () => Native.openUrl(`https://www.youtube.com/results?search_query=${enc(q)}`) }, icon('video', 17), '유튜브'),
    h('button', { class: 'btn soft sm', onclick: () => Native.openUrl(`https://www.youtube.com/results?search_query=${enc(q + ' MR')}`) }, icon('music', 16), 'MR 찾기'),
    h('button', { class: 'btn soft sm', onclick: () => Native.openUrl(`https://m.search.naver.com/search.naver?query=${enc(q + ' 가사')}`) }, icon('search', 16), '가사 검색'),
    h('button', { class: 'btn soft sm', onclick: () => Native.openUrl(`https://m.search.naver.com/search.naver?query=${enc(q + ' 노래방 번호')}`) }, icon('search', 16), '노래방 번호'));
}
function SongHero(L, key, onChange, beforeLink, o = {}) {
  const c = L.cat;
  const sub = [L.artist, c && c.album && c.album !== L.title ? c.album.replace(/ - (Single|EP)$/, '') : '', c && c.year].filter(Boolean).join(' · ');
  return h('div', { class: 'hero' },
    h('div', { class: 'hero-top' },
      artThumb(c && c.art ? c.art.replace(/\/100x100bb\./, '/200x200bb.') : '', 64),
      h('div', { class: 'hero-t' },
        h('b', null, L.title),
        h('span', { class: sub ? '' : 'hint' }, sub || '가수는 아래에 적거나 실제 노래와 연결하면 채워져요'),
        h('button', { class: 'link', onclick: () => { if (beforeLink) beforeLink(); openSongLink(key, onChange); } }, icon('link', 15), c ? '다른 노래로 연결' : '실제 노래와 연결하기'))),
    o.noLinks ? null : SongLinks(L));
}
function openSongLink(key, onDone) {
  const L = songLib().get(key);
  if (!L) return;
  const inp = h('input', { class: 'input', type: 'search', value: [L.title, L.artist].filter(Boolean).join(' '), enterkeyhint: 'search', autocomplete: 'off', spellcheck: 'false', 'aria-label': '연결할 노래 찾기' });
  let s = null;
  const done = msg => { closeSheet(s, true); if (onDone) onDone(); toast(msg); };
  const sugg = SongSuggest(inp, { local: false, always: true, onPick: p => { linkSong(key, p.cat, p.artist, true); done(`연결했어요: ${p.title}${p.artist ? ` - ${p.artist}` : ''}`); } });
  s = openSheet({
    title: '실제 노래와 연결',
    body: h('div', null,
      h('p', { class: 'hint', style: 'margin-bottom:10px' }, `‘${L.title}’에 맞는 곡을 고르면 앨범 사진, 가수, 원곡 미리듣기가 붙어요. 일기에 적은 제목은 그대로예요.`),
      S.settings.songSearch === false ? h('p', { class: 'banner' }, '설정에서 ‘실제 노래 검색’이 꺼져 있어요.') : null,
      inp, sugg,
      L.cat ? h('button', { class: 'btn ghost danger wide', style: 'margin-top:14px', onclick: () => { linkSong(key, null); done('연결을 풀었어요'); } }, icon('x', 17), '연결 풀기') : null)
  });
  sugg.search();
}

/* ================= scale practice: press a key, hear the exercise start from it ================= */
const mod12 = n => ((n % 12) + 12) % 12;
/* Sampled grand piano on the Web Audio clock; no synthetic fallback timbre. */
const Piano = window.GrandPiano;
/* the last note of an exercise rings this many seconds longer than its written length, so it can be held and heard */
const LAST_HOLD = 0.4;
const Synth = {
  nodes: [], timers: [], master: null, seq: 0, onAbort: null,
  /* starts loading the piano so the first note is already the real one */
  prepare() { const ctx = Sound.get(); if (ctx) Piano.load(ctx).catch(() => {}); },
  /* a recorded piano note: clickless attack, held for dur, then register-adaptive damper release */
  sample(ctx, midi, t, dur, vol, isLast = false) {
    const h = Piano.scheduleNote(ctx, this.out(ctx), midi, t, dur, vol, isLast);
    if (!h) return false;
    this.nodes.push(h);
    if (this.nodes.length > 80) this.nodes = this.nodes.filter(n => n.end > ctx.currentTime);
    return true;
  },
  out(ctx) {
    if (!this.master || this.master.context !== ctx) {
      if (this.master && this.master.dispose) try { this.master.dispose(); } catch (e) { /* ignore */ }
      const rev = !S.settings || !S.settings.scale || S.settings.scale.reverb !== false;
      this.master = Object.assign({ context: ctx }, Piano.createMaster(ctx, { reverb: rev }));
    }
    return this.master.input;
  },
  setReverb(on) { if (this.master && this.master.setReverb) this.master.setReverb(on); },
  tone(ctx, midi, t, dur, vol, isLast = false) {
    return this.sample(ctx, midi, t, dur, vol, isLast);
  },
  /* warm acoustic woodblock tap for the sing-back beats (accented on downbeats) */
  tick(ctx, t, accent = false) {
    const h = Piano.scheduleWoodblock(ctx, this.out(ctx), t, accent);
    if (h) this.nodes.push(h);
  },
  /* one tone sliding through notes (the book's 'squeaky door' inflection): midis[i] is reached at times[i] */
  glideTone(ctx, midis, times, end, vol) {
    const h = Piano.scheduleGlide(ctx, this.out(ctx), midis, times, end, vol);
    if (h) this.nodes.push(h);
  },
  async one(midi, dur = 0.5, vol = 0.25, when = 0) {
    const ctx = Sound.get(), seq = this.seq;
    if (!ctx) return;
    try { await Piano.load(ctx, [midi], vol); } catch (e) { return; }
    if (this.seq === seq) this.tone(ctx, midi, ctx.currentTime + when + 0.015, dur, vol, false);
  },
  /* steps: semitones above root. onStep(i, pass) as each note is heard — pass 'play' for the piano, 'sing' for
     the sing-back beats (echo); onEnd(finished) after the last one (true), or when the playback is cut off (false).
     d / tie / st / glide: a book exercise's rhythm (see scales.js); without d every note is a beat.
     nextRoot: optional root of the upcoming automatic round, silently prefetched while this round plays. */
  async play(root, steps, { bpm, chord, echo, onStep, onEnd, d, tie, st, glide, nextRoot }) {
    this.stop();
    const my = ++this.seq;
    const ctx = Sound.get();
    if (!ctx) return false;
    if (ctx.state !== 'running') { try { await ctx.resume(); } catch (e) { /* ignore */ } }
    if (my !== this.seq) return false; /* stopped or replaced while the audio was waking up */
    const midis = steps.map(s => root + s);
    const loadNotes = glide ? [Piano.glideSampleMidi(midis), midis[0]].filter(m => m != null) : midis;
    /* Wait for the actual notes, rather than changing to a cheap oscillator if decoding is slow. */
    try {
      await Promise.all([Piano.load(ctx, loadNotes, 0.27), chord ? Piano.load(ctx, [root, root + 3, root + 4, root + 7], 0.13) : Promise.resolve()]);
    } catch (e) {
      if (my === this.seq) { toast('피아노 소리를 준비하지 못했어요. 다시 눌러 주세요.'); if (onEnd) onEnd(false); }
      return false;
    }
    if (my !== this.seq) return false;
    const beat = 60 / bpm;
    const lat = ctx.outputLatency || ctx.baseLatency || 0; /* highlights follow what is heard, not what is scheduled */
    const at = t => Math.max(0, (t + lat - ctx.currentTime) * 1000);
    let t0 = ctx.currentTime + 0.08;
    const dest = this.out(ctx);
    if (chord) {
      const minor = steps.some(s => mod12(s) === 3) && !steps.some(s => mod12(s) === 4);
      const hs = Piano.scheduleChord(ctx, dest, root, [0, minor ? 3 : 4, 7], t0, beat * 1.7, 0.13);
      if (hs && hs.length) this.nodes.push(...hs);
      t0 += beat * 2.2;
    }
    /* when each note starts and how many beats it lasts */
    const len = i => i === steps.length - 1 ? 0.6 : (d && d[i] > 0 ? d[i] : 1);
    const starts = [];
    let pos = 0;
    steps.forEach((off, i) => { starts.push(pos); pos += len(i); });
    const held = i => !!(tie && tie.includes(i)); /* goes on from the note before: no new strike */
    const last = steps.length - 1;
    if (glide) this.glideTone(ctx, midis, starts.map(b => t0 + b * beat), t0 + (pos - 0.2) * beat + LAST_HOLD, 0.24);
    steps.forEach((off, i) => {
      const t = t0 + starts[i] * beat;
      if (!glide && !held(i)) {
        let sound = len(i), j = i + 1;
        for (; held(j); j++) sound += len(j);
        const dur = st && st.includes(i) ? Math.min(sound, 1) * 0.45 : sound * 0.94;
        const isLast = j - 1 === last;
        const vol = Piano.phraseVol(0.27, i, steps, d);
        this.tone(ctx, root + off, t, dur * beat + (isLast ? LAST_HOLD : 0), vol, isLast);
      }
      this.timers.push(setTimeout(() => onStep && onStep(i, 'play'), at(t)));
    });
    let end = t0 + pos * beat + LAST_HOLD + 0.18;
    if (echo) {
      const s0 = end + beat * 0.6;
      steps.forEach((off, i) => { const t = s0 + starts[i] * beat; if (!held(i)) this.tick(ctx, t, i % 3 === 0); this.timers.push(setTimeout(() => onStep && onStep(i, 'sing'), at(t))); });
      end = s0 + pos * beat;
    }
    /* Silently pre-decode the next automatic round while this round plays, preventing inter-round decode stutter */
    if (nextRoot != null && typeof Piano.prefetch === 'function') {
      const nextMidis = steps.map(s => nextRoot + s);
      const nextLoad = glide ? [Piano.glideSampleMidi(nextMidis), nextMidis[0]].filter(m => m != null) : nextMidis;
      Piano.prefetch(ctx, nextLoad, 0.27);
      if (chord) Piano.prefetch(ctx, [nextRoot, nextRoot + 3, nextRoot + 4, nextRoot + 7], 0.13);
    }
    this.onAbort = onEnd ? () => onEnd(false) : null;
    this.timers.push(setTimeout(() => { this.timers = []; this.onAbort = null; if (onEnd) onEnd(true); }, at(end)));
    return true;
  },
  stop() {
    this.seq++;
    this.timers.forEach(clearTimeout); this.timers = [];
    const ctx = Sound.ctx;
    if (ctx) {
      const now = ctx.currentTime;
      this.nodes.forEach(n => {
        try {
          /* a note that hasn't started is simply cut off; ramping it from the default gain would pop */
          if (n.t > now - 0.01) n.g.disconnect();
          else { n.g.gain.cancelScheduledValues(now); n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value), now); n.g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06); }
        } catch (e) { /* ignore */ }
        n.os.forEach(o => { try { o.stop(now + 0.08); } catch (e) { /* already stopped */ } });
      });
    }
    this.nodes = [];
    const cb = this.onAbort;
    this.onAbort = null;
    if (cb) cb();
  }
};
/* '내 음 보기': the pitch you sing, from the microphone */
const Tuner = {
  stream: null, src: null, an: null, raf: 0, buf: null, hist: [], last: 0, gen: 0,
  /* onPitch(midi or null) ~14 times a second; onLost() if the mic goes away by itself */
  async start(onPitch, onLost) {
    const ctx = Sound.get();
    if (!ctx || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { const e = new Error('unsupported'); e.name = 'NotSupportedError'; throw e; }
    const gen = ++this.gen;
    /* raw input like the recorder: echo cancellation would put Android into call mode (quieter, call-quality sound) */
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    if (gen !== this.gen) { stream.getTracks().forEach(t => t.stop()); return false; } /* switched off or closed while the mic was opening */
    this.teardown();
    try {
      this.stream = stream;
      this.src = ctx.createMediaStreamSource(stream);
      this.an = ctx.createAnalyser(); this.an.fftSize = 2048;
      this.src.connect(this.an);
      this.buf = new Float32Array(this.an.fftSize);
      this.hist = [];
      const tr = stream.getAudioTracks()[0];
      if (tr) tr.onended = () => { if (this.stream === stream) { this.stop(); if (onLost) onLost(); } };
    } catch (e) { this.stop(); throw e; }
    const loop = ts => {
      if (!this.an) return;
      if (ts - this.last > 70) {
        this.last = ts;
        this.an.getFloatTimeDomainData(this.buf);
        const f = SK.detectPitch(this.buf, ctx.sampleRate);
        this.hist.push(f ? SK.midiOf(f) : null);
        if (this.hist.length > 5) this.hist.shift();
        const v = this.hist.filter(x => x != null).sort((a, b) => a - b);
        onPitch(v.length >= 3 ? v[v.length >> 1] : null); /* median of the last few, once the voice is steady */
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    return true;
  },
  teardown() {
    cancelAnimationFrame(this.raf);
    try { if (this.src) this.src.disconnect(); } catch (e) { /* ignore */ }
    if (this.stream) this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); });
    this.stream = this.src = this.an = null;
  },
  stop() { this.gen++; this.teardown(); },
  on() { return !!this.stream; }
};
const TEMPOS = [['아주 느리게', 40], ['느리게', 60], ['보통', 80], ['빠르게', 100], ['매우 빠르게', 130]];
const BLACK_PC = [1, 3, 6, 8, 10];
const scalePats = () => SK.BOOK.concat(SK.PRESETS, S.settings.scale.custom);
const bookOf = id => SK.BOOK.find(b => b.id === id) || null;
const bookNow = () => SK.BOOK[S.settings.book.cur - 1] || SK.BOOK[PR.BOOK_FIRST - 1];
const stageOf = no => PR.STAGES.find(g => no >= g.from && no <= g.to) || null;
/* the exercise a routine item plays now: 책 진도 → the one you are on; 립롤 / 혀 트릴 → the one for the next check */
function drillPat(date, id) {
  const rt = PR.BY_ID[id];
  if (!rt) return null;
  if (rt.book) {
    const d = drillList(date).find(x => x.id === id), plan = bookPlan(date), sl = bookSlots(plan, d ? d.target : plan.target);
    return SK.BOOK[sl[Math.min(d ? d.done : 0, sl.length - 1)] - 1].id;
  }
  if (!rt.pats) return null;
  const d = drillList(date).find(x => x.id === id), done = d ? d.done : 0;
  let before = 0;
  for (let i = 0; i < rt.ph.length; i++) { before += rt.ph[i][1]; if (done < before) return rt.pats[i]; }
  return rt.pats[rt.pats.length - 1];
}
/* ---------- 오늘의 강도, 약점 맞춤 and 골고루 (practice.js LEVELS, WEAKNESSES, AXES, reviewPicksDetailed) ---------- */
const BOOK_RT = PR.ITEMS.find(x => x.book);
const bookItem = () => S.settings.drills.find(d => d.id === BOOK_RT.id) || null;
/* a day after a sore throat (멈춤 규칙 2) is 가볍게 without changing the setting */
const planLevel = date => (restDay(date) ? PR.LEVEL.light : PR.levelOf(S.settings.plan.level) || PR.LEVEL.base);
/* active vocal weakness focus for `date`: explicit user pick, or top diary-detected weakness when set to 'auto' */
function activeFocus(date) {
  const f = S.settings.plan && S.settings.plan.focus;
  if (!f) return '';
  if (f === 'auto') {
    const det = PR.detectWeaknesses ? PR.detectWeaknesses(S.days, date, 14) : [];
    return det.length ? det[0].k : '';
  }
  return PR.weaknessOf && PR.weaknessOf(f) ? f : '';
}
function setFocus(k, after) {
  const val = k === 'auto' ? 'auto' : (PR.weaknessOf && PR.weaknessOf(k) ? k : '');
  if (S.settings.plan.focus === val) { if (after) after(); return; }
  S.settings.plan = Object.assign({}, S.settings.plan, { focus: val, at: Date.now() });
  const t = bookItem();
  if (t) applyTargetToday(t.id, dayTarget(t, todayStr()));
  touchSettings(); softRender();
  if (after) after();
}
/* ④ for a day: main exercise (current progression or axis-balanced 유지), reps,
   and axis-balanced / weakness-targeted auxiliary reviews */
function bookPlan(date) {
  const B = S.settings.book, lv = planLevel(date), t = bookItem();
  const focus = activeFocus(date);
  const keep = PR.keeping(B), main = keep ? PR.keepPick(B.log, S.settings.rounds, date, { focus }) : bookNow().no;
  const reps = Math.max(1, Math.min(99, (t ? t.target : BOOK_RT.target) + lv.reps - BOOK_RT.target));
  const reviewDetails = PR.reviewPicksDetailed
    ? PR.reviewPicksDetailed(B.log, S.settings.rounds, main, date, lv.review, { focus, cur: B.cur })
    : PR.reviewPicks(B.log, S.settings.rounds, main, date, lv.review).map(no => ({ no, kind: 'balance', reason: '복습' }));
  const reviews = reviewDetails.map(r => r.no);
  return { lv, keep, main, reps, reviews, reviewDetails, focus, target: Math.min(99, reps + reviews.length) };
}
/* the exercise of each ④ check in order; a day's count (fixed once the day starts) trims or pads it */
function bookSlots(plan, target) {
  const seq = Array(plan.reps).fill(plan.main).concat(plan.reviews);
  while (seq.length < target) seq.push(plan.main);
  return seq.slice(0, Math.max(1, target));
}
/* a new day record's count for an item: ④ follows 오늘의 강도 */
const dayTarget = (t, date) => (t.id === BOOK_RT.id ? bookPlan(date).target : t.target);
/* ④'s count that day: the record's once it has one */
function bookTarget(date) {
  const e = S.days[date], x = e && e.drills && e.drills[BOOK_RT.id];
  return x ? x.target : bookPlan(date).target;
}
/* minutes per step: ④ from its count, the rest as practice.js has them */
const stepMin = (date, g) => (g.k === 'r4' ? Math.max(PR.REP_MIN, PR.REP_MIN * bookTarget(date)) : g.min);
const routineMin = date => PR.GROUPS.filter(g => !restDay(date) || g.light).reduce((a, g) => a + stepMin(date, g), 0);
/* the sound to sing next: each whole round moves on, so a day covers (a)(b)(c) and the next day carries on */
function vowelAt(bk) {
  if (!bk || !bk.v || bk.v.length < 2) return 0;
  const R = S.settings.rounds[bk.no];
  return ((R && R.n) || 0) % bk.v.length;
}
const vowelTxt = bk => (bk && bk.v && bk.v.length > 1 ? ` (${bk.v[vowelAt(bk)][0]}) ${bk.v[vowelAt(bk)][1]}` : '');
const exTxt = (no, reps) => { const bk = SK.BOOK[no - 1]; return `${bk.name}(${no}번)${vowelTxt(bk)} ×${reps}${bk.dir === 'down' ? ' ▼' : ''}`; };
/* '20번 (b) 음 → 오 ×3 + 복습 17번 ×1' or '+ 약점 맞춤 25번 ×1' */
function bookLine(date, target) {
  const plan = bookPlan(date), sl = bookSlots(plan, target);
  const mainN = sl.filter(n => n === plan.main).length, rev = sl.filter(n => n !== plan.main);
  const detailOf = no => (plan.reviewDetails || []).find(r => r.no === no);
  return (plan.keep ? '유지 ' : '') + exTxt(plan.main, mainN) + rev.map(n => {
    const rd = detailOf(n);
    const lbl = rd && rd.kind === 'weak' ? (rd.temporary ? '단기 교정' : '약점 맞춤') : '복습';
    return ` + ${lbl} ${exTxt(n, 1)}`;
  }).join('');
}
/* the piano's way through the warm-ups and ④: up and back, or down only, from the highest note ('꼭대기 음' in the data) */
const autoTxt = () => { const T = S.settings.scale; return T.auto ? ` · ${T.direction === 'down' ? '위에서 내려오기 · ' : ''}가장 높은 음 ${noteName(T.top)}` : ''; };
/* one line per step: '③ 6분 · 입술 떨기(1번) ×1 → … · 가장 높은 음 2옥 도' */
function stepLine(date, g) {
  const t = id => S.settings.drills.find(d => d.id === id);
  const parts = [];
  if (g.k === 'r1') parts.push(...PR.ITEMS.filter(x => x.g === 'r1' && t(x.id)).map(x => x.name));
  else if (g.k === 'r2') parts.push(...[hissId(), pantId()].map(t).filter(Boolean).map(d => `${d.name} ×${d.target}`));
  else if (g.k === 'r3') parts.push(...PR.ITEMS.filter(x => x.g === 'r3' && x.pats && t(x.id)).map(x => x.pats.map((p, i) => exTxt(bookOf(p).no, x.ph[i][1])).join(' → ')));
  else if (g.k === 'r4' && bookItem()) parts.push(bookLine(date, bookTarget(date)));
  else if (g.k === 'r5') parts.push(...PR.ITEMS.filter(x => x.g === 'r5' && t(x.id)).map(x => `${x.name} · 27~30번 ×1씩`));
  const keys = g.k === 'r3' || g.k === 'r4' ? autoTxt() : '';
  return `${g.n} ${stepMin(date, g)}분${parts.length ? ` · ${parts.join(' · ')}` : ''}${keys}`;
}
/* 골고루: the last day a whole round of an exercise was sung (the day before that moves to prev), and how many */
function bookRound(no, date, undo) {
  if (!(no >= PR.BOOK_FIRST && no <= PR.BOOK_LAST)) return;
  const R = S.settings.rounds[no] || (S.settings.rounds[no] = {});
  if (undo) R.n = Math.max(0, (R.n || 0) - 1); /* a check taken back: the day stays */
  else {
    if (!R.last || R.last < date) { if (R.last) R.prev = R.last; R.last = date; }
    R.n = Math.min(9999, (R.n || 0) + 1);
  }
  touchSettings();
}
/* days ④ was done since 5~11 began, while you're still there (for the nudge to the “끼익” stage); cached, render runs often */
let stageMemo = { k: '', v: 0 };
function stageDays() {
  const B = S.settings.book, id = BOOK_RT.id, to = PR.STAGES[0].to;
  if (!(B.cur >= PR.BOOK_FIRST && B.cur <= to)) return 0;
  let from = '';
  for (let no = PR.BOOK_FIRST; no <= to; no++) {
    const L = B.log[no], R = S.settings.rounds[no], f = (L && L.s) || (R && (R.prev || R.last));
    if (f && (!from || f < from)) from = f;
  }
  if (!from) return 0;
  const dates = Object.keys(S.days), te = S.days[todayStr()];
  const k = `${from}|${dates.length}|${todayStr()}|${!!(te && te.drills && te.drills[id] && te.drills[id].done > 0)}`;
  if (stageMemo.k !== k) stageMemo = { k, v: dates.filter(d => d >= from && S.days[d].drills && S.days[d].drills[id] && S.days[d].drills[id].done > 0).length };
  return stageMemo.v;
}
function setLevel(k, after) {
  if (S.settings.plan.level === k || !PR.levelOf(k)) return;
  S.settings.plan = Object.assign({}, S.settings.plan, { level: k, at: Date.now() });
  const t = bookItem();
  if (t) applyTargetToday(t.id, dayTarget(t, todayStr()));
  touchSettings(); softRender(); /* the page keeps focus on the pressed button; under a sheet it waits */
  if (after) after();
}
/* 오늘의 강도: 가볍게 / 기본 / 도전 */
function LevelSeg(date, after) {
  const rest = restDay(date), lv = planLevel(date);
  return h('div', { class: 'lv-row' }, h('span', { class: 'lbl' }, '오늘의 강도'),
    h('div', { class: 'seg lv-seg', role: 'group', 'aria-label': '오늘의 강도' }, PR.LEVELS.map(l => segBtn(l.name, l.k === S.settings.plan.level, () => setLevel(l.k, after), `lv-${l.k}`))),
    h('p', { class: 'hint lv-hint' + (rest ? ' warn' : '') }, rest ? '어제 목 상태가 낮아 오늘은 저절로 가볍게예요 · ①~③ 몸풀기만 해요 (설정은 그대로)' : lv.text));
}
/* Condition-aware warm-up notice (shown when throat symptoms or low condition call for gentler warm-ups) */
function ConditionTip(date) {
  if (!PR.conditionAdvice) return null;
  const e = S.days[date];
  const adv = PR.conditionAdvice(e, S.days[addDays(date, -1)]);
  const hasThroat = !!(e && Array.isArray(e.throat) && e.throat.length);
  if (!adv || adv.level === 'ok' || (adv.level === 'rest' && restDay(date) && !hasThroat)) return null;
  return h('div', { class: 'cond-tip ' + adv.level, role: 'note' },
    h('b', null, adv.title),
    h('ul', null, adv.tips.slice(0, 3).map(t => h('li', null, t))));
}
/* 5-axis 7-day balanced vocal coverage strip */
function AxisBalanceBar(date) {
  if (!PR.axisCoverage) return null;
  const cov = PR.axisCoverage(S.settings.book.log, S.settings.rounds, S.days, date, 7);
  const plan = bookPlan(date);
  const todayAxes = new Set(['sovt']);
  const addAx = no => { const m = PR.exerciseMeta && PR.exerciseMeta(no); if (m) todayAxes.add(m.axis); };
  if (!restDay(date)) { addAx(plan.main); plan.reviews.forEach(addAx); }
  const covered = cov.axes.filter(a => !a.stale).length;
  return h('div', { class: 'ax-box', 'aria-label': `최근 7일 발성 영역 균형: 5개 중 ${covered}개 연습` },
    h('div', { class: 'ax-head' }, h('b', null, '최근 7일 골고루'), h('span', { class: 'sp' }), h('span', null, `${covered}/5 영역 · 보라색은 오늘 계획`)),
    h('div', { class: 'ax-grid' }, cov.axes.map(a => {
      const isToday = todayAxes.has(a.k), pct = Math.min(100, a.count * 34);
      return h('div', { class: 'ax-cell' + (!a.stale ? ' done' : '') + (isToday ? ' today' : '') },
        h('span', null, a.short),
        h('i', null, h('b', { style: `width:${pct}%` })),
        h('small', null, a.count ? `${a.count}회` : isToday ? '오늘' : '안 함'));
    })));
}
/* Weakness focus selector bar + proactive diary-detected weakness suggestion */
function WeaknessBar(date, after) {
  if (!PR.WEAKNESSES || !PR.detectWeaknesses) return null;
  const raw = S.settings.plan && S.settings.plan.focus;
  const fk = activeFocus(date);
  const w = fk ? PR.weaknessOf(fk) : null;
  const detected = PR.detectWeaknesses(S.days, date, 14);
  const topDet = detected.length ? detected[0] : null;
  const topW = topDet ? PR.weaknessOf(topDet.k) : null;
  if (w) {
    return h('div', { class: 'wk-bar on' },
      h('div', { class: 'wk-bar-t' },
        h('b', null, `약점 집중 · ${w.name}${raw === 'auto' ? ' (자동)' : ''}`),
        h('small', null, `④ 보조 스케일과 ⑤ 노래 적용에 맞춤 연습이 들어가요`)),
      h('div', { class: 'wk-bar-acts' },
        h('button', { class: 'btn soft sm', 'data-fk': 'wk-guide', onclick: () => openWeaknessGuide(date, w.k, null, after) }, '바꾸기'),
        h('button', { class: 'btn ghost sm', 'data-fk': 'wk-clear', onclick: () => { setFocus('', after); toast('골고루 균형 모드로 돌아왔어요'); } }, '해제')));
  }
  if (topW) {
    return h('div', { class: 'wk-bar' },
      h('div', { class: 'wk-bar-t' },
        h('b', null, `최근 기록에서 ‘${topW.short}’ 발견`),
        h('small', null, topDet.reason)),
      h('div', { class: 'wk-bar-acts' },
        h('button', { class: 'btn blue sm', 'data-fk': 'wk-apply-det', onclick: () => { setFocus(topW.k, after); toast(`‘${topW.name}’ 맞춤 스케일을 루틴에 반영했어요`); } }, '맞춤 반영'),
        h('button', { class: 'btn soft sm', 'data-fk': 'wk-guide', onclick: () => openWeaknessGuide(date, topW.k, null, after) }, '약점별 추천')));
  }
  return h('div', { class: 'wk-bar' },
    h('div', { class: 'wk-bar-t' },
      h('b', null, '골고루 균형 모드'),
      h('small', null, '5가지 발성 영역을 번갈아 복습해요 · 약점이 있으면 고를 수 있어요')),
    h('div', { class: 'wk-bar-acts' },
      h('button', { class: 'btn soft sm', 'data-fk': 'wk-guide', onclick: () => openWeaknessGuide(date, null, null, after) }, '약점별 추천')));
}
/* Interactive Weakness Prescription Sheet: maps all 7 vocal weaknesses to Seth Riggs PDF scales & Part 3 song transfer */
function openWeaknessGuide(date = todayStr(), initialWeak = null, onPickScale = null, onChange = null) {
  if (!PR.WEAKNESSES) return;
  const detected = PR.detectWeaknesses ? PR.detectWeaknesses(S.days, date, 14) : [];
  const curFocus = activeFocus(date);
  let sel = (initialWeak && PR.weaknessOf(initialWeak) ? initialWeak : null)
    || curFocus
    || (detected.length ? detected[0].k : PR.WEAKNESSES[0].k);
  const body = h('div', { class: 'wk-sheet' });
  let s = null;
  const openScale = no => {
    const id = 'b' + String(no).padStart(2, '0');
    closeSheet(s, true);
    if (onPickScale) onPickScale(id);
    else openScaleTrainer({ date, pat: id });
  };
  function draw() {
    const w = PR.weaknessOf(sel) || PR.WEAKNESSES[0];
    const isActive = curFocus === w.k || (S.settings.plan.focus === w.k);
    const scaleRow = (no, badge) => {
      const bk = SK.BOOK[no - 1];
      if (!bk) return null;
      return h('div', { class: 'wk-scale-row' },
        h('div', { class: 'wk-scale-info' },
          h('b', null, `${bk.no}번 ${bk.name}`, badge ? [' ', h('span', { class: badge === '단기 교정' ? 'wk-pill-temp' : 'pill' }, badge)] : null),
          h('small', null, bk.good && bk.good[0] ? bk.good[0] : bk.sound)),
        h('button', { class: 'btn soft sm', 'data-fk': `wk-play-${no}`, onclick: () => openScale(no) }, icon('piano', 16), '건반'));
    };
    const songList = (w.songEx || []).map(no => PR.SONG.find(x => x.no === no)).filter(Boolean);
    body.replaceChildren(...[
      detected.length ? h('div', { class: 'wk-auto' },
        h('b', null, '최근 14일 일기에서 찾은 약점'),
        h('div', { class: 'wk-auto-list' }, detected.slice(0, 3).map(d => {
          const dw = PR.weaknessOf(d.k);
          return dw ? h('button', { class: 'chip sm', 'aria-pressed': String(sel === dw.k), onclick: () => { sel = dw.k; draw(); } }, `${dw.short} (${d.count}건)`) : null;
        }))) : null,
      h('div', { class: 'wk-chips', role: 'group', 'aria-label': '약점 고르기' },
        PR.WEAKNESSES.map(x => h('button', { class: 'chip sm', 'data-fk': `wk-chip-${x.k}`, 'aria-pressed': String(sel === x.k), onclick: () => { sel = x.k; draw(); } }, x.short))),
      h('div', { class: 'wk-card' },
        h('div', { class: 'wk-card-h' },
          h('h4', null, w.name),
          isActive ? h('span', { class: 'pill blue' }, '루틴 반영 중') : null),
        h('p', { class: 'wk-card-sym' }, w.symptom),
        h('p', { class: 'wk-card-why' }, h('b', null, '왜 이 연습인가요? '), w.why),
        h('p', { class: 'hint' }, `연습 팁: ${w.tip} · 권장 빠르기: ${w.bpmHint}`),
        w.caution ? h('p', { class: 'wk-caution' }, `주의: ${w.caution}`) : null,
        h('span', { class: 'lbl' }, '핵심 스케일 (2부 스피치 레벨)'),
        h('div', { class: 'wk-scales' }, (w.coreEx || []).map(no => scaleRow(no, ''))),
        w.assistEx && w.assistEx.length ? h('span', { class: 'lbl' }, '단기 교정 · 연결 보조 (1부 · 편해지면 중단)') : null,
        w.assistEx && w.assistEx.length ? h('div', { class: 'wk-scales' }, w.assistEx.map(no => scaleRow(no, no <= 11 ? '단기 교정' : '연결 보조'))) : null,
        w.warmupEx && w.warmupEx.length ? h('span', { class: 'lbl' }, '추천 몸풀기 (③ 단계)') : null,
        w.warmupEx && w.warmupEx.length ? h('div', { class: 'wk-scales' }, w.warmupEx.map(no => scaleRow(no, '몸풀기'))) : null,
        songList.length ? h('div', { class: 'wk-song-row' },
          h('span', { class: 'lbl' }, '노래에 적용 (3부):'),
          ...songList.map(m => h('span', { class: 'pill' }, `${m.no}번 ${m.name}`)),
          w.k === 'vowel' ? h('button', { class: 'link', onclick: () => { closeSheet(s, true); openPron(date, 'A'); } }, '발음 찾기 열기 ›') : null) : null),
      h('button', {
        class: isActive ? 'btn soft wide' : 'btn ink wide',
        'data-fk': 'wk-toggle-focus',
        onclick: () => {
          if (isActive) { setFocus('', onChange); toast('약점 집중을 풀고 골고루 균형 모드로 돌렸어요'); }
          else { setFocus(w.k, onChange); toast(`‘${w.name}’ 맞춤 스케일을 오늘 루틴에 반영했어요`); }
          closeSheet(s, true);
        }
      }, isActive ? '약점 집중 해제 (골고루 균형 모드로)' : `‘${w.short}’ 약점을 오늘 루틴에 반영하기`)
    ].filter(Boolean));
  }
  draw();
  s = openSheet({ title: '약점별 맞춤 스케일', body, full: true });
}
/* 고음이 이미 잘 이어져요: from 5~13 straight to the “끼익” stage (14번) */
function skipTo14() {
  const B = S.settings.book, was = B.cur;
  B.cur = PR.SKIP_TO; touchSettings(); softRender();
  toast('엣지 소리 단계부터 할게요. 고음이 끊기면 언제든 앞 연습으로 돌아와도 돼요', { action: '되돌리기', onAction: () => { S.settings.book.cur = was; touchSettings(); softRender(); } });
}
/* 해낸 날: the book's practice log; the one you are on moves to the next exercise */
function bookDone(no, date) {
  const B = S.settings.book, cur = B.cur, had = B.log[no] ? { ...B.log[no] } : null;
  const L = B.log[no] || (B.log[no] = {});
  if (!L.s) L.s = date;
  L.a = date;
  if (B.cur === no && no < PR.BOOK_LAST) B.cur = no + 1;
  touchSettings(); softRender();
  /* undo puts back only what this changed (rounds sung since stay) */
  return () => {
    const B2 = S.settings.book, L2 = B2.log[no];
    B2.cur = cur;
    if (L2) {
      for (const f of ['s', 'a']) { if (had && had[f]) L2[f] = had[f]; else delete L2[f]; }
      if (!L2.s && !L2.a) delete B2.log[no];
    }
    touchSettings(); softRender();
  };
}
function openScaleTrainer(o = {}) {
  /* always the live settings: a cloud sync replaces S.settings while this sheet is open */
  const T = new Proxy({}, { get: (_, k) => S.settings.scale[k], set: (_, k, v) => { S.settings.scale[k] = v; return true; } });
  const date = o.date && o.date <= todayStr() ? o.date : todayStr();
  /* a routine item opens on its own exercise without changing the one you picked last */
  let curPat = o.pat && scalePats().some(p => p.id === o.pat) ? o.pat : T.pat;
  /* 시작 음: yours for this exercise, else the book's printed pitch for your voice part, else the last key you pressed */
  const bookStart = id => { const b = bookOf(id); return b ? (SK.voiceStart ? SK.voiceStart(b.no, T.voice) : b.t) : null; };
  const startFor = id => (T.starts[id] != null ? T.starts[id] : bookStart(id) != null ? bookStart(id) : T.root);
  /* from a routine item, the sound carries on from the last whole round ((a) → (b) → …) */
  let base = startFor(curPat), root = base, step = -1, pass = '', playing = false, paused = false, lastTop = null, sung = null, vi = o.drillId ? vowelAt(bookOf(curPat)) : 0;
  let closed = false, pauseTimer = 0;
  let run = null; /* 자동 오르내리기: { seq: the 도 of each round, i: the round playing, forDrill: bool } */
  const stepAt = [];
  const pat = () => scalePats().find(p => p.id === curPat) || SK.BOOK[0];
  const span = () => Math.max(...pat().steps);
  const best = bestHigh(), bestM = best ? best.m : null;
  /* 꼭대기 음: the highest note the exercise goes up to before coming back down (yours, or a fifth above the first round) */
  const ceil = () => T.top;
  const limit = () => Math.min(SCALE_HI, ceil() - span());
  /* the book repeats 12·25 a semitone lower each time: 5 rounds down from the start, whatever the ceiling or direction */
  const downEx = () => { const b = bookOf(curPat); return !!(b && b.dir === 'down'); };
  const autoSeq = b => (downEx() ? SK.downSequence(b, SCALE_LO) : SK.roundSequence(b, limit(), T.direction));
  const displayedRoot = () => !playing && !paused && T.auto && T.direction === 'down' && !downEx() ? Math.max(base, limit()) : root;
  const reviseRun = changed => {
    if (!run || downEx()) return; /* going down keeps its way; a new start counts from the next play */
    const returning = T.direction === 'down' || (changed !== 'top' && run.seq[run.i + 1] < root);
    run.seq = run.seq.slice(0, run.i).concat(SK.roundSequence(base, limit(), T.direction, root, returning));
  };
  /* compact category tabs + single-row exercise chips so the keyboard & controls stay above the fold */
  const catOf = id => { const b = bookOf(id); return b ? (b.part === 1 ? 'p1' : 'p2') : 'free'; };
  let curCat = o.drillId ? 'rec' : catOf(curPat);
  const catTabs = h('div', { class: 'sc-cats', role: 'group', 'aria-label': '스케일 분류' });
  const chipBox = h('div', { class: 'sc-rows' });
  const chipEls = new Map();
  const chip = (p, label, sub) => {
    const sung2 = sub || p.steps.map(SK.degName).join(' ');
    const b = h('button', { class: 'chip sc-chip', 'aria-pressed': String(curPat === p.id), 'aria-label': `${label}: ${sung2}`, onclick: () => choose(p.id) }, h('b', null, label), h('small', { 'aria-hidden': 'true' }, sung2));
    chipEls.set(p.id, b);
    return b;
  };
  const recItems = () => {
    const seen = new Set(), list = [];
    const push = (no, tag) => { const b = SK.BOOK[no - 1]; if (!b || seen.has(b.id)) return; seen.add(b.id); list.push([b, `${b.no} ${b.name}`, tag]); };
    const pl = bookPlan(todayStr());
    push(pl.main, pl.keep ? '오늘 유지' : '오늘 스케일');
    (pl.reviewDetails || pl.reviews.map(no => ({ no, reason: '복습' }))).forEach(r => push(r.no, r.reason || '복습'));
    const fk = activeFocus(todayStr());
    const wk = fk && PR.weaknessOf ? PR.weaknessOf(fk) : null;
    if (wk) { (wk.coreEx || []).concat(wk.assistEx || []).slice(0, 4).forEach(no => push(no, wk.short || wk.name)); }
    [1, 2, 3, 4].forEach(no => push(no, '매일 몸풀기'));
    return list;
  };
  const drawChips = () => {
    chipEls.clear();
    const cats = [['rec', '추천·약점'], ['p1', '1부 연결'], ['p2', '2부 스피치'], ['free', '기본·직접']];
    catTabs.replaceChildren(...cats.map(([k, lbl]) => h('button', { type: 'button', 'data-fk': `sc-cat-${k}`, 'aria-pressed': String(curCat === k), onclick: () => { curCat = k; drawChips(); showChip(); } }, lbl)));
    let kids;
    if (curCat === 'rec') {
      kids = recItems().map(([b, lbl, tag]) => chip(b, lbl, tag)).concat(
        PR.WEAKNESSES ? h('button', { class: 'chip sc-chip again', 'data-fk': 'sc-open-weak', onclick: () => openWeaknessGuide(date, null, id => { choose(id); }) }, icon('flag', 15), '약점별 추천') : null
      ).filter(Boolean);
    } else if (curCat === 'p1') {
      kids = SK.BOOK.filter(b => b.part === 1).map(b => chip(b, `${b.no} ${b.name}`));
    } else if (curCat === 'p2') {
      kids = SK.BOOK.filter(b => b.part === 2).map(b => chip(b, `${b.no} ${b.name}`));
    } else {
      kids = SK.PRESETS.concat(T.custom).map(p => chip(p, p.name)).concat(h('button', { class: 'chip sc-chip again', onclick: () => { stop(); openScaleBuilder(null, afterBuild); } }, icon('plus', 15), '만들기'));
    }
    chipBox.replaceChildren(catTabs, h('div', { class: 'chips scroll sc-pats', role: 'group', 'aria-label': '스케일 고르기' }, kids));
  };
  const showChip = () => { const b = chipEls.get(curPat); if (b && b.parentNode) b.parentNode.scrollLeft = Math.max(0, b.offsetLeft - 24); };

  /* Live vocal cue & vowel switcher right above the keyboard (never buried in collapsed details).
     drawCue() builds the DOM on pattern/vowel/plan changes; paintCue() only toggles the active vowel segment per note. */
  const cueBox = h('div', { class: 'sc-cue' });
  let cueSegs = [];
  const paintCue = () => {
    if (!cueSegs.length) return;
    const bk = bookOf(curPat);
    if (!bk || !SK.syllableAt) return;
    const syl = SK.syllableAt(bk, vi, step);
    const active = syl ? syl.active : -1;
    cueSegs.forEach((el, idx) => el.classList.toggle('on', active === idx));
  };
  const drawCue = () => {
    const p = pat(), bk = bookOf(p.id);
    cueSegs = [];
    if (!bk) {
      const desc = typeof p.good === 'string' ? p.good : '';
      cueBox.hidden = !desc;
      if (desc) cueBox.replaceChildren(
        h('div', { class: 'sc-cue-top' }, h('span', { class: 'sc-cue-name' }, p.name)),
        h('p', { class: 'sc-cue-caut' }, desc));
      else cueBox.replaceChildren();
      return;
    }
    cueBox.hidden = false;
    const plan = bookPlan(todayStr());
    const roleTag = bk.no < PR.BOOK_FIRST ? h('span', { class: 'pill' }, '매일 몸풀기')
      : bk.role === 'temporary' ? h('span', { class: 'wk-pill-temp' }, '단기 교정')
      : bk.role === 'rescue' ? h('span', { class: 'wk-pill-temp' }, '연결 보조')
      : plan.main === bk.no ? h('span', { class: 'pill blue' }, plan.keep ? '오늘 유지' : '오늘 스케일')
      : plan.reviews.includes(bk.no) ? h('span', { class: 'pill blue' }, '오늘 보조') : null;
    const syl = SK.syllableAt ? SK.syllableAt(bk, vi, step) : null;
    let vRow = null;
    if (syl && syl.parts.length) {
      const segNodes = [];
      syl.parts.forEach((part, idx) => {
        if (idx > 0) segNodes.push(h('span', { class: 'sc-cue-arr', 'aria-hidden': 'true' }, '→'));
        const segEl = h('span', { class: 'sc-cue-seg' + (syl.active === idx ? ' on' : '') }, part);
        cueSegs.push(segEl);
        segNodes.push(segEl);
      });
      if (syl.book && syl.book !== syl.label) segNodes.push(h('span', { class: 'sc-cue-book' }, syl.book));
      vRow = h('div', { class: 'sc-cue-v', 'aria-live': 'polite' }, segNodes);
    }
    const vs = bk.v && bk.v.length > 1 ? h('div', { class: 'chips scroll sc-vs', role: 'group', 'aria-label': '부를 소리' },
      bk.v.map((v, i) => h('button', { class: 'chip sm', 'aria-pressed': String(i === vi), onclick: () => { vi = i; drawInfo(); drawCue(); paint(); } }, `${v[0] ? `(${v[0]}) ` : ''}${v[1]}`, h('small', null, ` ${v[2]}`)))) : null;
    cueBox.replaceChildren(...[
      h('div', { class: 'sc-cue-top' }, h('span', { class: 'sc-cue-name' }, `${bk.no}번 ${bk.name}`), roleTag),
      vRow,
      vs,
      bk.caution ? h('p', { class: 'sc-cue-caut' }, bk.caution) : null
    ].filter(Boolean));
  };

  /* the book's detailed instructions, and its practice log */
  const infoBox = h('div', { class: 'sc-info' });
  const drawInfo = () => {
    const bk = bookOf(curPat);
    if (!bk) { infoBox.hidden = true; infoBox.replaceChildren(); return; }
    infoBox.hidden = false;
    const B = S.settings.book, L = B.log[bk.no] || {}, isCur = B.cur === bk.no;
    const plan = bookPlan(todayStr()), keepMain = plan.keep && plan.main === bk.no, review = plan.reviews.includes(bk.no);
    const warm = bk.no < PR.BOOK_FIRST, st = stageOf(bk.no);
    const acts = warm || (plan.keep && (keepMain || isCur)) ? [] : isCur ? [
      h('button', { class: 'btn blue sm', 'data-fk': 'sc-bookdone', onclick: () => {
        const undo = bookDone(bk.no, todayStr()), nx = S.settings.book.cur;
        toast(nx !== bk.no ? `좋아요! 다음 스케일은 ‘${SK.BOOK[nx - 1].name}’이에요` : '좋아요! 책의 스케일을 모두 마쳤어요', { action: '되돌리기', onAction: () => { undo(); drawInfo(); drawCue(); } });
        drawInfo(); drawCue();
      } }, icon('check', 16), bk.no < PR.BOOK_LAST ? '이제 잘 돼요 → 다음 연습으로' : '이제 잘 돼요'),
      bk.no < 14 ? h('button', { class: 'btn soft sm', 'data-fk': 'sc-skip14', onclick: () => { S.settings.book.cur = 14; touchSettings(); softRender(); drawInfo(); drawCue(); toast('엣지 소리 단계부터 할게요. 고음이 끊기면 언제든 앞 연습으로 돌아와도 돼요'); } }, '고음이 이미 잘 이어져요 → 엣지 단계로') : null
    ].filter(Boolean) : [h('button', { class: 'btn soft sm', 'data-fk': 'sc-bookcur', onclick: () => { S.settings.book.cur = bk.no; touchSettings(); softRender(); drawInfo(); drawCue(); toast(`오늘의 스케일을 ‘${bk.name}’(으)로 바꿨어요`); } }, '오늘의 스케일로 하기')];
    const vInfo = SK.voiceOf ? SK.voiceOf(T.voice) : { name: '테너' };
    const bs = bookStart(bk.id);
    infoBox.replaceChildren(...[
      h('div', { class: 'sc-info-h' }, h('b', null, bk.name), h('span', { class: 'hint' }, ` · ${bk.sound} · 책 ${bk.no}번`),
        warm ? h('span', { class: 'pill' }, '매일 몸풀기') : keepMain ? h('span', { class: 'pill blue' }, '오늘의 유지 연습') : isCur && !plan.keep ? h('span', { class: 'pill blue' }, '오늘의 스케일') : review ? h('span', { class: 'pill' }, '오늘의 복습') : null),
      st ? h('p', { class: 'hint sc-stage' }, `단계: ${st.name}`) : null,
      h('p', { class: 'sc-how' }, bk.how),
      bk.good && bk.good.length ? h('div', { class: 'sc-good' }, h('b', null, '이런 데 좋아요'), h('ul', null, bk.good.map(t => h('li', null, t)))) : null,
      h('details', { class: 'sc-more' }, h('summary', null, '방법 더 보기'),
        h('ul', null, bk.text.map(t => h('li', null, t)), h('li', null, `${SK.START[bk.start]} — ${vInfo.name} 책 시작 음: ${noteName(bs)} (${noteSci(bs)})`), bk.no <= 4 ? h('li', null, '공기를 너무 쓰거나 높은 음을 미리 걱정하면 입술·혀가 멈춰요. 그럴 땐 높은 음에 다가갈 때 몸을 앞으로 숙였다가 끝나면 일어서요.') : null)),
      h('details', { class: 'sc-more' }, h('summary', null, '용어 풀이 (가슴소리·머리소리·엣지…)'), WordList()),
      warm ? null : h('div', { class: 'sc-log' }, h('span', { class: 'hint' }, `시작 ${L.s ? fmtMD(L.s) : '—'} · 잘 된 날 ${L.a ? fmtMD(L.a) : '—'}`), acts)].filter(Boolean));
  };
  /* the exercise as 계이름 with pitch-contour height & rhythm articulation; the note being heard lights up */
  const stepsBox = h('div', { class: 'sc-steps' });
  const drawSteps = () => {
    const p = pat(), bk = bookOf(p.id), custom = T.custom.some(c => c.id === p.id);
    const lo = Math.min(...p.steps), hi = Math.max(...p.steps), rng = Math.max(1, hi - lo);
    stepsBox.replaceChildren(...[
      h('span', { class: 'sc-turn', 'aria-live': 'polite' }),
      h('span', { class: 'sc-seq', role: 'group', 'aria-label': '실제로 연주하는 음' }, p.steps.map((s, i) => {
        const cls = [
          bk && bk.st && bk.st.includes(i) ? 'st' : '',
          bk && bk.tie && bk.tie.includes(i) ? 'tie' : '',
          bk && bk.d && i < p.steps.length - 1 && bk.d[i] >= 3 ? 'hold' : ''
        ].filter(Boolean).join(' ');
        const normP = ((s - lo) / rng).toFixed(2);
        return h('span', { class: cls || null, style: `--p:${normP}` }, SK.SOLFA[mod12(displayedRoot() + s)]);
      })),
      custom ? h('button', { class: 'link', 'data-fk': 'sc-edit', onclick: () => { stop(); openScaleBuilder(T.custom.find(c => c.id === p.id), afterBuild); } }, '편집') : null].filter(Boolean));
  };
  const paintSteps = () => {
    const seqEl = $('.sc-seq', stepsBox);
    let curEl = null;
    $$('.sc-seq > span', stepsBox).forEach((sp, i) => {
      const m = displayedRoot() + pat().steps[i];
      sp.textContent = SK.SOLFA[mod12(m)];
      sp.title = `${noteName(m)} (${noteSci(m)})`;
      sp.classList.toggle('cur', i === step); sp.classList.toggle('sing', i === step && pass === 'sing');
      if (i === step) { sp.setAttribute('aria-current', 'true'); curEl = sp; } else sp.removeAttribute('aria-current');
    });
    if (curEl && seqEl && seqEl.scrollWidth > seqEl.clientWidth + 4) {
      const left = curEl.offsetLeft - seqEl.clientWidth / 2 + curEl.offsetWidth / 2;
      seqEl.scrollTo({ left: Math.max(0, left), behavior: smooth() });
    }
    const turn = $('.sc-turn', stepsBox), txt = pass === 'sing' ? '따라 불러요' : '';
    if (turn && turn.textContent !== txt) turn.textContent = txt;
  };
  const nowBox = h('div', { class: 'sc-now' });
  /* keyboard: 0옥 도 … 3옥 솔 to press, plus dimmed keys where the chosen exercise goes past them.
     The keys are sized so a whole round fits on screen: the view stays still while a round plays and only
     glides a little (a semitone) between rounds, instead of jumping after the melody note by note. */
  let W = 44, B = 28;
  const keys = new Map();
  const kb = h('div', { class: 'kb' });
  const kbWrap = h('div', { class: 'kb-wrap' }, kb);
  let kbRange = '', zone = null;
  /* a key's left edge in the scroll box's coordinates (the box has side padding) */
  const keyX = k => k.getBoundingClientRect().left - kbWrap.getBoundingClientRect().left + kbWrap.scrollLeft;
  const centerRoot = () => { const k = keys.get(displayedRoot()); if (k) kbWrap.scrollLeft = Math.max(0, keyX(k) - kbWrap.clientWidth / 2 + W / 2); };
  /* the most white keys any transposition of the exercise covers, plus half a key on each side */
  const whitesFor = st => {
    const lo = Math.min(0, ...st), hi = Math.max(0, ...st);
    let most = 0;
    for (let r = 0; r < 12; r++) { let n = 0; for (let m = r + lo; m <= r + hi; m++) if (!BLACK_PC.includes(mod12(m))) n++; most = Math.max(most, n); }
    return most + 1;
  };
  const keyWidth = () => {
    const vw = kbWrap.clientWidth || Math.min(window.innerWidth, 640);
    return Math.max(24, Math.min(46, Math.floor((vw - 8) / whitesFor(pat().steps))));
  };
  /* glide so the keys from a to b are in view (centred when they fit); nothing moves if they already are */
  const showRange = (a, b) => {
    const ka = keys.get(a) || keys.get(a - 1), kz = keys.get(b) || keys.get(b + 1);
    if (!ka || !kz) return;
    const l = keyX(ka) - 6, r = keyX(kz) + kz.offsetWidth + 6, vl = kbWrap.scrollLeft, vw = kbWrap.clientWidth;
    if (l >= vl && r <= vl + vw) return;
    const to = r - l <= vw ? l - (vw - (r - l)) / 2 : l;
    kbWrap.scrollTo({ left: Math.max(0, to), behavior: smooth() });
  };
  const drawKeys = () => {
    const st = pat().steps;
    let lo = Math.max(24, SCALE_LO + Math.min(0, ...st)), hi = Math.min(SCALE_TOP, Math.max(SCALE_HI + Math.max(0, ...st), T.top || 0));
    while (BLACK_PC.includes(lo % 12)) lo--;
    while (BLACK_PC.includes(hi % 12)) hi++;
    const w = keyWidth();
    if (kbRange === `${lo}-${hi}-${w}`) return;
    kbRange = `${lo}-${hi}-${w}`;
    W = w; B = Math.round(w * 0.62);
    kb.style.setProperty('--kw', W + 'px'); kb.style.setProperty('--kbw', B + 'px');
    keys.clear();
    kb.replaceChildren();
    let whites = 0;
    for (let m = lo; m <= hi; m++) {
      const pc = m % 12, black = BLACK_PC.includes(pc), ext = m < SCALE_LO || m > SCALE_HI;
      const cls = (black ? 'kbk' : 'kw') + (ext ? ' ext' : '') + (m === bestM ? ' best' : '');
      const inner = black
        ? [h('span', { class: 'kbn', 'aria-hidden': 'true' }, SK.SOLFA[pc])]
        : [h('span', { class: 'kn' }, SK.SOLFA[pc]), pc === 0 ? h('small', null, `${Math.floor(m / 12) - 3}옥`) : null];
      const k = ext ? h('span', { class: cls, 'aria-hidden': 'true' }, inner)
        : h('button', { type: 'button', class: cls, 'aria-label': `${noteName(m)}부터 스케일${m === bestM ? ', 내 최고음' : ''}`, onclick: () => start(m) }, inner);
      k.style.left = (black ? whites * W - B / 2 : whites * W) + 'px';
      if (!black) whites++;
      keys.set(m, k);
      kb.append(k);
    }
    kb.style.width = whites * W + 'px';
    requestAnimationFrame(centerRoot);
  };
  const paintKeys = () => {
    const cur = step >= 0 ? root + pat().steps[step] : null, s = sung != null ? Math.round(sung) : null, top = T.auto && !downEx() ? ceil() : null;
    const zl = (playing || paused) && zone ? zone[0] : null, zh = (playing || paused) && zone ? zone[1] : null;
    keys.forEach((k, m) => { k.classList.toggle('root', m === displayedRoot()); k.classList.toggle('on', m === cur); k.classList.toggle('sing', m === s); k.classList.toggle('top', m === top); k.classList.toggle('zone', zl != null && m >= zl && m <= zh); });
    /* only on a screen too narrow for the whole round: glide (never jump) to the note being played */
    const active = keys.get(cur);
    if (active) {
      const left = keyX(active), right = left + active.offsetWidth, vl = kbWrap.scrollLeft, vw = kbWrap.clientWidth;
      if (left < vl + 4 || right > vl + vw - 4) kbWrap.scrollTo({ left: Math.max(0, left - vw * 0.3), behavior: smooth() });
    }
  };
  /* Ergonomic transport controls: quick ±semitone when idle, replay-key + pause/resume + stop while running */
  const again = h('button', { class: 'btn ink sc-play', onclick: () => (playing || paused ? stop() : start(base)) });
  const pauseBtn = h('button', { class: 'btn soft sc-pause', 'data-fk': 'sc-pause', hidden: true, onclick: () => (paused ? resumeRun() : pauseRun()) });
  const auxLeft = h('button', { class: 'btn soft sc-aux', 'data-fk': 'sc-nudge-dn', onclick: () => (playing || paused ? replayCurrent() : moveStart(base - 1)) });
  const auxRight = h('button', { class: 'btn soft sc-aux', 'data-fk': 'sc-nudge-up', onclick: () => moveStart(base + 1) });
  const ctrlRow = h('div', { class: 'sc-ctrl' }, auxLeft, again, pauseBtn, auxRight);
  /* 꼭대기 음 */
  const topName = h('b', { class: 'sc-top-n', 'aria-live': 'polite' });
  const setTop = m => { T.top = Math.max(SCALE_LO + 2, Math.min(SCALE_TOP, m)); touchSettings(); reviseRun('top'); drawKeys(); paint(); if (!playing) showRange(T.top - 4, T.top); };
  const topDn = h('button', { class: 'btn soft sm sq', 'aria-label': '가장 높은 음 반음 내리기', onclick: () => setTop(ceil() - 1) }, icon('dn', 18));
  const topUp = h('button', { class: 'btn soft sm sq', 'aria-label': '가장 높은 음 반음 올리기', onclick: () => setTop(ceil() + 1) }, icon('up', 18));
  const topHint = h('span', { class: 'hint' });
  const topRow = h('div', { class: 'sc-top' }, h('span', { class: 'lbl' }, '가장 높은 음'), topDn, topName, topUp, topHint);
  /* 시작 음 without playing: go lower (or higher) than the book's start whenever you like */
  const startName = h('b', { class: 'sc-top-n', 'aria-live': 'polite' });
  const moveStart = m => { setStart(Math.max(SCALE_LO, Math.min(SCALE_HI, m)), playing || paused); reviseRun('start'); drawInfo(); paint(); if (!playing && !paused) showRange(base, base + span()); };
  const startDn = h('button', { class: 'btn soft sm sq', 'aria-label': '시작 음 반음 내리기', onclick: () => moveStart(base - 1) }, icon('dn', 18));
  const startUp = h('button', { class: 'btn soft sm sq', 'aria-label': '시작 음 반음 올리기', onclick: () => moveStart(base + 1) }, icon('up', 18));
  const startHint = h('span', { class: 'hint' });
  const startRow = h('div', { class: 'sc-top' }, h('span', { class: 'lbl' }, '시작 음'), startDn, startName, startUp, startHint);
  /* Voice part selector (exact PDF starting pitches for Soprano / Alto / Tenor / Bass) */
  const voiceHint = h('p', { class: 'hint' });
  const voiceSeg = h('div', { class: 'seg sc-voice', role: 'group', 'aria-label': '내 음역 (책 시작 음)' },
    (SK.VOICES || []).map(v => segBtn(v.name.replace('·바리톤', ''), T.voice === v.k, ev => {
      T.voice = v.k; touchSettings();
      $$('button', voiceSeg).forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget)));
      if (bookOf(curPat) && T.starts[curPat] == null) { base = startFor(curPat); if (!playing && !paused) root = base; reviseRun('start'); }
      drawInfo(); drawKeys(); paint();
      if (!playing && !paused) requestAnimationFrame(centerRoot);
    }, `voice-${v.k}`)));
  const voiceField = SK.VOICES ? h('div', { class: 'field', style: 'margin:14px 0 4px' }, h('span', { class: 'lbl' }, '내 음역 (책 시작 음 기준)'), voiceSeg, voiceHint) : null;
  const extra = h('div', { class: 'sc-extra' });
  const tempo = h('div', { class: 'seg sc-tempo', role: 'group', 'aria-label': '빠르기' },
    TEMPOS.map(([l, v]) => segBtn(l, T.bpm === v, ev => { T.bpm = v; touchSettings(); $$('button', tempo).forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); }, `tempo-${v}`)));
  const directions = h('div', { class: 'seg', role: 'group', 'aria-label': '진행 방향' },
    [['updown', '올라갔다 내려오기'], ['down', '위에서 내려오기만']].map(([value, label]) => segBtn(label, T.direction === value, ev => {
      T.direction = value; touchSettings(); reviseRun('direction');
      $$('button', directions).forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); paint();
    }, `direction-${value}`)));
  const dirField = h('div', { class: 'field', style: 'margin:14px 0 4px' }, h('span', { class: 'lbl' }, '진행 방향'), directions,
    h('p', { class: 'hint' }, '올라갔다 내려오기: 시작 음 → 가장 높은 음 → 시작 음. 위에서 내려오기만: 가장 높은 음에서 시작 음까지 내려와요.'));
  /* '내 음 보기' */
  const tuneBox = h('div', { class: 'tuner', hidden: true });
  const setSwitch = on => { const sw = tuneRow.querySelector('.switch'); if (sw) sw.setAttribute('aria-checked', String(on)); };
  const drawTune = () => {
    if (!Tuner.on()) { tuneBox.hidden = true; return; }
    tuneBox.hidden = false;
    /* the note to be on: the one that started ~¼ s ago (the voice and the detector both trail the piano) */
    let js = step;
    const lag = performance.now() - 250;
    while (js > 0 && stepAt[js] > lag) js--;
    const listening = playing && T.echo && pass !== 'sing';
    const target = js >= 0 && !listening ? root + pat().steps[js] : null;
    const meter = (dev, ok) => h('span', { class: 'tn-meter' }, h('i', { class: 'tn-mid' }), dev == null ? null : h('b', { class: ok ? 'ok' : '', style: `left:${50 + Math.max(-100, Math.min(100, dev)) / 2}%` }));
    if (listening) { tuneBox.replaceChildren(h('span', { class: 'tn-note hint' }, '피아노를 듣고, 이어서 따라 불러요'), meter(null)); return; }
    if (sung == null) { tuneBox.replaceChildren(h('span', { class: 'tn-note hint' }, target != null ? `목표 ${noteName(target)} · 소리를 내 보세요` : '소리를 내 보세요'), meter(null)); return; }
    const m = Math.round(sung);
    if (target != null) {
      /* octave-folded: a note sung an octave off (or the detector jumping an octave) is still the right note */
      const dev = Math.round((((sung - target) % 12 + 18) % 12 - 6) * 100), ok = Math.abs(dev) <= 30;
      const word = ok ? '딱 맞아요' : Math.abs(dev) >= 100 ? `${Math.round(Math.abs(dev) / 100)}반음 ${dev > 0 ? '높아요' : '낮아요'}` : dev > 0 ? '조금 높아요' : '조금 낮아요';
      tuneBox.replaceChildren(h('span', { class: 'tn-note' + (ok ? ' ok' : '') }, word, h('small', null, ` · 내 음 ${noteName(m)} · 목표 ${noteName(target)}`)), meter(dev, ok));
    } else {
      const cents = Math.round((sung - m) * 100), ok = Math.abs(cents) <= 15;
      tuneBox.replaceChildren(h('span', { class: 'tn-note' + (ok ? ' ok' : '') }, `내 음 ${noteName(m)}`, h('small', null, ` ${ok ? '정확해요' : cents > 0 ? '살짝 높아요' : '살짝 낮아요'}`)), meter(cents * 2, ok));
    }
  };
  const tuneRow = ToggleRow('내 음정 보기 (마이크)', false, async v => {
    if (!v) { Tuner.stop(); sung = null; paint(); return; }
    try {
      const ok = await Tuner.start(mm => { sung = mm; paintKeys(); drawTune(); }, () => { setSwitch(false); sung = null; paint(); toast('마이크가 끊겼어요'); });
      if (ok && !tuneRow.isConnected) Tuner.stop();
      paint();
    } catch (err) {
      setSwitch(false);
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
      toast(denied ? '마이크 권한이 꺼져 있어요. 앱 설정에서 마이크를 허용해 주세요.' : '지금은 마이크를 쓸 수 없어요.', denied && Native.isNative ? { action: '설정 열기', onAction: () => Native.openAppSettings() } : {});
    }
  }, '부르는 음을 건반에 초록색으로, 맞는지는 아래 막대로 보여 줘요. 이어폰을 끼면 더 정확해요.', 'mic');
  const paint = () => {
    const p = pat(), bk = bookOf(p.id), v = bk && bk.v ? bk.v[Math.min(vi, bk.v.length - 1)] : null;
    const say = v ? h('span', { class: 'sc-say' }, ` · ${v[1]}${v[2] && v[2] !== v[1] ? ` (${v[2]})` : ''}`) : null;
    if (run) {
      const n = run.seq.length, i = Math.min(run.i, n - 1);
      const isDn = T.direction === 'down' || downEx() || run.seq[i + 1] < root;
      const dir = T.direction === 'down' || downEx() ? '▼ 하행' : run.seq[i + 1] > root ? '▲ 상행' : run.seq[i + 1] < root ? '▼ 하행' : '마지막';
      const nxt = i + 1 < n ? run.seq[i + 1] : null;
      const pct = Math.round(((i + 1) / Math.max(1, n)) * 100);
      nowBox.replaceChildren(
        h('div', { class: 'sc-now-main' },
          h('b', null, noteName(root)), h('span', null, '에서'), say,
          h('span', { class: 'sc-dir' + (isDn ? ' dn' : '') }, `${dir} ${i + 1}/${n}`),
          paused ? h('span', { class: 'pill' }, '일시정지') : nxt != null ? h('span', { class: 'sc-now-next' }, `다음 ${noteName(nxt)}`) : null),
        h('div', { class: 'sc-prog', 'aria-hidden': 'true' }, h('i', { style: `width:${pct}%` })));
    } else {
      const seq = T.auto ? autoSeq(base) : [base], topRoot = Math.max(...seq);
      nowBox.replaceChildren(h('div', { class: 'sc-now-main' },
        h('b', null, noteName(seq[0])), h('span', null, ` (${noteSci(seq[0])})에서 시작`), say,
        h('span', { class: 'hint' }, T.auto && seq.length > 1 ? downEx() ? ` · 책처럼 반음씩 내려가요 (${seq.length}번)` : T.direction === 'down' ? ` · ${noteName(topRoot)}부터 반음씩 내려와요 (${seq.length}번)` : ` · 반음씩 ${topRoot - base}번 올라갔다 내려와요 (${seq.length}번)` : ` · 가장 높은 음 ${noteName(base + span())}`)));
    }
    const bs = bookStart(curPat);
    startName.textContent = `${noteName(base)} (${noteSci(base)})`;
    startDn.disabled = base <= SCALE_LO; startUp.disabled = base >= SCALE_HI;
    startHint.replaceChildren(...(bs == null ? [] : base === bs ? [`${SK.voiceOf ? SK.voiceOf(T.voice).name : '책'} 기준 시작 음이에요`] : [`책 기준: ${noteName(bs)} `, h('button', { class: 'link', onclick: () => moveStart(bs) }, '책대로')]));
    const c = ceil();
    topRow.hidden = !T.auto || downEx();
    dirField.hidden = downEx();
    topName.textContent = `${noteName(c)} (${noteSci(c)})`;
    topDn.disabled = c <= SCALE_LO + 2; topUp.disabled = c >= SCALE_TOP;
    topHint.textContent = base + span() > c ? '이 범위에서는 한 번만 연주해요. 설정값은 그대로 둬요.' : playing ? '새 설정은 다음 묶음부터 이어져요' : '시작음과 따로 저장돼요';
    if (SK.voiceOf) {
      const vi2 = SK.voiceOf(T.voice);
      const vh = [`${vi2.sub} · 책 시작 음이 ${vi2.name}에 맞춰져요`];
      if (!downEx() && T.auto && c !== vi2.defaultTop) vh.push(' · ', h('button', { class: 'link', 'data-fk': 'sc-voice-top', onclick: () => setTop(vi2.defaultTop) }, `권장 최고음 ${noteName(vi2.defaultTop)} 맞추기`));
      voiceHint.replaceChildren(...vh);
    }
    const activeRun = playing || paused;
    again.replaceChildren(...(activeRun ? [icon('stop', 18), '멈추기'] : [icon('play', 18), T.auto ? '시작' : lastTop != null ? '다시' : '듣기']));
    pauseBtn.hidden = !activeRun || !run;
    if (!pauseBtn.hidden) pauseBtn.replaceChildren(...(paused ? [icon('play', 16), '이어서'] : [icon('pause', 16), '잠깐']));
    auxLeft.replaceChildren(...(activeRun ? [icon('repeat', 15), '이 키 다시'] : [icon('dn', 15), '반음']));
    auxLeft.setAttribute('aria-label', activeRun ? '지금 키 다시 듣기' : '시작 음 반음 내리기');
    auxLeft.disabled = !activeRun && base <= SCALE_LO;
    auxRight.hidden = activeRun;
    auxRight.replaceChildren(icon('up', 15), '반음');
    auxRight.setAttribute('aria-label', '시작 음 반음 올리기');
    auxRight.disabled = base >= SCALE_HI;
    /* buttons that change what they do keep the focus */
    const a = document.activeElement, fk = a && extra.contains(a) ? a.dataset.fk : null;
    const e = S.days[date];
    const dl = o.drillId ? drillList(date).find(d => d.id === o.drillId) : null;
    const canHigh = lastTop != null && lastTop >= HIGH_MIN && lastTop <= HIGH_MAX && !(e && e.high != null && e.high >= lastTop);
    extra.replaceChildren(...[
      dl ? h('button', { class: 'btn blue sm', 'data-fk': 'sc-drill', disabled: dl.done >= dl.target, onclick: () => { if (run) stop(); bump(date, dl.id, 1); nextPat(); paint(); } }, dl.done >= dl.target ? [icon('check', 16), `${dl.name} 다 했어요`] : [icon('plus', 16), `${dl.name} 1회 체크 (${dl.done}/${dl.target})`]) : null,
      canHigh ? h('button', { class: 'btn soft sm', 'data-fk': 'sc-high', onclick: () => {
        const d = ensureDay(date), prev = d.high, v2 = lastTop;
        d.high = v2; touch(date); softRender(); paint();
        toast(`${fmtMD(date)} 최고음: ${noteName(v2)}`, { action: '되돌리기', onAction: () => { const d2 = ensureDay(date); d2.high = prev; touch(date); softRender(); paint(); } });
      } }, icon('flag', 16), `최고음으로 적기: ${noteName(lastTop)}`) : null].filter(Boolean));
    if (fk) { const el = $(`[data-fk="${fk}"]`, extra); (el && !el.disabled ? el : again).focus({ preventScroll: true }); }
    paintCue(); paintSteps(); paintKeys(); drawTune();
  };
  const choose = id => {
    if (curPat === id) return;
    curPat = id; vi = 0; base = root = startFor(id);
    if (T.pat !== id) { T.pat = id; touchSettings(); } /* only a pick you made is kept for next time */
    if (!chipEls.has(id)) curCat = catOf(id);
    stop();
    drawChips();
    drawInfo(); drawCue(); drawSteps(); drawKeys(); paint();
    requestAnimationFrame(() => { centerRoot(); showChip(); });
  };
  /* a routine item's next check may be another exercise (립롤 1번 → 3번) */
  const nextPat = () => {
    const nx = o.drillId ? drillPat(date, o.drillId) : null;
    if (nx && nx !== curPat) { curPat = nx; base = root = startFor(nx); if (!chipEls.has(nx)) curCat = catOf(nx); drawChips(); drawSteps(); drawKeys(); showChip(); }
    if (o.drillId) vi = vowelAt(bookOf(curPat));
    drawInfo(); drawCue();
  };
  const afterBuild = () => { curPat = T.pat; curCat = 'free'; drawChips(); drawInfo(); drawCue(); drawSteps(); drawKeys(); paint(); };
  /* a split-screen / rotated window changes the width: resize the keys to keep a round on screen */
  const kbWatch = window.ResizeObserver ? new ResizeObserver(() => {
    const before = kbRange;
    drawKeys();
    if (kbRange === before) return;
    paintKeys();
    if ((playing || paused) && zone) requestAnimationFrame(() => showRange(zone[0], zone[1]));
  }) : null;
  if (kbWatch) kbWatch.observe(kbWrap);
  async function playRound(r, nextRoot, onDone) {
    const p = pat(), bk = bookOf(p.id);
    root = r;
    step = -1; pass = '';
    lastTop = Math.max(lastTop != null && run ? lastTop : -1, root + span());
    zone = [root + Math.min(0, ...p.steps), root + span()];
    paint();
    showRange(zone[0], zone[1]);
    const ok = await Synth.play(root, p.steps, {
      bpm: T.bpm, chord: T.chord, echo: T.echo, d: bk && bk.d, tie: bk && bk.tie, st: bk && bk.st, glide: bk && bk.glide, nextRoot,
      onStep: (i, ps) => { step = i; pass = ps; stepAt[i] = performance.now(); paintCue(); paintSteps(); paintKeys(); drawTune(); },
      onEnd: fin => onDone(fin)
    });
    if (!ok && playing && root === r && !Sound.get()) { playing = false; paused = false; run = null; root = base; paint(); toast('이 폰에서는 소리를 낼 수 없어요'); }
  }
  function driveRun(my, fallbackRoot) {
    const r = my ? my.seq[my.i] : fallbackRoot;
    const nextR = my && my.i + 1 < my.seq.length ? my.seq[my.i + 1] : null;
    playRound(r, nextR, fin => {
      if (!fin) {
        if (run === my && playing && !paused) { playing = false; run = null; step = -1; pass = ''; root = base; paint(); }
        return;
      }
      if (run !== my || paused) return;
      /* 시작한 날: the first day a whole round of a book exercise was sung (not just tried) */
      const bk = bookOf(curPat), L = bk && S.settings.book.log[bk.no];
      if (bk && date === todayStr() && !(L && L.s)) { S.settings.book.log[bk.no] = Object.assign(L || {}, { s: date }); touchSettings(); drawInfo(); }
      if (my && my.i + 1 < my.seq.length) {
        /* a short breath between rounds (the chord, when on, leads into the next one) */
        clearTimeout(pauseTimer);
        pauseTimer = setTimeout(() => {
          if (run !== my || !playing || paused) return;
          if (my.i + 1 < my.seq.length) { my.i++; driveRun(my, fallbackRoot); }
          else { playing = false; paused = false; run = null; step = -1; pass = ''; root = base; paint(); }
        }, T.chord ? 350 : Math.round(60000 / T.bpm));
        return;
      }
      playing = false; paused = false; step = -1; pass = ''; run = null; root = base;
      /* a whole round up and back down is one check of the routine item */
      let checked = false;
      if (my && my.forDrill) {
        const dl = drillList(date).find(d => d.id === o.drillId);
        if (dl && dl.done < dl.target) { bump(date, dl.id, 1); checked = true; nextPat(); }
      }
      /* 골고루 (a check of ④ already noted it); from a routine item the next round takes the next sound */
      if (my && !checked && bk && date === todayStr()) { bookRound(bk.no, date); if (o.drillId) vi = vowelAt(bk); drawInfo(); drawCue(); }
      paint();
    });
  }
  async function start(m) {
    if (m < SCALE_LO || m > SCALE_HI) return;
    resumeQuiet();
    setStart(m);
    Player.stopAll();
    clearTimeout(pauseTimer);
    Synth.stop();
    playing = true; paused = false; lastTop = null;
    const forDrill = !!(o.drillId && PR.BY_ID[o.drillId] && drillPat(date, o.drillId) === curPat);
    const my = run = T.auto ? { seq: autoSeq(m), i: 0, forDrill } : null;
    driveRun(my, m);
  }
  function pauseRun() {
    if (!playing || !run) return;
    paused = true; playing = false;
    clearTimeout(pauseTimer);
    Synth.stop();
    step = -1; pass = '';
    paint();
  }
  function resumeRun() {
    if (!paused || !run) return;
    resumeQuiet();
    Player.stopAll();
    paused = false; playing = true;
    driveRun(run, root);
  }
  function replayCurrent() {
    if (!playing && !paused) return;
    const savedRun = run, savedRoot = root;
    resumeQuiet();
    clearTimeout(pauseTimer);
    paused = true; /* prevent Player.stopAll() -> Synth.stop()'s onAbort from nulling run or flashing idle UI */
    Player.stopAll();
    run = savedRun; paused = false; playing = true;
    driveRun(run, savedRoot);
  }
  /* a key or ▲▼ sets this exercise's 시작 음 (the book's own start isn't stored, so it can still change) */
  function setStart(m, keepPlaying = false) {
    base = m; if (!keepPlaying) root = m;
    if (bookStart(curPat) != null && bookStart(curPat) === m) delete T.starts[curPat];
    else T.starts[curPat] = m;
    if (bookStart(curPat) == null) T.root = m;
    touchSettings();
  }
  function stop() { clearTimeout(pauseTimer); run = null; paused = false; Synth.stop(); playing = false; step = -1; pass = ''; root = base; paint(); }
  const onVis = () => { if (document.visibilityState === 'hidden') { stop(); if (Tuner.on()) { Tuner.stop(); setSwitch(false); sung = null; drawTune(); } } };
  document.addEventListener('visibilitychange', onVis);
  Synth.prepare();
  drawChips(); drawInfo(); drawCue(); drawSteps(); drawKeys(); paint();
  openSheet({
    title: '스케일 연습',
    body: h('div', { class: 'scale' },
      chipBox, cueBox, stepsBox, nowBox, kbWrap, tuneBox,
      ctrlRow,
      startRow,
      topRow,
      voiceField,
      dirField,
      extra,
      ToggleRow('한 번 끝날 때마다 반음씩 높이기', T.auto, v => { stop(); T.auto = v; touchSettings(); paint(); }, '위에서 고른 방향으로 한 묶음씩 이어서 연주해요. 시작 음과 가장 높은 음은 따로 기억하고, 재생 중 바꾸면 다음 묶음부터 반영돼요.', 'repeat'),
      h('div', { class: 'field', style: 'margin:16px 0 4px' }, h('span', { class: 'lbl' }, '빠르기'), tempo),
      ToggleRow('시작 전 화음 들려주기', T.chord, v => { T.chord = v; touchSettings(); }, '스케일 전에 첫 음의 화음을 부드럽게 굴려 들려줘요', 'music'),
      ToggleRow('피아노 연습실 울림', T.reverb, v => { T.reverb = v; Synth.setReverb(v); touchSettings(); }, '가까운 연습실 공간감과 따뜻한 음색을 더해요 (끄면 원음 그대로)', 'sound'),
      ToggleRow('따라 부르기 박자', T.echo, v => { T.echo = v; touchSettings(); }, '피아노가 끝나면 나무 메트로놈 박자로 한 번 더 짚어 줘요.', 'repeat'),
      tuneRow,
      h('details', { class: 'sc-instructions' }, h('summary', null, '연습 방법과 기록 보기'), infoBox),
      h('p', { class: 'hint', style: 'margin-top:8px' }, '책 스케일은 고른 음역(소프라노·알토·테너·베이스)의 책 시작 음에서 열려요. 건반이나 시작 음 ▼로 더 낮게(0옥 도까지) 바꿀 수 있고 연습마다 기억해요. 힘이 들어가거나 연결이 끊기면 바로 멈추세요.', bestM != null ? ' 빨간 점은 지금까지 낸 최고음, 건반 위 빨간 줄은 꼭대기 음이에요.' : ' 건반 위 빨간 줄은 꼭대기 음이에요.')),
    onClose: () => { closed = true; clearTimeout(autoT); clearTimeout(pauseTimer); run = null; paused = false; Synth.stop(); Tuner.stop(); if (kbWatch) kbWatch.disconnect(); document.removeEventListener('visibilitychange', onVis); if (o.onClose) o.onClose(); }
  });
  requestAnimationFrame(() => { centerRoot(); showChip(); });
  /* 따라 하기 opens the keys already playing */
  const autoT = o.autostart ? setTimeout(() => { if (!playing && !paused && !closed) start(base); }, 450) : 0;
}
/* your own exercise, built from the notes as sung from 도 */
function openScaleBuilder(existing, onDone) {
  Synth.prepare();
  const T = S.settings.scale;
  if (!existing && T.custom.length >= 30) { toast('내 스케일은 30개까지 만들 수 있어요. 안 쓰는 걸 지우고 만들어 주세요.'); return; }
  let steps = existing ? existing.steps.slice() : [], saved = false, previewing = false;
  const origName = existing ? existing.name : `내 스케일 ${T.custom.length + 1}`;
  const nameInp = h('input', { class: 'input', value: origName, maxlength: 20, 'aria-label': '스케일 이름' });
  const seq = h('div', { class: 'sc-steps build', 'aria-live': 'polite' });
  const drawSeq = () => seq.replaceChildren(steps.length ? h('span', { class: 'sc-seq' }, steps.map(x => h('span', null, SK.degName(x)))) : h('span', { class: 'hint' }, '아래 음을 부를 순서대로 눌러 주세요.'));
  drawSeq();
  const pad = h('div', { class: 'sc-pad' }, SK.BUILD_KEYS.map(x => h('button', { class: 'btn soft sm' + (x === 0 ? ' do' : ''), onclick: () => { if (steps.length >= 40) { toast('40음까지 넣을 수 있어요'); return; } steps.push(x); Synth.one(60 + x); drawSeq(); } }, SK.degName(x))));
  let s = null;
  const dirty = () => JSON.stringify(steps) !== JSON.stringify(existing ? existing.steps : []) || nameInp.value.trim() !== origName;
  const save = h('button', { class: 'btn ink', onclick: () => {
    if (steps.length < 2) { toast('음을 두 개 이상 넣어 주세요'); return; }
    const name = nameInp.value.trim() || '내 스케일';
    if (existing) Object.assign(existing, { name, steps: steps.slice() });
    else { const c = { id: uid('sc'), name, steps: steps.slice() }; T.custom.push(c); T.pat = c.id; }
    saved = true;
    touchSettings(); closeSheet(s, true); toast(`‘${name}’ 스케일을 저장했어요`); onDone();
  } }, '저장');
  s = openSheet({
    title: existing ? '스케일 고치기' : '내 스케일 만들기',
    body: h('div', null,
      field('이름', nameInp),
      h('div', { class: 'field' }, h('span', { class: 'lbl' }, '부를 순서'), seq,
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn ghost sm', onclick: () => { steps.pop(); drawSeq(); } }, icon('undo', 16), '하나 지우기'),
          h('button', { class: 'btn ghost sm', onclick: () => { steps = []; drawSeq(); } }, '모두 지우기'),
          h('button', { class: 'btn soft sm', onclick: () => { if (!steps.length) return; previewing = true; Synth.play(60, steps, { bpm: T.bpm, chord: false }); } }, icon('play', 16), '들어 보기'))),
      pad,
      h('p', { class: 'hint', style: 'margin-top:10px' }, '‘도’는 건반에서 누른 음이에요. ‘높은도’는 한 옥타브 위, ‘낮은시’는 도 바로 아래예요.'),
      existing ? h('button', { class: 'btn ghost danger wide', style: 'margin-top:12px', onclick: () => confirmSheet({ title: '이 스케일을 지울까요?', text: `‘${existing.name}’을(를) 지워요.`, ok: '지우기', danger: true, onOk: () => {
        T.custom = T.custom.filter(c => c.id !== existing.id);
        if (T.pat === existing.id) T.pat = 'five';
        saved = true;
        touchSettings(); closeSheet(s, true); onDone();
      } }) }, icon('trash', 18), '이 스케일 지우기') : null),
    foot: [save],
    beforeClose: () => saved || guardUnsaved(dirty, () => { saved = true; closeSheet(s, true); }),
    onClose: () => { if (previewing) Synth.stop(); }
  });
}

/* ================= staff & stamp ================= */
function staffSVG(target, done, complete, pop) {
  const rows = Math.max(1, Math.ceil(target / 10));
  const base = Math.floor(target / rows), extra = target % rows;
  const W = 320, H = 62, x0 = 16, x1 = W - 16;
  let out = '', idx = 0;
  for (let r = 0; r < rows; r++) {
    const n = base + (r < extra ? 1 : 0);
    const step = (x1 - x0) / n;
    let s = `<svg class="staff" viewBox="0 0 ${W} ${H}" aria-hidden="true">`;
    for (let k = 0; k < 5; k++) s += `<line class="sl" x1="4" x2="${W - 4}" y1="${10 + k * 8}" y2="${10 + k * 8}"/>`;
    s += `<line class="sl" x1="4.5" x2="4.5" y1="10" y2="42"/>`;
    for (let j = 0; j < n; j++, idx++) {
      const deg = PATTERN[idx % 8];
      const y = 50 - deg * 4;
      const x = +(x0 + step * j + step / 2).toFixed(1);
      if (deg === 0) s += `<line class="sl" x1="${x - 9}" x2="${x + 9}" y1="50" y2="50"/>`;
      if (idx < done) s += `<g class="nt${pop && idx === done - 1 ? ' pop' : ''}"><ellipse class="nh" cx="${x}" cy="${y}" rx="5.4" ry="3.9" transform="rotate(-20 ${x} ${y})"/><line class="stem" x1="${x + 4.9}" x2="${x + 4.9}" y1="${y - 1.2}" y2="${y - 24}"/></g>`;
      else s += `<ellipse class="gh${idx === done ? ' next' : ''}" cx="${x}" cy="${y}" rx="5.4" ry="3.9" transform="rotate(-20 ${x} ${y})"/>`;
    }
    if (r === rows - 1 && complete) s += `<line class="finl" x1="${W - 11}" x2="${W - 11}" y1="10" y2="42"/><rect class="fin" x="${W - 8}" y="10" width="3.6" height="32"/>`;
    else s += `<line class="sl" x1="${W - 4.5}" x2="${W - 4.5}" y1="10" y2="42"/>`;
    out += s + '</svg>';
  }
  return out;
}
function Stamp(anim) {
  return h('div', { class: 'stamp' + (anim ? ' anim' : ''), 'aria-hidden': 'true', html:
    '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3.4" stroke-dasharray="120 5 60 4 55 6"/>' +
    '<circle cx="50" cy="50" r="39.5" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
    '<path d="M50 15.5l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="currentColor"/>' +
    '<text x="50" y="49" text-anchor="middle" font-size="22">참</text><text x="50" y="70" text-anchor="middle" font-size="18">잘했어요</text></svg>' });
}

/* ================= today ================= */
function DiaryArt(kind) {
  return h('img', { class: 'diary-art', src: `assets/${kind}.svg`, alt: '', width: 120, height: 88, loading: 'lazy', 'aria-hidden': 'true' });
}
function QuickActions(date) {
  return h('div', { class: 'quick-actions', role: 'group', 'aria-label': '자주 쓰는 기능' },
    h('button', { class: 'quick-action', 'data-fk': 'quick-scale', onclick: () => openScaleTrainer({ date }) }, icon('piano', 23), h('span', null, '스케일'), h('small', null, '바로 연습')),
    h('button', { class: 'quick-action', 'data-fk': 'quick-record', onclick: () => openRecorder(date) }, icon('mic', 23), h('span', null, '녹음'), h('small', null, '내 소리 듣기')),
    h('button', { class: 'quick-action', 'data-fk': 'quick-note', onclick: () => focusField('memo') }, icon('edit', 23), h('span', null, '오늘 메모'), h('small', null, '느낌 남기기')),
    window.LyricNote ? h('button', { class: 'quick-action', 'data-fk': 'quick-lyrics', onclick: openLyricPicker }, icon('lyrics', 23), h('span', null, '가사 노트'), h('small', null, '기교 표시')) : null);
}
/* 가사 노트 from the home screen: start a note for any song (no practice record is made), or reopen one */
function openLyricPicker() {
  if (!window.LyricNote) return;
  const lib = songLib();
  const metas = S.settings.songs;
  const metaOf = k => metas.find(x => x.k === k);
  const titleOf = k => { const m = metaOf(k), L = lib.get(k); return (m && m.title) || (L && L.title) || k; };
  const artistOf = k => { const m = metaOf(k), L = lib.get(k); return (m && m.artist) || (L && L.artist) || ''; };
  let sh = null;
  const start = (rawTitle, pick, forceKey) => {
    const typed = String(rawTitle || '').trim().slice(0, 60);
    if (!typed) return;
    const L = forceKey ? lib.get(forceKey) : findSong(typed, lib);
    const title = L ? L.title : typed;
    const key = forceKey || (L ? L.key : normKey(typed));
    if (!key) return;
    const m = window.SDUI.songMeta(key);
    if (!m.title) m.title = title;
    if (pick && pick.artist && !m.artist) m.artist = pick.artist;
    if (pick && pick.cat && !m.cat) m.cat = normCat(pick.cat);
    touchSettings();
    const artist = m.artist || (L && L.artist) || '';
    closeSheet(sh);
    window.LyricNote.open({ key, title, artist });
  };
  const inp = h('input', { class: 'input', 'data-autofocus': '', 'data-fk': 'ly-new', placeholder: '노래 제목 (초성도 돼요)', enterkeyhint: 'go', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '가사 노트를 시작할 노래 제목', maxlength: 60 });
  const sugg = SongSuggest(inp, { free: true, onPick: p => start(p.title, p), onFree: t => start(t) });
  bindEnter(inp, () => { if (!inp.isConnected || sugg.takeActive()) return; sugg.cancel(); start(inp.value); });
  const row = (k, sub, count) => h('button', { class: 'ly-pick-row', 'data-fk': 'lyp-' + k, onclick: () => start(titleOf(k), null, k) },
    h('span', { class: 'lpr-t' }, titleOf(k)),
    sub ? h('span', { class: 'lpr-a' }, sub) : null,
    count != null ? h('span', { class: 'lpr-n' }, `표시 ${count}개`) : null);
  const mine = metas.filter(m => m.ly && m.ly.text).sort((a, b) => (b.ly.at || 0) - (a.ly.at || 0));
  const mineKeys = new Set(mine.map(m => m.k));
  const sung = Array.from(lib.values()).filter(L => !mineKeys.has(L.key)).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 15);
  const body = h('div', { class: 'ly-pick' },
    h('div', { class: 'field' }, h('label', { class: 'lbl', for: 'ly-new-i' }, '새 노래로 시작'), inp, sugg,
      h('p', { class: 'hint' }, '연습 기록에는 올라가지 않아요.')),
    mine.length ? h('div', { class: 'field' }, h('span', { class: 'lbl' }, '내 가사 노트'),
      h('div', { class: 'ly-pick-list' }, mine.map(m => row(m.k, artistOf(m.k), window.LyricNote.count ? window.LyricNote.count(m.ly) : 0)))) : null,
    sung.length ? h('div', { class: 'field' }, h('span', { class: 'lbl' }, '부른 노래'),
      h('div', { class: 'ly-pick-list' }, sung.map(L => row(L.key, artistOf(L.key), null)))) : null,
    !mine.length && !sung.length ? h('p', { class: 'hint ly-pick-empty' }, '아직 가사 노트가 없어요. 위에 노래 제목을 적으면 바로 시작할 수 있어요.') : null);
  inp.id = 'ly-new-i';
  sh = openSheet({ title: '가사 노트', body });
}
/* the day's one main action, right under the date: walk through today's routine */
function SessionCTA(date) {
  if (!routineOn() || date !== todayStr()) return null;
  const counted = drillList(date).filter(d => !d.orphan && counts(date, d.id));
  const all = counted.length > 0 && counted.every(d => d.done >= d.target), reps = counted.reduce((a, d) => a + Math.min(d.done, d.target), 0);
  return h('button', { class: 'btn ink wide ses-start ses-cta', 'data-fk': 'ses-start', onclick: openSession }, icon('play', 20),
    h('span', { class: 'cta-t' }, all ? '오늘 연습 다시 보기' : reps ? '이어서 따라 하기' : '오늘 연습 따라 하기'),
    all ? null : h('small', null, `약 ${routineMin(date)}분`));
}
function TodayView() {
  const date = S.date, today = todayStr(), isToday = date === today;
  const e = S.days[date] || null;
  const st = streak();
  const d = parseYmd(date);
  const head = h('div', { class: 'day-head' },
    h('button', { class: 'navbtn', 'aria-label': '하루 전', onclick: () => goDate(addDays(date, -1)) }, icon('left', 24)),
    h('div', { class: 'day-mid' },
      h('button', { class: 'day-date', 'aria-label': `${fmtMDW(date)}, 달력에서 다른 날 고르기`, onclick: () => { S.cal.y = d.getFullYear(); S.cal.m = d.getMonth(); S.cal.sel = date; S.cal.q = ''; go('calendar'); } }, fmtMD(date)),
      h('div', { class: 'day-sub' },
        h('span', { class: 'wd' + dowClass(date) }, WD[d.getDay()] + '요일'),
        isToday && st >= 2 ? h('span', { class: 'pill blue' }, `연속 ${st}일째`) : null,
        !isToday ? h('span', { class: 'pill' }, '지난 기록') : null,
        !isToday ? h('button', { class: 'pill blue', onclick: () => goDate(today) }, '오늘로') : null)),
    h('button', { class: 'navbtn', 'aria-label': '하루 뒤', disabled: isToday, onclick: () => goDate(addDays(date, 1)) }, icon('right', 24)));
  swipe(head, () => { if (!isToday) goDate(addDays(date, 1)); }, () => goDate(addDays(date, -1)));
  const welcome = isToday && !entryDates().length ? h('div', { class: 'diary-welcome' }, DiaryArt('diary'), h('div', null, h('p', { class: 'hand' }, '오늘의 소리를 남겨요'), h('p', { class: 'hint' }, '잘된 순간도, 어려웠던 순간도 한 줄이면 충분해요. 기록은 자동으로 저장돼요.'))) : null;
  const memo = isToday ? MemorySec(date) : null;
  /* one part of the day: a heading on the page, its sections on one card */
  const cur = curPart(date);
  const part = (k, sub, ...secs) => {
    const i = TGROUPS.findIndex(g => g.k === k), nx = TGROUPS[i + 1], prev = TGROUPS[i - 1];
    return h('section', { class: 'tgrp', id: `g-${k}`, 'data-g': k, role: 'tabpanel', 'aria-labelledby': `tab-${k}`, hidden: k !== cur },
      h('div', { class: 'tg-head' }, h('h2', { class: 'tg-t', id: `gh-${k}`, 'data-fk': `gh-${k}`, tabindex: '-1' }, icon(TGROUPS[i].ic, 21), TGROUPS[i].name), h('p', { class: 'tg-sub' }, sub)),
      h('div', { class: 'page tg-card' }, secs),
      h('div', { class: 'part-actions' },
        prev ? h('button', { class: 'btn soft', 'data-fk': `prev-${prev.k}`, onclick: () => jumpPart(prev.k) }, icon('left', 17), '이전') : null,
        nx ? h('button', { class: 'btn blue', 'data-fk': `next-${nx.k}`, onclick: () => jumpPart(nx.k) }, nx.name + '으로', icon('right', 17))
          : h('button', { class: 'btn blue', onclick: () => { S.lib.seg = 'journal'; go('songs'); } }, icon('diary', 18), '일기 모아보기')));
  };
  return h('div', { class: 'v-today' }, isToday ? (UpdateBanner() || WhatsNew()) : null, head,
    SessionCTA(date),
    isToday ? QuickActions(date) : null,
    TodayNav(),
    /* the practice clock and the stop rules belong to the whole day, so they come before its parts */
    h('div', { class: 'page t-session' }, TimerSec(date, e, isToday), isToday ? StopCard(date) : null),
    part('before', isToday ? '목 상태를 살피고 집중할 것 하나' : '그날의 목 상태와 목표',
      welcome, CondSec(date, e), GoalSec(date, e), isToday ? PinsSec() : null, isToday ? LastSec(date) : null),
    part('practice', '몸을 풀고 소리를 만들어요', DrillSec(date)),
    part('sing', '부르고, 녹음해서 들어 봐요', SongSec(date, e), RecSec(date, e)),
    part('after', isToday ? '목 상태를 적고 오늘을 돌아봐요' : '그날을 돌아봐요',
      AfterSec(date, e), NotesSec(date, e), ReflectSec(date, e),
      h('div', { class: 'sec today-foot' },
        h('div', { class: 'foot-btns' },
          h('button', { class: 'btn soft', onclick: () => copySummary(date) }, icon('copy', 18), '요약 복사'),
          h('button', { class: 'btn soft', onclick: () => shareSummary(date) }, icon('send', 18), '요약 보내기')))),
    memo ? h('div', { class: 't-memory' }, memo) : null,
    isToday ? BackupNudge() : null);
}
/* 오늘, in the order a practice day goes (the bar's labels are short; headings say it in full) */
const TGROUPS = [
  { k: 'before', l: '시작 전', name: '시작 전', ic: 'heart' },
  { k: 'practice', l: '연습', name: '연습', ic: 'piano' },
  { k: 'sing', l: '노래·녹음', name: '노래와 녹음', ic: 'mic' },
  { k: 'after', l: '마무리', name: '마무리', ic: 'diary' }
];
/* "한 달 전 오늘" — a look back at the same day a week / month / year ago */
function MemorySec(date) {
  const cands = [[365, '1년 전 오늘'], [180, '반년 전 오늘'], [90, '3달 전 오늘'], [30, '한 달 전 오늘'], [7, '일주일 전 오늘']];
  let hit = null;
  for (const [n, label] of cands) { const d = addDays(date, -n); if (hasContent(S.days[d])) { hit = { d, label }; break; } }
  if (!hit) return null;
  const e = S.days[hit.d];
  const bits = [];
  if (e.songs.length) bits.push('♪ ' + e.songs.map(s => s.title).join(', '));
  const first = e.bad[0] || e.fb[0] || e.good[0];
  if (first) bits.push(first.text);
  else if (e.memo.trim()) bits.push(e.memo.trim().split('\n')[0]);
  if (e.high != null) bits.push(`최고음 ${noteName(e.high)}`);
  return h('div', { class: 'sec' },
    h('button', { class: 'memory', onclick: () => goDate(hit.d) },
      h('span', { class: 'mem-l' }, hit.label, h('span', { class: 'hint' }, ` · ${fmtMD(hit.d)}`)),
      bits.length ? h('span', { class: 'mem-t clip' }, bits.join('  ·  ')) : h('span', { class: 'mem-t' }, '이 날 기록 펼쳐 보기'),
      e.recs.length ? h('span', { class: 'mem-r' }, icon('mic', 15), `녹음 ${e.recs.length}개 — 그때 목소리 들어 보기`) : null));
}
function TimerSec(date, e, isToday) {
  const tm = lsGet(LS_TIMER, null);
  const carried = !!(isToday && tm && tm.date < date); /* started before midnight */
  const running = !!(tm && (tm.date === date || carried));
  const mins = e ? e.minutes : 0;
  const goal = e && e.goal.trim() ? e.goal.trim().split('\n')[0] : '';
  const row = h('div', { class: 'timer-line' },
    (isToday && !tm) || running ? h('button', { class: 'btn ' + (running ? 'redb' : 'ink'), 'data-fk': 'tm-main', onclick: () => (running ? stopTimer() : startTimer(date)) }, icon(running ? 'stop' : 'play', 18), running ? '연습 끝' : '시간 재기') : null,
    h('div', { class: 't-main' },
      running ? h('div', { class: 't-val', id: 'timer-val' }, fmtClock(Date.now() - tm.start)) : h('div', { class: 't-val' }, fmtMin(mins)),
      h('div', { class: 't-sub' }, carried ? `${fmtMD(tm.date)}에 시작한 연습을 재고 있어요` : running ? (mins ? `이 날 이미 ${fmtMin(mins)} 기록됨` : '연습하는 동안 시간을 재고 있어요') : (isToday ? '오늘 연습한 시간' : '이 날 연습한 시간')),
      running && tm.seg ? h('div', { class: 't-seg', id: 'timer-seg', hidden: true }) : null),
    h('button', { class: 'icon-btn', 'aria-label': '연습 시간 직접 고치기', onclick: () => editMinutes(date) }, icon('edit', 20)));
  if (!running) return h('div', { class: 'sec timer-row' }, row);
  const w = e ? e.water : 0;
  return h('div', { class: 'sec timer-row run' + (tm.rest ? ' resting' : '') }, row,
    goal ? h('p', { class: 't-focus clip' }, h('b', null, '집중 '), goal) : null,
    h('div', { class: 't-acts' },
      tm.rest ? h('button', { class: 'btn ink sm', 'data-fk': 'tm-sing', onclick: resumeSing }, icon('play', 16), '다시 부르기')
        : h('button', { class: 'btn soft sm', 'data-fk': 'tm-rest', onclick: startRest }, icon('pause', 16), '쉬기'),
      h('button', { class: 'btn soft sm', 'data-fk': 'tm-water', 'aria-label': `물 한 잔 마셨어요, 지금까지 ${w}잔`, onclick: () => addWater(date) }, icon('water', 16), '물 한 잔', h('small', { class: 't-w' }, `${w}잔`))));
}
/* render and bring one control into view (a field in 오늘의 기록, a cue chip …) */
function focusField(fk) {
  if (S.tab !== 'today') { S.tab = 'today'; }
  if (fk === 'cue-0' && lsGet(LS_UI, {}).cueOpen) fk = 'cue-row-0'; /* the list is open instead of the chips */
  render({ focus: fk });
  let el = $(`[data-fk="${fk}"]`);
  if (!el) { el = $('[data-fk="goal"]'); if (el) { revealPart(el); el.focus({ preventScroll: true }); } }
  if (el) { revealPart(el); el.scrollIntoView({ block: 'center', behavior: smooth() }); }
}
/* ---------- ⛔ 멈춤 규칙 ---------- */
function StopCard(date) {
  const e = S.days[date] || null, u = lsGet(LS_UI, {});
  if (u.stopLast !== date) { uiSet('stopLast', date); uiSet('stopDays', (u.stopDays || 0) + 1); u.stopDays = (u.stopDays || 0) + 1; }
  const tm = lsGet(LS_TIMER, null), running = !!(tm && tm.date <= date);
  const now = Date.now();
  const link = (fk, label, fn) => h('button', { class: 'link', 'data-fk': fk, onclick: fn }, label);
  const R = PR.STOP_RULES.map(t => ({ t }));
  /* 1: 목이 긁히거나 따끔하면 그날은 끝 */
  const sore = e ? e.throat.filter(t => t === '긁힘' || t === '따가움') : [];
  if (e && e.stop) Object.assign(R[0], { done: true, st: `오늘은 여기까지 했어요 · ${fmtHM(e.stop)}`, act: link('stop-undo', '잘못 눌렀어요', () => { const d = ensureDay(date); d.stop = null; touch(date); render({ focus: d.throat.some(t => t === '긁힘' || t === '따가움') ? 'stop-end' : 'stop-1' }); toast('다시 열었어요'); }) });
  else if (sore.length) Object.assign(R[0], { on: true, st: `컨디션에 ‘${sore[0]}’을 골랐어요. 오늘은 여기까지 해요.`, act: h('button', { class: 'btn redb sm', 'data-fk': 'stop-end', onclick: () => markStop(date, false) }, '오늘은 끝') });
  else R[0].inline = h('button', { class: 'link danger', 'data-fk': 'stop-1', 'aria-label': '지금 목이 긁히거나 따끔해요, 오늘은 끝내기', onclick: () => markStop(date, true) }, '지금 그래요');
  /* 2: 끝난 후 목 상태 5점 이하 → 다음 날 ①~③단계만 */
  const rest = restInfo(date), yd = addDays(date, -1), y = S.days[yd];
  R[1].hint = `①~③단계 = ${LIGHT_NAMES}`;
  const steps13 = `①~③단계(${LIGHT_NAMES})만`;
  const guideLink = routineOn() ? null : link('stop-steps', '루틴 보기', openGuide);
  if (rest != null) Object.assign(R[1], { on: true, st: `어제 끝난 후 목 상태 ${rest}점 → 오늘은 ${steps13} 해요`, act: [link('stop-yday', '어제 기록', () => goDate(yd)), guideLink] });
  else if (e && e.after != null && e.after <= 5) Object.assign(R[1], { on: true, st: `오늘 끝난 후 목 상태 ${e.after}점 → 내일은 ${steps13} 해요`, act: guideLink });
  else if (y && hasContent(y) && y.minutes > 0 && y.after == null) Object.assign(R[1], { hint: '어제 끝난 후 목 상태를 안 적었어요', hintAct: link('stop-yafter', '적기', () => openAfterSheet(yd)) });
  /* 3: 20~25분 부르면 5~10분 쉬기, 물 */
  if (running && tm.rest) R[2].hint = '쉬는 중이에요 · 물 자주 마시기';
  else if (running && tm.seg && now - tm.seg >= 20 * MIN_MS) Object.assign(R[2], { on: true, st: `${Math.floor((now - tm.seg) / MIN_MS)}분째 불렀어요. 5~10분 완전히 쉬어요`, act: h('button', { class: 'btn ink sm', 'data-fk': 'stop-rest', onclick: startRest }, '쉬기') });
  /* 4: 2주 넘게 쉰 목소리·통증 → 이비인후과 */
  const ent = soreSince(date);
  if (ent && !(u.entSnooze > now)) Object.assign(R[3], { on: true, st: `${ent.what.length ? `${ent.what.join('·')}${eulReul(ent.what[ent.what.length - 1])} 적은 날` : '목이 아팠던 날'}이 ${fmtMD(ent.since)}부터 이어지고 있어요 (기록 ${ent.n}일). 이비인후과(음성 전문)에 가 보세요.`, act: h('button', { class: 'btn soft sm', 'data-fk': 'stop-ent', onclick: () => { uiSet('entSnooze', Date.now() + 7 * 86400000); render({ focus: 'stop-fold' }); } }, '알겠어요') });
  const onN = R.filter(r => r.on).length;
  const folded = onN ? u.stopFold === true : u.stopFold !== false;
  const shown = folded ? R.filter(r => r.on || r.hintAct) : R;
  return h('div', { class: 'sec stop-card' + (onN ? ' alert' : ''), id: 'sec-stop' },
    h('button', { class: 'stop-h', 'data-fk': 'stop-fold', 'aria-expanded': String(!folded), 'aria-label': `목 보호 규칙 4가지${onN ? `, 지금 해당 ${onN}개` : ''}, ${folded ? '펼치기' : '접기'}`, onclick: () => { uiSet('stopFold', !folded); render({ focus: 'stop-fold' }); } },
      icon('shield', 20), h('b', null, '목 보호 규칙'),
      folded ? h('span', { class: 'hint' }, onN ? `지금 해당 ${onN}개` : '4가지 · 펼치기') : null, h('span', { class: 'sp' }), icon(folded ? 'chevd' : 'chevu', 18)),
    shown.length ? h('ul', { class: 'stop-list' }, shown.map(r => h('li', { class: 'stop-rule' + (r.on ? ' on' : '') + (r.done ? ' done' : '') },
      h('span', { class: 'sr-n', 'aria-hidden': 'true' }, `${R.indexOf(r) + 1}`),
      h('div', { class: 'sr-c' },
        h('p', { class: 'sr-t' }, r.t, r.inline ? [' ', r.inline] : null),
        r.st ? h('p', { class: 'sr-s' }, r.st) : r.hint ? h('p', { class: 'hint' }, r.hint, r.hintAct ? [' ', r.hintAct] : null) : null,
        r.act ? h('div', { class: 'sr-a' }, r.act) : null)))) : null,
    folded ? null : h('button', { class: 'link stop-guide', 'data-fk': 'stop-guide', onclick: openGuide }, '노래 전 루틴 전체 보기 ›'));
}
/* 멈춤 규칙 1: the day ends here — keeps the practice time and asks how the throat is */
function markStop(date, ask) {
  const end = () => {
    const tm = lsGet(LS_TIMER, null);
    if (tm && tm.date < date && Date.now() - tm.start <= 240 * MIN_MS) date = tm.date; /* practice that went past midnight belongs to its day */
    const d = ensureDay(date);
    d.stop = Date.now(); touch(date);
    render({ focus: 'stop-undo' }); /* the sheet below hands focus back here */
    let added = 0;
    if (tm && tm.date <= date) {
      added = stopTimer({ quiet: true }); /* opens 끝난 후 목 상태 when it isn't written yet */
      if (!added && !Sheets.length && d.after == null) openAfterSheet(date);
    } else if (d.after == null) openAfterSheet(date);
    const t0 = todayStr(), where = date === t0 ? '오늘은 끝으로 적었어요' : `${date === addDays(t0, -1) ? `어제(${fmtMD(date)})` : fmtMD(date)} 기록에 끝으로 적었어요`; /* practice past midnight goes to its day */
    toast(`${where}${added ? ` · 연습 ${fmtMin(added)} 기록` : ''}. 목을 쉬게 해 주세요`, { action: '되돌리기', onAction: () => { const d2 = ensureDay(date); d2.stop = null; touch(date); render({ focus: d2.throat.some(t => t === '긁힘' || t === '따가움') ? 'stop-end' : 'stop-1' }); } });
  };
  if (!ask) { end(); return; }
  confirmSheet({ title: '오늘은 여기까지 해요', text: '목이 긁히거나 따끔하면 그날은 끝이에요. 연습 시간을 저장하고, 끝난 후 목 상태를 적어요.', ok: '오늘은 끝', danger: true, onOk: end });
}
/* 끝난 후 목 상태 1~10; onPick(n or null) */
function AfterGrid(date, onPick) {
  const e = S.days[date], a = e ? e.after : null;
  const box = h('div', { class: 'after-grid', role: 'radiogroup', 'aria-label': '끝난 후 목 상태' });
  for (let n = 1; n <= 10; n++) box.append(h('button', { class: 'ag' + (a === n ? (n <= 5 ? ' on low' : ' on') : ''), role: 'radio', 'aria-checked': String(a === n), 'aria-label': `${n}점`, 'data-fk': `after-${n}`, onclick: () => { const d = ensureDay(date); d.after = d.after === n ? null : n; touch(date); onPick(d.after, n); } }, String(n)));
  return box;
}
/* 5점 이하 → the next day only steps ①~③; said from the point of view of today */
function afterLow(date) {
  const t = todayStr(), when = date === t ? '내일은' : date === addDays(t, -1) ? '오늘은' : '다음 날은';
  return `5점 이하예요. ${when} ①~③단계만 해요 (${LIGHT_NAMES}).`;
}
function openAfterSheet(date) {
  const body = h('div', { class: 'after-sheet' });
  let s = null;
  const draw = () => {
    const e = S.days[date];
    const a = e ? e.after : null;
    body.replaceChildren(...[
      h('p', { class: 'lead' }, '노래를 끝낸 지금 목 상태는 몇 점인가요? (1~10)'),
      AfterGrid(date, (v, n) => { draw(); const b = $(`[data-fk="after-${n}"]`, body); if (b) b.focus({ preventScroll: true }); }),
      h('p', { class: 'hint' }, '1 나쁨 · 10 아주 좋음'),
      a != null && a <= 5 ? h('p', { class: 'banner warn' }, afterLow(date)) : null,
      h('div', { class: 'field', style: 'margin-top:14px' }, h('span', { class: 'lbl' }, '지금 이런 게 있나요?'),
        h('div', { class: 'chips' }, SORE.map(t => h('button', { class: 'chip sm', 'data-fk': `after-sore-${t}`, 'aria-pressed': String(!!(e && e.throat.includes(t))), onclick: () => {
          const d = ensureDay(date), i = d.throat.indexOf(t);
          if (i >= 0) d.throat.splice(i, 1); else d.throat.push(t);
          touch(date); draw();
          const b = $(`[data-fk="after-sore-${t}"]`, body); if (b) b.focus({ preventScroll: true });
        } }, t)))),
      h('p', { class: 'hint' }, '쉰 목소리·통증이 2주 이상 이어지면 목 보호 규칙에서 알려 줘요')].filter(Boolean));
  };
  draw();
  const later = h('button', { class: 'btn soft', onclick: () => closeSheet(s) }, '나중에');
  const ok = h('button', { class: 'btn ink', onclick: () => closeSheet(s) }, '다 했어요');
  s = openSheet({ title: `${fmtMD(date)} 끝난 후 목 상태`, body, foot: [later, ok], onClose: () => {
    const e = S.days[date];
    render();
    if (e && e.after != null) toast(e.after <= 5 && date === todayStr() ? '적었어요 · 내일은 ①~③단계만 해요' : '적었어요', date === todayStr() && S.tab === 'today' && S.date === date ? { action: '돌아보기', onAction: () => jumpPart('after') } : {});
  } });
}
function PinsSec() {
  const pins = allItems().filter(x => x.it.pinned && !x.it.resolved);
  if (!pins.length) return null;
  return h('div', { class: 'sec' },
    h('div', { class: 'sec-h' }, h('h3', null, '잊지 말 것'), h('span', { class: 'sec-note' }, `${pins.length}개`)),
    h('ul', { class: 'pin-list' },
      pins.slice(0, 5).map(x => h('li', null, h('button', { class: 'pin-item', onclick: () => openItem(x.date, x.kind, x.it.id) }, icon('pin', 16), h('span', { style: 'flex:1;min-width:0' }, h('span', { class: 'hl' }, x.it.text)), x.it.tag ? h('span', { class: 'tag' }, x.it.tag) : null))),
      pins.length > 5 ? h('li', null, h('button', { class: 'link', onclick: () => { Object.assign(S.fb, { pinned: true, status: 'open', kinds: ['bad', 'fb', 'good'], tag: null }); go('feedback'); } }, `${pins.length - 5}개 더 보기`)) : null));
}
function LastSec(date) {
  const prev = prevEntryDate(date);
  if (!prev) return null;
  const pe = S.days[prev];
  const items = [...pe.bad.map(it => ({ kind: 'bad', it })), ...pe.fb.map(it => ({ kind: 'fb', it }))].filter(x => !x.it.resolved && !x.it.pinned).slice(0, 3);
  const gap = daysBetween(prev, date);
  if (!pe.next.trim() && !items.length && gap < 3) return null;
  return h('div', { class: 'sec' },
    h('div', { class: 'sec-h' }, h('h3', null, `${fmtMD(prev)}의 나에게서`), h('span', { class: 'sp' }), gap >= 2 ? h('span', { class: 'sec-note' }, `${gap}일 전`) : null),
    pe.next.trim() ? h('div', { class: 'slip' }, h('p', { class: 'hand' }, pe.next.trim())) : (gap >= 3 ? h('p', { class: 'hint' }, `마지막 기록이 ${gap}일 전이에요. 오늘은 가볍게 풀어 봐요.`) : null),
    items.length ? h('div', { style: 'margin-top:14px' },
      h('div', { class: 'lbl' }, '지난번에 아쉬웠던 것, 오늘은 어땠나요?'),
      items.map(x => h('div', { class: 'last-item' }, mark(x.kind), h('span', { class: 't' }, x.it.text),
        h('button', { class: 'mini ok', onclick: () => {
          mutItem(prev, x.kind, x.it.id, it => { it.resolved = true; it.resolvedOn = todayStr(); });
          render();
          toast('해결한 것으로 옮겼어요', { action: '되돌리기', onAction: () => { mutItem(prev, x.kind, x.it.id, it => { it.resolved = false; delete it.resolvedOn; }); render(); } });
        } }, icon('check', 15), '해결했어요')))) : null);
}
function CondSec(date, e) {
  const c = e ? e.cond : null;
  const setDay = fn => { const d = ensureDay(date); fn(d); touch(date); render(); };
  const bars = h('div', { class: 'bars', role: 'radiogroup', 'aria-label': '목 상태' });
  for (let i = 1; i <= 5; i++) bars.append(h('button', { class: 'bar' + (c && i <= c ? ' on' : ''), role: 'radio', 'aria-checked': String(c === i), 'aria-label': `목 상태 ${COND_LABELS[i - 1]}`, onclick: () => setDay(d => { d.cond = d.cond === i ? null : i; }) }, h('i', { style: `height:${8 + i * 5}px` })));
  const sl = e && e.sleep != null ? e.sleep : null;
  const w = e ? e.water : 0;
  const cups = h('div', { class: 'cups' });
  for (let i = 1; i <= 8; i++) cups.append(h('button', { class: 'cup' + (i <= w ? ' on' : ''), 'aria-label': `물 ${i}잔`, 'aria-pressed': String(i <= w), html: CUP_SVG, onclick: () => setDay(d => { d.water = d.water === i ? i - 1 : i; }) }));
  return h('div', { class: 'sec', id: 'sec-cond' },
    h('div', { class: 'sec-h' }, h('h3', null, icon('heart', 19), '컨디션')),
    h('div', { class: 'cond-line' }, h('span', { class: 'lbl' }, '목 상태'), bars, h('span', { class: 'val' }, c ? COND_LABELS[c - 1] : '')),
    h('div', { class: 'cond-chips chips' }, THROAT.map(t => {
      const on = !!(e && e.throat.includes(t));
      return h('button', { class: 'chip sm', 'data-fk': `throat-${t}`, 'aria-pressed': String(on), onclick: () => {
        setDay(d => { const i = d.throat.indexOf(t); if (i >= 0) d.throat.splice(i, 1); else d.throat.push(t); });
        const d = S.days[date];
        /* 멈춤 규칙 1 */
        if (!on && (t === '긁힘' || t === '따가움') && date === todayStr() && d && !d.stop) toast('목이 긁히거나 따끔하면 그날은 끝이에요', { action: '오늘은 끝', onAction: () => markStop(date, false) });
      } }, t);
    })),
    h('div', { class: 'cond-line' }, h('span', { class: 'lbl' }, '잠'),
      h('div', { class: 'stepper' },
        h('button', { 'aria-label': sl === 0 ? '잠 기록 지우기' : '잠 30분 줄이기', onclick: () => setDay(d => { d.sleep = d.sleep == null ? 7 : d.sleep <= 0 ? null : Math.max(0, d.sleep - 0.5); }) }, '−'),
        h('span', { class: 'sv' + (sl == null ? ' none' : '') }, sl == null ? '안 적음' : `${sl}시간`),
        h('button', { 'aria-label': '잠 30분 늘리기', onclick: () => setDay(d => { d.sleep = d.sleep == null ? 7 : Math.min(14, d.sleep + 0.5); }) }, '+')),
      sl != null ? h('button', { class: 'icon-btn', 'aria-label': '잠 기록 지우기', onclick: () => setDay(d => { d.sleep = null; }) }, icon('x', 18)) : null),
    h('div', { class: 'cond-line' }, h('span', { class: 'lbl' }, '물'), cups, h('span', { class: 'val' }, `${w}잔`)));
}
const cueText = c => `${c[0]}: ${c[1]}`;
const isCue = l => PR.CUES.some(c => cueText(c) === l.trim());
/* 오늘의 목표 = 오늘 집중할 것: one tap on a '노래할 때 기억할 것' line makes it the goal */
function GoalSec(date, e) {
  const past = date !== todayStr();
  const lines = e ? e.goal.split('\n').map(l => l.trim()) : [];
  const open = !!lsGet(LS_UI, {}).cueOpen;
  const chosen = i => lines.includes(cueText(PR.CUES[i]));
  /* one cue at a time, on the first line; what was typed by hand stays below it */
  const pick = (i, fk) => {
    const d = ensureDay(date), t = cueText(PR.CUES[i]);
    const rest = d.goal.split('\n').filter(l => l.trim() && !isCue(l));
    const on = d.goal.split('\n').some(l => l.trim() === t); /* the goal as it is now (typing doesn't redraw the chips) */
    d.goal = (on ? rest : [t, ...rest]).join('\n');
    touch(date);
    render({ focus: fk });
  };
  const toggle = v => { uiSet('cueOpen', v || null); render({ focus: 'cue-list' }); };
  const cues = open
    ? h('div', { class: 'cue-list' },
      PR.CUES.map((c, i) => h('button', { class: 'cue-row', 'data-fk': `cue-row-${i}`, 'aria-pressed': String(chosen(i)), onclick: () => pick(i, `cue-row-${i}`) },
        h('span', { class: 'cue-t' }, h('b', null, c[0]), ' ', c[1]), chosen(i) ? h('span', { class: 'pill blue' }, '오늘 집중') : null)),
      h('button', { class: 'link', 'data-fk': 'cue-list', 'aria-expanded': 'true', onclick: () => toggle(false) }, '접기'))
    : h('div', { class: 'chips scroll cue-chips' },
      PR.CUES.map((c, i) => h('button', { class: 'chip sm', 'data-fk': `cue-${i}`, 'aria-pressed': String(chosen(i)), 'aria-label': `${cueText(c)}, ${past ? '이 날' : '오늘'} 집중할 것으로 정하기`, onclick: () => pick(i, `cue-${i}`) }, c[0])),
      h('button', { class: 'chip sm', 'data-fk': 'cue-list', 'aria-expanded': 'false', 'aria-label': '노래할 때 기억할 것 모두 펼치기', onclick: () => toggle(true) }, '모두 보기', icon('chevd', 14)));
  return h('div', { class: 'sec', id: 'sec-goal' },
    h('div', { class: 'sec-h' }, h('h3', null, icon('flag', 19), past ? '이 날의 목표' : '오늘의 목표'), h('span', { class: 'sec-note' }, past ? '이 날 집중한 것' : '오늘 집중할 것 하나')),
    autoTA({ class: 'input', rows: 1, placeholder: '예: 히싱 20초 넘기기, 후렴 음정 정확하게', value: e ? e.goal : '', 'data-fk': 'goal', 'data-day': date, 'aria-label': past ? '이 날의 목표' : '오늘의 목표', oninput: ev => { ensureDay(date).goal = ev.target.value; touch(date); } }, 46),
    h('div', { class: 'cue-box' },
      h('div', { class: 'cue-h' }, h('span', { class: 'lbl' }, '노래할 때 기억할 것'), h('span', { class: 'sp' }),
        open ? null : h('button', { class: 'link', 'data-fk': 'cue-all', 'aria-label': '노래할 때 기억할 것 모두 펼치기', onclick: () => toggle(true) }, '모두 보기')),
      cues));
}
function DrillSec(date) {
  const list = drillList(date);
  const rOn = routineOn(), isToday = date === todayStr();
  const rest = rOn ? restInfo(date) : null;
  /* a drill removed in 편집 still shows today's reps but isn't required; on a light day only steps ①~③ count */
  const counted = list.filter(d => !d.orphan && counts(date, d.id));
  const doneN = counted.filter(d => d.done >= d.target).length;
  const all = counted.length > 0 && doneN === counted.length;
  const reps = counted.reduce((a, d) => a + Math.min(d.done, d.target), 0), total = counted.reduce((a, d) => a + d.target, 0);
  const e = S.days[date];
  const hints = [];
  const mins = rOn ? routineMin(date) : RT_MIN;
  let hasStopTip = false;
  if (rOn && isToday) {
    const ctip = ConditionTip(date);
    if (ctip) { hints.push(ctip); hasStopTip = ctip.classList.contains('stop'); }
    hints.push(LevelSeg(date));
    if (rest == null) {
      const wb = WeaknessBar(date);
      if (wb) hints.push(wb);
    }
    const ax = AxisBalanceBar(date);
    if (ax) hints.push(ax);
  }
  if (rOn) {
    if (rest != null) hints.push(h('p', { class: 'drill-hint warn' }, isToday ? `오늘은 ①~③단계만 해요 (어제 끝난 후 목 상태 ${rest}점)` : `이 날은 ①~③단계만 한 날 (전날 끝난 후 목 상태 ${rest}점)`));
    else hints.push(h('p', { class: 'drill-hint' }, `노래 전 루틴 약 ${mins}분 · `, h('button', { class: 'link', 'data-fk': 'drills-guide', onclick: openGuide }, '전체 보기')));
  }
  if (e && e.stop && !hasStopTip) hints.push(h('p', { class: 'drill-hint warn' }, '목이 긁히거나 따끔해서 끝낸 날이에요'));
  let body;
  if (!list.length) body = h('p', { class: 'empty' }, '연습 항목이 없어요. 편집을 눌러 히싱, 스케일 같은 항목을 추가해 보세요.');
  else if (!rOn) body = list.map(d => DrillRow(date, d)); /* settings order: a row never moves under the finger when it completes */
  else {
    const gOf = d => (d.orphan ? 'rx' : grpOf(d.id) || 'rx');
    const groups = PR.GROUPS.map(g => ({ g, members: list.filter(d => gOf(d) === g.k) })).filter(x => x.members.length);
    const firstOpen = groups.find(x => x.members.some(d => !d.orphan && counts(date, d.id) && d.done < d.target));
    body = groups.map(({ g, members }) => {
      const off = rest != null && !isLight(g.k);
      const done = members.filter(d => d.done >= d.target).length, n = members.length, full = done === n;
      const auto = (!off && firstOpen && firstOpen.g.k === g.k) || members.some(d => d.id === S.popNote);
      const open = S.openGroups.has(g.k) ? S.openGroups.get(g.k) : auto;
      const title = g.n ? `${g.n} ${g.name}` : g.name;
      const gm = stepMin(date, g);
      const say = g.no ? `${g.no}단계 ${g.name}${gm ? ` ${gm}분` : ''}` : `${g.name}${gm ? ` ${gm}분` : ''}${g.note ? `, ${g.note}` : ''}`;
      return h('div', { class: 'grp' + (off ? ' rest' : '') + (full ? ' full' : '') },
        h('button', { class: 'grp-h', 'data-fk': `grp-${g.k}`, 'aria-expanded': String(open), 'aria-label': `${say}, ${n}개 중 ${done}개 완료${off ? ', 오늘은 쉬어요' : ''}, ${open ? '접기' : '펼치기'}`, onclick: () => { S.openGroups.set(g.k, !open); render({ focus: `grp-${g.k}` }); } },
          h('span', { class: 'grp-t' }, h('b', null, title), gm ? h('span', { class: 'grp-m' }, ` · ${gm}분`) : null, g.note ? h('small', null, g.note) : null),
          off ? h('span', { class: 'pill' }, '오늘은 쉬어요') : null,
          h('span', { class: 'sp' }),
          full ? h('span', { class: 'grp-n ok' }, icon('check', 15), '완료') : h('span', { class: 'grp-n' }, `${done}/${n}`),
          icon(open ? 'chevu' : 'chevd', 18)),
        open ? members.map(d => DrillRow(date, d)) : null);
    });
  }
  return h('div', { class: 'sec drills' + (all ? ' all' : '') + (rOn ? ' routine' : ''), id: 'sec-drills' },
    h('div', { class: 'sec-h' }, h('h3', null, '기초 연습'), counted.length ? h('span', { class: 'sec-note' }, all ? '모두 완료!' : `${doneN}/${counted.length} 완료`) : null, h('span', { class: 'sp' }),
      h('button', { class: 'btn ghost sm', 'aria-label': S.settings.sound ? '체크 소리 끄기' : '체크 소리 켜기', onclick: () => { S.settings.sound = !S.settings.sound; touchSettings(); render(); toast(S.settings.sound ? '체크할 때 음이 울려요' : '체크 소리를 껐어요'); } }, icon(S.settings.sound ? 'sound' : 'mute', 17), '체크 소리'),
      h('button', { class: 'btn ghost sm', 'data-fk': 'drills-keys', 'aria-label': '스케일 연습 건반 열기', onclick: () => openScaleTrainer({ date }) }, icon('piano', 17), '스케일'),
      h('button', { class: 'btn ghost sm', onclick: openDrillEditor }, '편집')),
    list.length ? h('div', { class: 'drill-prog', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': reps, 'aria-label': `기초 연습 ${reps}/${total}회` }, h('i', { style: `width:${total ? (reps / total * 100).toFixed(1) : 0}%` })) : null,
    hints,
    all ? Stamp(S.justDone === date) : null,
    body,
    !rOn && isToday ? h('button', { class: 'link rt-insert', 'data-fk': 'rt-insert', onclick: openRoutineInsert }, `책(Singing for the Stars)으로 짠 노래 전 루틴 넣기 (약 ${RT_MIN}분) ›`) : null);
}
function DrillRow(date, d) {
  const complete = d.done >= d.target;
  const best = d.timed ? bestTime(d.id) : null;
  const todayBest = d.times.length ? Math.max.apply(null, d.times) : null;
  const rt = PR.BY_ID[d.id], rOn = routineOn();
  if (complete && !S.openDrills.has(d.id) && S.popNote !== d.id) {
    return h('div', { class: 'drill done folded' },
      h('button', { class: 'drill-fold', 'data-fk': `dr-${d.id}-fold`, 'aria-expanded': 'false', 'aria-label': `${d.name} ${d.target}회 완료, 펼치기`, onclick: () => { S.openDrills.add(d.id); render(); } },
        h('span', { class: 'fold-ck' }, icon('check', 16)),
        h('span', { class: 'drill-name' }, d.name),
        h('span', { class: 'fold-n' }, `${d.target}회 완료`),
        todayBest != null ? h('span', { class: 'fold-n' }, `최고 ${fmtSec(todayBest)}`) : null,
        h('span', { class: 'sp' }), icon('chevd', 18)));
  }
  const ph = phaseOf(d);
  /* 히싱's week target and 개호흡's 20초, shown with the records */
  const goalSec = rOn && d.id === hissId() ? hissSec(date) : rOn && d.id === pantId() ? PR.PANT_SEC : null;
  const goalTxt = goalSec == null ? null : d.id === hissId() ? `${date === todayStr() ? '이번 주' : '그 주'} 목표 ${goalSec}초` : `목표 ${goalSec}초`;
  const pronTab = rt && rt.pron ? rt.pron : (!rt && /발음/.test(d.name) ? 'A' : null);
  /* today's plan; a past day's own exercises aren't kept, so it shows none */
  const plan = rt && rt.book && date === todayStr() ? bookPlan(date) : null, bk = plan ? SK.BOOK[plan.main - 1] : null;
  const nudge = plan && !plan.keep && stageDays() >= PR.NUDGE_DAYS;
  const keys = hasKeys(d);
  const isToday = date === todayStr();
  return h('div', { class: 'drill' + (complete ? ' done' : '') + (rOn && grpOf(d.id) && grpOf(d.id) !== 'rx' ? ' rt' : '') },
    complete ? h('button', { class: 'drill-unfold', 'data-fk': `dr-${d.id}-unfold`, 'aria-label': `${d.name} 접기`, onclick: () => { S.openDrills.delete(d.id); render(); } }, icon('chevu', 18)) : null,
    h('div', { class: 'drill-top' },
      h('span', { class: 'drill-name' }, d.name),
      d.memo ? h('span', { class: 'drill-memo' }, d.memo) : h('span', { class: 'sp' }),
      h('span', { class: 'drill-count' }, complete ? '완료' : [h('b', null, d.done), ` / ${d.target}회`])),
    h('button', { class: 'staff-btn', 'data-fk': `dr-${d.id}-staff`, disabled: complete, 'aria-label': complete ? `${d.name} 완료` : `${d.name} 1회 체크, 지금 ${d.done}회${ph ? `, 다음은 ${ph.label}` : ''}`, html: staffSVG(d.target, d.done, complete, S.popNote === d.id), onclick: () => bump(date, d.id, 1) }),
    h('div', { class: 'drill-bottom' },
      h('span', { class: 'drill-rec' },
        ph ? h('span', { class: 'ph' }, `지금: ${ph.label}${ph.n > 1 ? ` (${ph.i}/${ph.n})` : ''}`) : null,
        bk ? h('span', { class: 'ph' }, `오늘: ${bookLine(date, d.target)}`) : null,
        bk ? h('span', null, bk.name) : null,
        bk && !plan.keep && stageOf(bk.no) ? h('span', null, stageOf(bk.no).name) : null,
        plan && plan.keep ? h('span', null, '책을 다 마쳐서 17~26번을 4가지 발성 영역별로 골고루 돌아가며 해요') : null,
        nudge ? h('span', { class: 'nudge' }, `5~11번을 ${stageDays()}일 했어요. 고음이 이미 이어지면 `, h('button', { class: 'link', 'data-fk': 'dr-skip14', onclick: skipTo14 }, '엣지 단계로'), ' 넘어가도 돼요') : null,
        goalTxt ? h('span', { class: 'goal' }, goalTxt) : null,
        todayBest != null ? h('span', null, `오늘 최고 ${fmtSec(todayBest)}`) : null, best ? h('span', null, `최고 기록 ${fmtSec(best.sec)}`) : null),
      h('div', { class: 'drill-acts' },
        h('button', { class: 'btn soft sm sq', 'data-fk': `dr-${d.id}-minus`, 'aria-label': `${d.name} 체크 하나 지우기`, disabled: d.done === 0, onclick: () => bump(date, d.id, -1) }, icon('minus', 18)),
        keys ? h('button', { class: 'btn soft sm' + (d.timed || pronTab ? ' sq' : ''), 'data-fk': `dr-${d.id}-keys`, 'aria-label': `${d.name} 건반으로 연습`, onclick: () => openScaleTrainer({ date, drillId: rt && rt.pron ? undefined : d.id, pat: rt ? drillPat(date, d.id) || undefined : undefined }) }, icon('piano', 18), d.timed || pronTab ? null : '건반') : null,
        rt && rt.song ? h('button', { class: 'btn soft sm', 'data-fk': `dr-${d.id}-song`, 'aria-label': '노래에 적용하는 방법 (27~30번) 보기', onclick: () => openSongTips(date) }, '방법') : null,
        pronTab ? h('button', { class: 'btn soft sm', 'data-fk': `dr-${d.id}-pron`, 'aria-label': `${d.name}: 발음 찾기 열기`, onclick: () => openPron(date, pronTab) }, pronTab === 'C' ? '가사 바꾸기' : rt ? '고르기' : '발음 찾기') : null,
        rt && rt.rec && isToday ? h('button', { class: 'btn soft sm', 'data-fk': `dr-${d.id}-rec`, 'aria-label': '마지막 1회 녹음하기', onclick: () => openRecorder(date) }, h('span', { class: 'dot red' }), '녹음') : null,
        d.timed ? h('button', { class: 'btn soft sm', 'data-fk': `dr-${d.id}-timer`, 'aria-label': `${d.name} 시간 재기${goalSec ? `, 목표 ${goalSec}초` : ''}`, onclick: () => openStopwatch(date, d.id) }, icon('timer', 18), '재기') : null,
        h('button', { class: 'btn blue sm btn-check', 'data-fk': `dr-${d.id}-plus`, 'aria-label': complete ? `${d.name} 다 했어요` : `${d.name} 1회 체크${ph ? `, 지금 ${ph.label}` : ''}`, disabled: complete, onclick: () => bump(date, d.id, 1) }, complete ? [icon('check', 18), '다 했어요'] : [icon('plus', 18), '1회']))));
}
/* drills sung on scales get a 건반 button */
const SCALE_DRILL = /스케일|음계|아르페|트릴|립\s*롤|허밍|사이렌|옥타브|모음|scale|arpeg|trill|lip\s*roll|siren|humming/i;
function bump(date, id, delta, sec) {
  const t = S.settings.drills.find(x => x.id === id);
  const e = ensureDay(date);
  snapshotDrills(e);
  let s = e.drills[id];
  if (!s) { if (!t || date !== todayStr()) return; s = e.drills[id] = { name: t.name, target: dayTarget(t, date), done: 0, times: [] }; }
  if (t) s.name = t.name;
  const before = Math.min(s.done || 0, s.target);
  const next = Math.max(0, Math.min(s.target, before + delta));
  if (next === before && sec == null) return;
  if (next > before) resumeQuiet();
  /* ④: the exercise this check was for gets its 골고루 note (today's plan only knows today) */
  const mine = next !== before && date === todayStr() && id === BOOK_RT.id;
  const sung = mine && next > before ? bookOf(drillPat(date, id)) : null;
  /* bk: the exercise each ④ check counted, in order — after '이제 잘 돼요' the slot shows the next exercise */
  const was = Array.isArray(s.bk) ? s.bk[next] : undefined;
  s.done = next;
  if (sec != null) s.times = (s.times || []).concat(Math.round(sec * 10) / 10);
  if (sung) { const l = (Array.isArray(s.bk) ? s.bk : []).slice(0, before); while (l.length < before) l.push(0); l.push(sung.no); s.bk = l; }
  else if (mine && next < before && Array.isArray(s.bk)) s.bk = s.bk.slice(0, next);
  touch(date);
  if (sung) bookRound(sung.no, date);
  else if (mine && next < before) {
    /* the slot just taken back: the exercise it counted (0 = not known: left alone); a record from before bk: as shown */
    const bk = Array.isArray(s.bk) || was !== undefined ? (was ? SK.BOOK[was - 1] : null) : bookOf(drillPat(date, id));
    if (bk) bookRound(bk.no, date, true);
  }
  if (next > before) {
    S.popNote = id;
    const all = drillsAllDone(date);
    if (next >= s.target) {
      S.openDrills.delete(id);
      if (all) { S.justDone = date; Sound.fanfare(); vibrate([16, 60, 16, 60, 34]); toast('기초 연습을 모두 끝냈어요! 참 잘했어요'); }
      else { Sound.done(next - 1); vibrate([12, 50, 22]); toast(`${s.name} ${s.target}회 완료`); }
      setTimeout(() => {
        if (S.tab !== 'today' || S.date !== date) return;
        const hs = $$('#sec-drills .grp-h[aria-expanded="true"]'), a = hs[hs.length - 1];
        const k = a ? a.dataset.fk : `dr-${id}-plus`, el0 = $(`[data-fk="${k}"]`), t0 = el0 ? el0.getBoundingClientRect().top : null;
        softRender();
        const el1 = $(`[data-fk="${k}"]`) || (a ? null : $(`[data-fk="dr-${id}-fold"]`));
        if (t0 != null && el1 && !S.sheetOpen) window.scrollBy(0, el1.getBoundingClientRect().top - t0);
      }, 1600);
    } else { Sound.rep(next - 1); vibrate(10); }
  } else if (next < before) vibrate(6);
  render();
}
/* does this song have lyrics typed into its 가사 노트? */
const hasLyrics = key => { const m = S.settings.songs.find(x => x.k === key); return !!(m && m.ly && m.ly.text); };
function SongSec(date, e) {
  const lib = songLib();
  const songs = e ? e.songs : [];
  const inp = h('input', { class: 'input', placeholder: '제목·가수·초성(ㅂㅇㄱ)', 'data-fk': 'song', enterkeyhint: 'done', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': '부른 노래 찾아서 추가', value: S.songDraft && S.songDraft.date === date ? S.songDraft.text : '' });
  inp.addEventListener('input', () => { S.songDraft = { date, text: inp.value }; });
  const sugg = SongSuggest(inp, {
    free: true,
    skip: () => new Set(((S.days[date] || {}).songs || []).map(s => normKey(s.title))),
    onPick: p => addSong(date, p.title, p, true),
    onFree: t => addSong(date, t, null, true)
  });
  const add = () => { if (!inp.isConnected || sugg.takeActive()) return; sugg.cancel(); addSong(date, inp.value, null, true); };
  bindEnter(inp, add);
  const recent = Array.from(lib.values()).filter(L => !songs.some(s => normKey(s.title) === L.key)).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 8);
  const best = bestHigh();
  const sel = h('select', { class: 'input', 'aria-label': '오늘 낸 최고음', onchange: ev => { const v = ev.target.value; ensureDay(date).high = v ? +v : null; touch(date); render(); } });
  sel.append(h('option', { value: '' }, '기록 안 함'));
  for (let oct = 1; oct <= 4; oct++) {
    const g = h('optgroup', { label: `${oct}옥타브` });
    for (let pc = 0; pc < 12; pc++) { const m = (oct + 3) * 12 + pc; if (m >= HIGH_MIN && m <= HIGH_MAX) g.append(h('option', { value: m }, `${noteName(m)} (${noteSci(m)})`)); }
    sel.append(g);
  }
  sel.value = e && e.high != null ? String(e.high) : '';
  const sh = e && e.stop ? '오늘은 목이 긁히거나 따끔해서 끝낸 날이에요 (목 보호 규칙)'
    : routineOn() && restDay(date) ? '오늘은 루틴 ①~③단계만 하는 날이에요 (목 보호 규칙)' : null;
  const gl = e && e.goal.trim() ? e.goal.trim().split('\n')[0] : '';
  return h('div', { class: 'sec', id: 'sec-songs' },
    h('div', { class: 'sec-h' }, h('h3', null, icon('music', 19), '노래'), songs.length ? h('span', { class: 'sec-note' }, `${songs.length}곡`) : null),
    sh ? h('p', { class: 'hint warn song-hint' }, sh) : gl ? h('p', { class: 'hint song-hint clip' }, h('b', null, '집중 '), gl) : null,
    songs.length ? h('ul', { class: 'songs' }, songs.map(s => {
      const L = lib.get(normKey(s.title));
      const nth = L ? L.dates.filter(x => x <= date).length : 1;
      const sub = [s.artist, s.tone].filter(Boolean).join('  ');
      const art = L && L.cat && L.cat.art;
      return h('li', { class: 'song' },
        art ? artThumb(art, 40) : null,
        h('button', { class: 'song-btn', 'data-fk': 'sentry-' + s.id, onclick: () => openSongEntry(date, s.id) },
          h('span', { class: 'song-t' }, s.title),
          sub ? h('span', { class: 'song-a' }, sub) : null,
          s.note ? h('span', { class: 'song-n' }, s.note) : null),
        h('span', { class: 'nth' }, nth === 1 ? '처음' : `${nth}번째`),
        window.LyricNote ? h('div', { class: 'song-ly' }, h('button', { class: 'chip sm ly-mini', 'data-fk': 'sly-' + s.id, 'aria-label': `${s.title} 가사 노트 열기`, onclick: () => window.LyricNote.open({ key: normKey(s.title), title: s.title, artist: s.artist || (L && L.artist) || '' }) }, icon('lyrics', 14), '가사 노트', hasLyrics(normKey(s.title)) ? h('span', { class: 'ly-dot', 'aria-label': '가사 있음' }) : null)) : null);
    })) : null,
    h('div', { class: 'composer' }, inp, h('button', { class: 'btn ink', onpointerdown: ev => ev.preventDefault(), onclick: add }, '추가')),
    sugg,
    recent.length ? h('div', { class: 'chips scroll quick' }, h('span', { class: 'hint' }, '다시 부르기'), recent.map(L => h('button', { class: 'chip sm', onclick: () => addSong(date, L.title) }, L.title))) : null,
    h('div', { class: 'high-row' }, h('span', { class: 'lbl' }, '오늘 낸 최고음'), sel, best ? h('span', { class: 'hint' }, `지금까지 최고 ${noteName(best.m)}`) : null));
}
/* pick: a suggestion ({ artist, cat } when it came from the song catalog) */
function addSong(date, raw, pick, typing) {
  const title = String(raw || '').trim().slice(0, 60);
  if (!title) return;
  const e = ensureDay(date);
  const k = normKey(title);
  if (e.songs.some(s => normKey(s.title) === k)) { toast('이미 추가한 노래예요'); return; }
  const L = findSong(title);
  if (L && e.songs.some(s => normKey(s.title) === L.key)) { toast('이미 추가한 노래예요'); return; }
  const artist = (L && L.artist) || (pick && pick.artist) || '';
  e.songs.push({ id: uid('s'), title: L ? L.title : title, artist, tone: L ? L.tone : '', note: '' });
  if (pick && pick.cat && !(L && L.cat)) linkSong(L ? L.key : k, pick.cat, artist);
  if (typing) S.songDraft = null;
  touch(date);
  render(typing ? { focus: 'song' } : {});
}
function RecSec(date, e) {
  const recs = e ? e.recs : [];
  const note = recs.length ? null : '폰의 녹음 파일(m4a, mp3)도 여러 개 한 번에 불러올 수 있어요.';
  return h('div', { class: 'sec', id: 'sec-recs' },
    h('div', { class: 'sec-h' }, h('h3', null, icon('mic', 19), '녹음'), recs.length ? h('span', { class: 'sec-note' }, `${recs.length}개`) : null),
    h('div', { class: 'rec-actions' },
      h('button', { class: 'btn redb', onclick: () => openRecorder(date) }, icon('mic', 18), '녹음하기'),
      h('button', { class: 'btn', onclick: () => pickAudio(date) }, icon('upload', 18), '파일 불러오기')),
    note ? h('p', { class: 'hint', style: 'margin-top:6px' }, note) : null,
    recs.length ? h('div', { class: 'recs' }, recs.map(r => RecRow(r, date))) : null,
    recs.length && !e.fb.some(it => it.from === '녹음 듣고') ? h('button', { class: 'link rec-heard', 'data-fk': 'rec-heard', onclick: () => { fromHeard(); focusField('c-fb'); } }, '녹음 듣고 느낀 점 적기 ›') : null);
}
/* a shortcut to write '녹음 듣고' feedback; 누가? goes back to what it was after that one note */
function fromHeard() { S.reflOpen = true; const C = S.compose.fb; if (!C.once) C.prev = C.from; C.from = '녹음 듣고'; C.once = true; }
/* ④ 오늘의 기록: each line of the lecture's daily record, filled from where it already lives; a tap goes to the blank */
function RecordCard(date, e) {
  const has = (k, fn) => !!(e && e[k].some(fn));
  const toBad = tag => () => { S.reflOpen = true; ensureTags([tag]); S.compose.bad.tag = tag; focusField('c-bad'); };
  const rows = [
    ['time', '연습 시간', !!(e && e.minutes > 0), () => editMinutes(date)],
    ['focus', '집중할 것', !!(e && e.goal.trim()), () => focusField(e && e.goal.trim() ? 'goal' : 'cue-0')],
    ['flip', '뒤집힌 지점', has('bad', it => it.tag === TAG_FLIP), toBad(TAG_FLIP)],
    ['tight', '조인 지점', has('bad', it => it.tag === TAG_TIGHT), toBad(TAG_TIGHT)],
    ['pron', '찾은 모음·자음', !!(e && e.pron), () => openPron(date, e && e.pron && e.pron.v ? 'B' : 'A')],
    ['after', '끝난 후 목 상태', !!(e && e.after != null), () => focusField(`after-${(e && e.after) || 5}`)],
    ['good', '좋았던 느낌', has('good', () => true), () => { S.reflOpen = true; focusField('c-good'); }],
    ['heard', '녹음 듣고', has('fb', it => it.from === '녹음 듣고'), () => { fromHeard(); focusField('c-fb'); }]
  ];
  const n = rows.filter(r => r[2]).length;
  return h('div', { class: 'rec-card' },
    h('div', { class: 'lbl-row' }, h('span', { class: 'lbl' }, date === todayStr() ? '오늘의 기록' : '이 날의 기록'), h('span', { class: 'sp' }), h('span', { class: 'hint' }, `${n}/${rows.length}`)),
    h('div', { class: 'chips' }, rows.map(([k, l, ok, fn]) => h('button', { class: 'rc-link' + (ok ? ' ok' : ''), 'data-fk': `rec-${k}`, 'aria-label': `${l}, ${ok ? '적었어요' : '아직 안 적었어요'}`, onclick: fn }, ok ? icon('check', 14) : null, l, h('span', { class: 'arr', 'aria-hidden': 'true' }, '→')))));
}
function AfterSec(date, e) {
  const a = e ? e.after : null;
  return h('div', { class: 'sec after-sec', id: 'sec-after' },
    h('div', { class: 'sec-h' }, h('h3', null, '끝난 후 목 상태'), h('span', { class: 'sec-note' }, '1~10'), h('span', { class: 'sp' }), a != null ? h('span', { class: 'after-val' + (a <= 5 ? ' low' : '') }, `${a}점`) : null),
    AfterGrid(date, (v, n) => render({ focus: `after-${n}` })),
    a != null && a <= 5 ? h('p', { class: 'hint warn' }, afterLow(date)) : h('p', { class: 'hint' }, '1 나쁨 · 10 아주 좋음'),
    RatingRow(date, e));
}
/* 마무리's second half: the record's jump links, and the three lists folded under 더 적기 (open once any has a line) */
function ReflectSec(date, e) {
  const any = !!(e && (e.good.length || e.bad.length || e.fb.length));
  const more = h('details', { class: 'more-fold', 'data-fk': 'more-fold', open: S.reflOpen || any },
    h('summary', null, '더 적기', h('small', null, '잘 된 점 · 아쉬웠던 점 · 받은 피드백')),
    ['good', 'bad', 'fb'].map(k => ItemList(date, e, k)));
  more.addEventListener('toggle', () => { S.reflOpen = more.open; });
  return h('div', { class: 'sec', id: 'sec-reflect' },
    h('div', { class: 'sec-h' }, h('h3', null, '돌아보기')),
    RecordCard(date, e),
    more);
}
/* 메모 and 다음 연습 때 할 것 */
function NotesSec(date, e) {
  return h('div', { class: 'sec notes-sec', id: 'sec-notes' },
    h('div', { class: 'sec-h' }, h('h3', null, h('label', { for: 'ta-memo' }, '메모')), h('span', { class: 'sp' }),
      h('button', { class: 'btn ghost sm', onclick: () => openWriter(date, 'memo', '메모') }, icon('expand', 16), '크게 쓰기')),
    autoTA({ id: 'ta-memo', class: 'input lined', placeholder: '오늘 내 소리는 어땠나요? 한 줄이라도 남겨 보세요.', value: e ? e.memo : '', 'data-fk': 'memo', 'data-day': date, 'aria-label': '오늘의 일기 메모', oninput: ev => { ensureDay(date).memo = ev.target.value; touch(date); } }, 122),
    h('div', { class: 'field next-field' }, h('label', { class: 'lbl', for: 'ta-next' }, '다음 연습 때 할 것', h('span', { class: 'lbl-note' }, ' · 다음에 열면 맨 위에 보여요')),
      autoTA({ id: 'ta-next', class: 'input lined', placeholder: '예: 히싱 20초 넘기기, 2절 브릿지 숨 위치 바꾸기', value: e ? e.next : '', 'data-fk': 'next', 'data-day': date, oninput: ev => { ensureDay(date).next = ev.target.value; touch(date); } }, 66)));
}
function ItemList(date, e, kind) {
  const items = e ? e[kind] : [];
  return h('div', { class: 'ilist k-' + kind },
    h('div', { class: 'ilist-h' }, mark(kind), h('h4', null, KIND[kind].label), items.length ? h('span', { class: 'cnt' }, items.length) : null),
    items.length ? h('ul', { class: 'items' }, items.map(it => h('li', { class: (it.pinned ? 'pinned' : '') + (it.resolved ? ' resolved' : '') },
      h('button', { class: 'item-btn', 'data-fk': 'item-' + it.id, onclick: () => openItem(date, kind, it.id) },
        h('span', { class: 'item-text' }, it.pinned ? h('span', { class: 'hl' }, it.text) : it.text),
        it.tag ? h('span', { class: 'tag' }, it.tag) : null,
        kind === 'fb' && it.from ? h('span', { class: 'from' }, it.from) : null,
        it.resolved ? h('span', { class: 'ok-mark' }, '해결') : null)))) : null,
    Composer(date, kind));
}
function Composer(date, kind) {
  const C = S.compose[kind];
  const inp = h('input', { class: 'input', placeholder: (C.tag && PH_TAG[C.tag]) || KIND[kind].ph, 'data-fk': 'c-' + kind, enterkeyhint: 'enter', autocomplete: 'off', 'aria-label': KIND[kind].label + ' 적기', value: C.draft && C.date === date ? C.draft : '' });
  inp.addEventListener('input', () => { C.draft = inp.value; C.date = date; });
  const extra = h('div', { class: 'c-extra' });
  const wrap = h('div', { class: 'composer-wrap' });
  let lastTap = 0;
  const add = () => {
    if (!inp.isConnected) return;
    const text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    const d = ensureDay(date);
    const it = { id: uid('i'), text, tag: C.tag || null, pinned: false, resolved: false, at: Date.now() };
    if (kind === 'fb') it.from = C.from || '선생님';
    d[kind].push(it);
    if (kind === 'fb' && C.once) { C.from = C.prev || '선생님'; C.once = false; }
    C.tag = null; C.draft = '';
    touch(date);
    render({ focus: 'c-' + kind });
  };
  bindEnter(inp, add);
  const keep = ev => { lastTap = Date.now(); ev.preventDefault(); };
  const again = kind !== 'fb' ? frequentItems(kind, date) : [];
  const drawExtra = () => {
    extra.replaceChildren(...[
      again.length ? h('div', { class: 'chips scroll' }, h('span', { class: 'hint' }, '자주 적은 것'), again.map(x => h('button', { class: 'chip sm again', type: 'button', onpointerdown: keep, onmousedown: keep, onclick: () => { const draft = inp.value; inp.value = x.text; C.tag = x.tag || C.tag; add(); if (draft.trim()) { C.draft = draft; C.date = date; render({ focus: 'c-' + kind }); } } }, x.text))) : null,
      h('div', { class: 'chips scroll' }, h('span', { class: 'hint' }, '주제'), S.settings.tags.map(t => h('button', { class: 'chip sm', type: 'button', 'aria-pressed': String(C.tag === t), onpointerdown: keep, onmousedown: keep, onclick: () => { C.tag = C.tag === t ? null : t; inp.placeholder = (C.tag && PH_TAG[C.tag]) || KIND[kind].ph; drawExtra(); inp.focus({ preventScroll: true }); } }, t))),
      kind === 'fb' ? h('div', { class: 'chips from-chips' }, h('span', { class: 'hint' }, '누가?'), FROM.map(f => h('button', { class: 'chip sm', type: 'button', 'aria-pressed': String(C.from === f), onpointerdown: keep, onmousedown: keep, onclick: () => { C.from = f; C.once = false; drawExtra(); inp.focus({ preventScroll: true }); } }, f))) : null].filter(Boolean));
  };
  drawExtra();
  inp.addEventListener('focus', () => wrap.classList.add('open'));
  wrap.addEventListener('focusout', () => setTimeout(() => {
    if (!wrap.isConnected) return;
    if (wrap.contains(document.activeElement) || inp.value.trim() || Date.now() - lastTap < 600 || C.tag) return;
    if (kind === 'fb' && C.once) { C.from = C.prev || '선생님'; C.once = false; }
    wrap.classList.remove('open');
  }, 250));
  wrap.append(h('div', { class: 'composer' }, inp, h('button', { class: 'btn soft sq', type: 'button', 'aria-label': KIND[kind].label + ' 추가', onpointerdown: keep, onmousedown: keep, onclick: add }, icon('plus', 20))), extra);
  if (C.tag || inp.value) wrap.classList.add('open');
  return wrap;
}
/* texts written two or more times before (not on this day) — one tap to write them again */
function frequentItems(kind, date) {
  const cnt = new Map();
  const today = new Set(((S.days[date] || {})[kind] || []).map(it => normKey(it.text)));
  for (const d of Object.keys(S.days)) {
    if (d === date) continue;
    for (const it of S.days[d][kind]) {
      const k = normKey(it.text);
      if (!k || k.length > 40 || today.has(k)) continue;
      const c = cnt.get(k) || { text: it.text.trim(), tag: it.tag, n: 0, last: '' };
      c.n++; if (d > c.last) { c.last = d; c.text = it.text.trim(); c.tag = it.tag; }
      cnt.set(k, c);
    }
  }
  return Array.from(cnt.values()).filter(c => c.n >= 2).sort((a, b) => b.n - a.n || b.last.localeCompare(a.last)).slice(0, 6);
}
/* full-screen writing for long notes */
function openWriter(date, key, label) {
  const e = S.days[date];
  const ta = h('textarea', { class: 'input lined writer', value: e ? e[key] : '', placeholder: '천천히 적어 보세요. 적는 대로 저장돼요.', 'aria-label': label, 'data-autofocus': '' });
  ta.addEventListener('input', () => { ensureDay(date)[key] = ta.value; touch(date); });
  const cnt = h('span', { class: 'hint' });
  const upd = () => { cnt.textContent = `${ta.value.length}자`; };
  ta.addEventListener('input', upd); upd();
  openSheet({ title: `${fmtMD(date)} ${label}`, body: h('div', { class: 'writer-wrap' }, ta, h('div', { class: 'writer-foot' }, cnt, h('span', { class: 'hint' }, '자동 저장'))), full: true, onClose: () => render() });
  setTimeout(() => { try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (x) { /* ignore */ } }, 330);
}
function RatingRow(date, e) {
  const r = e ? e.rating : null;
  const notes = h('div', { class: 'rating', role: 'radiogroup', 'aria-label': date === todayStr() ? '오늘 연습 만족도' : '이 날 연습 만족도' });
  for (let i = 1; i <= 5; i++) notes.append(h('button', { class: 'rnote' + (r && i <= r ? ' on' : ''), role: 'radio', 'aria-checked': String(r === i), 'aria-label': `${i}점, ${RATE_LABELS[i - 1]}`, html: NOTE_SVG, onclick: () => { const d = ensureDay(date); d.rating = d.rating === i ? null : i; touch(date); if (d.rating) Sound.rate(i); render(); } }));
  return h('div', { class: 'rating-wrap' }, h('span', { class: 'lbl' }, date === todayStr() ? '오늘 연습은 어땠나요?' : '이 날 연습은 어땠나요?'), h('div', { class: 'rating-line' }, notes), h('div', { class: 'rating-val', 'aria-hidden': 'true' }, r ? RATE_LABELS[r - 1] : '\u00a0'));
}
function deleteItem(date, kind, id) {
  const e = S.days[date];
  if (!e) return;
  const idx = e[kind].findIndex(x => x.id === id);
  if (idx < 0) return;
  const [item] = e[kind].splice(idx, 1);
  touch(date); render();
  toast('지웠어요', { action: '되돌리기', onAction: () => { const d = ensureDay(date); d[kind].splice(Math.min(idx, d[kind].length), 0, item); touch(date); render(); } });
}
function summaryText(date) {
  const e = S.days[date];
  if (!hasContent(e)) return '';
  const L = [`[소리일기] ${fmtMDW(date)}`];
  const cond = [];
  if (e.cond) cond.push(`목 ${COND_LABELS[e.cond - 1]}`);
  if (e.throat.length) cond.push(e.throat.join('/'));
  if (e.sleep != null) cond.push(`잠 ${e.sleep}시간`);
  if (e.water) cond.push(`물 ${e.water}잔`);
  if (cond.length) L.push(`컨디션: ${cond.join(', ')}`);
  const rest = restInfo(date), rOn = routineOn();
  if (e.stop) L.push(`멈춤: 목이 긁히거나 따끔해서 그날은 끝 (${fmtHM(e.stop)})`);
  if (rest != null && rOn) L.push(`멈춤: 전날 끝난 후 목 상태 ${rest}점 → 루틴 ①~③단계만 한 날`);
  if (e.goal.trim()) L.push(`오늘의 목표: ${e.goal.trim()}`);
  const dl = drillList(date).filter(d => d.done > 0 || date === todayStr());
  if (dl.length && Object.keys(e.drills).length) L.push(`기초 연습${rest != null && rOn ? '(①~③단계만)' : ''}: ${dl.map(d => `${d.name} ${d.done}/${d.target}`).join(', ')}`);
  const hs = e.drills[hissId()], wk = hissWeek(date);
  if (rOn && hs && hs.times && hs.times.length) L.push(`히싱 최고 ${fmtSec(Math.max.apply(null, hs.times))}${wk ? ` (${wk}주차 목표 ${PR.HISS_SEC[wk - 1]}초)` : ''}`);
  if (e.pron) L.push(`발음 찾기: ${pronText(e.pron)}`);
  if (e.songs.length) L.push(`노래: ${e.songs.map(s => s.title + ([s.artist, s.tone].filter(Boolean).length ? ` (${[s.artist, s.tone].filter(Boolean).join(', ')})` : '') + (s.note ? ` - ${s.note}` : '')).join(' / ')}`);
  if (e.high != null) L.push(`오늘 낸 최고음: ${noteName(e.high)} (${noteSci(e.high)})`);
  for (const k of ['good', 'bad', 'fb']) if (e[k].length) { L.push(''); L.push(KIND[k].label); e[k].forEach(it => L.push(`- ${it.text}${it.tag ? ` [${it.tag}]` : ''}${k === 'fb' && it.from ? ` (${it.from})` : ''}`)); }
  if (e.memo.trim()) { L.push(''); L.push(`메모: ${e.memo.trim()}`); }
  if (e.next.trim()) L.push(`다음 연습 때 할 것: ${e.next.trim()}`);
  if (e.after != null) L.push(`끝난 후 목 상태: ${e.after}/10${e.after <= 5 ? ' → 다음 날은 루틴 ①~③단계만' : ''}`);
  const tail = [];
  if (e.minutes) tail.push(`연습 ${fmtMin(e.minutes)}`);
  if (e.rating) tail.push(`만족도 ${e.rating}/5 (${RATE_LABELS[e.rating - 1]})`);
  if (e.recs.length) tail.push(`녹음 ${e.recs.length}개`);
  if (tail.length) { L.push(''); L.push(tail.join(', ')); }
  return L.join('\n');
}
async function copySummary(date) {
  const text = summaryText(date);
  if (!text) { toast('아직 적은 내용이 없어요'); return; }
  try { await navigator.clipboard.writeText(text); toast('요약을 복사했어요. 메신저에 붙여 넣으면 돼요.'); }
  catch (e) {
    const ta = h('textarea', { class: 'input', readOnly: true, rows: 12, value: text, style: 'min-height:240px' });
    openSheet({ title: '요약', body: h('div', null, h('p', { class: 'hint', style: 'margin-bottom:10px' }, '아래 글을 길게 눌러 전체 선택한 뒤 복사하세요.'), ta) });
    setTimeout(() => { try { ta.focus(); ta.select(); } catch (err) { /* ignore */ } }, 350);
  }
}
async function shareSummary(date) {
  const text = summaryText(date);
  if (!text) { toast('아직 적은 내용이 없어요'); return; }
  try { if (!(await Files.share({ title: `소리일기 ${fmtMD(date)}`, text }))) copySummary(date); } catch (e) { copySummary(date); }
}

/* ================= recordings UI ================= */
function RecRow(r, date, opts = {}) {
  const marks = (r.marks || []).filter(m => r.dur && m.t <= r.dur);
  const track = h('div', { class: 'track', role: 'slider', tabindex: 0, 'data-fk': `rec-track-${r.id}`, 'aria-label': `${r.title || '녹음'} 재생 위치`, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 },
    h('div', { class: 'loop-band', hidden: true }),
    h('div', { class: 'prog' }),
    marks.map(m => h('i', { class: 'tick', style: `left:${(m.t / r.dur * 100).toFixed(2)}%` })),
    h('div', { class: 'knob' }));
  bindTrack(track, r);
  const dup = r.songTitle && String(r.title || '').startsWith(r.songTitle);
  const sub = opts.label || (opts.showDate ? fmtMD(date) : (dup ? '' : r.songTitle || ''));
  const name = r.title || '녹음';
  return h('div', { class: 'rec' + (hasAudio(r) ? '' : ' missing'), 'data-rec': r.id, 'data-dur': r.dur || 0, 'data-title': name },
    h('button', { class: 'play', 'data-fk': `rec-play-${r.id}`, 'aria-label': `${name} 재생`, 'data-state': 'play', onclick: () => Player.toggle(r) }, icon('play', 22)),
    h('div', { class: 'rec-top' }, h('span', { class: 'rec-title' }, r.title || '녹음'), sub ? h('span', { class: 'rec-song' }, sub) : null,
      marks.length ? h('span', { class: 'rec-marks', 'aria-label': `구간 메모 ${marks.length}개` }, icon('flag', 13), marks.length) : null),
    h('button', { class: 'icon-btn star' + (r.fav ? ' on' : ''), 'data-fk': `rec-star-${r.id}`, 'aria-label': `${name} 베스트`, 'aria-pressed': String(!!r.fav), onclick: ev => {
      const at = recHomeOf(r.id) || date;
      const cur = findRec(at, r.id); if (!cur) return;
      cur.fav = !cur.fav; touch(at);
      $$(`[data-rec="${r.id}"] .star`).forEach(b => { b.classList.toggle('on', cur.fav); b.setAttribute('aria-pressed', String(cur.fav)); });
      haptic(8);
      toast(cur.fav ? '베스트 녹음으로 표시했어요' : '베스트 표시를 뺐어요');
      softRender();
    } }, icon('star', 20)),
    h('div', { class: 'rec-bar' }, track, h('span', { class: 'rec-time' }, r.dur ? fmtDur(r.dur) : ''), h('button', { class: 'speed', hidden: true, 'aria-label': '재생 속도 바꾸기', onclick: () => Player.cycleRate() }, '1×')),
    opts.noMore ? null : h('button', { class: 'icon-btn more', 'data-fk': `rec-more-${r.id}`, 'aria-label': `${name} 자세히 보기`, onclick: () => openRecDetail(recHomeOf(r.id) || date, r.id) }, icon('more', 20)));
}
function bindTrack(track, r) {
  track.addEventListener('pointerdown', ev => {
    if (ev.button > 0) return;
    const box = track.getBoundingClientRect(); /* fixed for the whole drag, even if the row's layout changes */
    const ratio = e2 => Math.max(0, Math.min(1, (e2.clientX - box.left) / (box.width || 1)));
    const x0 = ev.clientX, y0 = ev.clientY;
    let dragging = false;
    const move = e2 => {
      if (e2.pointerType === 'mouse' && !e2.buttons) { end(e2); return; }
      if (!dragging && Math.abs(e2.clientX - x0) > 8 && Math.abs(e2.clientX - x0) > Math.abs(e2.clientY - y0)) { dragging = true; try { track.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } }
      if (dragging && Player.isCur(r.id)) Player.seek(r, ratio(e2));
    };
    const end = e2 => {
      track.removeEventListener('pointermove', move); track.removeEventListener('pointerup', end); track.removeEventListener('pointercancel', end);
      if (e2.type === 'pointerup' && !dragging && Math.hypot(e2.clientX - x0, e2.clientY - y0) < 10 && e2.target && track.contains(e2.target)) Player.seek(r, ratio(e2));
    };
    track.addEventListener('pointermove', move);
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
  });
  track.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); Player.nudge(r, 5); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); Player.nudge(r, -5); }
    else if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); Player.toggle(r); }
  });
}
const fmtT = s => { s = Math.max(0, s || 0); return `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`; };
const loopLabel = L => `${fmtT(L.a)} → ${isFinite(L.b) ? fmtT(L.b) : '끝 (‘여기까지’로 정해요)'}`;
function openRecDetail(date, id) {
  let r = findRec(date, id);
  if (!r) return;
  let curDate = date;
  const live = () => findRec(curDate, id);
  const titleInp = h('input', { class: 'input', value: r.title || '', maxlength: 60, 'aria-label': '녹음 이름' });
  const savers = new Set();
  const saveTitle = debounce(() => { const c = live(); if (!c) return; c.title = titleInp.value.trim() || '녹음'; touch(curDate); }, 400);
  savers.add(saveTitle);
  titleInp.addEventListener('input', saveTitle);
  const songSel = songSelect(date, r.song || '');
  songSel.addEventListener('change', () => { const c = live(); if (!c) return; c.song = songSel.value || null; c.songTitle = songTitleFor(curDate, c.song); touch(curDate); });
  const dateInp = h('input', { class: 'input', type: 'date', max: todayStr(), value: date, 'aria-label': '녹음한 날짜' });
  dateInp.addEventListener('change', () => {
    const nd = dateInp.value;
    if (!isDateKey(nd) || nd > todayStr() || nd === curDate) { dateInp.value = curDate; return; }
    const from = S.days[curDate]; const c = live(); if (!from || !c) return;
    from.recs = from.recs.filter(x => x.id !== id); touch(curDate);
    const to = ensureDay(nd); to.recs.push(c); touch(nd);
    toast(`${fmtMD(nd)} 기록으로 옮겼어요`);
    curDate = nd;
    refreshRow();
  });

  /* player block */
  const rowBox = h('div', { class: 'recs detail-row' }, RecRow(r, date, { label: fmtMD(date), noMore: true }));
  const speedSeg = h('div', { class: 'seg speed-seg', role: 'group', 'aria-label': '재생 속도' });
  const drawSpeed = () => speedSeg.replaceChildren(...[0.5, 0.75, 1, 1.25].map(v => segBtn(v === 1 ? '보통' : v + '×', Player.rate === v, () => { Player.setRate(v); drawSpeed(); })));
  drawSpeed();
  const ctrl = h('div', { class: 'det-ctrl' },
    h('button', { class: 'btn soft sm', 'aria-label': '5초 뒤로', onclick: () => { if (!Player.isCur(id)) Player.toggle(live()); else Player.nudge(live(), -5); } }, icon('back5', 18), '5초'),
    speedSeg,
    h('button', { class: 'btn soft sm', 'aria-label': '5초 앞으로', onclick: () => { if (!Player.isCur(id)) Player.toggle(live()); else Player.nudge(live(), 5); } }, '5초', icon('fwd5', 18)));

  /* A-B loop */
  const loopBox = h('div', { class: 'loop-box' });
  const drawLoop = () => {
    const L = Player.loop && Player.loop.id === id ? Player.loop : null;
    /* until '여기까지' is pressed the loop runs from A to the end */
    const setA = () => { const t = Player.isCur(id) ? Player.time() : 0; Player.loop = { id, a: t, b: L && isFinite(L.b) && L.b > t ? L.b : Infinity }; drawLoop(); Player.sync(); };
    const setB = () => { if (!Player.isCur(id)) { toast('먼저 재생하면서 끝낼 지점에서 눌러 주세요'); return; } const t = Player.time(); const a = L ? L.a : 0; if (t <= a + 0.3) { toast('시작 지점보다 뒤에서 눌러 주세요'); return; } Player.loop = { id, a, b: t }; drawLoop(); Player.sync(); Player.seekTo(live(), a); };
    loopBox.replaceChildren(
      h('div', { class: 'loop-top' }, icon('repeat', 18), h('span', { class: 'lbl' }, '구간 반복'), h('span', { class: 'sp' }),
        L ? h('span', { class: 'loop-val' }, loopLabel(L)) : h('span', { class: 'hint' }, '어려운 부분만 계속 들어요')),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn soft sm', onclick: setA }, '여기서부터'),
        h('button', { class: 'btn soft sm', onclick: setB }, '여기까지'),
        L ? h('button', { class: 'btn ghost sm', onclick: () => { Player.loop = null; drawLoop(); Player.sync(); } }, '반복 끄기') : null));
  };
  drawLoop();

  /* time-stamped notes */
  const markBox = h('div', { class: 'marks' });
  const drawMarks = focusId => {
    const c = live(); if (!c) return;
    const list = (c.marks || []).slice().sort((a, b) => a.t - b.t);
    markBox.replaceChildren(
      h('div', { class: 'marks-h' }, icon('flag', 17), h('span', { class: 'lbl' }, '구간 메모'), list.length ? h('span', { class: 'hint' }, `${list.length}개`) : null, h('span', { class: 'sp' }),
        h('button', { class: 'btn ink sm', onclick: () => {
          const cc = live(); if (!cc) return;
          const t = Player.isCur(id) ? Math.round(Player.time() * 10) / 10 : 0;
          const m = { id: uid('m'), t, text: '' };
          cc.marks = (cc.marks || []).concat(m); touch(curDate);
          if (Player.isCur(id) && Player.playing()) Player.eng().pause();
          drawMarks(m.id); refreshRow();
        } }, icon('plus', 16), '지금 위치에 메모')),
      list.length ? h('div', { class: 'mark-list' }, list.map((m, i) => {
        const inp = h('input', { class: 'input small', value: m.text, placeholder: `예: 여기 음정 떨어짐, 숨 부족`, maxlength: 80, 'aria-label': `${fmtT(m.t)} 메모` });
        const saveMark = debounce(() => { const cc = live(); const mm = cc && (cc.marks || []).find(x => x.id === m.id); if (mm) { mm.text = inp.value.trim(); touch(curDate); } }, 350);
        savers.add(saveMark);
        inp.addEventListener('input', saveMark);
        if (focusId === m.id) setTimeout(() => inp.focus(), 60);
        return h('div', { class: 'mark' },
          h('button', { class: 'mark-t', 'aria-label': `${fmtT(m.t)}부터 듣기`, onclick: () => Player.seekTo(live(), Math.max(0, m.t - 1.5)) }, icon('play', 12), fmtT(m.t)),
          inp,
          h('button', { class: 'icon-btn', 'aria-label': '메모 지우기', onclick: () => { const cc = live(); if (!cc) return; cc.marks = (cc.marks || []).filter(x => x.id !== m.id); touch(curDate); drawMarks(); refreshRow(); } }, icon('x', 17)));
      })) : h('p', { class: 'hint' }, '들으면서 신경 쓰이는 곳에서 누르면 그 시간에 메모가 붙어요. 누르면 그 부분부터 다시 들어요.'));
  };
  const refreshRow = () => { const c = live(); if (c) { rowBox.replaceChildren(RecRow(c, curDate, { label: fmtMD(curDate), noMore: true })); Player.sync(); } };
  drawMarks();

  const info = [r.at ? fmtHM(r.at) : '', r.src === 'mic' ? '바로 녹음' : r.src === 'share' ? '다른 앱에서 받음' : '파일에서 불러옴', [r.dur ? fmtDur(r.dur) : '', r.size ? fmtMB(r.size) : ''].filter(Boolean).join(', ')].filter(Boolean);
  let s = null;
  s = openSheet({
    title: r.title || '녹음',
    body: h('div', null,
      rowBox, ctrl, loopBox, markBox,
      h('div', { class: 'det-fields' },
        field('이름', titleInp), field('어떤 노래의 녹음인가요?', songSel), field('녹음한 날짜', dateInp, '다른 날에 녹음한 파일이면 날짜를 바꿔서 그날 기록으로 옮겨요.')),
      h('div', { class: 'kv' }, info.map(t => h('span', null, t))),
      h('div', { class: 'btn-row' },
        r.aud ? h('button', { class: 'btn soft', onclick: () => shareRec(curDate, live()) }, icon('share', 18), '보내기') : null,
        r.aud && Native.isNative ? h('button', { class: 'btn soft', onclick: () => saveRecToPhone(curDate, live()) }, icon('down', 18), '폰에 저장') : null,
        h('button', { class: 'btn ghost danger', onclick: () => { closeSheet(s, true); confirmDeleteRec(curDate, id, s.prevFocus); } }, icon('trash', 18), '삭제'))),
    onClose: () => {
      document.removeEventListener('player-tick', onTick);
      savers.forEach(f => f.flush());
      if (Player.loop && Player.loop.id === id) Player.loop = null;
      render();
      if (songDetailRefresh) songDetailRefresh();
    }
  });
  const onTick = () => {
    if (s.closed) return;
    const L = Player.loop, lv = loopBox.querySelector('.loop-val');
    if (lv && L && L.id === id) lv.textContent = loopLabel(L);
    else if (lv && !(L && L.id === id)) drawLoop();
  };
  document.addEventListener('player-tick', onTick);
}
function confirmDeleteRec(date, id, returnFocus) {
  const r = findRec(date, id);
  if (!r) return;
  confirmSheet({ returnFocus, title: '이 녹음을 지울까요?', text: `‘${r.title || '녹음'}’을(를) 지우면 되돌릴 수 없어요. 필요하면 먼저 ‘보내기’나 ‘폰에 저장’으로 파일을 남겨 두세요.`, ok: '지우기', danger: true, onOk: async () => {
    Player.release(id, r.aud);
    const e = S.days[date];
    if (!e) return;
    e.recs = e.recs.filter(x => x.id !== id);
    touch(date); render();
    $$(`[data-rec="${id}"]`).forEach(el => el.remove());
    if (songDetailRefresh) songDetailRefresh();
    try { if (r.aud && !usedAudioIds().has(r.aud)) { await Store.del('audio', r.aud); AUD.delete(r.aud); } } catch (err) { /* cleaned up later in settings */ }
    toast('녹음을 지웠어요');
  } });
}
function recFileName(date, r, blob) { return `${date} ${r.title || '녹음'}.${extFor(r.mime || (blob && blob.type))}`; }
let recIO = false;
async function shareRec(date, r) {
  if (!r || recIO) return;
  recIO = true;
  const t = toastProgress('보낼 준비를 하는 중…');
  try {
    const blob = await audioBlob(r, t);
    if (!blob) { t.done(audioWhy === '' ? undefined : audioWhy || '녹음 파일을 찾지 못했어요'); return; }
    t.set('보낼 준비를 하는 중…');
    await Files.share({ title: r.title || '녹음', text: `[소리일기] ${fmtMD(date)} ${r.title || '녹음'}${r.songTitle ? ` (${r.songTitle})` : ''}`, files: [{ name: recFileName(date, r, blob), blob }] });
    t.done();
  } catch (err) { console.error(err); t.done('보내지 못했어요. 다시 시도해 주세요.'); }
  finally { recIO = false; }
}
async function saveRecToPhone(date, r) {
  if (!r || recIO) return;
  recIO = true;
  const t = toastProgress('폰에 저장하는 중…');
  try {
    const blob = await audioBlob(r, t);
    if (!blob) { t.done(audioWhy === '' ? undefined : audioWhy || '녹음 파일을 찾지 못했어요'); return; }
    t.set('폰에 저장하는 중…');
    const name = Native.isNative ? await Files.freeName('녹음', recFileName(date, r, blob)) : recFileName(date, r, blob);
    const where = await Files.saveToDocuments('녹음', name, blob, p => t.set(`폰에 저장하는 중… ${Math.round(p * 100)}%`));
    t.done(where ? `${where}에 저장했어요` : '파일로 저장했어요');
  } catch (err) { console.error(err); t.done('저장하지 못했어요. 폰 저장 공간을 확인해 주세요.'); }
  finally { recIO = false; }
}
function pickAudio(date) {
  const inp = $('#file-audio');
  inp.value = '';
  inp.onchange = () => { const fl = Array.from(inp.files || []); if (fl.length) openImport(date, fl, 'file'); };
  inp.click();
}
/* Import one or many audio files (from the file picker or shared from another app) */
async function openImport(date, files, src) {
  files = files.filter(f => f && f.size > 0);
  if (!files.length) { toast('불러올 파일이 없어요'); return; }
  const big = files.filter(f => f.size > MAX_AUDIO);
  if (big.length) { toast(`300MB보다 큰 파일 ${big.length}개는 빼고 넣어요`); files = files.filter(f => f.size <= MAX_AUDIO); if (!files.length) return; }
  const now = Date.now();
  const fileDate = f => (f.lastModified && now - f.lastModified > 90000 ? ymd(new Date(f.lastModified)) : null);
  const hasOwnDates = files.some(f => { const d = fileDate(f); return d && d !== date && d <= todayStr(); });
  let mode = hasOwnDates ? 'own' : 'here';
  const items = files.map(f => ({ f, title: f.name.replace(/\.[^.]+$/, '').slice(0, 60) || '녹음', dur: null }));
  items.forEach(it => { sniff(it.f).then(k => probeDuration(it.f, k)).then(d => { it.dur = d; if (it.hint) it.hint.textContent = hintOf(it); }); });
  const hintOf = it => [fmtMB(it.f.size), it.dur ? fmtDur(it.dur) : '', mode === 'own' || items.length > 1 ? `${fmtMD(dateOf(it))} 기록` : ''].filter(Boolean).join(' · ');
  const songSel = songSelect(date, defaultSongKey(date));
  const list = h('div', { class: 'imp-list' });
  const modeBox = h('div');
  const drawMode = () => {
    if (!hasOwnDates) return;
    modeBox.replaceChildren(h('div', { class: 'field' }, h('span', { class: 'lbl' }, '어느 날 기록에 넣을까요?'),
      h('div', { class: 'seg' },
        segBtn(`${fmtMD(date)}`, mode === 'here', () => { mode = 'here'; drawMode(); drawList(); }),
        segBtn('파일을 녹음한 날', mode === 'own', () => { mode = 'own'; drawMode(); drawList(); }))));
  };
  const dateOf = it => (mode === 'own' ? (fileDate(it.f) && fileDate(it.f) <= todayStr() ? fileDate(it.f) : date) : date);
  const drawList = () => {
    list.replaceChildren(...items.map((it, i) => {
      const inp = h('input', { class: 'input small', value: it.title, maxlength: 60, 'aria-label': `${i + 1}번째 녹음 이름`, oninput: ev => { it.title = ev.target.value; } });
      return h('div', { class: 'file-card' }, icon('music', 22),
        h('div', { class: 'fc-b' }, inp, it.hint = h('span', { class: 'hint' }, hintOf(it))),
        items.length > 1 ? h('button', { class: 'icon-btn', 'aria-label': '이 파일 빼기', onclick: () => { items.splice(i, 1); if (!items.length) closeSheet(s, true); else drawList(); } }, icon('x', 18)) : null);
    }));
    saveBtn.textContent = items.length > 1 ? `${items.length}개 넣기` : '넣기';
  };
  let s = null;
  const saveBtn = h('button', { class: 'btn ink' }, '넣기');
  drawMode(); drawList();
  saveBtn.onclick = async () => {
    saveBtn.disabled = true;
    let ok = 0;
    const touched = new Set();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      saveBtn.textContent = items.length > 1 ? `넣는 중… ${i + 1}/${items.length}` : '넣는 중…';
      try {
        const [info, dur] = await Promise.all([storeAudio(it.f, it.f.name), it.dur != null ? it.dur : sniff(it.f).then(k => probeDuration(it.f, k))]);
        const d = dateOf(it);
        const song = songSel.value || null;
        const e = ensureDay(d);
        e.recs.push({ id: uid('r'), aud: info.aud, mime: info.mime, size: info.size, title: String(it.title || '').trim() || '녹음', song, songTitle: songTitleFor(date, song), dur: dur || 0, fav: false, at: it.f.lastModified && now - it.f.lastModified > 90000 ? it.f.lastModified : Date.now(), src: src || 'file', marks: [] });
        touch(d); touched.add(d); ok++;
      } catch (err) { console.error(err); toast(assetErrMsg(err)); }
    }
    closeSheet(s, true);
    render();
    if (ok) {
      const ds = Array.from(touched);
      toast(ok > 1 ? `녹음 ${ok}개를 넣었어요` : '녹음을 넣었어요', ds.length === 1 && ds[0] !== S.date ? { action: `${fmtMD(ds[0])} 보기`, onAction: () => goDate(ds[0]) } : {});
    }
  };
  s = openSheet({
    title: src === 'share' ? '받은 녹음 넣기' : (items.length > 1 ? `녹음 ${items.length}개 불러오기` : '녹음 불러오기'),
    body: h('div', null, list, modeBox, field('어떤 노래의 녹음인가요?', songSel, items.length > 1 ? '모든 파일에 똑같이 붙어요. 나중에 하나씩 바꿀 수 있어요.' : null),
      !hasOwnDates ? h('p', { class: 'hint' }, `${fmtMDW(date)} 기록에 넣어요.`) : null),
    foot: [saveBtn]
  });
}
/* next take number for a song on a day: one more than the highest so far ('밤양갱 3' after 1 and 3) */
function nextTake(date, key, title = songTitleFor(date, key)) {
  const e = S.days[date];
  const same = e ? e.recs.filter(x => (x.song || '') === (key || '')) : [];
  const base = `${title || '녹음'} `;
  const nums = same.map(x => { const t = x.title || ''; return t.startsWith(base) && /^\d{1,3}$/.test(t.slice(base.length)) ? +t.slice(base.length) : 0; });
  return Math.max(0, ...nums, same.length) + 1;
}
/* a finished take is kept until it is saved or thrown away — the app may be closed while you listen back */
function saveDraft(d) { Store.put('meta', 'recDraft', d).catch(() => {}); }
function dropDraft() { Store.del('meta', 'recDraft').catch(() => {}); }
/* the take is let go only once the day record holding it is on disk; if that write failed the draft stays
   (offered again later: a take twice is better than none) */
async function dropDraftWhenSaved(date) {
  await flushWrites();
  if (S.saveErr || WQ.keys.has(date)) return false;
  dropDraft();
  return true;
}
async function offerDraft() {
  let d = null;
  try { d = await Store.get('meta', 'recDraft'); } catch (e) { return; }
  if (!d || !d.blob || !d.blob.size) return;
  const date = isDateKey(d.date) && d.date <= todayStr() ? d.date : todayStr();
  let url = null;
  try { url = URL.createObjectURL(d.blob); } catch (e) { /* ignore */ }
  const key = defaultSongKey(date);
  const titleInp = h('input', { class: 'input', value: `${songTitleFor(date, key) || '녹음'} ${nextTake(date, key)}`, maxlength: 60, 'aria-label': '녹음 이름' });
  const songSel = songSelect(date, key);
  let s = null, done = false;
  const save = h('button', { class: 'btn ink', onclick: async () => {
    save.disabled = true;
    try {
      const info = await storeAudio(d.blob, 'recording.' + extFor(d.blob.type));
      const song = songSel.value || null;
      ensureDay(date).recs.push({ id: uid('r'), aud: info.aud, mime: info.mime, size: info.size, title: titleInp.value.trim() || '녹음', song, songTitle: songTitleFor(date, song), dur: Math.round((d.durSec || 0) * 10) / 10, fav: false, at: d.at || Date.now(), src: 'mic', marks: Array.isArray(d.marks) ? d.marks : [] });
      touch(date); done = true;
      await dropDraftWhenSaved(date);
      closeSheet(s, true); render(); toast(`${fmtMD(date)} 기록에 녹음을 저장했어요`);
    } catch (err) { save.disabled = false; toast(assetErrMsg(err)); }
  } }, '저장하기');
  const discard = h('button', { class: 'btn soft', onclick: () => confirmSheet({ title: '이 녹음을 버릴까요?', text: '버리면 되돌릴 수 없어요.', ok: '버리기', danger: true, onOk: () => { done = true; dropDraft(); closeSheet(s, true); } }) }, '버리기');
  /* partial: the app was closed while recording; what was recorded until then (offerDraft's own fields otherwise) */
  s = openSheet({
    title: d.partial ? '녹음하다가 앱이 닫혔어요' : '저장하지 않은 녹음이 있어요',
    body: h('div', { class: 'rc-review' },
      h('p', { class: 'hint', style: 'margin-bottom:8px' }, d.partial
        ? `${fmtMD(date)}에 녹음하는 중에 앱이 닫혔어요. 그때까지 녹음된 부분을 저장할 수 있어요.${d.durSec ? ` (약 ${fmtDur(d.durSec)})` : ''}`
        : `${fmtMD(date)}에 녹음하고 저장하기 전에 앱이 닫혔어요.${d.durSec ? ` (${fmtDur(d.durSec)})` : ''}`),
      url ? h('audio', { controls: true, src: url, preload: 'metadata' }) : null,
      field('이름', titleInp), field('어떤 노래의 녹음인가요?', songSel)),
    foot: [discard, save],
    onClose: () => { if (url) URL.revokeObjectURL(url); if (!done) toast('다음에 녹음하거나 앱을 다시 열면 또 물어볼게요'); }
  });
}
function micFallback(date, reason) {
  const denied = reason === 'NotAllowedError' || reason === 'SecurityError';
  const msg = denied ? '마이크 권한이 꺼져 있어요.' : reason === 'NotFoundError' ? '마이크를 찾지 못했어요.' : '지금은 바로 녹음을 쓸 수 없어요.';
  let s = null;
  s = openSheet({ title: '녹음', body: h('div', null,
    h('p', { style: 'font-weight:600;margin-bottom:6px' }, msg),
    h('p', { class: 'hint', style: 'margin-bottom:16px' }, denied && Native.isNative ? '앱 설정 > 권한 > 마이크에서 ‘앱 사용 중에만 허용’을 켜 주세요. 삼성 음성 녹음 앱으로 녹음한 다음 불러와도 똑같이 저장돼요.' : '폰의 음성 녹음 앱으로 녹음한 다음 불러오면 똑같이 저장돼요.'),
    denied && Native.isNative ? h('button', { class: 'btn ink wide', onclick: () => { closeSheet(s, true); Native.openAppSettings(); } }, icon('gear', 18), '앱 설정 열기') : null,
    h('button', { class: 'btn soft wide', style: 'margin-top:8px', onclick: () => { closeSheet(s, true); pickAudio(date); } }, icon('upload', 18), '녹음 파일 고르기')) });
}
function pickMime() {
  const c = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
  for (const m of c) { try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m; } catch (e) { /* ignore */ } }
  return '';
}

// Only compare playable takes of the same song (or two unassigned takes).
function savedTakeSheet(sheet, date, take, checked) {
  let previous = null;
  // Date keys are ISO days. Skip older days without sorting or checking diary content.
  const days = Object.keys(S.days);
  for (let i = days.length - 1; i >= 0; i--) {
    const day = days[i]; // usually newest first, but imports can arrive out of order
    if (day > date || (previous && day < previous.day)) continue;
    for (const r of S.days[day].recs) {
      if (r.id === take.id || (r.song || null) !== take.song || !hasAudio(r)) continue;
      if (!previous || day > previous.day || (r.at || 0) >= (previous.r.at || 0)) previous = { r, day };
    }
  }
  const row = (label, r, day) => h('div', { role: 'group', 'aria-label': label },
    h('p', { class: 'lbl' }, label), RecRow(r, day, { label: fmtMD(day), noMore: true }));
  // Keep the current dialog and focus return target. No second slide-in over the player.
  const body = $('.sheet-body', sheet.sheet);
  sheet.head.textContent = '녹음을 저장했어요';
  sheet.sheet.setAttribute('aria-label', sheet.head.textContent);
  body.replaceChildren(h('div', { class: 'rc-saved' },
    row('바로 듣기', take, date),
    previous ? row('이전 연습과 비교', previous.r, previous.day) : null,
    checked ? h('p', { class: 'hint' }, '‘마지막 1회 녹음’도 체크했어요.') : null));
  body.scrollTop = 0;
  sheet.sheet.append(h('div', { class: 'sheet-foot' },
    h('button', { class: 'btn ink', onclick: () => closeSheet(sheet) }, '연습으로 돌아가기')));
  sheet.head.focus({ preventScroll: true });
  Player.sync();
}

async function openRecorder(date) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { micFallback(date, 'unsupported'); return; }
  try { const d = await Store.get('meta', 'recDraft'); if (d && d.blob && d.blob.size) { offerDraft(); return; } } catch (e) { /* no draft */ }
  Player.stopAll();
  let actx = null;
  try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); } catch (e) { actx = null; }
  let stream = null, rec = null, chunks = [], mime = '', tick = 0, raf = 0, blob = null, durSec = 0, previewUrl = null, stage = 'init', warned = 0;
  let acc = 0, segStart = 0, marks = [];
  const elapsed = () => acc + (stage === 'recording' ? (performance.now() - segStart) / 1000 : 0);
  const barsN = 30;
  const notice = h('p', { class: 'rc-notice', role: 'alert' });
  const status = h('p', { class: 'rc-status', role: 'status', 'aria-live': 'polite' }, '마이크를 준비하고 있어요…');
  const timeEl = h('div', { class: 'rc-time', role: 'timer', 'aria-label': '녹음 시간' }, '0:00');
  const meter = h('div', { class: 'rc-meter', 'aria-hidden': 'true' });
  for (let i = 0; i < barsN; i++) meter.append(h('i'));
  const markInfo = h('p', { class: 'rc-marks hint' });
  const acts = h('div', { class: 'rc-acts' });
  /* backing track (MR) played inside the app — leaving the app would cut the microphone */
  let mr = null, lastMr = null;
  const mrBox = h('div', { class: 'mr-box' });
  const mrStop = () => { if (mr) { mr.audio.pause(); } };
  const loadMr = (blob, name, save) => {
    if (mr) { mr.audio.pause(); URL.revokeObjectURL(mr.url); }
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    a.preload = 'auto';
    a.addEventListener('ended', () => drawMr());
    mr = { audio: a, url, name };
    if (save) { lastMr = { blob, name }; Store.put('meta', 'mr', { blob, name }).catch(() => {}); }
    drawMr();
  };
  const pickMr = () => {
    const inp = h('input', { type: 'file', accept: 'audio/*' });
    inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (f) loadMr(f, f.name.replace(/\.[^.]+$/, '') || '반주', true); });
    inp.click();
  };
  const drawMr = () => {
    if (!['ready', 'recording', 'paused'].includes(stage)) { mrBox.replaceChildren(); return; }
    if (!mr) {
      mrBox.replaceChildren(h('div', { class: 'mr-row' }, icon('music', 18), h('span', { class: 'mr-name' }, '반주(MR) 틀고 녹음하기'), h('span', { class: 'sp' }),
        lastMr ? h('button', { class: 'btn soft sm', onclick: () => loadMr(lastMr.blob, lastMr.name) }, '지난 반주') : null,
        h('button', { class: 'btn soft sm', onclick: pickMr }, '불러오기')));
      return;
    }
    const playing = !mr.audio.paused;
    mrBox.replaceChildren(h('div', { class: 'mr-row on' }, icon('music', 18), h('span', { class: 'mr-name clip' }, mr.name), h('span', { class: 'sp' }),
      h('button', { class: 'btn soft sm', onclick: () => { if (mr.audio.paused) mr.audio.play().catch(() => {}); else mr.audio.pause(); setTimeout(drawMr, 50); } }, icon(playing ? 'pause' : 'play', 16), playing ? '멈춤' : '듣기'),
      h('button', { class: 'icon-btn', 'aria-label': '반주 빼기', onclick: () => { mr.audio.pause(); URL.revokeObjectURL(mr.url); mr = null; drawMr(); } }, icon('x', 18))),
      h('p', { class: 'hint', style: 'margin-top:4px;text-align:left' }, stage === 'ready' ? '녹음 시작을 누르면 반주도 처음부터 같이 나와요. 이어폰을 끼면 목소리만 녹음돼요.' : ''));
  };
  Store.get('meta', 'mr').then(v => { if (v && v.blob) { lastMr = v; drawMr(); } }).catch(() => {});
  /* while recording, what has been recorded so far is kept as a draft too (marked partial): Android may end the
     app in the background, and the chunks live only in memory. Written when the app is left, and every 30 s or
     more (a long take is written less often), only when it has grown */
  let draftSize = 0, draftAt = 0, wantDraft = false, draftTick = 0;
  const savePartial = () => {
    if (stage !== 'recording' && stage !== 'paused') return;
    const size = chunks.reduce((a, c) => a + c.size, 0);
    if (!size || size === draftSize) return;
    draftSize = size; draftAt = Date.now();
    saveDraft({ blob: new Blob(chunks, { type: ((rec && rec.mimeType) || mime || 'audio/webm').split(';')[0] }), date, durSec: elapsed(), marks: marks.slice(), at: Date.now(), partial: true });
  };
  const leaving = () => {
    if (stage !== 'recording' && stage !== 'paused') return;
    savePartial(); /* what is there now, in case nothing more runs */
    wantDraft = true; /* and again with the last bit once the recorder hands it over */
    try { rec.requestData(); } catch (e) { wantDraft = false; }
  };
  let leftAt = 0;
  const onVis = () => {
    if (document.visibilityState === 'hidden') leaving();
    if (document.visibilityState === 'hidden' && (stage === 'recording')) leftAt = Date.now();
    else if (document.visibilityState === 'visible' && leftAt) { leftAt = 0; if (stage === 'recording') notice.textContent = '앱을 떠난 동안 소리가 빠졌을 수 있어요. 저장 전에 확인해 주세요.'; }
  };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', leaving);
  const g0 = S.days[date] && S.days[date].goal.trim();
  const box = h('div', { class: 'recorder' }, g0 ? h('p', { class: 'rc-focus clip' }, h('b', null, '집중 '), g0.split('\n')[0]) : null, status, timeEl, meter, notice, acts, markInfo, mrBox);
  const cleanup = () => {
    S.recording = false;
    cancelAnimationFrame(raf); clearInterval(tick); clearInterval(draftTick);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', leaving);
    if (mr) { mr.audio.pause(); URL.revokeObjectURL(mr.url); mr = null; }
    try { if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop(); } } catch (e) { /* ignore */ }
    if (stream) stream.getTracks().forEach(t => t.stop());
    if (actx) actx.close().catch(() => {});
    Native.keepAwake(false);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  };
  const sheet = openSheet({ title: '녹음', body: box, onClose: cleanup, beforeClose: () => {
    if (stage === 'saving' || stage === 'stopping') return false;
    if (stage === 'recording' || stage === 'paused') { notice.textContent = '먼저 ‘녹음 중지’를 눌러 주세요.'; return false; }
    if (stage === 'review' && Date.now() - warned > 3000) { warned = Date.now(); notice.textContent = '저장하지 않은 녹음이 있어요. 버리려면 한 번 더 닫으세요.'; return false; }
    if (stage === 'review') dropDraft();
    return true;
  } });
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
  catch (err) { closeSheet(sheet, true); micFallback(date, err && err.name); return; }
  if (sheet.closed) { stream.getTracks().forEach(t => t.stop()); return; }
  try {
    if (actx) {
      if (actx.state === 'suspended') actx.resume().catch(() => {});
      const an = actx.createAnalyser(); an.fftSize = 1024;
      actx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize), bars = $$('i', meter), hist = new Array(barsN).fill(0);
      let last = 0, hotUntil = 0;
      const loop = ts => {
        an.getByteTimeDomainData(buf);
        let peak = 0;
        for (let i = 0; i < buf.length; i++) { const v = Math.abs(buf[i] - 128) / 128; if (v > peak) peak = v; }
        if (peak > 0.98) hotUntil = ts + 1200;
        if (ts - last > 50) { last = ts; hist.shift(); hist.push(stage === 'recording' || stage === 'ready' ? peak : 0); bars.forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.06, Math.min(1, hist[i] * 1.5)).toFixed(3)})`; }); meter.classList.toggle('hot', ts < hotUntil); }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
  } catch (e) { /* meter is optional */ }
  const drawMarks = () => { markInfo.textContent = marks.length ? `표시 ${marks.length}개: ${marks.map(m => fmtT(m.t)).join(', ')}` : ''; };
  const idle = () => {
    stage = 'ready';
    meter.hidden = false;
    box.insertBefore(notice, acts);
    notice.textContent = ''; warned = 0;
    status.textContent = '녹음 준비';
    timeEl.textContent = '0:00';
    acc = 0; marks = []; drawMarks();
    box.classList.remove('on', 'paused');
    drawMr();
    acts.replaceChildren(actx ? h('p', { class: 'hint' }, '막대가 노랗게 변하면 폰을 조금 멀리 두세요.') : '', h('button', { class: 'btn redb big wide', onclick: begin }, h('span', { class: 'dot white' }), '녹음 시작'));
  };
  const recActs = () => {
    const toggle = h('button', { class: 'btn big ink', onclick: () => {
      if (stage !== 'recording' && stage !== 'paused') return;
      const pause = stage === 'recording';
      try { if (pause) rec.pause(); else rec.resume(); } catch (e) { return; }
      if (pause) { acc = elapsed(); mrStop(); }
      else { segStart = performance.now(); if (mr) mr.audio.play().catch(() => {}); }
      stage = pause ? 'paused' : 'recording';
      box.classList.toggle('paused', pause);
      status.textContent = pause ? '일시정지' : '녹음 중';
      toggle.className = 'btn big ' + (pause ? 'redb' : 'ink');
      toggle.replaceChildren(icon(pause ? 'mic' : 'pause', 20), pause ? '녹음 재개' : '일시정지');
      mark.disabled = pause;
      haptic(10);
      if (mr) drawMr();
    } }, icon('pause', 20), '일시정지');
    const mark = h('button', { class: 'btn wide', onclick: () => {
      const t = Math.round(elapsed() * 10) / 10;
      marks.push({ id: uid('m'), t, text: '' }); drawMarks(); haptic(14); toast(`${fmtT(t)}에 표시했어요`);
    } }, icon('flag', 20), '여기 표시');
    acts.replaceChildren(
      h('div', { class: 'rc-row' }, typeof rec.pause === 'function' ? toggle : null,
        h('button', { class: 'btn soft big', onclick: () => {
          if (stage !== 'recording' && stage !== 'paused') return;
          if (rec.state === 'inactive') return; // system stop already queued
          try { rec.stop(); } catch (err) { notice.textContent = '중지하지 못했어요. 다시 눌러 주세요.'; return; }
          clearInterval(tick); clearInterval(draftTick); durSec = elapsed(); stage = 'stopping'; mrStop();
          status.textContent = '녹음을 마무리하고 있어요…';
          for (const button of $$('button', acts)) button.disabled = true;
        } }, icon('stop', 20), '녹음 중지')), mark);
    acts.querySelector('button').focus({ preventScroll: true });
  };
  const begin = () => {
    if (!stream.active) { closeSheet(sheet, true); openRecorder(date); return; }
    mime = pickMime(); chunks = [];
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 160000 } : undefined); }
    catch (e) { try { rec = new MediaRecorder(stream); } catch (e2) { toast('녹음을 시작하지 못했어요.'); return; } }
    rec.ondataavailable = ev => {
      if (ev.data && ev.data.size) chunks.push(ev.data);
      if (wantDraft) { wantDraft = false; savePartial(); }
    };
    rec.onstop = () => {
      if (sheet.closed) return;
      const interrupted = stage !== 'stopping';
      clearInterval(draftTick); wantDraft = false;
      if (stage === 'recording' || stage === 'paused') { durSec = elapsed(); clearInterval(tick); mrStop(); } /* stopped by the system (mic taken, error) */
      blob = new Blob(chunks, { type: (rec.mimeType || mime || 'audio/webm').split(';')[0] });
      if (!blob.size) {
        S.recording = false; Native.keepAwake(false); idle();
        notice.textContent = '녹음된 소리가 없어요. 마이크를 확인하고 다시 시작해 주세요.';
        return;
      }
      if (interrupted) notice.textContent = '녹음이 중단됐어요. 남은 소리를 확인하고 저장해 주세요.';
      saveDraft({ blob, date, durSec, marks: marks.slice(), at: Date.now() });
      review();
    };
    rec.onerror = () => { try { if (rec.state !== 'inactive') rec.stop(); } catch (e) { /* ignore */ } };
    try { rec.start(1000); } catch (err) { notice.textContent = '녹음을 시작하지 못했어요. 다시 시도해 주세요.'; return; }
    segStart = performance.now(); acc = 0;
    stage = 'recording'; S.recording = true; resumeQuiet();
    tick = setInterval(() => { timeEl.textContent = fmtDur(elapsed()); }, 250);
    draftSize = 0; draftAt = Date.now(); wantDraft = false;
    clearInterval(draftTick);
    draftTick = setInterval(() => { if (Date.now() - draftAt >= Math.max(30000, draftSize / 1e6 * 3000)) savePartial(); }, 5000); /* 30 s, 10 MB → 30 s, 40 MB → 2 min */
    notice.textContent = '';
    status.textContent = '녹음 중';
    box.classList.add('on');
    Native.keepAwake(true);
    if (mr) { try { mr.audio.currentTime = 0; } catch (e) { /* ignore */ } mr.audio.play().catch(() => {}); }
    haptic(12);
    recActs(); drawMr();
  };
  const review = () => {
    // Move focus while the old controls still exist. Reading layout after inserting
    // the player and all song options would force a synchronous review layout.
    sheet.sheet.querySelector('.sheet-body').scrollTop = 0;
    sheet.head.focus({ preventScroll: true });
    stage = 'review'; S.recording = false;
    meter.hidden = true;
    drawMr();
    box.classList.remove('on', 'paused');
    Native.keepAwake(false);
    timeEl.textContent = fmtDur(durSec);
    status.textContent = '저장 전 확인';
    if (durSec < 1 && !notice.textContent) notice.textContent = '1초 미만의 짧은 녹음이에요.';
    const key = defaultSongKey(date);
    const songSel = songSelect(date, key);
    // The picker already resolved titles for songs outside today's practice.
    const selectedTitle = () => songSel.value ? songSel.selectedOptions[0].textContent : '';
    const titleInp = h('input', { class: 'input', maxlength: 60, 'aria-label': '녹음 이름' });
    const nameTake = () => {
      const title = selectedTitle();
      titleInp.value = `${title || '녹음'} ${nextTake(date, songSel.value, title)}`;
    };
    nameTake();
    songSel.addEventListener('change', nameTake);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    let preview = null;
    try { previewUrl = URL.createObjectURL(blob); preview = h('audio', { controls: true, src: previewUrl, preload: 'metadata' }); preview.addEventListener('error', () => { preview.hidden = true; }); } catch (e2) { preview = null; }
    const saveBtn = h('button', { class: 'btn ink big wide' }, '저장하기');
    const discard = h('button', { class: 'btn soft wide', onclick: () => {
      if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
      blob = null; dropDraft(); idle();
      acts.querySelector('button').focus();
    } }, '버리고 다시 녹음');
    let take = null;
    saveBtn.onclick = async () => {
      stage = 'saving';
      box.setAttribute('aria-busy', 'true');
      saveBtn.disabled = discard.disabled = titleInp.disabled = songSel.disabled = true;
      saveBtn.textContent = '저장하는 중…';
      try {
        // If only the day write failed, retry that write without adding a second take.
        if (!take) {
          const info = await storeAudio(blob, 'recording.' + extFor(blob.type));
          const song = songSel.value || null;
          take = { id: uid('r'), aud: info.aud, mime: info.mime, size: info.size, title: titleInp.value.trim() || '녹음', song, songTitle: selectedTitle(), dur: Math.round(durSec * 10) / 10, fav: false, at: Date.now(), src: 'mic', marks: marks.slice() };
          ensureDay(date).recs.push(take);
          touch(date);
        }
        if (!await dropDraftWhenSaved(date)) throw { name: S.saveErr };
      } catch (err) {
        box.removeAttribute('aria-busy');
        stage = take ? 'pending' : 'review';
        if (!take) discard.disabled = titleInp.disabled = songSel.disabled = false;
        warned = 0;
        saveBtn.disabled = false; saveBtn.textContent = '다시 저장';
        acts.insertBefore(notice, saveBtn);
        notice.textContent = assetErrMsg(err);
        saveBtn.focus({ preventScroll: true });
        saveBtn.scrollIntoView({ block: 'nearest' });
        return;
      }
      stage = 'saved';
      const last = date === todayStr() && S.settings.drills.some(x => x.id === 'rt_rec') && drillList(date).find(x => x.id === 'rt_rec');
      const checked = last && last.done < last.target;
      if (preview) preview.pause();
      cleanup();
      sheet.beforeClose = null;
      sheet.onClose = checked ? null : softRender;
      savedTakeSheet(sheet, date, take, checked);
      if (checked) bump(date, 'rt_rec', 1);
    };
    acts.replaceChildren(h('div', { class: 'rc-review' }, preview, field('이름', titleInp), field('어떤 노래의 녹음인가요?', songSel)), saveBtn, discard);
  };
  idle();
}

/* ================= item / song / drill sheets ================= */
function openItem(date, kind, id) {
  const it = findItem(date, kind, id);
  if (!it) return;
  const ta = autoTA({ class: 'input', value: it.text, 'aria-label': '내용' }, 70);
  let tag = it.tag || null, from = it.from || '선생님', pinned = !!it.pinned, resolved = !!it.resolved, saved = false;
  const orig = JSON.stringify([it.text, tag, from, pinned, resolved]);
  const dirty = () => JSON.stringify([ta.value.trim(), tag, from, pinned, resolved]) !== orig && !!ta.value.trim();
  const leave = then => { const go = () => { saved = true; closeSheet(s, true); then(); }; if (saved || guardUnsaved(dirty, go)) go(); };
  const tagChips = h('div', { class: 'chips' }), fromChips = h('div', { class: 'chips' });
  const draw = () => {
    tagChips.replaceChildren(...S.settings.tags.map(t => h('button', { class: 'chip sm', 'aria-pressed': String(tag === t), onclick: () => { tag = tag === t ? null : t; draw(); } }, t)));
    fromChips.replaceChildren(...FROM.map(f => h('button', { class: 'chip sm', 'aria-pressed': String(from === f), onclick: () => { from = f; draw(); } }, f)));
  };
  draw();
  let s = null;
  const save = h('button', { class: 'btn ink', onclick: () => {
    const text = ta.value.trim();
    if (!text) { toast('내용을 적어 주세요'); return; }
    mutItem(date, kind, id, cur => {
      cur.text = text; cur.tag = tag;
      if (kind === 'fb') cur.from = from;
      cur.pinned = pinned;
      if (kind !== 'good') { if (resolved && !cur.resolved) cur.resolvedOn = todayStr(); if (!resolved) delete cur.resolvedOn; cur.resolved = resolved; }
    });
    saved = true;
    closeSheet(s, true); render();
  } }, '저장');
  s = openSheet({
    title: KIND[kind].label,
    body: h('div', null,
      h('div', { class: 'kind-line' }, mark(kind), h('button', { class: 'date-link', onclick: () => leave(() => goDate(date)) }, `${fmtMDW(date)} 기록`)),
      field('내용', ta),
      field('주제', tagChips),
      kind === 'fb' ? field('누가 말해 줬나요?', fromChips) : null,
      ToggleRow('잊지 말 것으로 고정', pinned, v => { pinned = v; }, '오늘 화면 맨 위에 계속 보여 줘요', 'pin'),
      kind !== 'good' ? ToggleRow('해결했어요', resolved, v => { resolved = v; }, '피드백 탭에서 ‘해결함’ 쪽으로 옮겨요', 'check') : null,
      h('button', { class: 'btn ghost danger wide', style: 'margin-top:10px', onclick: () => { closeSheet(s, true); deleteItem(date, kind, id); } }, icon('trash', 18), '지우기')),
    foot: [save],
    beforeClose: () => saved || guardUnsaved(dirty, () => { saved = true; closeSheet(s, true); })
  });
}
function openSongEntry(date, sid) {
  const e = S.days[date];
  const so = e && e.songs.find(x => x.id === sid);
  if (!so) return;
  const tInp = h('input', { class: 'input', value: so.title, maxlength: 60, 'aria-label': '노래 제목' });
  const aInp = h('input', { class: 'input', value: so.artist || '', maxlength: 40, placeholder: '예: 아이유', 'aria-label': '가수' });
  let picked = null;
  const tSugg = SongSuggest(tInp, { onPick: p => { tInp.value = p.title; if (p.artist) aInp.value = p.artist; picked = p; } });
  tInp.addEventListener('input', () => { picked = null; });
  const kInp = h('input', { class: 'input', value: so.tone || '', maxlength: 20, placeholder: '예: 원키, -2키', 'aria-label': '키' });
  const quickKeys = h('div', { class: 'chips', style: 'margin-top:8px' }, ['원키', '+1키', '-1키', '-2키', '-3키'].map(k => h('button', { class: 'chip sm', onclick: () => { kInp.value = k; } }, k)));
  const nInp = autoTA({ class: 'input lined', value: so.note || '', placeholder: '예: 2절 브릿지 숨 위치 바꿔 봄', 'aria-label': '오늘 이 노래 메모' }, 66);
  /* a corrected title can be applied to every day this song was sung */
  const origKey = normKey(so.title);
  const otherDays = Object.keys(S.days).filter(x => x !== date && (S.days[x].songs.some(z => normKey(z.title) === origKey) || S.days[x].recs.some(r => r.song === origKey))).length;
  let everywhere = true, saved = false;
  const orig = () => JSON.stringify([so.title, so.artist || '', so.tone || '', so.note || '']);
  const now = () => JSON.stringify([tInp.value.trim(), aInp.value.trim(), kInp.value.trim(), nInp.value.trim()]);
  const allRow = h('div', { hidden: true }, otherDays ? ToggleRow('다른 날 기록도 같이 바꾸기', true, v => { everywhere = v; }, `이 노래를 부른 다른 ${otherDays}일의 제목과 녹음도 새 제목으로 바꿔요`, 'edit') : null);
  tInp.addEventListener('input', () => { allRow.hidden = !otherDays || normKey(tInp.value) === origKey || !tInp.value.trim(); });
  let s = null;
  const save = h('button', { class: 'btn ink', onclick: () => {
    const d = S.days[date]; const cur = d && d.songs.find(x => x.id === sid);
    if (!cur) { closeSheet(s, true); return; }
    const t = tInp.value.trim();
    if (!t) { toast('제목을 적어 주세요'); return; }
    const oldKey = normKey(cur.title), newKey = normKey(t);
    if (oldKey !== newKey && d.songs.some(x => x.id !== sid && normKey(x.title) === newKey)) { toast('이 날 목록에 이미 있는 노래예요'); return; }
    Object.assign(cur, { title: t, artist: aInp.value.trim(), tone: kInp.value.trim(), note: nInp.value.trim() });
    if (oldKey !== newKey) {
      if (everywhere && otherDays) renameSongAll(oldKey, t);
      else {
        d.recs.forEach(r => { if (r.song === oldKey) { r.song = newKey; r.songTitle = t; } });
        if (!songLib().has(oldKey)) moveSongMeta(oldKey, newKey);
      }
    }
    if (picked && picked.cat && normKey(picked.title) === newKey) linkSong(newKey, picked.cat, cur.artist);
    saved = true;
    touch(date); closeSheet(s, true); render();
  } }, '저장');
  s = openSheet({
    title: so.title,
    body: h('div', null,
      field('제목', h('div', null, tInp, tSugg)), allRow, field('가수', aInp),
      h('div', { class: 'field' }, h('span', { class: 'lbl' }, '키'), kInp, quickKeys),
      field('오늘 이 노래 메모', nInp),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn soft', onclick: () => { const go = () => { saved = true; closeSheet(s, true); openSongDetail(normKey(so.title)); }; if (saved || guardUnsaved(() => now() !== orig(), go)) go(); } }, icon('music', 18), '이 노래 기록 모아보기'),
        h('button', { class: 'btn ghost danger', onclick: () => { closeSheet(s, true); deleteItem(date, 'songs', sid); } }, icon('trash', 18), '오늘 목록에서 빼기'))),
    foot: [save],
    beforeClose: () => saved || guardUnsaved(() => now() !== orig(), () => { saved = true; closeSheet(s, true); })
  });
}
/* rename a song on every day (and its recordings and notes) — e.g. fixing a typo */
function renameSongAll(oldKey, title) {
  const newKey = normKey(title);
  for (const d in S.days) {
    const e = S.days[d];
    let ch = false;
    e.songs.forEach(x => { if (normKey(x.title) === oldKey && x.title !== title) { x.title = title; ch = true; } });
    e.recs.forEach(r => { if (r.song === oldKey) { r.song = newKey; r.songTitle = title; ch = true; } });
    /* a day that already had the new title keeps one entry, with anything only the other one had */
    const keep = new Map();
    e.songs = e.songs.filter(x => {
      const k = normKey(x.title), o = keep.get(k);
      if (!o) { keep.set(k, x); return true; }
      for (const f of ['artist', 'tone', 'note']) if (!o[f] && x[f]) o[f] = x[f];
      ch = true;
      return false;
    });
    if (ch) touch(d);
  }
  moveSongMeta(oldKey, newKey);
}
function moveSongMeta(oldKey, newKey) {
  const m = S.settings.songs.find(x => x.k === oldKey);
  if (!m || oldKey === newKey) return;
  const t = S.settings.songs.find(x => x.k === newKey);
  if (!t) m.k = newKey;
  else {
    for (const f of ['artist', 'memo', 'status']) if (!t[f] && m[f]) t[f] = m[f];
    if (!t.cat && m.cat) t.cat = m.cat;
    S.settings.songs = S.settings.songs.filter(x => x !== m);
  }
  touchSettings();
}
function openStopwatch(date, id, onDone) {
  const t = S.settings.drills.find(x => x.id === id);
  if (!t) return;
  let start = 0, raf = 0, elapsed = 0, state = 'idle';
  const prog = h('div', { class: 'sw-prog' });
  const big = h('div', { class: 'sw-big', 'aria-live': 'off' }, '0.0', h('small', null, '초'));
  const info = h('div', { class: 'sw-info' });
  const acts = h('div', { class: 'sw-acts' });
  const box = h('div', { class: 'sw' }, prog, big, info, acts);
  const cur = () => drillList(date).find(x => x.id === id) || { times: [], done: 0, target: t.target, name: t.name };
  /* 노래 전 루틴: 히싱 this week's seconds, 개호흡 20초 */
  const rOn = routineOn(), wk = rOn && id === hissId() ? hissWeek(date) : null;
  const goal = wk ? PR.HISS_SEC[wk - 1] : rOn && id === pantId() ? PR.PANT_SEC : null;
  let reached = false;
  const setBig = sec => {
    big.firstChild.textContent = sec.toFixed(1);
    if (goal && !reached && sec >= goal && state === 'run') { reached = true; big.classList.add('ok'); vibrate(30); }
  };
  const refresh = () => {
    const d = cur();
    const best = bestTime(id);
    prog.textContent = d.done >= d.target ? `${d.name} ${d.target}회 모두 했어요` : `${d.name} ${d.done} / ${d.target}회`;
    info.replaceChildren(...[
      goal ? h('div', null, h('span', { class: 'lbl' }, '목표  '), wk ? `${goal}초 (${wk}주차)` : `${goal}초 · 어지러우면 중단`) : null,
      h('div', null, h('span', { class: 'lbl' }, '오늘 기록  '), d.times.length ? d.times.map(fmtSec).join(', ') : '아직 없어요'),
      best ? h('div', null, h('span', { class: 'lbl' }, '최고 기록  '), `${fmtSec(best.sec)} (${fmtMD(best.date)})`) : null].filter(Boolean));
  };
  const frame = () => { setBig((performance.now() - start) / 1000); raf = requestAnimationFrame(frame); };
  const draw = () => {
    const d = cur();
    const full = d.done >= d.target;
    box.classList.toggle('run', state === 'run');
    if (state === 'idle') acts.replaceChildren(h('button', { class: 'btn ink big wide', onclick: go1 }, '시작'));
    else if (state === 'run') acts.replaceChildren(h('button', { class: 'btn redb big wide', onclick: stop1 }, '멈추기'));
    else acts.replaceChildren(
      h('button', { class: 'btn blue big wide', onclick: () => { const sec = elapsed; bump(date, id, full ? 0 : 1, sec); toast(`${fmtSec(sec)} 기록했어요${goal && sec >= goal ? ` · 목표 ${goal}초 넘었어요` : ''}`); state = 'idle'; elapsed = 0; reached = false; big.classList.remove('ok'); setBig(0); refresh(); draw(); } }, full ? '기록만 저장' : '기록하고 1회 체크'),
      h('button', { class: 'btn soft wide', onclick: () => { state = 'idle'; elapsed = 0; reached = false; big.classList.remove('ok'); setBig(0); draw(); } }, '버리고 다시 재기'));
  };
  function go1() { resumeQuiet(); start = performance.now(); state = 'run'; raf = requestAnimationFrame(frame); vibrate(10); Native.keepAwake(true); draw(); }
  function stop1() { cancelAnimationFrame(raf); elapsed = (performance.now() - start) / 1000; setBig(elapsed); state = 'stopped'; vibrate(10); Native.keepAwake(false); draw(); }
  let swSheet = null;
  const onKey = ev => {
    if (ev.code !== 'Space' || isTyping() || Sheets[Sheets.length - 1] !== swSheet || (ev.target && ev.target.closest && ev.target.closest('button'))) return;
    ev.preventDefault();
    if (state === 'idle') go1(); else if (state === 'run') stop1();
  };
  document.addEventListener('keydown', onKey);
  refresh(); draw();
  swSheet = openSheet({ title: `${t.name} 시간 재기`, body: box, onClose: () => { cancelAnimationFrame(raf); Native.keepAwake(false); document.removeEventListener('keydown', onKey); if (onDone) onDone(); } });
}
function applyTargetToday(id, target) {
  const today = todayStr();
  const e = S.days[today];
  if (e && e.drills && e.drills[id]) { e.drills[id].target = target; touch(today); } /* done stays; views cap it at the target */
}
function DrillEditor() {
  const box = h('div', { class: 'dedit' });
  const draw = () => {
    box.replaceChildren();
    S.settings.drills.forEach((d, i) => {
      const num = h('input', { class: 'sv', type: 'number', inputmode: 'numeric', min: 1, max: 99, value: d.target, 'aria-label': `${d.name} 목표 횟수` });
      const setT = v => { d.target = clampInt(v, 1, 99, d.target); num.value = d.target; applyTargetToday(d.id, dayTarget(d, todayStr())); touchSettings(); };
      num.addEventListener('change', () => setT(num.value));
      box.append(h('div', { class: 'drow' },
        h('div', { class: 'drow-1' },
          h('input', { class: 'input', value: d.name, maxlength: 20, 'aria-label': '연습 이름', oninput: ev => { d.name = ev.target.value.trim() || '연습'; touchSettings(); } }),
          h('div', { class: 'stepper' }, h('button', { 'aria-label': `${d.name} 횟수 줄이기`, onclick: () => setT(d.target - 1) }, '−'), num, h('button', { 'aria-label': `${d.name} 횟수 늘리기`, onclick: () => setT(d.target + 1) }, '+'))),
        h('input', { class: 'input small', value: d.memo || '', maxlength: 60, placeholder: '방법 메모 (선택)  예: ‘스—’ 소리로 20초', 'aria-label': `${d.name} 방법 메모`, oninput: ev => { d.memo = ev.target.value; touchSettings(); } }),
        h('div', { class: 'drow-2' },
          h('button', { class: 'chip sm', 'aria-pressed': String(!!d.timed), onclick: ev => { d.timed = !d.timed; ev.currentTarget.setAttribute('aria-pressed', String(d.timed)); touchSettings(); } }, icon('timer', 15), '시간 재기 버튼'),
          routineOn() ? h('span', { class: 'hint drow-g' }, grpLabel(grpOf(d.id))) : null,
          d.id === BOOK_RT.id ? h('span', { class: 'hint drow-g drow-b' }, '기본 횟수 · 오늘의 강도가 가볍게 −1, 도전 +1, 복습만큼 더해요') : null,
          h('span', { class: 'sp' }),
          h('button', { class: 'icon-btn', 'aria-label': `${d.name} 위로`, disabled: i === 0 || (routineOn() && grpOf(S.settings.drills[i - 1].id) !== grpOf(d.id)), onclick: () => { const a = S.settings.drills; [a[i - 1], a[i]] = [a[i], a[i - 1]]; touchSettings(); draw(); } }, icon('up', 19)),
          h('button', { class: 'icon-btn', 'aria-label': `${d.name} 아래로`, disabled: i === S.settings.drills.length - 1 || (routineOn() && grpOf(S.settings.drills[i + 1].id) !== grpOf(d.id)), onclick: () => { const a = S.settings.drills; [a[i + 1], a[i]] = [a[i], a[i + 1]]; touchSettings(); draw(); } }, icon('dn', 19)),
          h('button', { class: 'icon-btn', 'aria-label': `${d.name} 항목 지우기`, onclick: () => {
            const a = S.settings.drills; const [gone] = a.splice(i, 1);
            const te = S.days[todayStr()];
            let snap = null, oldTarget = null;
            const td = te && te.drills && te.drills[gone.id];
            if (td && !(td.done > 0)) { snap = td; delete te.drills[gone.id]; touch(todayStr()); }
            else if (td) { oldTarget = td.target; td.target = Math.min(td.done, td.target); touch(todayStr()); } /* today's reps stay, and count as finished */
            touchSettings(); draw(); render();
            toast(`‘${gone.name}’ 항목을 지웠어요`, { action: '되돌리기', onAction: () => {
              S.settings.drills.splice(Math.min(i, S.settings.drills.length), 0, gone);
              const t2 = S.days[todayStr()];
              if (t2 && snap) { t2.drills[gone.id] = snap; touch(todayStr()); }
              if (t2 && oldTarget != null && t2.drills[gone.id]) { t2.drills[gone.id].target = oldTarget; touch(todayStr()); }
              touchSettings(); draw(); render();
            } });
          } }, icon('trash', 19)))));
    });
    box.append(h('button', { class: 'btn soft wide', style: 'margin-top:12px', onclick: () => {
      const id = uid('dr');
      S.settings.drills.push({ id, name: '새 연습', target: 5, timed: false, memo: '' });
      const te = S.days[todayStr()];
      if (te && te.drills && Object.keys(te.drills).length) { te.drills[id] = { name: '새 연습', target: 5, done: 0, times: [] }; touch(todayStr()); }
      touchSettings(); draw(); render();
      const names = $$('.drow-1 .input', box); const last = names[names.length - 1];
      if (last) { last.focus(); last.select(); }
    } }, icon('plus', 18), '연습 항목 추가'),
    routineOn() ? h('button', { class: 'btn ghost danger wide', style: 'margin-top:8px', onclick: () => removeRoutine(draw) }, '노래 전 루틴 빼기')
      : h('button', { class: 'btn soft wide', style: 'margin-top:8px', onclick: () => { closeSheet(); setTimeout(openRoutineInsert, 320); } }, '노래 전 루틴 넣기'));
  };
  draw();
  return box;
}
function openDrillEditor() {
  openSheet({ title: '기초 연습 항목', body: h('div', null, h('p', { class: 'hint', style: 'margin-bottom:4px' }, '횟수를 바꾸면 오늘 기록부터 적용돼요. 지난 기록은 그날 정한 횟수 그대로 남아요.'), DrillEditor()), onClose: () => render() });
}

/* ================= 노래 전 루틴: 발음 찾기, 안내, 넣기·빼기 ================= */
/* 발음 찾기 — 모음 찾기 (A), 자음 찾기 (B), 가사에 입히기 (C) */
function openPron(date, tab = 'A') {
  let cur = tab, tblOpen = !lsGet(LS_UI, {}).pronTbl, local = 0;
  const pron0 = (S.days[date] && S.days[date].pron) || {};
  let vCur = pron0.v || 'ㅓ', cCur = pron0.c || 'ㅁ';
  const body = h('div', { class: 'pron' });
  const saved = () => (S.days[date] && S.days[date].pron) || { v: '', c: '' };
  /* keep a pick (the lecture routine's 모음/자음 찾기 items it also checked are gone: migrateRoutine) */
  const save = (key, val) => {
    const d = ensureDay(date), p = d.pron ? { ...d.pron } : { v: '', c: '' };
    p[key] = val;
    d.pron = p.v || p.c ? p : null;
    touch(date);
    softRender();
  };
  const table = () => h('div', { class: 'pron-tbl' },
    h('button', { class: 'pron-tbl-h', 'data-fk': 'pron-tbl', 'aria-expanded': String(tblOpen), onclick: () => { tblOpen = !tblOpen; uiSet('pronTbl', tblOpen ? null : true); draw('pron-tbl'); } },
      h('b', null, '기준표'), h('span', { class: 'sp' }), icon(tblOpen ? 'chevu' : 'chevd', 16)),
    tblOpen ? PR.PRON.table.map(([k, j, n]) => h('div', { class: 'pt-row' }, h('span', { class: 'pt-k' }, k), h('b', { class: 'pt-j' }, j), n ? h('span', { class: 'pt-n' }, n) : null)) : null);
  const rules = x => h('ul', { class: 'pron-rules' }, h('li', null, x.back), h('li', null, x.front));
  const last = key => { const l = lastPron(date, key); return l ? h('p', { class: 'hint' }, `지난번 ${fmtMD(l.date)}: ${key === 'v' ? PR.syl('ㅁ', l.p.v) : PR.syl(l.p.c, l.p.v || 'ㅓ')}`) : null; };
  /* the syllable to sing now, with one-step moves along the order (front ← → back) */
  const ladder = (list, curV, sylOf, savedV, setCur, fk, start, leftLbl, rightLbl, saveLbl, onSave, onClear) => {
    const i = list.indexOf(curV);
    return h('div', { class: 'lad-box' },
      h('div', { class: 'lad-now' }, h('span', { class: 'hint' }, '지금 부를 음절'), h('b', { class: 'hand' }, sylOf(curV))),
      h('div', { class: 'lad-steps' },
        h('button', { class: 'btn soft', 'data-fk': `${fk}-l`, disabled: i <= 0, onclick: () => { setCur(list[i - 1]); draw(`${fk}-l`); } }, icon('left', 18), leftLbl),
        h('button', { class: 'btn soft', 'data-fk': `${fk}-r`, disabled: i >= list.length - 1, onclick: () => { setCur(list[i + 1]); draw(`${fk}-r`); } }, rightLbl, icon('right', 18))),
      h('div', { class: 'ladder', style: `grid-template-columns:repeat(${list.length},1fr)` }, list.map((x, k) => h('button', {
        class: 'lad' + (x === curV ? ' cur' : '') + (x === savedV ? ' saved' : ''), 'data-fk': `${fk}-${k}`, 'aria-pressed': String(x === curV),
        'aria-label': `${sylOf(x)}${x === start ? ', 시작' : ''}${x === savedV ? ', 적어 둔 것' : ''}`, onclick: () => { setCur(x); draw(`${fk}-${k}`); }
      }, sylOf(x), x === start ? h('small', null, '시작') : x === savedV ? h('small', null, '적음') : null))),
      h('div', { class: 'lad-cap' }, h('span', null, '← 앞'), h('span', null, '뒤 →')),
      savedV === curV ? h('div', { class: 'lad-saved' }, icon('check', 18), h('span', null, `‘${sylOf(curV)}’로 적어 뒀어요`), h('span', { class: 'sp' }), h('button', { class: 'link', 'data-fk': `${fk}-save`, onclick: onClear }, '지우기'))
        : h('button', { class: 'btn ink wide', 'data-fk': `${fk}-save`, onclick: onSave }, saveLbl(sylOf(curV))));
  };
  const tabA = () => {
    const sv = saved().v;
    return [
      h('p', { class: 'lead' }, PR.PRON.A.lead),
      h('button', { class: 'btn soft wide', 'data-fk': 'pron-keys', onclick: () => openScaleTrainer({ date, pat: 'five' }) }, icon('piano', 18), '건반으로 “머” 5음 스케일'),
      h('p', { class: 'hint' }, '반음 버튼으로 5음 중 가장 높은 음이 막히는 음 근처에 오게 맞춰요.'),
      rules(PR.PRON.A),
      ladder(PR.V, vCur, v => PR.syl('ㅁ', v), sv, v => { vCur = v; }, 'pron-v', 'ㅓ', '뒤집혀요', '조이고 질러져요', t => `‘${t}’가 가장 편해요 · 적기`,
        () => { save('v', vCur); draw('pron-v-save'); toast(`편한 모음을 ‘${PR.syl('ㅁ', vCur)}’로 적었어요`); },
        () => { save('v', ''); draw('pron-v-save'); toast('모음 기록을 지웠어요'); }),
      h('p', { class: 'hint' }, PR.PRON.A.pick),
      last('v')];
  };
  const tabB = () => {
    const sv = saved(), v = sv.v || 'ㅓ';
    return [
      h('p', { class: 'lead' }, PR.PRON.B.lead),
      h('p', { class: sv.v ? 'pron-from' : 'hint' }, sv.v ? `찾은 모음: ${sv.v} (${PR.syl('ㅁ', sv.v)})` : '모음 찾기를 먼저 해 보세요. 지금은 ‘ㅓ(머)’로 보여 줘요.'),
      rules(PR.PRON.B),
      ladder(PR.C, cCur, c => PR.syl(c, v), sv.c, c => { cCur = c; }, 'pron-c', 'ㅁ', '바람 새요', '힘 들어가요', t => `‘${t}’가 가장 편해요 · 적기`,
        () => { save('c', cCur); draw('pron-c-save'); toast(`편한 조합을 ‘${PR.syl(cCur, v)}’로 적었어요`); },
        () => { save('c', ''); draw('pron-c-save'); toast('자음 기록을 지웠어요'); }),
      h('p', { class: 'hint' }, PR.PRON.B.pick),
      last('c')];
  };
  const tabC = () => {
    const inp = h('input', { class: 'input', 'data-fk': 'pron-lyric', placeholder: '예: 사랑해', maxlength: 80, 'aria-label': '연습곡 고음 가사', value: lsGet(LS_UI, {}).pronLyr || '' });
    const out = h('div', { class: 'pron-out', 'aria-live': 'polite' });
    const paintOut = () => {
      const t = inp.value.trim();
      if (!t) { out.replaceChildren(h('p', { class: 'hint' }, '고음이 나오는 가사를 적으면 바꿔 부를 가사를 보여 줘요.')); return; }
      const r = PR.shiftVowels(t), ch = new Set(r.changed);
      out.replaceChildren(
        h('span', { class: 'lbl' }, '바꿔 부를 가사'),
        h('p', { class: 'pron-new hand' }, r.chars.map((c, i) => (ch.has(i) ? h('b', null, c) : c))),
        r.changed.length ? h('p', { class: 'hint' }, `원래 가사: ${t}`) : h('p', { class: 'hint' }, '바꿀 ㅐ/ㅏ/ㅓ가 없어요. 원래 가사 그대로 불러요.'));
    };
    inp.addEventListener('input', () => { uiSet('pronLyr', inp.value.slice(0, 80) || null); paintOut(); });
    paintOut();
    const since = addDays(date, -14);
    const recent = [];
    for (const d of Object.keys(S.days).filter(x => x >= since && x <= date).sort().reverse()) for (const it of S.days[d].bad) if (!it.resolved && (it.tag === TAG_FLIP || it.tag === TAG_TIGHT) && recent.length < 6 && !recent.some(r => r.text === it.text)) recent.push(it);
    /* counted here only (the lecture routine's item for it is gone: migrateRoutine) */
    const target = 5, done = local;
    const cnt = done >= target ? [icon('check', 18), '다 했어요'] : `1회 (${done + 1}/${target})`;
    return [
      h('p', { class: 'lead' }, PR.PRON.C.lead),
      field('연습곡 고음 가사', inp),
      recent.length ? h('div', { class: 'chips scroll' }, h('span', { class: 'hint' }, '최근 뒤집힘·조임'), recent.map(it => h('button', { class: 'chip sm', onclick: () => {
        inp.value = lyricOf(it.text).slice(0, 80); inp.dispatchEvent(new Event('input'));
        inp.focus({ preventScroll: true }); try { inp.select(); } catch (e) { /* ignore */ }
      } }, it.text.length > 20 ? it.text.slice(0, 20) + '…' : it.text))) : null,
      out,
      h('button', { class: 'btn blue wide', 'data-fk': 'pron-count', disabled: done >= target, onclick: () => {
        local++;
        draw('pron-count');
      } }, cnt),
      done > 0 ? h('button', { class: 'link', onclick: () => { local = 0; draw('pron-count'); } }, '처음부터') : null];
  };
  function draw(fk) {
    body.replaceChildren(
      h('p', { class: 'hint pron-sub' }, '루틴 4단계 뒤에 5분'),
      table(),
      h('div', { class: 'seg pron-tabs', role: 'group', 'aria-label': '발음 찾기 순서' }, [['A', '모음 찾기'], ['B', '자음 찾기'], ['C', '가사에 입히기']].map(([k, l]) => segBtn(l, cur === k, () => { cur = k; draw(`pron-${k}`); }, `pron-${k}`))),
      h('div', { class: 'pron-body' }, cur === 'A' ? tabA() : cur === 'B' ? tabB() : tabC()));
    if (fk) {
      const alt = /-(l|r)$/.test(fk) ? `${fk.slice(0, -1)}${fk.endsWith('l') ? 'r' : 'l'}` : fk === 'pron-count' ? `pron-${cur}` : null;
      const el = [fk, alt].map(k => k && $(`[data-fk="${k}"]`, body)).find(x => x && !x.disabled) || $('.lad.cur', body);
      if (el) el.focus({ preventScroll: true });
    }
  }
  draw();
  openSheet({ title: '발음 찾기', body, onClose: () => softRender() });
}
/* the lyric inside a 뒤집힘/조임 note: '사랑해 (‘해’에서)' → 사랑해, '후렴 ‘너를 사랑해’에서 조였다' → 너를 사랑해 */
function lyricOf(t) {
  t = String(t || '').trim();
  let m = /^(.+?)\s*\(/.exec(t);
  if (m && /[‘'“"]/.test(t.slice(m[0].length))) return m[1].trim();
  m = /^(.+?)의 ‘/.exec(t);
  if (m) return m[1].trim();
  m = /[‘'“"]([^’'”"]+)[’'”"]/.exec(t);
  return m ? m[1].trim() : t;
}
/* 노래 전 루틴 안내: the book's routine, cautions and practice log in one place */
function openGuide() {
  const rOn = routineOn(), wk = hissWeek(todayStr());
  const sec = (title, ...kids) => h('section', { class: 'guide-sec' }, h('h3', null, title), kids);
  const steps = h('ol', { class: 'guide-steps' }, PR.STEPS.map((st, i) => h('li', null,
    h('b', null, `${'①②③④⑤⑥'[i]} ${st.name} ${st.min}분`),
    st.why ? h('p', { class: 'hint' }, st.why) : null,
    h('ul', null, st.text.split(' / ').map(t => h('li', null, t))))));
  const weekSeg = rOn ? h('div', { class: 'field' }, h('span', { class: 'lbl' }, '히싱 지금 몇 주차예요?'),
    h('div', { class: 'seg', role: 'group', 'aria-label': '히싱 주차' }, PR.HISS_SEC.map((sec2, i) => segBtn(`${i + 1}주 ${sec2}초`, wk === i + 1, ev => {
      const r = S.settings.routine || { start: '', hiss: '', pant: '' };
      r.start = addDays(todayStr(), -i * 7); S.settings.routine = r; touchSettings();
      $$('button', ev.currentTarget.parentNode).forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget)));
      toast(`히싱 ${i + 1}주차 · 목표 ${sec2}초`);
    }, `guide-wk-${i + 1}`))),
    h('span', { class: 'hint' }, '루틴을 넣은 날부터 7일마다 한 주씩 올라가요. 4주차부터는 35초예요.')) : null;
  let s = null;
  /* the book's practice log: every exercise, when it was started and accomplished; a row opens it on the keys */
  const logList = () => {
    const B = S.settings.book;
    const row = bk => {
      const L = B.log[bk.no] || {}, cur = B.cur === bk.no;
      const d = cur ? '오늘의 스케일' : L.a ? `${fmtMD(L.a)} 잘 됨` : L.s ? `${fmtMD(L.s)}부터` : '';
      const badge = bk.role === 'temporary' ? '단기 교정' : bk.role === 'rescue' ? '연결 보조' : '';
      return h('li', { class: (cur ? 'cur' : '') + (L.a ? ' ok' : '') },
        h('button', { 'aria-label': `${bk.no}번 ${bk.name}${d ? `, ${d}` : ''}, 건반으로 열기`, onclick: () => { closeSheet(s, true); openScaleTrainer({ pat: bk.id }); } },
          h('span', { class: 'n' }, bk.no), h('span', { class: 't' }, bk.name, badge ? [' ', h('span', { class: 'wk-pill-temp' }, badge)] : null, h('small', { class: 'hint' }, bk.good && bk.good[0] ? bk.good[0] : bk.sound)), h('span', { class: 'd' }, d)));
    };
    const groups = [{ name: '매일 몸풀기', from: 1, to: 4, text: '③ 립트릴·텅트릴에서 매일 해요' }].concat(PR.STAGES);
    return h('div', null, groups.map(g => h('div', { class: 'book-grp' }, h('p', { class: 'lbl' }, `${g.name} (${g.from}~${g.to}번)`), h('p', { class: 'hint' }, g.text),
      h('ul', { class: 'book-log' }, SK.BOOK.filter(bk => bk.no >= g.from && bk.no <= g.to).map(row)))));
  };
  const body = h('div', { class: 'guide' },
    sec('이렇게 연습해요', h('ul', null, PR.PLAN.map(t => h('li', null, t))),
      rOn ? AxisBalanceBar(todayStr()) : null,
      rOn ? h('button', { class: 'btn ink wide', onclick: () => { closeSheet(s, true); openSession(); } }, icon('play', 18), '오늘 연습 따라 하기') : null,
      h('button', { class: 'btn soft wide', 'data-fk': 'guide-weak', style: rOn ? 'margin-top:8px' : '', onclick: () => { closeSheet(s, true); openWeaknessGuide(todayStr()); } }, '약점별 맞춤 스케일 보기'),
      h('p', { class: 'hint' }, 'Singing for the Stars (세스 릭스, Seth Riggs)의 연습으로 짰어요. 히싱·개호흡은 원래 하던 그대로예요.')),
    sec('⛔ 목 보호 규칙', h('ul', null, PR.STOP_RULES.map(t => h('li', null, t)))),
    sec('책의 주의 사항', h('ul', null, PR.CAUTIONS.map(t => h('li', null, t)))),
    sec(`노래 전 루틴 (약 ${RT_MIN}분)`, steps, h('p', { class: 'hint' }, `①~③단계 = ${LIGHT_NAMES} (목 보호 규칙 2번)`), weekSeg),
    sec('용어 풀이', WordList()),
    sec('책의 순서', h('ul', null, SK.PARTS.map(p => h('li', null, h('b', null, `${p.name} (${p.range})`), ' ', p.text)))),
    sec(`스케일 목록 (오늘: ${S.settings.book.cur}번)`, h('p', { class: 'hint' }, '번호를 누르면 피아노 화면에서 열려요. 5~13번은 연결 전 단기 교정용이고, 2부(14~26번)에 들어가면 5가지 영역을 골고루 복습해요.'), logList()),
    sec('3부 노래에 적용 (27~30번)', SongTips()),
    sec('노래할 때 기억할 것', h('ul', null, PR.CUES.map(c => h('li', null, h('b', null, c[0]), ' ', c[1])), h('li', null, PR.CUE_ONE))),
    sec('오늘의 기록', h('p', { class: 'hint' }, '따로 쓰지 않아도 이 자리에 모여요. ‘돌아보기’의 ‘오늘의 기록’에서 빈칸을 바로 채울 수 있어요.'),
      h('ul', null, REC_FIELDS.map(([k, w]) => h('li', null, h('b', null, k), ` → ${w}`)))));
  s = openSheet({ title: '노래 전 루틴 안내', body, full: true, onClose: () => softRender(), foot: rOn ? null : [h('button', { class: 'btn ink', onclick: () => { closeSheet(s, true); openRoutineInsert(); } }, '노래 전 루틴 넣기')] });
}
/* 말 풀이: the words the book's instructions use */
function WordList() { return h('dl', { class: 'words' }, SK.WORDS.map(([w, d]) => [h('dt', null, w), h('dd', null, d)])); }
/* 3부: 27~30번, and 29번's vowel table (prioritizes items matching today's active weakness) */
function SongTips(date = todayStr()) {
  const fk = activeFocus(date);
  const items = PR.songPriority ? PR.songPriority(fk) : PR.SONG.map(t => ({ ...t, recommended: false }));
  return h('div', { class: 'song-tips' },
    h('ol', { class: 'guide-steps' }, items.map(t => h('li', null,
      h('b', null, `${t.no}번 ${t.name}`, t.recommended ? [' ', h('span', { class: 'pill blue' }, '오늘 약점 추천')] : null),
      h('p', null, t.text)))),
    h('p', { class: 'lbl', style: 'margin-top:10px' }, '29번 모음 바꾸기 표'),
    h('div', { role: 'table', 'aria-label': '막히는 모음과 바꿔 볼 모음' },
      h('div', { class: 'vs-row', role: 'row' }, h('b', { role: 'columnheader' }, '막히는 모음'), h('span', { 'aria-hidden': 'true' }), h('b', { role: 'columnheader' }, '이걸로 시작')),
      PR.VOWEL_SUB.map(([a, b]) => h('div', { class: 'vs-row', role: 'row' }, h('span', { role: 'cell' }, a), h('span', { 'aria-hidden': 'true' }, '→'), h('span', { role: 'cell' }, b)))),
    h('p', { class: 'hint' }, '바꾼 모음으로 그 음을 시작한 뒤, 같은 자리에서 원래 모음으로 바꿔요.'));
}
function openSongTips(date) { const d = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayStr(); openSheet({ title: '노래에 적용 (27~30번)', body: SongTips(d) }); }
/* 오늘 연습 따라 하기: the routine one screen at a time — what to do now, why, and one big button */
const READY_STEPS = ['바르게 서요: 머리·가슴·골반이 한 줄로, 짝다리나 구부정하게 서지 않기', '숨을 크게 세 번 들이쉬고 내쉬어요', '목과 어깨를 천천히 돌리고 기지개를 켜요', '조금이라도 목이 아프거나 감기 기운이 있으면 오늘은 쉬어요'];
function openSession() {
  const date = todayStr();
  if (!routineOn()) { openRoutineInsert(); return; }
  const rest = restDay(date);
  const item = id => drillList(date).find(d => d.id === id) || null;
  const has = id => S.settings.drills.some(d => d.id === id);
  const steps = [{ k: 'intro' }];
  if (has('rs_ready')) steps.push({ k: 'ready', id: 'rs_ready', g: 0 });
  if (has(hissId())) steps.push({ k: 'timed', id: hissId(), g: 1 });
  if (has(pantId())) steps.push({ k: 'timed', id: pantId(), g: 1 });
  if (has('rs_lip')) steps.push({ k: 'keys', id: 'rs_lip', g: 2 });
  if (has('rs_trill')) steps.push({ k: 'keys', id: 'rs_trill', g: 2 });
  if (!rest && has('rs_book')) steps.push({ k: 'keys', id: 'rs_book', g: 3 });
  if (!rest && has('rs_song')) steps.push({ k: 'song', id: 'rs_song', g: 4 });
  steps.push({ k: 'end' });
  const doneOf = st => { const d = st.id && item(st.id); return !!(d && d.done >= d.target); };
  /* coming back later the same day: pick up at the first step not done yet */
  let i = 0;
  if (steps.some(st => st.id && (item(st.id) || {}).done > 0)) { const f = steps.findIndex(st => st.id && !doneOf(st)); i = f >= 0 ? f : steps.length - 1; }
  /* the clock starts with the first real action (시작하기, a check, the keys), not when the sheet opens */
  const begin = () => { if (!lsGet(LS_TIMER, null)) startTimer(date, { quiet: true }); };
  const body = h('div', { class: 'ses' });
  const prevBtn = h('button', { class: 'btn soft', onclick: () => go(i - 1) }, '이전');
  const nextBtn = h('button', { class: 'btn ink', onclick: () => go(i + 1) });
  let s = null;
  const go = n => { if (n > i) begin(); i = Math.max(0, Math.min(steps.length - 1, n)); draw(); const b = s && s.sheet.querySelector('.sheet-body'); if (b) b.scrollTop = 0; };
  /* a check that finishes the step moves on by itself */
  const check = st => {
    const before = doneOf(st);
    begin();
    bump(date, st.id, 1);
    draw();
    if (!before && doneOf(st)) setTimeout(() => { if (steps[i] === st && !(s && s.closed)) go(i + 1); }, 900);
  };
  const count = st => { const d = item(st.id); return d ? h('span', { class: 'ses-count' + (d.done >= d.target ? ' ok' : '') }, d.done >= d.target ? [icon('check', 15), ' 다 했어요'] : `${d.done} / ${d.target}회`) : null; };
  const plusOne = (st, label) => h('button', { class: 'btn soft sm', disabled: doneOf(st), onclick: () => check(st) }, icon('plus', 16), label || '1회 체크');
  const why = t => (t ? h('p', { class: 'ses-why' }, h('b', null, '왜 하나요? '), t) : null);
  /* the step's plan in one line: minutes, exercises × reps, sound, ▲/▼ and 꼭대기 음 */
  /* the header carries '준비 · 2분'; the plan line only what is left of it */
  let named = '';
  const line = st => { const t = stepLine(date, PR.GROUPS[st.g]).replace(/^\S+ \d+분(?: · )?/, ''); return t && t !== named ? h('p', { class: 'ses-line' }, t) : null; };
  const title = (st, name) => { named = name; return h('div', { class: 'ses-h' }, h('span', { class: 'ses-n' }, `${PR.GROUPS[st.g].n} ${PR.GROUPS[st.g].name} · ${stepMin(date, PR.GROUPS[st.g])}분`), h('h2', null, name), count(st)); };
  function content(st) {
    if (st.k === 'intro') {
      return [h('div', { class: 'ses-h' }, h('h2', null, `오늘 연습 (약 ${routineMin(date)}분)`)),
        h('p', { class: 'ses-lead' }, '화면이 한 단계씩 안내해요. 각 단계에서 큰 버튼 하나만 누르면 돼요. 피아노는 알아서 반음씩 올라갔다 내려와요.'),
        ConditionTip(date),
        rest ? h('p', { class: 'hint warn' }, `어제 끝난 후 목 상태가 ${restInfo(date)}점이라 오늘은 ①~③단계만 해요 (목 보호 규칙).`) : null,
        LevelSeg(date, draw),
        rest ? null : WeaknessBar(date, draw),
        AxisBalanceBar(date),
        h('ol', { class: 'ses-plan' }, PR.STEPS.map((x, k) => (rest && !PR.GROUPS[k].light ? null : h('li', null, h('b', null, `${PR.GROUPS[k].n} ${x.name}`), h('span', { class: 'ses-line' }, stepLine(date, PR.GROUPS[k]).replace(/^\S+ /, '')), h('small', null, x.why))))),
        h('details', { class: 'sc-more' }, h('summary', null, '책의 1~30번 중에 뭘 하나요?'), h('ul', null, PR.PLAN.slice(1).map(t => h('li', null, t))))];
    }
    if (st.k === 'ready') {
      return [title(st, '자세·긴장 풀기'), line(st), why(PR.STEPS[0].why),
        h('ul', { class: 'ses-list' }, READY_STEPS.map(t => h('li', null, t))),
        h('button', { class: 'btn ink wide ses-big', disabled: doneOf(st), onclick: () => check(st) }, icon('check', 18), doneOf(st) ? '다 했어요' : '다 했어요 → 다음')];
    }
    if (st.k === 'timed') {
      const d = item(st.id), t = S.settings.drills.find(x => x.id === st.id) || {};
      const goal = st.id === hissId() ? hissSec(date) : PR.PANT_SEC;
      return [title(st, t.name || (st.id === hissId() ? '히싱' : '개호흡')), line(st), why(PR.STEPS[1].why),
        h('p', { class: 'ses-how' }, t.memo || ''), goal ? h('p', { class: 'hint' }, `목표 ${goal}초${st.id === hissId() ? ' (이번 주)' : ''}`) : null,
        h('button', { class: 'btn ink wide ses-big', disabled: !!(d && d.done >= d.target), onclick: () => { begin(); openStopwatch(date, st.id, () => { draw(); if (doneOf(st)) setTimeout(() => { if (steps[i] === st) go(i + 1); }, 600); }); } }, icon('timer', 18), '타이머 켜고 하기'),
        h('div', { class: 'ses-sub' }, plusOne(st, '타이머 없이 1회 체크'))];
    }
    if (st.k === 'keys') {
      const pat = drillPat(date, st.id), bk = bookOf(pat), rt = PR.BY_ID[st.id], d = item(st.id), ph = d && phaseOf(d);
      const isBook = !!rt.book, plan = isBook ? bookPlan(date) : null, isCur = isBook && bk && !plan.keep && bk.no === S.settings.book.cur;
      const rd = isBook && bk && plan && plan.reviewDetails ? plan.reviewDetails.find(r => r.no === bk.no) : null;
      const kind = !isBook || !bk ? ''
        : plan.keep && bk.no === plan.main ? '유지 · '
        : bk.no !== plan.main ? (rd && rd.kind === 'weak' ? (rd.temporary ? '단기 교정 · ' : '약점 맞춤 · ') : '균형 복습 · ')
        : '';
      const stg = isBook && bk && !kind ? stageOf(bk.no) : null, v = bk && bk.v ? bk.v[vowelAt(bk)] : null;
      const name = isBook ? '오늘의 스케일' : rt.name;
      return [title(st, name), line(st), why(PR.STEPS[st.g].why),
        bk ? h('div', { class: 'ses-ex' },
          h('b', null, isBook ? `${kind}${bk.no}번 ${bk.name}` : ph ? ph.label : bk.name),
          rd && rd.reason && bk.no !== plan.main ? h('p', { class: 'hint' }, rd.reason) : null,
          v ? h('p', { class: 'ses-say' }, h('b', null, '부를 소리 '), `${v[0] ? `(${v[0]}) ` : ''}${v[1]}${v[2] && v[2] !== v[1] ? ` · ${v[2]}` : ''}`, bk.v.length > 1 ? h('small', { class: 'hint' }, ' 한 번 다 하면 다음 소리로') : null) : null,
          stg ? h('p', { class: 'hint' }, `지금 단계: ${stg.name} (${stg.to - stg.from + 1}개 중 ${bk.no - stg.from + 1}번째) — ${stg.text}`) : null,
          h('p', { class: 'ses-how' }, bk.how),
          bk.caution ? h('p', { class: 'wk-caution' }, `주의: ${bk.caution}`) : null,
          bk.good ? h('div', { class: 'sc-good' }, h('b', null, '이런 데 좋아요'), h('ul', null, bk.good.map(t => h('li', null, t)))) : null,
          bk.text.length ? h('details', { class: 'sc-more' }, h('summary', null, '방법 더 보기'), h('ul', null, bk.text.map(t => h('li', null, t)))) : null) : null,
        h('button', { class: 'btn ink wide ses-big', disabled: !!(d && d.done >= d.target), onclick: () => { begin(); openScaleTrainer({ date, drillId: st.id, pat, autostart: true, onClose: () => { draw(); if (doneOf(st)) setTimeout(() => { if (steps[i] === st) go(i + 1); }, 600); } }); } }, icon('piano', 18), '피아노 켜고 따라 부르기'),
        h('p', { class: 'hint' }, bk && bk.dir === 'down' ? '피아노가 시작 음에서 책처럼 반음씩 5번 내려가요. 다 내려오면 1회 체크돼요. 힘들면 언제든 멈춰요.' : '피아노가 시작 음에서 반음씩 가장 높은 음까지 올라갔다가 다시 내려와요. 한 번 다 오르내리면 1회 체크돼요. 힘들면 언제든 멈춰요.'),
        h('div', { class: 'ses-sub' }, plusOne(st, '피아노 없이 1회 체크'),
          isCur ? h('button', { class: 'btn soft sm', onclick: () => { const undo = bookDone(bk.no, todayStr()); draw(); toast(`좋아요! 다음부터는 ‘${SK.BOOK[S.settings.book.cur - 1].name}’이에요`, { action: '되돌리기', onAction: () => { undo(); draw(); } }); } }, '이제 잘 돼요 → 다음 연습') : null,
          isCur && bk.no < 14 ? h('button', { class: 'btn soft sm', onclick: () => { S.settings.book.cur = 14; touchSettings(); softRender(); draw(); toast('엣지 소리 단계부터 할게요'); } }, '고음이 이미 잘 이어져요 → 엣지 단계로') : null),
        isCur ? h('p', { class: 'hint' }, '‘이제 잘 돼요’는 목에 힘이 안 들어가고 처음부터 끝까지 소리가 안 끊길 때 눌러요. 며칠이 걸려도 괜찮아요.') : null];
    }
    if (st.k === 'song') {
      const d = item(st.id), ph = d && phaseOf(d), k = ph ? PR.BY_ID.rs_song.ph.findIndex(x => x[0] === ph.label) : 0;
      const m = PR.SONG[Math.max(0, k)];
      const fk = activeFocus(date), w = fk && PR.weaknessOf ? PR.weaknessOf(fk) : null;
      const isRec = !!(w && w.songEx && w.songEx.includes(m.no));
      return [title(st, '노래에 적용'), line(st), why(PR.STEPS[4].why),
        h('p', { class: 'ses-lead' }, '연습하는 노래에서 고음이 막히는 곳 한 군데를 골라, 그 앞뒤 한 소절을 아래 방법으로 불러요.'),
        h('div', { class: 'ses-ex' },
          h('b', null, m.name, isRec ? [' ', h('span', { class: 'pill blue' }, '오늘 약점 추천')] : null),
          h('p', { class: 'ses-how' }, m.text), m.good ? h('p', { class: 'hint' }, `이런 데 좋아요: ${m.good}`) : null,
          m.no === 29 ? h('div', { class: 'song-tips' }, PR.VOWEL_SUB.map(([a, b]) => h('div', { class: 'vs-row' }, h('span', null, a), h('span', { 'aria-hidden': 'true' }, '→'), h('span', null, b)))) : null),
        h('button', { class: 'btn ink wide ses-big', disabled: doneOf(st), onclick: () => check(st) }, icon('check', 18), doneOf(st) ? '4가지 다 했어요' : '불러 봤어요 → 다음 방법'),
        h('div', { class: 'ses-sub' },
          m.no === 29 ? h('button', { class: 'btn soft sm', 'data-fk': 'ses-pron', onclick: () => { closeSheet(s, true); openPron(date, 'A'); } }, '발음 찾기 열기') : null,
          h('button', { class: 'link', onclick: () => openSongTips(date) }, '4가지 방법 모두 보기'))];
    }
    /* end */
    const list = steps.filter(x => x.id).map(x => ({ x, d: item(x.id) }));
    const left = list.filter(({ d }) => d && d.done < d.target);
    return [h('div', { class: 'ses-h' }, h('h2', null, left.length ? '거의 다 왔어요' : '오늘 연습 끝! 🎉')),
      left.length ? h('p', { class: 'ses-lead' }, `아직 남은 단계: ${left.map(({ d }) => d.name).join(', ')}. 눌러서 돌아가도 되고, 오늘은 여기까지 해도 괜찮아요.`) : h('p', { class: 'ses-lead' }, '수고했어요. 연습 시간을 저장하고 목 상태를 적어 두면 내일 루틴이 알맞게 정해져요.'),
      h('ul', { class: 'ses-list' }, list.map(({ x, d }) => h('li', null, h('button', { class: 'link', onclick: () => go(steps.indexOf(x)) }, d ? `${d.name} ${Math.min(d.done, d.target)}/${d.target}` : '')))),
      lsGet(LS_TIMER, null) ? h('button', { class: 'btn ink wide ses-big', onclick: () => { closeSheet(s, true); stopTimer(); } }, icon('check', 18), '연습 시간 저장하고 목 상태 적기') : h('button', { class: 'btn ink wide ses-big', onclick: () => closeSheet(s, true) }, '닫기')];
  }
  function draw() {
    const st = steps[i];
    const dots = h('div', { class: 'ses-dots', role: 'tablist', 'aria-label': '단계' }, steps.map((x, k) => h('button', {
      class: 'ses-dot' + (k === i ? ' cur' : '') + (doneOf(x) ? ' ok' : ''), 'aria-label': x.k === 'intro' ? '처음' : x.k === 'end' ? '끝' : (item(x.id) || {}).name || '', 'aria-current': k === i ? 'step' : null, onclick: () => go(k)
    })));
    body.replaceChildren(dots, h('div', { class: 'ses-card' }, content(st)));
    prevBtn.disabled = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    nextBtn.replaceChildren(i === 0 ? '시작하기' : doneOf(st) ? '다음 단계 →' : '건너뛰고 다음 →');
    nextBtn.className = 'btn ' + (i === 0 || doneOf(st) ? 'ink' : 'soft');
  }
  draw();
  s = openSheet({ title: '오늘 연습 따라 하기', body, full: true, foot: [prevBtn, nextBtn], onClose: () => softRender() });
}
/* ④ 오늘의 기록 → where each line lives in the app */
const REC_FIELDS = [
  ['날짜 / 연습 시간', '맨 위 ‘연습 시작·끝’'],
  ['오늘 집중할 것', '오늘의 목표 (노래할 때 기억할 것에서 하나)'],
  ['뒤집힌 지점 (가사/단어)', '아쉬웠던 점 · 주제 ‘뒤집힘’'],
  ['조인 지점 (가사/단어)', '아쉬웠던 점 · 주제 ‘조임’'],
  ['찾은 모음 / 찾은 자음', '발음 찾기'],
  ['끝난 후 목 상태 (1~10)', '돌아보기 · 끝난 후 목 상태'],
  ['좋았던 느낌 한 줄', '잘 된 점'],
  ['녹음 듣고 느낀 점', '받은 피드백 · 누가? ‘녹음 듣고’']
];
function ensureTags(list) {
  let ch = false;
  list.forEach(t => { if (!S.settings.tags.includes(t) && S.settings.tags.length < MAX_TAGS) { S.settings.tags.push(t); ch = true; } });
  if (ch) touchSettings();
}
/* take an item out of today's record the way the item editor does: unused → gone, used → its reps stay and count as finished */
function dropToday(id) {
  const te = S.days[todayStr()], td = te && te.drills && te.drills[id];
  if (!td) return;
  if (!(td.done > 0)) delete te.drills[id]; else td.target = Math.min(td.done, td.target);
  touch(todayStr());
}
/* the user's own 히싱 / 개호흡: the one the routine adopted before, the default id, or one named like it */
function findOwn(key, rx) {
  const ds = S.settings.drills, r = S.settings.routine;
  for (const id of [r && r[key], key === 'hiss' ? 'dr_hiss' : 'dr_pant']) { const d = id && ds.find(x => x.id === id); if (d) return d; }
  return ds.find(d => !PR.BY_ID[d.id] && rx.test(d.name));
}
function openRoutineInsert() {
  if (routineOn()) { openGuide(); return; }
  const hiss = findOwn('hiss', /히싱|hiss/i), pant0 = findOwn('pant', /개호흡|pant/i), pant = pant0 !== hiss ? pant0 : null;
  const opts = { hiss5: true, pant2: true, dropOverlap: false, memo: true };
  const oldMemo = [hiss && hiss.memo && hiss.memo !== PR.HISS_MEMO ? `${hiss.name}: ${hiss.memo}` : '', pant && pant.memo && pant.memo !== PR.PANT_MEMO ? `${pant.name}: ${pant.memo}` : ''].filter(Boolean);
  const overlap = S.settings.drills.filter(d => d.id === 'dr_scale');
  const newN = PR.ITEMS.length + (hiss ? 0 : 1) + (pant ? 0 : 1);
  let s = null;
  const body = h('div', { class: 'rt-insert-sheet' },
    h('p', { class: 'lead' }, `Singing for the Stars(세스 릭스)의 연습으로 짠 노래 전 루틴(약 ${RT_MIN}분)을 ‘기초 연습’에 단계별로 넣어요.`),
    h('ul', { class: 'rt-bul' },
      h('li', null, `① 준비부터 ⑤ 노래에 적용까지 — 새 항목 ${newN}개. 책의 스케일 26개는 건반에서 자동으로 오르내려요.`),
      h('li', null, hiss || pant ? `지금 있는 ${[hiss && `‘${hiss.name}’`, pant && `‘${pant.name}’`].filter(Boolean).join('·')} 항목은 그대로 ② 호흡에 들어가요. 최고 기록도 이어져요.` : '‘히싱’·‘개호흡’ 항목도 새로 만들어요.'),
      h('li', null, '피드백 주제에 ‘뒤집힘’·‘조임’을 더해요.'),
      h('li', null, '‘참 잘했어요’ 도장은 루틴을 모두 해야 찍혀요. 끝난 후 목 상태가 5점 이하인 다음 날은 ①~③단계만 하면 돼요.'),
      h('li', null, '지금까지 한 연습과 지난 기록은 바뀌지 않아요. 편집에서 이름·횟수를 바꾸거나 빼도 돼요.')),
    hiss && hiss.target !== 5 ? ToggleRow('히싱 목표를 5회로', true, v => { opts.hiss5 = v; }, `지금 ${hiss.target}회 · 강의: ×5`) : null,
    pant && pant.target !== 2 ? ToggleRow('개호흡 목표를 2회로', true, v => { opts.pant2 = v; }, `지금 ${pant.target}회 · 강의: 20초×2`) : null,
    oldMemo.length ? ToggleRow('방법 메모를 강의 내용으로', true, v => { opts.memo = v; }, `지금: ${oldMemo.join(' / ')}`) : null,
    overlap.length ? ToggleRow(`겹치는 ${overlap.map(d => `‘${d.name}’`).join('·')} 빼기`, false, v => { opts.dropOverlap = v; }, '루틴의 립트릴·스케일 연습과 겹쳐요. 빼도 지난 기록은 남아요.') : null);
  const ok = h('button', { class: 'btn ink', onclick: () => {
    closeSheet(s, true);
    const undo = insertRoutine(opts);
    goSection('sec-drills');
    render({ focus: 'grp-r1' });
    toast('노래 전 루틴을 넣었어요. ① 준비부터 시작해요', { action: '되돌리기', onAction: undo });
  } }, '넣기');
  s = openSheet({ title: '노래 전 루틴 넣기', body, foot: [ok] });
}
/* returns an undo function */
function insertRoutine(opts = {}) {
  const today = todayStr(), te = S.days[today];
  const before = { drills: clone(S.settings.drills), tags: S.settings.tags.slice(), routine: clone(S.settings.routine), snap: te ? clone(te.drills) : null };
  const ds = S.settings.drills, had = new Set(ds.map(d => d.id));
  let hiss = findOwn('hiss', /히싱|hiss/i), pant = findOwn('pant', /개호흡|pant/i);
  if (pant && pant === hiss) pant = null;
  const mk = (id, name, target) => ({ id: ds.some(d => d.id === id) ? uid('dr') : id, name, target, timed: true, memo: '' });
  if (!hiss) hiss = mk('dr_hiss', '히싱', 5);
  if (!pant) pant = mk('dr_pant', '개호흡', 2);
  hiss.timed = true; pant.timed = true;
  if (!hiss.memo || opts.memo) hiss.memo = PR.HISS_MEMO;
  if (!pant.memo || opts.memo) pant.memo = PR.PANT_MEMO;
  if (opts.hiss5 !== false && hiss.target !== 5) { hiss.target = 5; applyTargetToday(hiss.id, 5); }
  if (opts.pant2 !== false && pant.target !== 2) { pant.target = 2; applyTargetToday(pant.id, 2); }
  const added = PR.ITEMS.filter(p => !ds.some(d => d.id === p.id)).map(p => ({ id: p.id, name: p.name, target: p.target, timed: false, memo: p.memo }));
  const rt = PR.ORDER.map(k => (k === '@hiss' ? hiss : k === '@pant' ? pant : ds.find(d => d.id === k) || added.find(d => d.id === k)));
  let others = ds.filter(d => !rt.includes(d));
  if (opts.dropOverlap) { others.filter(d => d.id === 'dr_scale').forEach(d => dropToday(d.id)); others = others.filter(d => d.id !== 'dr_scale'); }
  S.settings.drills = rt.concat(others);
  const old = S.settings.routine && S.settings.routine.start;
  const usedLately = !!old && Object.keys(S.days).some(d => d >= addDays(today, -14) && Object.keys(S.days[d].drills || {}).some(id => PR.BY_ID[id] && S.days[d].drills[id].done > 0));
  S.settings.routine = { start: usedLately ? old : today, hiss: hiss.id, pant: pant.id };
  ensureTags([TAG_FLIP, TAG_TIGHT]);
  /* today's record gets the new items too (as the item editor does), so a half-done routine never shows as finished */
  const t2 = S.days[today];
  if (t2 && t2.drills && Object.keys(t2.drills).length) {
    S.settings.drills.forEach(t => {
      const x = t2.drills[t.id];
      if (!x) t2.drills[t.id] = { name: t.name, target: dayTarget(t, today), done: 0, times: [] };
      else if (!had.has(t.id)) x.target = dayTarget(t, today); /* removed earlier today: its count was cut to the reps done */
    });
    touch(today);
  }
  const mid = S.days[today] && S.days[today].drills ? clone(S.days[today].drills) : {};
  touchSettings(); S.openGroups.clear(); render();
  return () => {
    S.settings.drills = before.drills; S.settings.tags = before.tags; S.settings.routine = before.routine;
    const t3 = S.days[today];
    /* only what the insert did to today's record is undone: reps checked since then stay */
    if (t3 && t3.drills) {
      const snap = before.snap || {}, cur = t3.drills;
      for (const id of Object.keys(cur)) {
        const x = cur[id], o = snap[id];
        if (o) { if (mid[id] && x.target === mid[id].target) x.target = o.target; } /* its count as it was, unless changed since */
        else if (!before.drills.some(d => d.id === id)) { if (!(x.done > 0)) delete cur[id]; else x.target = Math.min(x.done, x.target); } /* added by the insert */
      }
      for (const id in snap) if (!cur[id]) cur[id] = clone(snap[id]); /* taken out by the insert */
      touch(today);
    }
    touchSettings(); S.openGroups.clear(); render();
    toast('노래 전 루틴 넣기를 되돌렸어요');
  };
}
/* the lecture's routine (rt_*) was replaced by the book's: swap its items once. 히싱·개호흡 keep their names, counts,
   memos, records and 히싱 주차; today's unused old items go, ones already done stay counted as finished */
function migrateRoutine() {
  const ds = S.settings.drills;
  const OLD = {
    rs_lip: [['립롤', '입술 떨기 (립롤)'], ['“어” 입술 떨기로 오르내리기 · 1번 → 3번', '“어~” 하며 입술 부르르 · 1번 → 3번']],
    rs_trill: [['혀 트릴', '혀 굴리기 (트릴)'], ['“어” 혀 떨기로 오르내리기 · 2번 → 4번', '“드르르” 혀 떨며 “어~” · 2번 → 4번']],
    rs_book: [['책 진도 연습', '오늘의 단계 연습'], ['지금 진도의 연습을 오르내리기 ×3', '앱이 골라 준 연습 1개를 피아노 따라 오르내리기 ×3', '앱이 골라 준 연습 하나를 피아노 따라 3번']],
    rs_song: [[], ['막히는 음 한 곳에 27~30번을 하나씩', '노래에서 막히는 음 한 곳에 4가지 방법을 하나씩']]
  };
  let renamed = false;
  ds.forEach(d => {
    const o = OLD[d.id], n = PR.BY_ID[d.id];
    if (!o) return;
    if (o[0].includes(d.name)) { d.name = n.name; renamed = true; }
    if (o[1].includes(d.memo)) { d.memo = n.memo; renamed = true; }
  });
  if (renamed) touchSettings();
  if (!ds.some(d => PR.LEGACY_IDS.includes(d.id))) return;
  const start = S.settings.routine && S.settings.routine.start;
  ds.forEach(d => { if (PR.LEGACY_IDS.includes(d.id)) dropToday(d.id); });
  S.settings.drills = ds.filter(d => !PR.LEGACY_IDS.includes(d.id));
  insertRoutine({ hiss5: false, pant2: false, memo: false });
  if (start && S.settings.routine) { S.settings.routine.start = start; touchSettings(); }
  setTimeout(() => toast('노래 전 루틴을 Singing for the Stars 책으로 바꿨어요. 히싱·개호흡은 그대로예요', { action: '보기', onAction: openGuide }), 700);
}
function removeRoutine(onDone) {
  const items = S.settings.drills.filter(d => PR.BY_ID[d.id]);
  confirmSheet({ title: '노래 전 루틴을 뺄까요?', text: `루틴 항목 ${items.length}개를 기초 연습에서 빼요. 히싱·개호흡은 남고, 지난 기록은 그대로예요.`, ok: '빼기', danger: true, onOk: () => {
    const today = todayStr(), te = S.days[today];
    const before = { drills: clone(S.settings.drills), snap: te ? clone(te.drills) : null };
    items.forEach(d => dropToday(d.id));
    S.settings.drills = S.settings.drills.filter(d => !PR.BY_ID[d.id]);
    touchSettings(); S.openGroups.clear(); render();
    if (onDone) onDone();
    toast('노래 전 루틴을 뺐어요', { action: '되돌리기', onAction: () => {
      S.settings.drills = before.drills;
      const t3 = S.days[today];
      if (t3 && before.snap) { t3.drills = before.snap; touch(today); }
      touchSettings(); render(); if (onDone) onDone();
    } });
  } });
}

/* ================= calendar ================= */
function CalendarView() {
  const body = h('div', { class: 'cal-body' });
  const search = h('div', { class: 'search' }, icon('search', 20),
    h('input', { class: 'input', type: 'search', placeholder: '노래, 피드백, 메모에서 찾기', value: S.cal.q, 'data-fk': 'cal-q', enterkeyhint: 'search', 'aria-label': '기록 검색', oninput: ev => { S.cal.q = ev.target.value; drawCalBody(body); } }));
  drawCalBody(body);
  return h('div', { class: 'v-cal' }, Banner(), h('div', { class: 'view-head' }, icon('calendar', 26), h('h1', { class: 'view-title' }, '연습 달력')), search, body);
}
function drawCalBody(body) {
  const q = S.cal.q.trim();
  if (q) { body.replaceChildren(SearchResults(q)); return; }
  const stats = MonthStats(`${S.cal.y}-${pad(S.cal.m + 1)}-`);
  body.replaceChildren(...[MonthPanel(), DayPreview(S.cal.sel), stats ? h('div', { class: 'page' }, stats) : null, MonthLink(), WeeksStrip()].filter(Boolean));
}
/* after picking a day, make sure its preview is on screen */
function revealPreview(start) {
  const pv = $('.cal-body .pv-head');
  if (!pv) return;
  const r = pv.getBoundingClientRect(), vh = window.innerHeight;
  if (start || r.top < 60 || r.bottom > vh - 150) window.scrollTo({ top: r.top + window.scrollY - 70, behavior: smooth() });
}
function moveMonth(delta) {
  let { y, m } = S.cal;
  m += delta;
  if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
  S.cal.y = y; S.cal.m = m;
  const prefix = `${y}-${pad(m + 1)}-`;
  const today = todayStr();
  if (today.startsWith(prefix)) S.cal.sel = today;
  else { const ds = entryDates().filter(d => d.startsWith(prefix)); S.cal.sel = ds.length ? ds[ds.length - 1] : `${prefix}01`; }
  render();
}
function MonthPanel() {
  const { y, m } = S.cal;
  const now = new Date();
  const isCur = y === now.getFullYear() && m === now.getMonth();
  const startDow = new Date(y, m, 1).getDay(), daysIn = new Date(y, m + 1, 0).getDate();
  const today = todayStr(), prefix = `${y}-${pad(m + 1)}-`;
  const ds = entryDates().filter(d => d.startsWith(prefix));
  const mins = ds.reduce((a, d) => a + (S.days[d].minutes || 0), 0);
  const stamps = ds.filter(d => drillsAllDone(d)).length;
  const st = streak();
  const sum = h('p', { class: 'cal-sum' });
  if (ds.length) {
    sum.append(`${isCur ? '이번 달' : `${m + 1}월에`} `, h('b', null, `${ds.length}일`), ' 기록했어요');
    if (mins) sum.append(', 연습 시간은 모두 ', h('b', null, fmtMin(mins)));
    sum.append('.');
    if (stamps) sum.append(' 기초 연습을 다 한 날은 ', h('b', null, `${stamps}일`), '이에요.');
    if (isCur && st >= 2) sum.append(' 지금 ', h('b', null, `연속 ${st}일째`), '예요.');
  } else sum.append(isCur ? '이번 달 첫 기록을 남겨 보세요.' : '이 달에는 기록이 없어요.');
  const grid = h('div', { class: 'cal-grid' });
  WD.forEach((w, i) => grid.append(h('div', { class: 'dow' + (i === 0 ? ' sun' : i === 6 ? ' sat' : '') }, w)));
  for (let i = 0; i < startDow; i++) grid.append(h('div', { class: 'cell out', 'aria-hidden': 'true' }));
  for (let d = 1; d <= daysIn; d++) {
    const key = prefix + pad(d), e = S.days[key], has = hasContent(e), dow = (startDow + d - 1) % 7;
    const cls = ['cell', dow === 0 ? 'sun' : '', dow === 6 ? 'sat' : '', has ? 'has' : '', key === today ? 'today' : '', key === S.cal.sel ? 'sel' : ''].filter(Boolean).join(' ');
    const said = [`${m + 1}월 ${d}일 ${WD[dow]}요일`, key === today ? '오늘' : ''];
    if (has) said.push(e.rating ? `만족도 ${RATE_LABELS[e.rating - 1]}` : '기록 있음', e.bad.concat(e.fb).some(x => !x.resolved) ? '아쉬운 점·피드백 있음' : '', drillsAllDone(key) ? '기초 연습 완료' : '', e.recs.length ? `녹음 ${e.recs.length}개` : '');
    grid.append(h('button', { class: cls, 'data-fk': 'cal-' + key, 'data-r': has && e.rating ? e.rating : null, disabled: key > today, 'aria-pressed': String(key === S.cal.sel), 'aria-label': said.filter(Boolean).join(', '), onclick: () => { S.cal.sel = key; drawCalBody($('.cal-body')); const c = $(`[data-fk="cal-${key}"]`); if (c) c.focus({ preventScroll: true }); revealPreview(); } },
      h('span', { class: 'n' }, d),
      h('span', { class: 'ind' },
        has && (e.bad.length || e.fb.length) ? h('i', { class: 'i-tri' }) : null,
        has && drillsAllDone(key) ? h('i', { class: 'i-stamp' }) : null,
        has && e.recs.length ? h('i', { class: 'i-mic' }) : null)));
  }
  swipe(grid, () => { if (!isCur) moveMonth(1); }, () => moveMonth(-1));
  return h('div', { class: 'page' },
    h('div', { class: 'cal-top' },
      h('button', { class: 'navbtn', 'aria-label': '이전 달', onclick: () => moveMonth(-1) }, icon('left', 24)),
      h('div', { class: 'cal-title' }, `${y}. ${m + 1}`),
      h('button', { class: 'navbtn', 'aria-label': '다음 달', disabled: isCur, onclick: () => moveMonth(1) }, icon('right', 24))),
    sum, grid,
    h('div', { class: 'legend' },
      h('span', null, h('i', { class: 'i-rate' }), '만족도가 높을수록 진하게'),
      h('span', null, h('i', { class: 'i-tri' }), '아쉬운 점, 피드백'),
      h('span', null, h('i', { class: 'i-stamp' }), '기초 연습 완료'),
      h('span', null, h('i', { class: 'i-mic' }), '녹음')),
    !isCur ? h('div', { style: 'text-align:center;padding-bottom:12px' }, h('button', { class: 'link', onclick: () => { const n = new Date(); S.cal.y = n.getFullYear(); S.cal.m = n.getMonth(); S.cal.sel = todayStr(); render(); } }, '이번 달로 돌아가기')) : null);
}
/* what this month looked like: drill completion, songs, recurring issues */
function MonthStats(prefix) {
  const ds = entryDates().filter(d => d.startsWith(prefix));
  if (ds.length < 2) return null;
  const drillDays = new Map();
  const songs = new Map(), tags = new Map();
  let resolved = 0, rated = 0, rsum = 0, an = 0, asum = 0, alow = 0;
  for (const d of ds) {
    const e = S.days[d];
    if (e.after != null) { an++; asum += e.after; if (e.after <= 5) alow++; }
    for (const id in e.drills) { const s = e.drills[id], nm = dayDrillName(id, s); const c = drillDays.get(nm) || { n: 0, full: 0 }; if (s.done > 0) c.n++; if (s.done >= s.target) c.full++; drillDays.set(nm, c); }
    e.songs.forEach(s => songs.set(s.title, (songs.get(s.title) || 0) + 1));
    e.bad.concat(e.fb).forEach(it => { if (it.tag) tags.set(it.tag, (tags.get(it.tag) || 0) + 1); });
    if (e.rating) { rated++; rsum += e.rating; }
  }
  resolved = allItems().filter(x => x.kind !== 'good' && x.it.resolved && (x.it.resolvedOn || x.date).startsWith(prefix)).length;
  const topSongs = Array.from(songs.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const topTags = Array.from(tags.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const lines = [];
  if (drillDays.size) lines.push(pvLine('기초 연습', h('span', null, Array.from(drillDays.entries()).filter(([, c]) => c.n).map(([n, c]) => `${n} ${c.full}일 완료`).join(', ') || '아직 없어요')));
  if (topSongs.length) lines.push(pvLine('많이 부른 곡', h('span', null, topSongs.map(([t, n]) => `${t} ${n}일`).join(', '))));
  if (topTags.length) lines.push(pvLine('자주 나온 주제', h('span', null, topTags.map(([t, n]) => `${t} ${n}번`).join(', '))));
  if (resolved) lines.push(pvLine('해결한 것', h('span', null, `${resolved}개`)));
  if (rated) lines.push(pvLine('평균 만족도', h('span', null, rateDots(Math.round(rsum / rated)), ` ${(rsum / rated).toFixed(1)}`)));
  if (an) lines.push(pvLine('끝난 후 목', h('span', null, `평균 ${(asum / an).toFixed(1)}${alow ? ` · 5점 이하 ${alow}일` : ''}`)));
  if (!lines.length) return null;
  return h('div', { class: 'month-stats' }, h('div', { class: 'lbl', style: 'margin-bottom:8px' }, '이 달 돌아보기'), h('div', { class: 'pv-lines' }, lines));
}
/* the last 20 weeks at a glance — darker means more practice */
function WeeksStrip() {
  if (entryDates().length < 3) return null;
  const today = todayStr();
  const start = addDays(today, -(7 * 19 + parseYmd(today).getDay()));
  const grid = h('div', { class: 'weeks' });
  let d = start, n = 0;
  while (d <= today) {
    const e = S.days[d], has = hasContent(e);
    const lvl = !has ? 0 : e.minutes >= 60 ? 4 : e.minutes >= 30 ? 3 : e.minutes > 0 || drillsAllDone(d) ? 2 : 1;
    const dd = d;
    grid.append(h('button', { class: 'wk' + (dd === S.cal.sel ? ' sel' : ''), 'data-l': lvl, 'aria-label': `${fmtMD(dd)}${has ? (e.minutes ? `, 연습 ${fmtMin(e.minutes)}` : ', 기록 있음') : ''}`, onclick: () => { const p = parseYmd(dd); S.cal.y = p.getFullYear(); S.cal.m = p.getMonth(); S.cal.sel = dd; render(); revealPreview(true); } }));
    if (has) n++;
    d = addDays(d, 1);
  }
  const fold = h('details', { class: 'weeks-fold', open: S.weeksOpen },
    h('summary', null, '20주 보기', h('small', null, `${n}일 노래했어요`)),
    grid,
    h('div', { class: 'legend' }, h('span', null, '적게'), [1, 2, 3, 4].map(l => h('i', { class: 'wk', 'data-l': l })), h('span', null, '많이 (연습 시간 기준)')));
  fold.addEventListener('toggle', () => { S.weeksOpen = fold.open; });
  return h('div', { class: 'page weeks-page' }, fold);
}
function pvLine(label, content) { return h('div', { class: 'pv-line' }, h('span', null, label), content); }
function DayPreview(date) {
  if (!date) return null;
  const e = S.days[date];
  const has = hasContent(e);
  const box = h('div', { class: 'page' },
    h('div', { class: 'pv-head' },
      h('div', null, h('div', { class: 'pv-date' }, fmtMD(date)), h('div', { class: 'hint wd' + dowClass(date) }, WD[parseYmd(date).getDay()] + '요일')),
      h('span', { class: 'sp' }),
      date <= todayStr() ? h('button', { class: 'btn ink sm', onclick: () => goDate(date) }, has ? '이 날 펼쳐 보기' : '이 날 기록 쓰기') : null));
  if (!has) { box.append(h('p', { class: 'hint', style: 'padding-bottom:16px' }, '이 날은 기록이 없어요.')); return box; }
  const meta = [];
  if (e.rating) meta.push(h('span', null, rateDots(e.rating), ' ', RATE_LABELS[e.rating - 1]));
  if (e.cond) meta.push(h('span', null, `목 상태 ${COND_LABELS[e.cond - 1]}`));
  if (e.after != null) meta.push(h('span', { class: e.after <= 5 ? 'low' : '' }, `끝난 후 목 ${e.after}/10`));
  if (e.minutes) meta.push(h('span', null, `연습 ${fmtMin(e.minutes)}`));
  if (drillsAllDone(date)) meta.push(h('span', { class: 'mini-stamp' }, '참 잘했어요'));
  const drills = Object.keys(e.drills || {}).length ? drillList(date) : []; /* today's names (립트릴 …), also for days saved under the old ones */
  const lines = h('div', { class: 'pv-lines' },
    meta.length ? h('div', { class: 'pv-meta' }, meta) : null,
    e.stop ? pvLine('멈춤', h('span', null, '목이 긁히거나 따끔해서 그날은 끝')) : routineOn() && restDay(date) ? pvLine('멈춤', h('span', null, `전날 끝난 후 목 상태 ${restInfo(date)}점 → ①~③단계만`)) : null,
    e.goal.trim() ? pvLine('목표', h('span', { class: 'pre' }, e.goal.trim())) : null,
    e.pron ? pvLine('발음 찾기', h('span', null, pronText(e.pron))) : null,
    drills.length && drills.some(d => d.done > 0) ? pvLine('기초 연습', h('span', null, drills.map(d => `${d.name} ${Math.min(d.done, d.target)}/${d.target}`).join(', '))) : null,
    e.songs.length ? pvLine('노래', h('span', null, e.songs.map(s => s.title + (s.tone ? ` (${s.tone})` : '')).join(', '))) : null,
    e.high != null ? pvLine('최고음', h('span', null, `${noteName(e.high)} (${noteSci(e.high)})`)) : null,
    ['good', 'bad', 'fb'].map(k => e[k].length ? pvLine(KIND[k].label, h('ul', null, e[k].map(it => h('li', { class: it.resolved ? 'resolved' : '' }, it.pinned ? h('span', { class: 'hl' }, it.text) : it.text)))) : null),
    e.memo.trim() ? pvLine('메모', h('span', { class: 'pre' }, e.memo.trim())) : null,
    e.next.trim() ? pvLine('다음에 할 것', h('span', { class: 'pre' }, e.next.trim())) : null);
  box.append(lines);
  if (e.recs.length) box.append(h('div', { class: 'recs', style: 'padding-bottom:6px' }, e.recs.map(r => RecRow(r, date))));
  return box;
}
/* the month's diary lives in 기록 → 일기; the calendar only points there */
function MonthLink() {
  const prefix = `${S.cal.y}-${pad(S.cal.m + 1)}-`;
  if (!entryDates().some(d => d.startsWith(prefix))) return null;
  return h('div', { class: 'page month-link' }, h('button', { class: 'link', 'data-fk': 'month-all', onclick: () => { S.lib.seg = 'journal'; go('songs'); } }, '이 달 일기 모두 보기 → 기록'));
}
function MonthList() {
  const prefix = `${S.cal.y}-${pad(S.cal.m + 1)}-`;
  const ds = entryDates().filter(d => d.startsWith(prefix)).reverse();
  if (!ds.length) return null;
  return h('div', { class: 'page' },
    h('div', { class: 'sec-h', style: 'margin:16px 0 4px' }, h('h2', null, `${S.cal.m + 1}월 기록 모아보기`), h('span', { class: 'sec-note' }, `${ds.length}일`)),
    ds.map(EntryCard));
}
function EntryCard(d) {
  const e = S.days[d], dt = parseYmd(d);
  const all = e.bad.concat(e.fb), open = all.filter(x => !x.resolved);
  const issues = all.length;
  const first = open[0] || all[0];
  return h('button', { class: 'ecard', 'data-fk': 'entry-' + d, onclick: () => goDate(d) },
    h('div', { class: 'ec-d' + dowClass(d) }, h('b', null, `${dt.getDate()}일`), h('span', null, WD[dt.getDay()] + '요일')),
    h('div', { class: 'ec-b' },
      h('div', { class: 'ec-top' },
        e.rating ? rateDots(e.rating) : null,
        drillsAllDone(d) ? h('span', { class: 'mini-stamp' }, '참 잘했어요') : null,
        e.minutes ? h('span', null, fmtMin(e.minutes)) : null,
        e.recs.length ? h('span', null, `녹음 ${e.recs.length}`) : null),
      e.goal.trim() ? h('div', { class: 'clip ec-goal' }, e.goal.trim()) : null,
      e.songs.length ? h('div', { class: 'clip' }, '♪ ' + e.songs.map(s => s.title).join(', ')) : null,
      first ? h('div', { class: 'clip ec-bad' + (first.resolved ? ' resolved' : '') }, first.text + (issues > 1 ? ` 외 ${issues - 1}개` : '')) : null,
      !e.goal.trim() && !e.songs.length && !first && e.memo.trim() ? h('div', { class: 'clip' }, e.memo.trim()) : null));
}
/* search that ignores spacing: '좋은날' finds '좋은 날', '사건의지평선' finds '사건의 지평선' */
function searchRx(q) {
  const chars = Array.from(String(q || '').replace(/\s+/g, ''));
  if (!chars.length) return null;
  return new RegExp(chars.map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*'), 'i');
}
function snippet(t, q) {
  const rx = searchRx(q), m = rx && rx.exec(t);
  const i = m ? m.index : 0, len = m ? m[0].length : 0;
  const s = Math.max(0, i - 18), end = i + len + 40;
  return (s > 0 ? '…' : '') + t.slice(s, end) + (end < t.length ? '…' : '');
}
function highlight(text, q) {
  const span = h('span');
  const rx = searchRx(q);
  if (!rx) { span.append(text); return span; }
  const g = new RegExp(rx.source, 'gi');
  let i = 0, m;
  while ((m = g.exec(text)) && m[0].length) { span.append(text.slice(i, m.index), h('mark', null, m[0])); i = m.index + m[0].length; }
  span.append(text.slice(i));
  return span;
}
function SearchResults(q) {
  const rx = searchRx(q);
  const hits = [];
  for (const d of entryDates().reverse()) {
    const e = S.days[d];
    const fields = [['목표', e.goal], ['메모', e.memo], ['다음에 할 것', e.next],
      ...e.songs.map(s => [`♪ ${s.title}`, [s.title, s.artist, s.tone, s.note].filter(Boolean).join(', ')]),
      ...e.good.map(i => ['잘 된 점', i.text]), ...e.bad.map(i => ['아쉬웠던 점', i.text]), ...e.fb.map(i => ['받은 피드백', i.text]),
      ...e.recs.map(r => ['녹음', r.title || '']),
      ['발음 찾기', pronText(e.pron)], ['멈춤', e.stop ? '목이 긁히거나 따끔해서 그날은 끝' : ''],
      ...e.recs.flatMap(r => (r.marks || []).filter(m => m.text).map(m => ['구간 메모', `${r.title || '녹음'} ${fmtT(m.t)} ${m.text}`])),
      ...e.bad.concat(e.fb, e.good).filter(i => i.tag && rx && rx.test(i.tag)).map(i => ['주제', `${i.tag}: ${i.text}`])];
    const found = rx ? fields.filter(([, t]) => t && rx.test(t)) : [];
    if (found.length) hits.push({ d, found });
  }
  return h('div', { class: 'page' },
    h('div', { class: 'sec-h', style: 'margin:16px 0 4px' }, h('h2', null, '찾은 기록'), h('span', { class: 'sec-note' }, `${hits.length}일`)),
    hits.length ? hits.map(({ d, found }) => h('button', { class: 'hit', onclick: () => goDate(d) },
      h('div', { class: 'hit-d' }, fmtMDW(d)),
      found.slice(0, 3).map(([label, t]) => h('div', { class: 'hit-l' }, h('span', { class: 'hit-k clip' }, label), highlight(snippet(t, q), q)))))
      : h('p', { class: 'empty' }, '찾는 내용이 없어요. 다른 낱말로 찾아보세요.'));
}

/* ================= feedback ================= */
function FeedbackView() {
  const F = S.fb;
  const all = allItems();
  const fix = all.filter(x => x.kind !== 'good');
  const openN = fix.filter(x => !x.it.resolved).length, doneN = fix.length - openN;
  const head = h('div', { class: 'view-head' }, mark('fb'), h('h1', { class: 'view-title' }, '피드백'), h('span', { class: 'sp' }), h('button', { class: 'btn ink sm', onclick: openAddFeedback }, icon('plus', 18), '추가'));
  if (!all.length) return h('div', { class: 'v-fb' }, Banner(), head, h('div', { class: 'page' }, h('div', { class: 'empty' }, DiaryArt('voice'), h('span', { class: 'hand' }, '한마디가 다음 연습의 힌트가 돼요'), '레슨에서 들은 말이나 녹음을 듣고 느낀 점을 남겨 보세요. 날짜별로 모아 볼 수 있어요.', h('div', null, h('button', { class: 'btn blue mt', onclick: openAddFeedback }, icon('plus', 18), '첫 피드백 적기')))));
  const counts = new Map();
  fix.filter(x => F.status === 'all' || (F.status === 'open' ? !x.it.resolved : x.it.resolved)).forEach(x => { if (x.it.tag) counts.set(x.it.tag, (counts.get(x.it.tag) || 0) + 1); });
  const top = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = top.length ? top[0][1] : 1;
  const list = all.filter(x => F.kinds.includes(x.kind)
    && (F.status === 'all' || (F.status === 'open' ? (x.kind === 'good' || !x.it.resolved) : (x.kind !== 'good' && x.it.resolved)))
    && (!F.tag || x.it.tag === F.tag) && (!F.pinned || x.it.pinned));
  const page = h('div', { class: 'page' },
    h('div', { class: 'seg', role: 'group', 'aria-label': '해결 여부' },
      segBtn(`해결 전 ${openN}`, F.status === 'open', () => { F.status = 'open'; render(); }),
      segBtn(`해결함 ${doneN}`, F.status === 'done', () => { F.status = 'done'; render(); }),
      segBtn('전체', F.status === 'all', () => { F.status = 'all'; render(); })),
    h('div', { class: 'chips mt' },
      ['bad', 'fb', 'good'].map(k => h('button', { class: 'chip', 'aria-pressed': String(F.kinds.includes(k)), onclick: () => { const on = F.kinds.includes(k); if (on && F.kinds.length === 1) return; F.kinds = on ? F.kinds.filter(x => x !== k) : F.kinds.concat(k); render(); } }, F.kinds.includes(k) ? icon('check', 14) : null, KIND[k].label)),
      h('button', { class: 'chip', 'aria-pressed': String(F.pinned), onclick: () => { F.pinned = !F.pinned; render(); } }, F.pinned ? icon('check', 14) : null, icon('pin', 15), '고정한 것')),
    top.length ? h('div', { class: 'sec', style: 'padding-bottom:6px' },
      h('div', { class: 'sec-h' }, h('h2', null, '자주 나온 주제'), h('span', { class: 'sec-note' }, '아쉬운 점과 피드백 기준'), h('span', { class: 'sp' }), F.tag ? h('button', { class: 'link', onclick: () => { F.tag = null; render(); } }, '주제 풀기') : null),
      h('div', { class: 'tagbars' }, top.map(([tag, n]) => h('button', { class: 'tagbar', 'aria-pressed': String(F.tag === tag), onclick: () => { F.tag = F.tag === tag ? null : tag; render(); } },
        h('span', { class: 'tb-l' }, tag), h('span', { class: 'tb-t' }, h('span', { class: 'tb-f', style: `display:block;width:${Math.max(6, (n / max) * 100)}%` })), h('span', { class: 'tb-n' }, n))))) : null);
  const listBox = h('div', { class: 'sec' });
  if (!list.length) listBox.append(h('div', { class: 'empty' }, '고른 조건에 맞는 기록이 없어요.', h('br'), h('button', { class: 'link', onclick: () => { Object.assign(S.fb, { status: 'all', kinds: ['bad', 'fb', 'good'], tag: null, pinned: false }); render(); } }, '조건 모두 풀기')));
  else {
    let lastDate = '';
    /* the same open point written down on several days is one card: "n번 · 최근 M/D" */
    const gk = x => x.kind === 'good' || x.it.resolved ? null : x.kind + '|' + x.it.text.replace(/\s+/g, ' ').trim().toLowerCase();
    const groups = new Map();
    list.forEach(x => { const k = gk(x); if (k) groups.set(k, (groups.get(k) || []).concat(x)); });
    list.forEach(x => {
      const k = gk(x), grp = k && groups.get(k);
      if (grp && grp.length > 1 && grp[0] !== x) return;
      if (x.date !== lastDate) { lastDate = x.date; listBox.append(h('div', { class: 'group-h' }, h('button', { onclick: () => goDate(x.date) }, fmtMD(x.date)), h('span', { class: 'hint wd' + dowClass(x.date) }, WD[parseYmd(x.date).getDay()] + '요일'))); }
      listBox.append(FbItem(x, grp && grp.length > 1 ? grp : null));
    });
  }
  page.append(listBox);
  return h('div', { class: 'v-fb' }, Banner(), head, page);
}
function FbItem({ date, kind, it }, group) {
  const all = group || [{ date, kind, it }];
  const pinned = all.every(x => x.it.pinned);
  return h('div', { class: `fbi k-${kind}` + (it.resolved ? ' resolved' : '') },
    h('span', { class: 'fbi-bar' }),
    h('div', { style: 'min-width:0' },
      h('button', { class: 'fbi-text', 'data-fk': 'fbi-' + it.id, onclick: () => openItem(date, kind, it.id) }, all.some(x => x.it.pinned) ? h('span', { class: 'hl' }, it.text) : it.text),
      h('div', { class: 'fbi-meta' }, h('span', null, KIND[kind].label), group ? h('span', { class: 'fbi-n' }, `${all.length}번 · 최근 ${fmtMD(date)}`) : null, it.tag ? h('span', { class: 'tag' }, it.tag) : null, kind === 'fb' && it.from ? h('span', null, it.from) : null, it.resolved && it.resolvedOn ? h('span', { class: 'ok-mark' }, `${fmtMD(it.resolvedOn)} 해결`) : null),
      h('div', { class: 'fbi-acts' },
        h('button', { class: 'mini pin', 'data-fk': `fb-pin-${it.id}`, 'aria-pressed': String(pinned), onclick: () => { all.forEach(x => mutItem(x.date, x.kind, x.it.id, c => { c.pinned = !pinned; })); render(); } }, icon('pin', 15), pinned ? '고정됨' : '고정'),
        kind !== 'good' ? h('button', { class: 'mini ok', 'data-fk': `fb-ok-${it.id}`, 'aria-pressed': String(!!it.resolved), onclick: () => {
          const wasOpen = !it.resolved, prev = all.map(x => ({ x, on: !!x.it.resolved, on2: x.it.resolvedOn }));
          all.forEach(x => mutItem(x.date, x.kind, x.it.id, c => { c.resolved = wasOpen; if (wasOpen) c.resolvedOn = todayStr(); else delete c.resolvedOn; }));
          render();
          if (wasOpen) toast('해결한 것으로 옮겼어요', { action: '되돌리기', onAction: () => { prev.forEach(({ x, on, on2 }) => mutItem(x.date, x.kind, x.it.id, c => { c.resolved = on; if (on2) c.resolvedOn = on2; else delete c.resolvedOn; })); render(); } });
        } }, icon('check', 15), it.resolved ? '해결함' : (group ? `${all.length}개 모두 해결했어요` : '해결했어요')) : null)));
}
function openAddFeedback() {
  let kind = 'fb', tag = null, from = '선생님';
  const kindSeg = h('div', { class: 'seg' });
  const tagChips = h('div', { class: 'chips' }), fromChips = h('div', { class: 'chips' });
  const fromField = field('누가 말해 줬나요?', fromChips);
  const ta = autoTA({ class: 'input', placeholder: KIND.fb.ph, 'data-autofocus': '', 'aria-label': '내용' }, 70);
  const dateInp = h('input', { class: 'input', type: 'date', max: todayStr(), value: todayStr(), 'aria-label': '날짜' });
  let saved = false;
  const draw = () => {
    kindSeg.replaceChildren(...['bad', 'fb', 'good'].map(k => segBtn(KIND[k].label, kind === k, () => { kind = k; ta.placeholder = KIND[k].ph; draw(); })));
    tagChips.replaceChildren(...S.settings.tags.map(t => h('button', { class: 'chip sm', 'aria-pressed': String(tag === t), onclick: () => { tag = tag === t ? null : t; draw(); } }, t)));
    fromChips.replaceChildren(...FROM.map(f => h('button', { class: 'chip sm', 'aria-pressed': String(from === f), onclick: () => { from = f; draw(); } }, f)));
    fromField.hidden = kind !== 'fb';
  };
  draw();
  let s = null;
  const save = h('button', { class: 'btn ink', onclick: () => {
    const text = ta.value.trim();
    if (!text) { toast('내용을 적어 주세요'); return; }
    let d = dateInp.value;
    if (!isDateKey(d) || d > todayStr()) d = todayStr();
    const e = ensureDay(d);
    const it = { id: uid('i'), text, tag, pinned: false, resolved: false, at: Date.now() };
    if (kind === 'fb') it.from = from;
    e[kind].push(it);
    saved = true;
    const F = S.fb;
    if (!F.kinds.includes(kind)) F.kinds = F.kinds.concat(kind);
    if (F.status === 'done') F.status = 'open';
    if (F.tag && F.tag !== tag) F.tag = null;
    F.pinned = false;
    touch(d); closeSheet(s, true); render();
    toast(`${fmtMD(d)} 기록에 넣었어요`);
  } }, '추가');
  s = openSheet({ title: '피드백 추가', body: h('div', null, h('div', { class: 'field' }, kindSeg), field('내용', ta), field('주제', tagChips), fromField, field('날짜', dateInp)), foot: [save],
    beforeClose: () => saved || guardUnsaved(() => !!ta.value.trim(), () => { saved = true; closeSheet(s, true); }) });
}

/* ================= songs ================= */
function SongsView() {
  const seg = S.lib.seg;
  let content;
  if (seg === 'songs') content = SongListPanel();
  else if (seg === 'recs') content = AllRecsPanel();
  else if (seg === 'journal') content = JournalPanel();
  else content = RangePanel();
  const pickSeg = v => { if (S.lib.seg === v) return; S.lib.seg = v; render({ top: true, focus: 'seg-' + v }); };
  return h('div', { class: 'v-songs' }, Banner(),
    h('div', { class: 'view-head' }, icon('diary', 26), h('h1', { class: 'view-title' }, '나의 기록')),
    h('div', { class: 'seg', style: 'margin-bottom:12px', role: 'group', 'aria-label': '보기' },
      segBtn('일기', seg === 'journal', () => pickSeg('journal'), 'seg-journal'),
      segBtn('곡별', seg === 'songs', () => pickSeg('songs'), 'seg-songs'),
      segBtn('녹음', seg === 'recs', () => pickSeg('recs'), 'seg-recs'),
      segBtn('음역', seg === 'range', () => pickSeg('range'), 'seg-range')),
    content);
}
function SongListPanel() {
  const all = Array.from(songLib().values()).sort((a, b) => b.last.localeCompare(a.last) || b.dates.length - a.dates.length);
  if (!all.length) return h('div', { class: 'page' }, h('div', { class: 'empty' }, DiaryArt('diary'), h('span', { class: 'hand' }, '내가 부른 노래를 한곳에'), '부른 곡을 적으면 연습한 날과 녹음이 곡마다 모여요.', h('div', null, h('button', { class: 'btn blue mt', onclick: () => goSection('sec-songs') }, icon('music', 18), '오늘 부른 노래 적기'))));
  if (S.lib.status && !all.some(L => L.status === S.lib.status)) S.lib.status = null;
  const used = SONG_STATUS.filter(st => all.some(L => L.status === st));
  const lib = S.lib.status ? all.filter(L => L.status === S.lib.status) : all;
  return h('div', { class: 'page' },
    used.length ? h('div', { class: 'chips scroll', style: 'padding-top:14px;padding-bottom:4px' },
      h('button', { class: 'chip sm', 'aria-pressed': String(!S.lib.status), onclick: () => { S.lib.status = null; render(); } }, `전체 ${all.length}`),
      used.map(st => h('button', { class: 'chip sm', 'aria-pressed': String(S.lib.status === st), onclick: () => { S.lib.status = S.lib.status === st ? null : st; render(); } }, `${st} ${all.filter(L => L.status === st).length}`))) : null,
    lib.map(L => h('button', { class: 'song-card' + (L.cat && L.cat.art ? ' has-art' : ''), 'data-fk': 'song-' + L.key, onclick: () => openSongDetail(L.key) },
      L.cat && L.cat.art ? artThumb(L.cat.art, 48) : null,
      h('span', { class: 'sc-t' }, L.title, L.status ? h('span', { class: 'st-pill', 'data-st': SONG_STATUS.indexOf(L.status) }, L.status) : null, hasLyrics(L.key) ? h('span', { class: 'st-pill ly-pill' }, '가사 노트') : null),
      h('span', { class: 'sc-days' }, L.dates.length, h('small', null, '일 연습')),
      L.artist ? h('span', { class: 'sc-a' }, L.artist) : null,
      h('span', { class: 'sc-s' }, h('span', null, `최근 ${fmtMD(L.last)}`), L.recs.length ? h('span', null, `녹음 ${L.recs.length}개`) : null, L.recs.some(x => x.r.fav) ? h('span', null, '베스트 있음') : null))));
}
function openSongDetail(key) {
  const L = songLib().get(key);
  if (!L) { toast('이 노래의 기록을 찾지 못했어요'); return; }
  const metaOf = () => { let m = S.settings.songs.find(x => x.k === key); if (!m) { m = { k: key, artist: '', memo: '', status: '', cat: null }; S.settings.songs.push(m); } return m; };
  const stChips = h('div', { class: 'chips' });
  const drawSt = () => stChips.replaceChildren(...SONG_STATUS.map(st => h('button', { class: 'chip sm', 'aria-pressed': String(L.status === st), onclick: () => { L.status = L.status === st ? '' : st; const m = metaOf(); m.status = L.status; touchSettings(); drawSt(); } }, st)));
  drawSt();
  const aInp = h('input', { class: 'input', value: L.artist || '', maxlength: 40, placeholder: '가수', 'aria-label': '가수' });
  const memo = autoTA({ class: 'input lined', value: L.memo || '', placeholder: '이 노래를 부를 때 늘 기억할 것  예: 브릿지 전에 숨 크게, 2절 후렴은 힘 빼기', 'aria-label': '곡 메모' }, 94);
  const saveMeta = debounce(() => { const m = metaOf(); m.artist = aInp.value.trim(); m.memo = memo.value; touchSettings(); }, 500);
  aInp.addEventListener('input', saveMeta);
  memo.addEventListener('input', saveMeta);
  const story = h('p', { class: 'story' });
  const recPart = h('div');
  const drawRecs = () => {
    const LL = songLib().get(key);
    if (!LL) return false;
    story.replaceChildren(h('b', null, fmtMD(LL.first)), '에 처음 불렀고, 지금까지 ', h('b', null, `${LL.dates.length}일`), ' 연습했어요.', ...(LL.recs.length ? [' 녹음은 ', h('b', null, `${LL.recs.length}개`), '예요.'] : [' 아직 녹음은 없어요.']));
    const recsSorted = LL.recs.slice().sort((a, b) => a.d.localeCompare(b.d) || (a.r.at || 0) - (b.r.at || 0));
    const firstRec = recsSorted[0], lastRec = recsSorted[recsSorted.length - 1];
    const favs = recsSorted.filter(x => x.r.fav), best = favs[favs.length - 1];
    const byDate = new Map();
    LL.dates.forEach(d => byDate.set(d, { notes: [], recs: [] }));
    LL.notes.forEach(n => { if (!byDate.has(n.d)) byDate.set(n.d, { notes: [], recs: [] }); byDate.get(n.d).notes.push(n); });
    LL.recs.forEach(x => { if (!byDate.has(x.d)) byDate.set(x.d, { notes: [], recs: [] }); byDate.get(x.d).recs.push(x.r); });
    const timeline = Array.from(byDate.keys()).sort().reverse().map(d => {
      const v = byDate.get(d);
      return h('div', null,
        h('div', { class: 'tl-d' }, h('button', { onclick: () => { closeSheet(null, true); goDate(d); } }, fmtMD(d)), h('span', { class: 'hint wd' + dowClass(d) }, WD[parseYmd(d).getDay()] + '요일')),
        v.notes.map(n => h('p', { class: 'tl-n' }, [n.tone ? `[${n.tone}] ` : '', n.note].join(''))),
        DayJournal(d, { compact: true }),
        v.recs.length ? h('div', { class: 'recs' }, v.recs.map(r => RecRow(r, d))) : null);
    });
    recPart.replaceChildren(...[
      recsSorted.length >= 2 ? h('div', { class: 'field' }, h('span', { class: 'lbl' }, '처음과 지금 비교해 듣기'),
        h('div', { class: 'cmp' },
          h('span', { class: 'cmp-l' }, '처음 녹음'), RecRow(firstRec.r, firstRec.d, { label: fmtMD(firstRec.d) }),
          best && best !== lastRec && best !== firstRec ? [h('span', { class: 'cmp-l' }, '베스트'), RecRow(best.r, best.d, { label: fmtMD(best.d) })] : null,
          h('span', { class: 'cmp-l' }, '가장 최근 녹음'), RecRow(lastRec.r, lastRec.d, { label: fmtMD(lastRec.d) }))) : null,
      h('div', { class: 'lbl', style: 'margin-top:6px' }, '연습 기록'), ...timeline].filter(Boolean));
    Player.sync();
    return true;
  };
  drawRecs();
  let hero = null;
  const links = h('div', { class: 'field' });
  const drawHero = () => {
    const LL = songLib().get(key) || L;
    const nh = SongHero(LL, key, () => { drawHero(); const now = songLib().get(key); if (now) aInp.value = now.artist || ''; }, () => saveMeta.flush(), { noLinks: true });
    if (hero) { Preview.stop(); hero.replaceWith(nh); }
    hero = nh;
    links.replaceChildren(h('span', { class: 'lbl' }, '찾아보기'), SongLinks(LL));
  };
  drawHero();
  const lyBtn = h('button', { class: 'btn blue ly-open', 'data-fk': 'ly-open', onclick: () => { saveMeta.flush(); window.LyricNote.open({ key, title: L.title, artist: aInp.value.trim() }); } }, icon('lyrics', 18), '가사 노트 · 기교 표시');
  const s = openSheet({
    title: L.title,
    body: h('div', null, hero, story,
      field('지금 이 곡은', stChips),
      window.LyricNote ? lyBtn : null,
      field('곡 메모', memo), field('가수', aInp), links,
      recPart),
    onClose: () => { saveMeta.flush(); Preview.stop(); if (songDetailRefresh === refresh) songDetailRefresh = null; render(); }
  });
  const refresh = () => { if (!drawRecs()) closeSheet(s, true); };
  songDetailRefresh = refresh;
}
/* set while a song's detail sheet is open, so changes made in a sheet above it show up */
let songDetailRefresh = null;
function AllRecsPanel() {
  const rows = [];
  for (const d of Object.keys(S.days).sort().reverse()) S.days[d].recs.slice().reverse().forEach(r => { if (!S.lib.best || r.fav) rows.push({ d, r }); });
  const total = Object.values(S.days).reduce((a, e) => a + e.recs.length, 0);
  const page = h('div', { class: 'page' },
    h('div', { class: 'sec-h', style: 'margin:16px 0 6px' }, h('h2', null, '모든 녹음'), h('span', { class: 'sec-note' }, `${total}개`), h('span', { class: 'sp' }),
      total ? h('button', { class: 'chip sm', 'aria-pressed': String(S.lib.best), onclick: () => { S.lib.best = !S.lib.best; render(); } }, icon('star', 15), '베스트만') : null));
  if (!rows.length) {
    page.append(h('div', { class: 'empty' }, DiaryArt('voice'), S.lib.best ? '별표를 누른 베스트 녹음이 아직 없어요.' : '아직 녹음이 없어요. 오늘 화면의 ‘녹음’에서 바로 녹음하거나 파일을 불러오세요.',
      !S.lib.best ? h('div', null, h('button', { class: 'btn soft mt', onclick: () => goSection('sec-recs') }, icon('mic', 18), '오늘 화면에서 녹음하기')) : null));
    return page;
  }
  const box = h('div', { class: 'recs' });
  const appendRow = (parent, i) => {
    const { d, r } = rows[i];
    if (!i || rows[i-1].d !== d) parent.append(h('div', { class: 'tl-d' }, h('button', { onclick: () => goDate(d) }, fmtMD(d)), h('span', { class: 'hint wd' + dowClass(d) }, WD[parseYmd(d).getDay()] + '요일')));
    const row = RecRow(r, d);
    parent.append(row);
    return row;
  };
  if (rows.length <= 64) {
    rows.forEach((_, i) => appendRow(box, i));
  } else {
    // Reserve the entire scroll range. Fill visible blocks first and keep every row
    // once built so keyboard navigation, focus restoration and the player still work.
    const size = 16, pending = new Map();
    const focused = document.activeElement.closest('[data-rec]')?.dataset.rec;
    const fill = block => {
      const start = pending.get(block);
      if (start == null) return;
      pending.delete(block);
      const end = Math.min(start + size, rows.length);
      // Browser find can select a title while the controls are still pending.
      const sel = window.getSelection?.();
      const hit = sel?.setBaseAndExtent && !sel.isCollapsed && sel.anchorNode?.nodeType === Node.TEXT_NODE &&
        block.contains(sel.anchorNode) && sel.anchorNode === sel.focusNode;
      const offset = hit ? Math.min(sel.anchorOffset, sel.focusOffset) : -1;
      const match = hit ? sel.toString() : '';
      const index = hit ? start + sel.anchorNode.textContent.slice(0, offset).split('\n').length - 1 : -1;
      block.replaceChildren();
      block.style.removeProperty('height');
      for (let i = start; i < end; i++) {
        const row = appendRow(block, i);
        if (box.isConnected) Player.paintRow(row, Player.isCur(rows[i].r.id), Player.eng());
        if (i === index && match) {
          for (const label of $$('.rec-title,.rec-song', row)) {
            const at = label.textContent.indexOf(match);
            if (at < 0) continue;
            sel.setBaseAndExtent(label.firstChild, at, label.firstChild, at + match.length);
            break;
          }
        }
      }
    };
    for (let start = 0; start < rows.length; start += size) {
      const block = h('div', { class: 'rec-block' });
      const end = Math.min(start + size, rows.length);
      let headers = 0, restore = false;
      for (let i = start; i < end; i++) {
        if (!i || rows[i-1].d !== rows[i].d) headers++;
        if (focused === rows[i].r.id) restore = true;
      }
      block.style.height = ((end-start)*89 + headers*45) + 'px';
      block.style.containIntrinsicHeight = 'auto ' + block.style.height;
      box.append(block);
      pending.set(block, start);
      // Resolve the bottom edge before the browser computes an End-key jump.
      if (end === rows.length) block.style.contentVisibility = 'visible';
      if (!start || restore || end === rows.length) fill(block);
      else {
        // One text node per pending block keeps titles searchable without building players.
        const titles = rows.slice(start, end).map(({ r }) => {
          const title = String(r.title || '녹음');
          return (r.songTitle && !title.startsWith(r.songTitle) ? title + ' ' + r.songTitle : title).replace(/[\r\n]/g, ' ');
        });
        block.append(h('div', { class: 'rec-titles', style: 'line-height:' + (89 + headers*45/titles.length) + 'px' }, titles.join('\n')));
      }
    }
    const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
      if (box.isConnected) for (const entry of entries) if (entry.isIntersecting) fill(entry.target);
    }, { rootMargin: '800px 0px' });
    if (observer) for (const block of pending.keys()) observer.observe(block);
    // While swiping, spend the frame budget on the viewport, not distant rows.
    // One anchor adjustment can follow each height change. Only throttle bursts,
    // and bound the deferral so scroll anchoring cannot starve the remaining rows.
    let lastScroll = 0, scrollUntil = 0, skipped = 0;
    const scrolling = () => {
      const now = performance.now();
      if (now - lastScroll < 50) scrollUntil = now + 80;
      lastScroll = now;
    };
    if (observer) window.addEventListener('scroll', scrolling, { passive: true });
    const next = () => {
      if (!box.isConnected || !pending.size) {
        if (observer) {
          observer.disconnect();
          window.removeEventListener('scroll', scrolling);
        }
        return;
      }
      if (performance.now() >= scrollUntil || skipped >= 2) {
        skipped = 0;
        fill(pending.keys().next().value);
      } else skipped++;
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  }
  page.append(box);
  return page;
}
function RangePanel() {
  const pts = entryDates().filter(d => Number.isInteger(S.days[d].high) && S.days[d].high >= 0 && S.days[d].high <= 127).map(d => ({ d, m: S.days[d].high }));
  if (!pts.length) return h('div', { class: 'page' }, h('div', { class: 'empty' }, h('span', { class: 'hand' }, '음역 기록이 아직 없어요'), '오늘 화면 ‘노래’ 아래 ‘오늘 낸 최고음’을 골라 두면 여기에 그래프가 그려져요.'));
  const shown = pts.slice(-40);
  const best = pts.reduce((a, b) => (b.m > a.m ? b : a));
  const latest = pts[pts.length - 1];
  const lo = Math.min(...shown.map(p => p.m)) - 2, hi = Math.max(...shown.map(p => p.m)) + 2;
  const W = 340, H = 200, L = 58, R = 12, T = 12, B = 26;
  const x = i => (shown.length === 1 ? L + (W - L - R) / 2 : L + (i * (W - L - R)) / (shown.length - 1));
  const y = m => T + ((hi - m) * (H - T - B)) / Math.max(1, hi - lo);
  let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="날짜별 최고음 그래프">`;
  for (let m = Math.max(-2, Math.ceil(lo)); m <= Math.min(129, hi); m++) { /* bounded: one line per note at most */
    if (m % 12 === 0 || m % 12 === 7 || (hi - lo) <= 8) {
      svg += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(m).toFixed(1)}" y2="${y(m).toFixed(1)}"/><text class="axis" x="${L - 6}" y="${(y(m) + 4).toFixed(1)}" text-anchor="end">${noteName(m)}</text>`;
    }
  }
  svg += `<text class="axis" x="${L}" y="${H - 6}">${fmtMD(shown[0].d)}</text>` + (shown.length > 1 ? `<text class="axis" x="${W - R}" y="${H - 6}" text-anchor="end">${fmtMD(shown[shown.length - 1].d)}</text>` : '');
  if (shown.length > 1) svg += `<polyline class="line" points="${shown.map((p, i) => `${x(i).toFixed(1)},${y(p.m).toFixed(1)}`).join(' ')}"/>`;
  shown.forEach((p, i) => { svg += `<circle class="pt${p.m === best.m ? ' best' : ''}" cx="${x(i).toFixed(1)}" cy="${y(p.m).toFixed(1)}" r="4"/>`; });
  svg += '</svg>';
  return h('div', { class: 'page' },
    h('div', { class: 'range-top' },
      h('div', null, h('b', null, noteName(best.m)), h('span', null, `최고 기록 ${noteSci(best.m)}, ${fmtMD(best.d)}`)),
      h('div', null, h('b', null, noteName(latest.m)), h('span', null, `최근 ${noteSci(latest.m)}, ${fmtMD(latest.d)}`))),
    h('div', { html: svg, style: 'padding:6px 0 4px' }),
    h('p', { class: 'hint', style: 'padding-bottom:14px' }, shown.some(p => p.m === best.m) ? `빨간 점이 가장 높이 낸 날이에요. 최근 ${shown.length}번의 기록을 보여 줘요.` : `최근 ${shown.length}번의 기록이에요. 가장 높이 낸 날(${fmtMD(best.d)})은 그보다 전이에요.`));
}

/* ================= journal: every day's writing in one place ================= */
function journalText(e) {
  return [e.goal, e.memo, e.next, ...e.songs.map(s => s.note), ...e.good.map(i => i.text), ...e.bad.map(i => i.text), ...e.fb.map(i => i.text)]
    .filter(t => t && String(t).trim()).join('\n');
}
/* the written part of one day; compact = inside a song's timeline */
function DayJournal(d, o = {}) {
  const e = S.days[d];
  if (!e) return null;
  const q = o.q || '';
  const hl = t => (q ? highlight(t, q) : t);
  const box = h('div', { class: 'jbody' + (o.compact ? ' compact' : '') });
  if (!o.compact && e.songs.length) box.append(h('p', { class: 'j-songs' }, '♪ ', hl(e.songs.map(s => s.title + (s.tone ? ` (${s.tone})` : '')).join(', '))));
  if (e.goal.trim()) box.append(h('p', { class: 'j-line' }, h('span', { class: 'j-k' }, '목표'), h('span', null, hl(e.goal.trim()))));
  if (!o.compact && e.pron) box.append(h('p', { class: 'j-line' }, h('span', { class: 'j-k' }, '발음'), h('span', null, hl(pronText(e.pron)))));
  if (e.memo.trim()) {
    const t = e.memo.trim();
    const memo = h('p', { class: 'j-memo' + (o.compact ? ' c3' : ' c6') }, hl(t));
    const rx = q && searchRx(q);
    if (rx && rx.test(t)) memo.classList.add('open'); /* a search hit is never hidden in the folded part */
    const more = h('button', { class: 'link j-more', 'aria-expanded': String(memo.classList.contains('open')), hidden: true, onclick: () => { const open = memo.classList.toggle('open'); more.textContent = open ? '접기' : '더 보기'; more.setAttribute('aria-expanded', String(open)); } }, memo.classList.contains('open') ? '접기' : '더 보기');
    box.append(memo, more);
    /* the button shows when the text is actually cut off at this width */
    requestAnimationFrame(() => { if (memo.isConnected) more.hidden = !memo.classList.contains('open') && memo.scrollHeight <= memo.clientHeight + 1; });
  }
  if (!o.compact) e.songs.filter(s => s.note && s.note.trim()).forEach(s => box.append(h('p', { class: 'j-line' }, h('span', { class: 'j-k clip' }, s.title), h('span', null, hl(s.note.trim())))));
  const items = ['good', 'bad', 'fb'].flatMap(k => e[k].map(it => ({ k, it })));
  if (items.length) box.append(h('ul', { class: 'j-items' }, items.map(({ k, it }) => h('li', { class: it.resolved ? 'resolved' : '' }, mark(k), h('span', { class: 'j-it' }, hl(it.text)), k === 'fb' && it.from ? h('span', { class: 'from' }, it.from) : null))));
  if (!o.compact && e.next.trim()) box.append(h('p', { class: 'j-line' }, h('span', { class: 'j-k' }, '다음에'), h('span', null, hl(e.next.trim()))));
  if (!box.childNodes.length) {
    if (o.compact) return null;
    box.append(h('p', { class: 'hint' }, '적은 글 없이 연습만 기록한 날이에요.'));
  }
  return box;
}
function JournalCard(d, q) {
  const e = S.days[d], dt = parseYmd(d);
  const meta = [
    e.rating ? rateDots(e.rating) : null,
    e.minutes ? h('span', null, fmtMin(e.minutes)) : null,
    e.cond ? h('span', null, `목 ${COND_LABELS[e.cond - 1]}`) : null,
    e.after != null ? h('span', { class: e.after <= 5 ? 'low' : '' }, `끝난 후 ${e.after}/10`) : null,
    e.recs.length ? h('span', null, `녹음 ${e.recs.length}`) : null,
    drillsAllDone(d) ? h('span', { class: 'mini-stamp' }, '참 잘했어요') : null].filter(Boolean);
  return h('article', { class: 'jcard' },
    h('button', { class: 'j-head', 'aria-label': `${fmtMDW(d)} 기록 펼쳐 보기`, onclick: () => goDate(d) },
      h('span', { class: 'j-date' + dowClass(d) }, h('b', null, dt.getDate()), h('span', null, WD[dt.getDay()])),
      h('span', { class: 'j-meta' }, meta),
      icon('right', 18)),
    DayJournal(d, { q }));
}
function journalDays() {
  const J = S.lib, rx = searchRx((J.jq || '').trim());
  return entryDates().reverse().filter(d => {
    const e = S.days[d], t = journalText(e);
    if (!J.jall && !t && !rx) return false; /* a search also finds days that only have a song */
    return !rx || rx.test(t + '\n' + e.songs.map(s => s.title).join('\n'));
  });
}
function drawJournal(body) {
  const J = S.lib, q = (J.jq || '').trim();
  const days = journalDays();
  if (!entryDates().length) { body.replaceChildren(h('div', { class: 'empty' }, DiaryArt('diary'), h('span', { class: 'hand' }, '첫 소리일기를 펼쳐 볼까요?'), '오늘의 느낌을 남기면 여기에서 다시 꺼내 볼 수 있어요.', h('div', null, h('button', { class: 'btn blue mt', onclick: () => goSection('sec-notes') }, icon('edit', 18), '첫 일기 쓰기')))); return; }
  if (!days.length) { body.replaceChildren(h('div', { class: 'empty' }, q ? '찾는 내용이 없어요. 다른 낱말로 찾아보세요.' : '글을 적은 날이 아직 없어요. ‘연습만 한 날도’를 누르면 모든 기록을 보여 줘요.')); return; }
  const shown = days.slice(0, J.jn);
  const nodes = [h('div', { class: 'j-top' }, h('span', { class: 'sec-note' }, `${days.length}일`), h('span', { class: 'sp' }),
    h('button', { class: 'btn ghost sm', onclick: () => shareJournal(days) }, icon('send', 16), '글로 모아 보내기'))];
  let month = '';
  for (const d of shown) {
    const m = d.slice(0, 7);
    if (m !== month) { month = m; nodes.push(h('h3', { class: 'j-month' }, `${+m.slice(0, 4)}년 ${+m.slice(5)}월`)); }
    nodes.push(JournalCard(d, q));
  }
  if (days.length > shown.length) nodes.push(h('button', { class: 'btn soft wide j-next', onclick: () => { const n0 = shown.length; J.jn += 20; drawJournal(body); const next = body.querySelectorAll('.j-head')[n0]; if (next) next.focus({ preventScroll: true }); } }, `이전 일지 ${Math.min(20, days.length - shown.length)}일 더 보기`));
  body.replaceChildren(...nodes);
}
function JournalPanel() {
  const J = S.lib;
  const body = h('div', { class: 'jlist' });
  const search = h('div', { class: 'search' }, icon('search', 20),
    h('input', { class: 'input', type: 'search', placeholder: '일지에서 찾기 (메모, 피드백, 노래)', value: J.jq, 'data-fk': 'j-q', enterkeyhint: 'search', 'aria-label': '일지 검색', oninput: ev => { J.jq = ev.target.value; J.jn = 20; drawJournal(body); } }));
  drawJournal(body);
  return [search, h('div', { class: 'page' },
    h('div', { class: 'chips j-chips' },
      h('button', { class: 'chip sm', 'aria-pressed': String(!J.jall), onclick: () => { J.jall = false; J.jn = 20; render(); } }, '글 쓴 날'),
      h('button', { class: 'chip sm', 'aria-pressed': String(!!J.jall), onclick: () => { J.jall = true; J.jn = 20; render(); } }, '연습만 한 날도')),
    body)];
}
async function shareJournal(days) {
  const text = ['[소리일기] 일지 모음', ...days.slice().reverse().map(summaryText)].join('\n\n────────\n\n');
  try { if (!(await Files.share({ title: '소리일기 일지 모음', text }))) throw new Error('no share'); }
  catch (e) {
    const ta = h('textarea', { class: 'input', readOnly: true, rows: 12, value: text, style: 'min-height:260px' });
    openSheet({ title: '일지 모음', body: h('div', null, h('p', { class: 'hint', style: 'margin-bottom:10px' }, '아래 글을 길게 눌러 전체 선택한 뒤 복사하세요.'), ta) });
  }
}

/* ================= settings & backup ================= */
function TagEditor() {
  const box = h('div');
  const draw = () => {
    const inp = h('input', { class: 'input small', placeholder: '새 주제  예: 믹스보이스', maxlength: 12, 'aria-label': '새 주제' });
    const add = () => {
      const v = inp.value.trim();
      if (!v || !inp.isConnected) return;
      if (!S.settings.tags.includes(v)) {
        if (S.settings.tags.length >= MAX_TAGS) { toast(`주제는 ${MAX_TAGS}개까지 만들 수 있어요. 안 쓰는 주제를 지우고 추가해 주세요.`); return; }
        S.settings.tags.push(v); touchSettings();
      }
      draw(); const n = box.querySelector('input'); if (n) n.focus();
    };
    bindEnter(inp, add);
    box.replaceChildren(
      h('div', { class: 'chips tag-edit' }, S.settings.tags.map((t, i) => h('span', { class: 'chip sm' }, t, h('button', { class: 'x', style: 'border:0;background:none;padding:0', 'aria-label': `${t} 주제 지우기`, onclick: () => { const [gone] = S.settings.tags.splice(i, 1); touchSettings(); draw(); toast(`‘${gone}’ 주제를 지웠어요`, { action: '되돌리기', onAction: () => { if (!S.settings.tags.includes(gone)) S.settings.tags.splice(Math.min(i, S.settings.tags.length), 0, gone); touchSettings(); draw(); } }); } }, icon('x', 14))))),
      h('div', { class: 'composer', style: 'margin-top:10px' }, inp, h('button', { class: 'btn soft sm', onclick: add }, '추가')));
  };
  draw();
  return box;
}
function usedAudioIds() {
  const used = new Set();
  for (const d in S.days) S.days[d].recs.forEach(r => { if (r.aud) used.add(r.aud); });
  return used;
}
function StorageBlock() {
  const info = h('p', { class: 'hint' }, '저장 공간을 확인하고 있어요…');
  const btn = h('button', { class: 'btn soft sm', hidden: true, style: 'margin-top:10px' }, '');
  (async () => {
    try {
      const all = await Store.keys('audio'), used = new Map();
      for (const day of Object.values(S.days)) for (const r of day.recs) if (r.aud) used.set(r.aud, +r.size || 0);
      const bytes = all.reduce((sum, k) => sum + (used.get(k) || 0), 0);
      const orphans = all.filter(k => !used.has(k));
      let txt = `녹음 ${all.length - orphans.length}개, ${bytes ? fmtMB(bytes) : '0MB'}`;
      if (navigator.storage && navigator.storage.estimate) { try { const est = await navigator.storage.estimate(); if (est && est.quota) txt += ` (쓸 수 있는 공간 약 ${fmtMB(Math.max(0, est.quota - est.usage))})`; } catch (e) { /* ignore */ } }
      info.textContent = txt;
      if (orphans.length) {
        btn.hidden = false;
        btn.textContent = `기록에서 빠진 녹음 파일 ${orphans.length}개 정리`;
        btn.onclick = async () => {
          if (S.importing) { toast('백업을 불러오는 중이에요. 다 끝난 뒤에 정리해 주세요.'); return; }
          btn.disabled = true;
          const live = usedAudioIds();
          const gone = (await Store.keys('audio')).filter(k => !live.has(k));
          await Store.write('audio', gone.map(k => [k, undefined]));
          gone.forEach(k => AUD.delete(k));
          btn.hidden = true; toast(`${gone.length}개를 정리했어요`);
        };
      }
    } catch (e) { info.textContent = '저장 공간 정보를 불러오지 못했어요.'; }
  })();
  return h('div', null, info, btn);
}
// Serialize the portable schema explicitly. Unknown fields retained by normSettings for
// sync, login data, reminder permission and device-local caches never enter a transfer.
function pickFields(source, names) {
  const out = {};
  for (const k of names) if (ownKey(source, k)) out[k] = source[k];
  return out;
}
function scalarFields(source, names) {
  return pickFields(source, names.filter(k => source[k] === null || ['string','number','boolean'].includes(typeof source[k])));
}
function portableSettings(settings) {
  const s = pickFields(normSettings(settings), ['v', 'title', 'drills', 'tags', 'sound', 'haptic', 'theme', 'reminder',
    'autoBackup', 'songSearch', 'scale', 'routine', 'book', 'rounds', 'plan', 'songs', 'updatedAt']);
  s.reminder = { h: s.reminder.h, m: s.reminder.m };
  s.plan = pickFields(s.plan, ['level', 'at', 'focus']);
  s.drills = s.drills.map(d => pickFields(d, ['id', 'name', 'target', 'timed', 'memo']));
  s.songs = s.songs.map(m => {
    const song = pickFields(m, ['k', 'artist', 'memo', 'status', 'cat']);
    // External preview/art URLs can be temporary or signed. Keep catalog metadata only.
    if (song.cat) { delete song.cat.art; delete song.cat.prev; }
    if (m.ly) song.ly = window.LyricNote.norm(m.ly);
    return song;
  });
  return s;
}
function portableDay(date, raw) {
  const day = pickFields(normDay(date, raw), Object.keys(blankDay(date)));
  day.songs = day.songs.map(s => scalarFields(s, ['id', 'title', 'artist', 'tone', 'note']));
  for (const k of ['good', 'bad', 'fb']) day[k] = day[k].map(i =>
    scalarFields(i, ['id', 'text', 'tag', 'pinned', 'resolved', 'at', 'from']));
  // v2 edits change the row and its marks. The player and original both use aud.
  day.recs = day.recs.map(r => {
    const row = scalarFields(r, ['id', 'aud', 'mime', 'size', 'title', 'song', 'songTitle', 'dur', 'fav', 'at', 'src', 'note']);
    if (Array.isArray(r.tags)) row.tags = r.tags.filter(t => typeof t === 'string');
    if (Array.isArray(r.marks)) row.marks = r.marks.map(m => scalarFields(m, ['id', 't', 'text']));
    return row;
  });
  return day;
}
function backupSnapshot() {
  const days = {};
  for (const date of entryDates()) days[date] = portableDay(date, S.days[date]);
  return { app: 'songdiary', v: 2, exportedAt: new Date().toISOString(), settings: portableSettings(S.settings), days };
}
function backupJSON() { return JSON.stringify(backupSnapshot()); }
function backupStamp() { const d = new Date(); return `${todayStr()}_${pad(d.getHours())}${pad(d.getMinutes())}`; }
function lastBackupInfo() { const u = lsGet(LS_UI, {}); return u.lastFull ? `마지막 전체 백업: ${fmtMD(ymd(new Date(u.lastFull)))} ${fmtHM(u.lastFull)}` : '아직 전체 백업을 한 적이 없어요.'; }
let exporting = false;
async function exportBackup(withAudio, how) {
  if (exporting) { toast('백업을 만드는 중이에요. 끝날 때까지 기다려 주세요.'); return; }
  if (S.importing) { toast('백업을 불러오는 중이에요. 다 끝난 뒤에 백업해 주세요.'); return; }
  exporting = true;
  try { await exportBackupNow(withAudio, how); } finally { exporting = false; }
}
async function exportBackupNow(withAudio, how) {
  await flushWrites();
  if (S.saveErr) { toast('저장하지 못한 변경이 있어요. 저장한 뒤 백업해 주세요.'); return; }
  const t = toastProgress('백업 파일을 만드는 중…');
  try {
    const name = withAudio ? `소리일기-전체백업-v2-${backupStamp()}.zip` : `소리일기-글백업-v2-${backupStamp()}.json`;
    const blob = withAudio
      ? await (await import('./backup.js')).pack(backupSnapshot(), extFor, (i, n) => t.set(`백업 파일을 만드는 중… ${Math.round(i / n * 100)}%`))
      : new Blob([backupJSON()], { type: 'application/json' });
    if (!withAudio && blob.size > 32 * 1024 * 1024) throw new Error('zip-size');
    if (how === 'share') {
      t.set('보낼 준비를 하는 중…');
      const r = await Files.share({ title: name, text: '소리일기 백업', files: [{ name, blob }] });
      if (r === 'cancelled') { t.done('보내기 창을 닫았어요.'); return; }
      t.done();
    } else {
      const where = await Files.saveBackup(name, blob, p => t.set(`파일 준비 중… ${Math.round(p * 100)}%`));
      if (where === 'cancelled') { t.done('백업 저장을 취소했어요.'); return; }
      t.done(where ? `${where}에 저장했어요 (${fmtMB(blob.size)})` : `백업 파일 다운로드를 시작했어요 (${fmtMB(blob.size)})`);
    }
    if (withAudio) { const u = lsGet(LS_UI, {}); u.lastFull = Date.now(); lsSet(LS_UI, u); }
  } catch (err) {
    const reason = err?.message;
    if (reason === 'missing-audio') t.done('이 기기에 없는 녹음이 있어 전체 백업을 만들지 않았어요. 원본이 있는 기기에서 백업해 주세요.');
    else if (reason === 'backup-picker-unavailable') t.done('저장 위치 선택에는 새 설치 파일이 필요해요. 지금은 ‘백업 보내기’로 저장할 수 있어요.');
    else if (reason === 'zip-size') t.done('백업 크기 제한을 넘었어요. 전체 파일은 4GB 미만, 기록은 32MB까지 가능해요.');
    else t.done('백업을 완료하지 못했어요. 저장 공간과 연결을 확인하고 새 파일로 다시 저장해 주세요.');
  }
}
/* A quiet daily copy of the written records in 문서/노래일기/자동백업 (keeps the latest 14) */
async function autoBackup(force) {
  if (!Native.isNative || S.mode !== 'ready' || !S.settings.autoBackup || !entryDates().length) return;
  const u = lsGet(LS_UI, {});
  if (!force && u.lastAuto && Date.now() - u.lastAuto < 20 * 60 * 1000) return;
  u.lastAuto = Date.now(); lsSet(LS_UI, u);
  try {
    await Files.saveToDocuments('자동백업', `노래일기-자동백업-${todayStr()}.json`, new Blob([backupJSON()], { type: 'application/json' }));
    const files = (await Files.listDocuments('자동백업')).map(f => f.name).filter(n => /^노래일기-자동백업-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort();
    for (const n of files.slice(0, Math.max(0, files.length - 14))) await Files.deleteDocument('자동백업', n);
  } catch (e) { console.warn('auto backup', e); }
}
/* Joins two versions of the same day. Recordings and notes from either side are kept (so a backup can bring
   back something deleted by mistake). When both are copies of one diary page (same createdAt — e.g. restoring
   your own backup), the newer edit of the texts and numbers wins; pages written separately (two phones) keep both. */
function mergeDay(cur, inc, union) {
  if (!cur || !hasContent(cur)) return inc;
  const newer = (inc.updatedAt || 0) > (cur.updatedAt || 0) ? inc : cur;
  const older = newer === inc ? cur : inc;
  /* union: two phones changed the same part of a synced day, so both sides' texts are kept */
  const same = !union && !!cur.createdAt && cur.createdAt === inc.createdAt;
  const out = clone(newer);
  for (const k of ['recs', 'good', 'bad', 'fb']) {
    const ids = new Set(out[k].map(x => x.id));
    older[k].forEach(x => { if (!ids.has(x.id)) out[k].push(clone(x)); });
  }
  for (const x of older.songs) {
    const o = out.songs.find(s => s.id === x.id || normKey(s.title) === normKey(x.title));
    if (!o) { out.songs.push(clone(x)); continue; }
    for (const f of ['artist', 'tone', 'note']) if (!o[f] && x[f]) o[f] = x[f];
  }
  for (const k of ['memo', 'goal', 'next']) {
    const a = (out[k] || '').trim(), b = (older[k] || '').trim();
    if (b && !a) out[k] = older[k];
    else if (!same && b && a !== b && !a.includes(b)) {
      const have = new Set(a.split('\n').map(x => x.trim()));
      const add = older[k].split('\n').filter(x => x.trim() && !have.has(x.trim()));
      if (add.length) out[k] = `${out[k]}\n${add.join('\n')}`;
    }
  }
  for (const k of ['cond', 'sleep', 'rating', 'high', 'after', 'stop']) if (out[k] == null && older[k] != null) out[k] = older[k];
  if (!out.pron && older.pron) out.pron = clone(older.pron);
  else if (out.pron && older.pron) { if (!out.pron.v) out.pron.v = older.pron.v; if (!out.pron.c) out.pron.c = older.pron.c; }
  if (same) {
    out.minutes = out.minutes || older.minutes || 0;
    out.water = out.water || older.water || 0;
    if (!out.throat.length) out.throat = older.throat.slice();
  } else {
    out.minutes = Math.max(out.minutes || 0, older.minutes || 0);
    out.water = Math.max(out.water || 0, older.water || 0);
    older.throat.forEach(x => { if (!out.throat.includes(x)) out.throat.push(x); });
  }
  for (const id in older.drills) {
    const o = older.drills[id], n = out.drills[id];
    if (!n) out.drills[id] = clone(o);
    else if (!same) { n.done = Math.max(n.done || 0, o.done || 0); (o.times || []).forEach(x => { if (!(n.times || []).includes(x)) n.times = (n.times || []).concat(x); }); }
  }
  return out;
}
function mergeSettings(cur, inc) {
  if (!cur.updatedAt) { const o = clone(inc); o.updatedAt = Date.now(); return normSettings(o); }
  if ( (inc.updatedAt || 0) > cur.updatedAt) { cur = { ...inc, reminder: cur.updatedAt ? cur.reminder : inc.reminder }; inc = S.settings; }
  const out = clone(cur);
  const def = defaultSettings();
  if (out.title === def.title && inc.title) out.title = inc.title;
  const plain = ds => JSON.stringify(ds.map(d => [d.id, d.name, d.target, !!d.timed, d.memo || '']));
  if (plain(out.drills) === plain(def.drills) && inc.drills.length) out.drills = clone(inc.drills);
  if (JSON.stringify(out.tags) === JSON.stringify(def.tags) && inc.tags.length) out.tags = inc.tags.slice();
  inc.drills.forEach(d => { if (!out.drills.some(x => x.id === d.id)) out.drills.push(clone(d)); });
  inc.tags.forEach(tg => { if (!out.tags.includes(tg)) out.tags.push(tg); });
  inc.scale.custom.forEach(c => { if (!out.scale.custom.some(x => x.id === c.id)) out.scale.custom.push(clone(c)); });
  if (!out.routine && inc.routine) out.routine = clone(inc.routine);
  else if (out.routine && inc.routine) for (const k of ['start', 'hiss', 'pant']) if (!out.routine[k] && inc.routine[k]) out.routine[k] = inc.routine[k];
  /* 책 진도: the practice log from both (the earlier 시작한 날, the earlier 해낸 날). the exercise you are on comes from
     the phone that marked 잘 돼요 most recently (judged before the logs join), so a sync never moves it back */
  if (inc.book && inc.book.log) {
    out.book = out.book && typeof out.book === 'object' ? out.book : { cur: inc.book.cur, log: {} };
    out.book.log = out.book.log && typeof out.book.log === 'object' ? out.book.log : {};
    const newestA = b => { let t = ''; for (const k in b.log) { const a = b.log[k] && b.log[k].a; if (typeof a === 'string' && a > t) t = a; } return t; };
    if (newestA(inc.book) > newestA(out.book)) out.book.cur = inc.book.cur;
    for (const k in inc.book.log) {
      const a = out.book.log[k] || (out.book.log[k] = {}), b = inc.book.log[k] || {};
      for (const f of ['s', 'a']) if (b[f] && (!a[f] || b[f] < a[f])) a[f] = b[f];
    }
  }
  /* 골고루 rounds: per exercise the most rounds, the latest day and the latest day before it */
  if (inc.rounds && typeof inc.rounds === 'object') {
    const r = normRounds(out.rounds, null), ir = normRounds(inc.rounds, null);
    for (const k in ir) r[k] = joinRound(r[k], ir[k]);
    out.rounds = r;
  }
  /* 오늘의 강도: the one picked last (an older app keeps it without knowing it) */
  const pAt = x => (x && x.plan && +x.plan.at) || 0;
  if (inc.plan && (!out.plan || pAt(inc) > pAt(out))) out.plan = clone(inc.plan);
  inc.songs.forEach(m => {
    const o = out.songs.find(x => x.k === m.k);
    if (!o) out.songs.push(clone(m));
    else { if (!o.artist) o.artist = m.artist; if (!o.memo) o.memo = m.memo; if (!o.status) o.status = m.status; if (!o.cat && m.cat) o.cat = m.cat; if (m.ly && (!o.ly || (m.ly.at || 0) > (o.ly.at || 0))) o.ly = clone(m.ly); }
  });
  out.updatedAt = Date.now();
  return normSettings(out);
}
// Manual restore is additive. A new diary accepts portable preferences. On a
// configured phone, only missing list entries are added; scalar choices stay local.
function settingsForImport(raw, fresh) {
  if (!raw) return null;
  const inc = portableSettings(raw), local = S.settings;
  if (fresh) return normSettings({ ...inc, reminder: { ...inc.reminder, on: local.reminder.on }, updatedAt: Date.now() });
  const out = clone(local);
  function append(target, incoming, key, limit = Infinity) {
    const have = new Set(target.map(key));
    for (const item of incoming) if (!have.has(key(item)) && target.length < limit) {
      target.push(item); have.add(key(item));
    }
  }
  append(out.tags, inc.tags, x => x, MAX_TAGS);
  append(out.drills, inc.drills, d => d.id);
  append(out.songs, inc.songs, s => s.k);
  append(out.scale.custom, inc.scale.custom, c => c.id, 30);
  if (canon(out) === canon(local)) return null;
  out.updatedAt = Date.now();
  return out;
}

async function prepareBackup(file, progress) {
  const io = await import('./backup.js');
  const doc = await io.unpack(file);
  const { data, format } = doc;
  await flushWrites();
  if (S.saveErr || Sync.busy || Sync.audioBusy) throw new Error('stale-backup');
  const revision = canon([S.days, S.settings]);
  const fresh = !entryDates().length && !S.settings.updatedAt;
  const plan = await io.reconcile(doc, S.days, fp, progress);
  plan.days = [];
  plan.settings = settingsForImport(data.settings, fresh);
  let overlap = 0;
  for (const [date, raw] of Object.entries(data.days)) {
    const inc = portableDay(date, raw), cur = S.days[date];
    if (!hasContent(inc)) continue;
    if (hasContent(cur)) {
      overlap++;
      // mergeDay fills absent values and appends new IDs. Never replace an
      // existing edit based on the clock of a different phone.
      inc.updatedAt = 0;
      inc.createdAt = cur.createdAt;
    }
    const day = mergeDay(cur, inc);
    if (canon(day) !== canon(cur)) plan.days.push([date, day]);
  }
  const dates = Object.keys(data.days).sort();
  const info = [
    `${format} · ${dates.length}일치 기록 · 소리 파일 ${doc.entries.size}개`,
    [dates.length > 1 ? dates[0] + ' ~ ' + dates[dates.length - 1] : dates[0], fmtMB(file.size)].filter(Boolean).join(' · '),
    `추가할 녹음 ${plan.added}개 · 이미 있는 녹음 ${plan.duplicates}개`,
    plan.conflicts ? `ID가 겹치는 녹음 ${plan.conflicts}개는 새 번호로 따로 보관해요.` : '',
    plan.missing ? '글 백업에는 소리가 없어요. 재생하려면 전체 백업이 필요해요.' : '',
    overlap ? `같은 날짜 ${overlap}일은 이 기기의 내용을 우선하고 없는 항목만 채워요.` : '',
    plan.settings && fresh ? '일기와 연습 설정도 가져와요. 알림 권한은 이 기기에 남아요.'
      : '이 기기의 설정과 기존 녹음은 그대로 둬요. 없는 태그·연습·곡만 추가해요.'
  ].filter(Boolean);
  return { plan, revision, info };
}

function importBackup() {
  if (exporting || S.importing) { toast('진행 중인 백업 작업이 끝난 뒤 다시 시도해 주세요.'); return; }
  const inp = $('#file-json');
  inp.value = '';
  inp.onchange = async () => {
    const f = inp.files && inp.files[0];
    inp.value = '';
    if (!f || exporting || S.importing) return;
    const t = toastProgress('백업 파일을 확인하고 있어요…');
    S.importing = true;
    let preview;
    try {
      preview = await prepareBackup(f, (i, n) => t.set(`소리 파일 확인 중… ${i}/${n}`));
      t.done();
    } catch (e) {
      t.done(e?.message === 'stale-backup' ? '저장이나 동기화가 끝난 뒤 파일을 다시 열어 주세요.' : '백업 파일을 확인해 주세요. 형식이 다르거나 파일이 손상됐어요.');
      return;
    } finally { S.importing = false; }
    const { plan, revision, info } = preview;
    let sheet;
    const cancel = h('button', { class: 'btn soft', 'data-autofocus': '', onclick: () => closeSheet(sheet, true) }, '취소');
    const apply = h('button', { class: 'btn ink', onclick: async () => {
      if (S.importing || exporting) return;
      S.importing = true;
      apply.disabled = cancel.disabled = true;
      const status = toastProgress('기록과 녹음을 저장하는 중…');
      try {
        await flushWrites();
        if (S.saveErr || Sync.busy || Sync.audioBusy || revision !== canon([S.days, S.settings])) throw new Error('stale-backup');
        await Store.commitBackup(plan, (store, key, old) => store === 'meta'
          ? canon(normSettings(old)) === canon(S.settings)
          : old ? canon(normDay(key, old)) === canon(S.days[key]) : !hasContent(S.days[key]));
        // The UI, availability and sync bookkeeping follow the transaction's commit.
        for (const [date, day] of plan.days) S.days[date] = day;
        if (plan.settings) { S.settings = plan.settings; applyTheme(); }
        for (const [key] of plan.audio) {
          AUD.add(key);
          if (Sync.st) { delete Sync.st.up[key]; delete Sync.st.gone[key]; delete Sync.st.miss[key]; }
        }
        if (Sync.st && plan.audio.length) Sync.save();
        while (Sheets.length) closeSheet(null, true);
        render();
        status.done(plan.days.length || plan.audio.length || plan.settings
          ? `기록 ${plan.days.length}일 · 소리 파일 ${plan.audio.length}개를 불러왔어요.` : '이미 있는 백업이에요. 변경한 내용이 없어요.');
      } catch (e) {
        closeSheet(sheet, true);
        status.done(e?.name === 'QuotaExceededError' ? '저장 공간이 부족해요. 공간을 확보하고 같은 백업을 다시 선택해 주세요.'
          : e?.message === 'stale-backup' ? '저장된 기록이 바뀌었어요. 다시 열고 백업을 선택해 주세요.'
          : '불러오지 못했어요. 같은 백업 파일을 다시 선택해 주세요.');
      } finally { S.importing = false; }
    } }, '불러오기');
    sheet = openSheet({ title: '백업 미리보기', body: h('div', null, info.map(line => h('p', { class: 'hint mt' }, line))),
      foot: [cancel, apply], beforeClose: () => !S.importing });
  };
  inp.click();
}
function toastProgress(msg) {
  const tt = $('#toast');
  tt.replaceChildren(h('span', null, msg));
  tt.classList.add('show');
  clearTimeout(toastTimer);
  return {
    /* shows it again too, in case something else used the toast meanwhile */
    set(m) { if (!tt.firstChild || tt.firstChild.tagName !== 'SPAN' || tt.childNodes.length > 1) tt.replaceChildren(h('span', null, m)); else tt.firstChild.textContent = m; tt.classList.add('show'); clearTimeout(toastTimer); },
    done(m) { if (m) toast(m); else tt.classList.remove('show'); }
  };
}
const REMIND_TEXT = '오늘도 목 풀고 노래해 볼까요? 연습하고 나서 일기 한 줄 남겨요.';
function ReminderBlock() {
  const R = S.settings.reminder;
  const time = h('input', { class: 'input small', type: 'time', value: `${pad(R.h)}:${pad(R.m)}`, 'aria-label': '알림 시간', style: 'width:auto;min-width:130px' });
  const apply = async () => {
    let res;
    try { res = await Native.setReminder(R.on, R.h, R.m, REMIND_TEXT); }
    catch (e) { console.error(e); R.on = false; touchSettings(); draw(); toast('알림을 맞추지 못했어요. 다시 시도해 주세요.'); return; }
    if (res === 'denied') { R.on = false; touchSettings(); draw(); toast('알림 권한이 꺼져 있어요. 폰 설정에서 소리일기 알림을 허용해 주세요.', { action: '설정 열기', onAction: () => Native.openAppSettings() }); }
    else if (res === 'unsupported' && R.on) toast('알림은 설치한 앱에서만 쓸 수 있어요');
    else if (R.on) toast(`매일 ${fmtHM(new Date(2000, 0, 1, R.h, R.m).getTime())}에 알려 드릴게요`);
  };
  time.addEventListener('change', () => { const [hh, mm] = time.value.split(':').map(Number); if (isNaN(hh)) return; R.h = hh; R.m = mm || 0; touchSettings(); if (R.on) apply(); });
  const box = h('div');
  let allowed = null;
  const draw = () => box.replaceChildren(...[
    ToggleRow('매일 연습 알림', R.on, v => { R.on = v; touchSettings(); draw(); apply(); }, '정한 시간에 노래할 시간이라고 알려 줘요', 'bell'),
    R.on ? h('div', { class: 'cond-line' }, h('span', { class: 'lbl', style: 'width:auto' }, '알림 시간'), time) : null,
    R.on && allowed === false ? h('div', { class: 'banner', style: 'margin:8px 0 0' }, '폰 설정에서 소리일기 알림이 꺼져 있어서 알림이 오지 않아요. ',
      h('button', { class: 'link', onclick: () => Native.openAppSettings() }, '설정 열기')) : null].filter(Boolean));
  draw();
  Native.notifyAllowed().then(v => { allowed = v; if (box.isConnected) draw(); });
  return box;
}
function openSettings() {
  if (S.mode !== 'ready') return;
  const titleInp = h('input', { class: 'input', value: S.settings.title, maxlength: 30, 'aria-label': '일기 이름' });
  const saveName = debounce(() => { S.settings.title = titleInp.value.trim() || defaultSettings().title; touchSettings(); $('#tb-subtitle').textContent = S.settings.title; $('#tb-subtitle').hidden = S.settings.title === '나의 소리일기'; document.title = `${S.settings.title} · 소리일기`; }, 400);
  titleInp.addEventListener('input', saveName);
  titleInp.addEventListener('change', saveName.flush);
  const themeSeg = h('div', { class: 'seg' });
  const drawTheme = () => themeSeg.replaceChildren(...THEMES.map(([k, l]) => segBtn(l, S.settings.theme === k, () => { S.settings.theme = k; touchSettings(); applyTheme(); drawTheme(); })));
  drawTheme();
  const backupNote = h('p', { class: 'hint', style: 'margin-bottom:10px' }, lastBackupInfo());
  openSheet({
    title: '설정',
    body: h('div', null,
      h('div', { class: 'set-block' }, field('일기 이름', titleInp), h('div', { class: 'field', style: 'margin-bottom:0' }, h('span', { class: 'lbl' }, '화면'), themeSeg)),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '기초 연습 항목'), h('span', { class: 'hint' }, '횟수를 바꾸면 오늘 기록부터 적용돼요')), DrillEditor()),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '피드백 주제'), h('span', { class: 'hint' }, '아쉬운 점과 피드백에 붙이는 이름표예요')), TagEditor()),
      h('div', { class: 'set-block' },
        ToggleRow('체크할 때 음 소리', S.settings.sound, v => { S.settings.sound = v; touchSettings(); }, '횟수를 채울 때마다 도레미파솔 음이 울려요', 'sound'),
        ToggleRow('진동', S.settings.haptic, v => { S.settings.haptic = v; touchSettings(); if (v) vibrate(12); }, '체크하거나 표시할 때 살짝 떨려요', 'vibe')),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '노래 찾기')),
        ToggleRow('실제 노래 검색', S.settings.songSearch, v => { S.settings.songSearch = v; touchSettings(); }, '노래 제목을 몇 글자 치면 Apple Music 곡 목록에서 찾아 줘요. 입력한 검색어만 보내고 일기 내용은 보내지 않아요. 끄면 내가 부른 노래에서만 찾아요.', 'search')),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '알림')), ReminderBlock()),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '계정·동기화'), h('span', { class: 'hint' }, '여러 기기에서 같은 기록 쓰기')), CloudBlock()),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '백업')),
        h('p', { class: 'hint', style: 'margin-bottom:6px' }, Sync.on() ? '기록은 로그인한 기기끼리 서버로 맞춰지고 있어요. 그래도 폰을 바꾸거나 앱을 지우기 전에는 전체 백업을 해 두면 더 안전해요.' : '모든 기록과 녹음은 이 폰 안에만 저장돼요. 폰을 바꾸거나 앱을 지우기 전에 꼭 전체 백업을 해 두세요.'),
        backupNote,
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn ink sm', onclick: () => exportBackup(true, 'save') }, icon('down', 17), '전체 백업 (녹음 포함)'),
          h('button', { class: 'btn soft sm', onclick: () => exportBackup(true, 'share') }, icon('share', 17), '백업 보내기'),
          h('button', { class: 'btn soft sm', onclick: () => exportBackup(false, 'save') }, '글만 백업'),
          h('button', { class: 'btn soft sm', onclick: importBackup }, icon('upload', 17), '백업 불러오기')),
        h('p', { class: 'hint', style: 'margin-top:8px' }, '전체 백업은 ZIP v2 파일 하나에 기록·녹음·연습 설정을 담아요. 글만 백업(JSON v2)에는 소리가 없어요. 설치 APK와 로그인 정보는 포함하지 않아요.'),
        h('p', { class: 'hint' }, '새 기기에서 앱을 설치한 뒤 ‘백업 불러오기’로 파일을 선택하세요. ' + (Native.isNative ? '시스템 파일 선택기에서 접근이 허용된 폴더나 USB를 선택하세요. ' : '') + '백업은 암호화되지 않으니 안전한 곳에 보관하세요.'),
        Native.isNative ? ToggleRow('매일 자동 백업 (글만)', S.settings.autoBackup, v => { S.settings.autoBackup = v; touchSettings(); if (v) autoBackup(true); }, '앱을 닫을 때 모든 글 기록을 Documents > 노래일기 > 자동백업에 저장해요. 하루 한 파일씩 최근 14개를 남기고, 녹음은 빠져요.', 'save') : null),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '저장 공간')), StorageBlock()),
      h('div', { class: 'set-block' }, h('div', { class: 'set-h' }, h('h4', null, '앱 정보')), UpdateRow(), h('p', { class: 'hint', style: 'margin-top:8px' }, '피아노 소리: 야마하 C5 그랜드 · 48 kHz / 16-bit 스테레오 무손실. Salamander Grand Piano V3, Alexander Holm, CC BY 3.0. 연습: Seth Riggs, Singing for the Stars.'), h('p', { class: 'hint', style: 'margin-top:8px' }, '이전 노래일기(웹)에서 ‘백업 파일 저장’으로 받은 파일도 ‘백업 불러오기’로 옮길 수 있어요. 그때 녹음은 파일이 옮겨지지 않아서 ‘보내기’로 받은 파일을 따로 불러와야 해요.'))),
    onClose: () => render()
  });
}

/* ================= 계정·동기화: the same diary on every phone, through the owner's Supabase project ================= */
const Cloud = window.Cloud, OTA = window.OTA;
const AUDIO_MAX_CLOUD = 50 * 1024 * 1024; /* the free Supabase plan's limit per file */
/* a short fingerprint of a record, to notice any change (also ones made by importing a backup). Keys are sorted
   first: the server's database hands objects back with their keys in another order. */
const canon = o => JSON.stringify(o === undefined ? null : o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => { a[x] = v[x]; return a; }, {}) : v));
function fp(o) {
  const s = canon(o);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
/* the notification time belongs to each phone; everything else in the settings is shared */
const cloudSettings = s => { const o = clone(s); delete o.reminder; return o; };
const fp6 = o => fp(o).slice(-6);
/* What a record looked like when this phone and the server last agreed (its "base"): a short code per part, and per
   item for lists. With it, a record changed on two phones is put together part by part and item by item — what only
   one phone changed is taken from it (deleting included); only what both changed is joined. */
const DAY_KEYS = Object.keys(blankDay('2000-01-01')).filter(k => k !== 'date' && k !== 'updatedAt');
const DAY_LISTS = { recs: x => x.id, good: x => x.id, bad: x => x.id, fb: x => x.id, songs: x => normKey(x.title) || x.id };
const SET_LISTS = { drills: x => x.id, songs: x => x.k, tags: x => x };
const dayRest = e => { const o = {}; for (const k in e) if (!DAY_KEYS.includes(k) && k !== 'date' && k !== 'updatedAt') o[k] = e[k]; return o; };
const itemPrints = (o, lists) => { const out = {}; for (const k in lists) { const m = {}; for (const x of Array.isArray(o[k]) ? o[k] : []) if (x != null) m[lists[k](x)] = fp6(x); out[k] = m; } return out; };
const dayPrint = e => DAY_KEYS.map(k => fp6(e[k])).concat(fp6(dayRest(e))).join('.');
const dayBase = e => (e ? { f: dayPrint(e), i: itemPrints(e, DAY_LISTS) } : null);
const setParts = s => { const o = cloudSettings(s), p = {}; delete o.updatedAt; for (const k of Object.keys(o).sort()) p[k] = fp6(o[k]); return p; };
const setPrint = s => JSON.stringify(setParts(s));
const setBase = s => ({ f: setPrint(s), i: itemPrints(s, SET_LISTS) });
const baseF = b => (b == null ? null : typeof b === 'string' ? b : b.f);
const baseI = b => (b && typeof b === 'object' && b.i) || {};
/* a list both phones changed, item by item: an item changed on one side comes from that side, one deleted on one side
   and untouched on the other stays deleted, one changed on both comes from the newer edit */
function mergeList(L, R, base, key, localNewer) {
  L = Array.isArray(L) ? L.filter(x => x != null) : []; R = Array.isArray(R) ? R.filter(x => x != null) : [];
  const ml = new Map(L.map(x => [key(x), x])), mr = new Map(R.map(x => [key(x), x]));
  const pick = id => {
    const l = ml.get(id), r = mr.get(id), b = base ? base[id] : undefined;
    const fl = l === undefined ? null : fp6(l), fr = r === undefined ? null : fp6(r);
    if (l !== undefined && r !== undefined) return fl === fr || fl === b ? r : fr === b ? l : localNewer ? l : r;
    if (l !== undefined) return b === undefined || fl !== b ? l : undefined; /* new here, or changed here though deleted elsewhere */
    return b === undefined || fr !== b ? r : undefined;
  };
  const out = [], seen = new Set();
  for (const x of R.concat(L)) {
    const id = key(x);
    if (seen.has(id)) continue;
    seen.add(id);
    const v = pick(id);
    if (v !== undefined) out.push(clone(v));
  }
  return out;
}
function merge3(date, local, remote, base) {
  const bf = baseF(base), b = bf ? bf.split('.') : [], bi = baseI(base);
  const lp = dayPrint(local).split('.'), rp = dayPrint(remote).split('.');
  const localNewer = (local.updatedAt || 0) > (remote.updatedAt || 0);
  const out = clone(remote), both = [];
  DAY_KEYS.forEach((k, i) => {
    if (lp[i] === rp[i] || lp[i] === b[i]) return;  /* the same on both, or changed only elsewhere: the server's */
    if (rp[i] === b[i]) out[k] = clone(local[k]);    /* changed only here */
    else if (DAY_LISTS[k]) out[k] = mergeList(local[k], remote[k], bi[k], DAY_LISTS[k], localNewer);
    else both.push(k);                               /* changed on both: nothing written on either is dropped */
  });
  if (both.length) { const u = mergeDay(local, remote, true); for (const k of both) out[k] = u[k]; }
  const ri = DAY_KEYS.length; /* parts a newer version of the app may add */
  if (lp[ri] !== rp[ri] && lp[ri] !== b[ri]) { const lr = dayRest(local); for (const k in lr) if (rp[ri] === b[ri] || !(k in out)) out[k] = clone(lr[k]); }
  out.updatedAt = Math.max(Date.now(), local.updatedAt || 0, remote.updatedAt || 0);
  return normDay(date, out);
}
function mergeSet3(local, remote, base) {
  let bp = {};
  try { bp = JSON.parse(baseF(base) || '{}') || {}; } catch (e) { bp = {}; }
  const bi = baseI(base), lp = setParts(local), rp = setParts(remote);
  const localNewer = (local.updatedAt || 0) > (remote.updatedAt || 0);
  const out = clone(remote), both = [];
  for (const k of new Set(Object.keys(lp).concat(Object.keys(rp)))) {
    if (lp[k] === rp[k] || lp[k] === bp[k]) continue;
    if (rp[k] === bp[k]) { if (k in local) out[k] = clone(local[k]); else delete out[k]; }
    else if (SET_LISTS[k]) out[k] = mergeList(local[k], remote[k], bi[k], SET_LISTS[k], localNewer);
    else both.push(k);
  }
  if (both.length) { const u = mergeSettings(clone(local), clone(remote)); for (const k of both) out[k] = u[k]; }
  /* a song changed on both phones comes whole from one side; its 가사 노트 comes from whichever side edited it last */
  if (Array.isArray(out.songs)) for (const m of out.songs) {
    const lyOf = list => { const x = Array.isArray(list) ? list.find(y => y && y.k === m.k) : null; return x && x.ly && typeof x.ly === 'object' ? x.ly : null; };
    const l = lyOf(local.songs), r = lyOf(remote.songs);
    const best = [m.ly && typeof m.ly === 'object' ? m.ly : null, l, r].reduce((a, b) => (b && (!a || (+b.at || 0) > (+a.at || 0)) ? b : a), null);
    if (best && best !== m.ly) m.ly = clone(best);
  }
  out.reminder = local.reminder;
  out.updatedAt = Math.max(Date.now(), local.updatedAt || 0, remote.updatedAt || 0);
  return normSettings(out);
}
const cellular = () => { const c = navigator.connection; return !!(c && c.type === 'cellular'); };
const Sync = {
  st: null, busy: false, again: false, timer: 0, applying: false, audioBusy: false,
  status: 'idle', err: null, audioNote: '',
  /* days (and '@s' for the settings) whose sync notes changed: written together with the notes, in one step, so the
     notes never describe something the phone hasn't saved. key -> change number (a later change isn't lost to a
     save that was already on its way) */
  pend: new Map(), pendN: 0,
  mark(key) { this.pend.set(key, ++this.pendN); },
  /* days from other phones kept aside while their date is being typed into (applied once typing stops) */
  held: new Map(),
  /* recordings that failed just now, not tried again until then (only while the app runs) */
  skip: {},
  /* st: uid/email, base[date] = server rev this phone last saw, h[date] = the day's base (dayBase) at that moment
     (null = absent), setRev/setH the same for settings, lastSeq = newest change seen, up/big/miss/gone = recordings
     (on the server / too big to send / not on the server yet / in no day since) */
  blank(u) { return { uid: u.id, email: u.email, base: {}, h: {}, setRev: 0, setH: null, lastSeq: 0, up: {}, big: {}, miss: {}, gone: {}, audio: true, wifiOnly: true, lastAt: 0 }; },
  async load() {
    try { this.st = (await Store.get('meta', 'sync')) || null; } catch (e) { this.st = null; }
    if (this.st) {
      for (const k of ['base', 'h', 'up', 'big', 'miss', 'gone']) if (!this.st[k] || typeof this.st[k] !== 'object') this.st[k] = {};
      if (!Number.isFinite(this.st.lastSeq)) this.st.lastSeq = 0;
    }
  },
  save() { clearTimeout(this.saveT); this.saveT = setTimeout(() => this.saveNow(), 400); },
  saveNow() {
    clearTimeout(this.saveT);
    if (!this.st) return Promise.resolve();
    /* taken when written, as they are: what is written matches the notes exactly. A retried write takes them
       again, so it never puts back a copy older than one written in between */
    let keys = [];
    const build = () => {
      if (!this.st) { keys = []; return {}; } /* signed out meanwhile */
      keys = Array.from(this.pend);
      const days = [], meta = [['sync', clone(this.st)]];
      for (const [k] of keys) {
        if (k === '@s') meta.push(['settings', clone(S.settings)]);
        else { const e = S.days[k]; days.push([k, e && hasContent(e) ? clone(e) : undefined]); }
      }
      return { days, meta };
    };
    return Store.writeAll(build).then(() => { for (const [k, n] of keys) if (this.pend.get(k) === n) this.pend.delete(k); }, () => {});
  },
  on() { const u = Cloud.user(); return !!(u && this.st && this.st.uid === u.id && Cloud.config()); },
  /* a local change: send it a little later (several quick edits go together) */
  changed() { if (!this.applying && this.on()) this.schedule(6000); },
  schedule(ms) { clearTimeout(this.timer); this.timer = setTimeout(() => this.run(), ms); },
  /* until the sync running now has finished (bounded) */
  async idle(ms = 30000) { const t0 = Date.now(); while (this.busy && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 100)); },
  live(date) { const e = S.days[date]; return e && hasContent(e) ? e : null; },
  dayDirty(date) {
    const e = this.live(date), cur = e ? dayPrint(e) : null, prev = baseF(this.st.h[date]);
    if (cur === prev) return false;
    return !!e || !!this.st.base[date]; /* a day deleted here counts only if the server has it */
  },
  setDirty() { return setPrint(S.settings) !== baseF(this.st.setH); },
  anyDirty() {
    if (!this.st) return false;
    for (const d of new Set(Object.keys(S.days).concat(Object.keys(this.st.base)))) if (this.dayDirty(d)) return true;
    return this.setDirty();
  },
  /* recordings this phone keeps although the server's version of the day dropped them: another phone may already
     have removed their files from the server, so they are sent again (sending replaces, nothing is lost) */
  resend(kept, remote) {
    const there = new Set(((remote && remote.recs) || []).map(r => r.aud));
    for (const r of (kept && kept.recs) || []) if (r.aud && !there.has(r.aud) && AUD.has(r.aud)) { delete this.st.up[r.aud]; delete this.st.gone[r.aud]; }
  },
  /* recordings on this phone not on the server yet (while recordings are synced) */
  unsentAudio() {
    const st = this.st;
    if (!st || !st.audio) return 0;
    let n = 0;
    for (const a of usedAudioIds()) if (AUD.has(a) && !st.up[a] && !st.big[a]) n++;
    return n;
  },
  async audioIdle(ms = 120000) { const t0 = Date.now(); while (this.audioBusy && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 150)); },
  /* the text boxes of the day shown on 오늘 get the day's text (after a change arrived while one of them has the
     cursor: the page itself is redrawn only once typing stops) */
  syncBoxes(date) {
    if (S.tab !== 'today' || S.date !== date || !isTyping()) return;
    const e = S.days[date] || {};
    for (const k of ['goal', 'memo', 'next']) {
      const el = $(`#view [data-fk="${k}"][data-day="${date}"]`), v = e[k] || '';
      if (!el || el.value === v) continue;
      const focused = el === document.activeElement, old = el.value, a = el.selectionStart, b = el.selectionEnd;
      el.value = v;
      if (focused) try {
        /* where it was if everything before it is the same (e.g. lines added at the end), else at the end */
        const keep = a != null && v.startsWith(old.slice(0, a));
        el.setSelectionRange(keep ? a : v.length, keep ? Math.min(b, v.length) : v.length);
      } catch (err) { /* not a text box */ }
      el.dispatchEvent(new Event('focus')); /* the box fits its height to the text (autoTA) */
    }
  },
  /* the day shown on 오늘 while one of its fields is being typed into: its text box would write the old text back */
  typingOn(date) { const a = document.activeElement; return isTyping() && !!a && !a.closest('.sheet') && S.tab === 'today' && S.date === date; },
  /* a day from the server: taken as is when this phone didn't change it, merged when both did */
  applyDay(row) {
    const st = this.st, date = row.date;
    if (!isDateKey(date) || row.rev <= (st.base[date] || 0)) return false;
    const local = this.live(date), dirty = this.dayDirty(date);
    const remote = row.data ? normDay(date, row.data) : null, rOk = !!(remote && hasContent(remote));
    if (this.typingOn(date)) {
      /* The other text boxes of the day are given the new text right away (syncBoxes). The box being typed into is
         left alone while the user types (rewriting it would break the keyboard's syllable being composed): if this
         changes its text, the change waits until typing stops, or until the app goes to the background.
         Boxes for adding a note keep their own draft and are safe; other editors hold the day's items, so it waits. */
      const TEXTS = ['goal', 'memo', 'next'], f = (document.activeElement.dataset || {}).fk || '';
      const next = !dirty || (!local && rOk) ? (rOk ? remote : null) : local && rOk ? merge3(date, local, remote, st.h[date]) : local;
      const val = (o, k) => (o && o[k]) || '';
      const safe = /^c-/.test(f) || (TEXTS.includes(f) && (this.boxesOk || val(next, f) === val(local, f)));
      if (!safe) { const h = this.held.get(date); if (!h || h.rev < row.rev) this.held.set(date, row); return false; }
    }
    this.held.delete(date);
    this.applying = true;
    try {
      if (!dirty || (!local && rOk)) {
        /* nothing changed here since the last sync (or deleted here but changed elsewhere: the change wins) */
        if (rOk) S.days[date] = remote; else delete S.days[date];
        queueWrite(date, 100);
      } else if (local && rOk) {
        /* changed on both: put together part by part; sent next if it differs from the server's */
        S.days[date] = merge3(date, local, remote, st.h[date]);
        queueWrite(date, 100);
        this.resend(S.days[date], remote);
      } else this.resend(local, null); /* deleted elsewhere but changed here: this phone's version is kept and sent */
    } finally { this.applying = false; }
    this.syncBoxes(date);
    /* from now on the server's version is what both sides changed from */
    st.h[date] = rOk ? dayBase(remote) : null;
    st.base[date] = row.rev;
    this.mark(date);
    return true;
  },
  applySettings(row) {
    const st = this.st;
    if (!row || row.rev <= st.setRev) return false;
    const remote = normSettings(Object.assign({}, row.data, { reminder: S.settings.reminder }));
    const before = setPrint(S.settings);
    this.applying = true;
    try {
      S.settings = this.setDirty() ? mergeSet3(S.settings, remote, st.setH) : remote;
      queueWrite('@s', 100);
      applyTheme();
    } finally { this.applying = false; }
    st.setH = setBase(remote);
    st.setRev = row.rev;
    this.mark('@s');
    if (setPrint(S.settings) !== before) this.settingsChanged = true;
    return true;
  },
  async pushDay(date) {
    const st = this.st;
    for (let tries = 0; tries < 4; tries++) {
      const e = this.live(date), sent = e ? clone(e) : null;
      const r = await Cloud.rpc('sd_push_day', { p_date: date, p_data: sent, p_base: st.base[date] || 0 });
      if (!r) throw Object.assign(new Error('server'), { kind: 'server' });
      if (r.ok) { st.base[date] = r.rev; st.h[date] = dayBase(sent); this.mark(date); return; }
      if (!r.rev) { st.base[date] = 0; continue; } /* the server lost it (e.g. its database was reset): add it again */
      /* changed elsewhere in the meantime: merge with the server's version and try again */
      this.applyDay({ date, data: r.data, rev: r.rev, seq: r.seq });
      if (this.held.has(date) || !this.dayDirty(date)) return;
    }
  },
  async pushSettings() {
    const st = this.st;
    for (let tries = 0; tries < 4; tries++) {
      const sent = clone(S.settings);
      const r = await Cloud.rpc('sd_push_settings', { p_data: cloudSettings(sent), p_base: st.setRev || 0 });
      if (!r) throw Object.assign(new Error('server'), { kind: 'server' });
      if (r.ok) { st.setRev = r.rev; st.setH = setBase(sent); this.mark('@s'); return; }
      if (!r.rev) { st.setRev = 0; continue; }
      this.applySettings({ data: r.data, rev: r.rev });
      if (!this.setDirty()) return;
    }
  },
  /* pull what changed on other phones, then send what changed here */
  async run(force) {
    if (!this.on() || S.mode !== 'ready') return;
    if (S.importing) { this.schedule(8000); return; }
    if (this.busy) { this.again = true; return; }
    /* a sheet may be holding one of the days: bring in other phones' changes once it is closed
       (a day being typed into on 오늘 is kept aside by applyDay instead) */
    if (!force && Sheets.length) { this.schedule(8000); return; }
    this.busy = true; this.status = 'busy'; this.paint();
    let changed = false;
    try {
      const st = this.st;
      for (const [d, row] of Array.from(this.held)) if ((!this.typingOn(d) || this.boxesOk) && this.applyDay(row)) changed = true;
      /* a little overlap: two changes saved at the same moment can become visible out of order */
      let from = Math.max(0, st.lastSeq - 50);
      for (;;) {
        const rows = await Cloud.select('sd_days', `select=date,data,rev,seq&seq=gt.${from}&order=seq.asc&limit=500`);
        for (const row of rows) { if (this.applyDay(row)) changed = true; if (row.seq > st.lastSeq) st.lastSeq = row.seq; }
        if (rows.length < 500) break;
        from = rows[rows.length - 1].seq;
      }
      /* days kept aside are pulled again if the app is closed before they are applied */
      for (const row of this.held.values()) if (Number.isFinite(row.seq)) st.lastSeq = Math.min(st.lastSeq, Math.max(0, row.seq - 1));
      const srows = await Cloud.select('sd_settings', 'select=data,rev,seq');
      if (srows[0] && this.applySettings(srows[0])) changed = true;
      const dates = new Set(Object.keys(S.days).concat(Object.keys(st.base)));
      for (const d of dates) if (!this.held.has(d) && this.dayDirty(d)) await this.pushDay(d);
      if (this.setDirty()) await this.pushSettings();
      st.lastAt = Date.now();
      this.status = 'idle'; this.err = null;
      if (this.held.size) this.schedule(8000);
    } catch (e) {
      this.status = 'error'; this.err = e && e.kind ? e.kind : 'network';
      if (['network', 'offline', 'server', 'rate-limit'].includes(this.err)) this.schedule(60000);
      /* found while syncing by itself: say it once, the records stay on this phone meanwhile */
      if (this.err === 'signed-out' && !force && !this.toldOut) { this.toldOut = true; toast('로그인이 풀렸어요. 기록은 이 폰에 그대로 있어요.', { action: '로그인', onAction: openLogin }); }
    } finally {
      this.busy = false;
      await this.saveNow();
      if (changed) softRender();
      this.reopenSettings();
      this.paint();
      if (this.again) { this.again = false; this.schedule(500); }
      else if (this.status === 'idle') this.syncAudio();
    }
  },
  /* recordings: send new ones, bring the ones this phone doesn't have, remove deleted ones from the server.
     One recording that fails is tried again later; the others go on. */
  async syncAudio() {
    const st = this.st;
    if (!this.on() || !st.audio || this.audioBusy) return;
    if (st.wifiOnly && cellular()) { this.audioNote = 'wifi'; this.paint(); return; }
    this.audioBusy = true; this.audioNote = '';
    let failed = 0;
    const now = Date.now(), later = aud => { this.skip[aud] = Date.now() + 30 * 60e3; failed++; };
    const stop = e => ['offline', 'signed-out', 'no-config', 'bad-key'].includes(e && e.kind);
    try {
      const refs = new Map();
      for (const d in S.days) for (const r of S.days[d].recs || []) if (r.aud) refs.set(r.aud, r);
      const ok = aud => !(this.skip[aud] > now);
      const up = Array.from(refs.keys()).filter(a => !st.up[a] && !st.big[a] && AUD.has(a) && ok(a));
      let n = 0;
      for (const aud of up) {
        if (!this.on() || !st.audio) break;
        this.audioNote = `올리는 중 ${++n}/${up.length}`; this.paint();
        const a = await Store.get('audio', aud);
        if (!a || !a.blob) continue;
        if (a.blob.size > AUDIO_MAX_CLOUD) { st.big[aud] = 1; continue; }
        try { await Cloud.upload(aud, a.blob, a.mime); st.up[aud] = 1; }
        catch (e) { if (e.kind === 'too-big') st.big[aud] = 1; else if (stop(e)) throw e; else later(aud); }
        this.save();
      }
      const down = Array.from(refs.keys()).filter(a => !AUD.has(a) && !this.missed(a) && ok(a));
      n = 0;
      for (const aud of down) {
        if (!this.on() || !st.audio) break;
        this.audioNote = `받는 중 ${++n}/${down.length}`; this.paint();
        try { await this.fetchAudio(aud, refs.get(aud)); }
        catch (e) { if (e.kind === 'not-found') st.miss[aud] = Date.now(); else if (stop(e)) throw e; else later(aud); }
      }
      /* recordings no longer in any day (deleted here or on another phone) leave the server a day later — not at
         once, so one that is only missing for a moment while phones catch up is not lost */
      for (const aud of Object.keys(st.up)) {
        if (!this.on() || !st.audio) break;
        if (refs.has(aud)) { delete st.gone[aud]; continue; }
        if (!st.gone[aud]) { st.gone[aud] = now; this.save(); continue; }
        if (now - st.gone[aud] < 86400e3 || !ok(aud)) continue;
        try { await Cloud.remove(aud); delete st.up[aud]; delete st.gone[aud]; this.save(); }
        catch (e) { if (stop(e)) throw e; later(aud); }
      }
      for (const aud of Object.keys(st.gone)) if (!st.up[aud]) delete st.gone[aud];
      for (const m of [st.big, st.miss]) for (const aud of Object.keys(m)) if (!refs.has(aud)) delete m[aud];
      this.audioNote = failed ? 'partial' : '';
    } catch (e) {
      this.audioNote = 'error';
    } finally {
      this.audioBusy = false; this.saveNow(); this.paint();
    }
  },
  /* whether a recording that isn't on this phone can be brought from the server */
  canFetch(aud) { return !!(this.on() && this.st.audio && !this.st.big[aud]); },
  /* not on the server a little while ago (the phone that made it may not have sent it yet): tried again later */
  missed(aud) { const m = this.st && this.st.miss[aud]; return !!(m && Date.now() - m < 10 * 60e3); },
  async fetchAudio(aud, r) {
    const blob = await Cloud.download(aud);
    const mime = (r && r.mime) || blob.type || 'audio/mp4';
    const b = new Blob([blob], { type: mime });
    await Store.put('audio', aud, { blob: b, mime, size: b.size, name: (r && r.title) || '', at: Date.now() });
    AUD.add(aud);
    this.st.up[aud] = 1; delete this.st.miss[aud];
    this.save();
    return b;
  },
  /* the settings sheet holds the old practice items: it is opened again with the new ones (closing what is on it).
     Not while another flow owns the sheets (logout) or a sheet above guards its closing (an update being
     installed): then it waits and happens when that is over. */
  reopenSettings() {
    if (!this.settingsChanged) return;
    const blk = $('#cloud-block'), i = blk ? Sheets.findIndex(x => x.sheet.contains(blk)) : -1;
    if (i < 0) { this.settingsChanged = false; return; } /* not open: it shows the new ones when opened */
    if (this.quiet || Sheets.slice(i + 1).some(x => x.beforeClose)) return;
    this.settingsChanged = false;
    for (let j = Sheets.length - 1; j >= i; j--) closeSheet(Sheets[j], true);
    setTimeout(openSettings, 320);
  },
  /* the settings block redraws itself while it is open; focus stays on the same control, and a new state is read out */
  paint() {
    const el = $('#cloud-block');
    if (!el) return;
    const a = document.activeElement, key = a && el.contains(a) ? (a.dataset.fk ? `[data-fk="${a.dataset.fk}"]` : a.getAttribute('aria-label') ? `[aria-label="${a.getAttribute('aria-label')}"]` : null) : null;
    const said = el.dataset.said || '';
    const nb = CloudBlock();
    el.replaceWith(nb);
    if (key) { const t = nb.querySelector(key); if (t && !t.disabled) t.focus({ preventScroll: true }); }
    if (nb.dataset.said && nb.dataset.said !== said) announce(nb.dataset.said);
  },
  errText() {
    return ({ 'signed-out': '로그인이 풀렸어요. 다시 로그인해 주세요.', 'no-tables': '서버에 아직 표가 없어요. Supabase에서 setup.sql을 실행해 주세요.', offline: '인터넷이 연결되지 않았어요. 연결되면 다시 맞춰요.', network: '서버에 닿지 않았어요. 잠시 뒤 다시 맞춰요.', server: '서버에서 오류가 났어요. 잠시 뒤 다시 맞춰요.', 'rate-limit': '서버가 잠깐 바빠요. 로그인은 그대로예요. 잠시 뒤 다시 맞춰요.', 'bad-key': '서버 키가 바뀌었어요. 로그인은 그대로예요. ‘서버 바꾸기’로 새 키를 넣어 주세요.' })[this.err] || '동기화하지 못했어요.';
  }
};
/* read out by screen readers without showing anything */
function announce(text) {
  let el = $('#sr-live');
  if (!el) { el = h('div', { id: 'sr-live', class: 'sr-only', 'aria-live': 'polite' }); document.body.append(el); }
  el.textContent = '';
  setTimeout(() => { el.textContent = text; }, 60);
}
const cloudErrText = e => ({ 'no-config': '먼저 서버를 연결해 주세요.', 'bad-url': '주소가 올바르지 않아요. https://로 시작하는 Project URL을 넣어 주세요.', 'bad-key': '키가 맞지 않아요. anon(public) 키를 넣어 주세요.', unreachable: '서버에 닿지 않았어요. 주소를 확인해 주세요.', offline: '인터넷이 연결되지 않았어요.', network: '서버에 닿지 않았어요.', 'rate-limit': '너무 자주 보냈어요. 잠시 뒤에 다시 해 주세요.', 'bad-email': '이메일 주소를 확인해 주세요.', 'bad-code': '번호가 맞지 않거나 시간이 지났어요. 다시 받아 주세요.', 'send-failed': '메일을 보내지 못했어요. 서버의 이메일 설정을 확인해 주세요.', 'not-authorized': '이 이메일로는 번호를 보낼 수 없어요. Supabase 기본 메일은 Supabase 계정(팀원) 이메일로만 가요. 그 이메일로 로그인하거나 설명서의 메일 설정을 해 주세요.', 'no-signup': '이 서버는 새 가입을 막아 두었어요. 전에 로그인했던 이메일을 넣어 주세요.' })[e && e.kind] || '잠시 뒤에 다시 해 주세요.';
function CloudBlock() {
  const cfg = Cloud.config(), u = Cloud.user(), st = Sync.st;
  const box = h('div', { id: 'cloud-block' });
  const add = (...kids) => box.append(...kids.filter(Boolean));
  if (!cfg) {
    add(h('p', { class: 'hint', style: 'margin-bottom:8px' }, '로그인하면 여러 기기에서 같은 기록과 녹음을 써요. 먼저 내 Supabase 프로젝트를 연결해 주세요 (한 번만).'),
      h('button', { class: 'btn soft sm', 'data-fk': 'cloud-config', onclick: openCloudConfig }, icon('link', 16), '서버 연결하기'));
    return box;
  }
  if (!u || !st || st.uid !== u.id) {
    const out = !u && st && Sync.err === 'signed-out';
    if (out) box.dataset.said = `로그인이 풀렸어요 (${st.email}). 다시 로그인하면 이어서 맞춰요. 이 폰의 기록은 그대로예요.`;
    add(out ? h('p', { class: 'hint warn' }, box.dataset.said) : null,
      h('p', { class: 'hint', style: 'margin-bottom:8px' }, '이메일로 받은 번호로 한 번만 로그인하면, 그다음부터는 자동으로 로그인돼요. 같은 이메일로 로그인한 기기끼리 기록과 녹음이 맞춰져요.'),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn ink sm', 'data-fk': 'cloud-login', onclick: openLogin }, '이메일로 로그인'),
        h('button', { class: 'btn ghost sm', 'data-fk': 'cloud-config', onclick: openCloudConfig }, cfg.custom ? '서버 바꾸기' : '다른 서버 쓰기')));
    return box;
  }
  const when = st.lastAt ? `마지막으로 맞춘 때: ${fmtMD(ymd(new Date(st.lastAt)))} ${fmtHM(st.lastAt)}` : '아직 맞추지 않았어요';
  const state = Sync.status === 'busy' ? '맞추는 중…' : Sync.status === 'error' ? Sync.errText() : when;
  const used = usedAudioIds();
  const upN = Object.keys(st.up).filter(a => used.has(a)).length, bigN = Object.keys(st.big).length;
  const audioLine = !st.audio ? '녹음은 이 폰에만 둬요' : Sync.audioNote === 'wifi' ? '녹음은 Wi-Fi에 연결되면 주고받아요' : Sync.audioNote === 'error' ? '녹음을 주고받다가 멈췄어요. 다음에 이어서 해요.' : Sync.audioNote === 'partial' ? '녹음 몇 개를 주고받지 못했어요. 조금 뒤에 다시 해요.' : Sync.audioNote || `녹음 ${upN}개가 서버에 있어요${bigN ? ` · 50MB가 넘어서 못 올린 녹음 ${bigN}개` : ''}`;
  if (Sync.status !== 'busy') box.dataset.said = state;
  add(
    h('div', { class: 'cloud-me' }, icon('check', 16), h('span', { class: 'clip' }, u.email || st.email), h('span', { class: 'pill blue' }, '자동 로그인')),
    h('p', { class: 'hint' }, '로그아웃하기 전까지 이 폰에서는 계속 로그인돼 있어요.'),
    h('p', { class: 'hint' + (Sync.status === 'error' ? ' warn' : '') }, state),
    h('p', { class: 'hint' }, audioLine),
    h('div', { class: 'btn-row', style: 'margin-top:8px' },
      /* aria-disabled, not disabled: the button keeps focus while it works */
      h('button', { class: 'btn soft sm', 'data-fk': 'cloud-now', 'aria-disabled': Sync.status === 'busy' ? 'true' : null, onclick: () => { if (Sync.status === 'busy') return; if (Sync.err === 'signed-out' || !Cloud.user()) { openLogin(); return; } Sync.run(true); } }, icon('repeat', 16), '지금 맞추기'),
      h('button', { class: 'btn ghost sm', 'data-fk': 'cloud-out', onclick: () => confirmSheet({ title: '로그아웃할까요?', text: '이 폰의 기록과 녹음은 그대로 남아요. 자동 로그인이 풀려서, 다시 맞추려면 이메일 번호로 다시 로그인해야 해요.', ok: '로그아웃', onOk: logOut }) }, '로그아웃'),
      Sync.err === 'bad-key' ? h('button', { class: 'btn ghost sm', onclick: openCloudConfig }, '서버 바꾸기') : null,
      h('button', { class: 'btn ghost sm', 'data-fk': 'cloud-out-others', onclick: () => confirmSheet({ title: '다른 기기를 모두 로그아웃할까요?', text: '이 폰을 뺀 다른 폰·태블릿의 자동 로그인이 모두 풀려요. 폰을 잃어버렸을 때 써요. 그 기기에서 아직 보내지 못한 기록은 그 기기에만 남아요.', ok: '모두 로그아웃', danger: true, onOk: async () => { try { await Cloud.signOutOthers(); toast('다른 기기를 모두 로그아웃했어요'); } catch (e) { toast(e && e.kind === 'signed-out' ? '로그인이 풀렸어요. 다시 로그인해 주세요.' : '로그아웃하지 못했어요. 인터넷을 확인해 주세요.'); } } }) }, '다른 기기 로그아웃')),
    ToggleRow('녹음도 맞추기', st.audio, v => { st.audio = v; Sync.saveNow(); if (v) Sync.syncAudio(); Sync.paint(); }, '녹음 파일도 서버에 올리고 다른 기기에서 받아요. 무료 서버는 모두 합쳐 1GB까지예요.', 'mic'),
    navigator.connection ? ToggleRow('Wi-Fi에서만 녹음 주고받기', st.wifiOnly, v => { st.wifiOnly = v; Sync.saveNow(); Sync.syncAudio(); }, '데이터 요금이 나가지 않게 해요. 글 기록은 언제나 맞춰요.', 'down') : null);
  return box;
}
/* sends what is left first; if something can't be sent, asks before going on */
async function logOut() {
  const t = toastProgress('남은 기록을 보내는 중…');
  Sync.quiet = true; /* this flow owns the sheets until it is done */
  try {
    await Sync.idle(); await Sync.run(true); await Sync.idle();
    /* recordings too: the upload that the sync started, or one more pass */
    await Sync.audioIdle();
    if (Sync.status === 'idle' && Sync.unsentAudio() && !(Sync.st.wifiOnly && cellular())) { t.set('녹음을 올리는 중…'); await Sync.syncAudio(); await Sync.audioIdle(); }
  } finally { Sync.quiet = false; }
  t.done();
  const dirty = Sync.anyDirty(), audio = Sync.unsentAudio();
  if (dirty || audio) {
    const what = [dirty ? '이 폰에서 고친 기록 일부' : '', audio ? `녹음 ${audio}개` : ''].filter(Boolean).join('와 ');
    const go = await askSheet({ title: '아직 보내지 못한 기록이 있어요', text: `지금 로그아웃하면 ${what}가 다른 기기에 가지 않아요. 이 폰에는 그대로 남고, 다시 로그인하면 그때 보내요. 이 폰을 지우거나 넘길 거라면 먼저 인터넷(Wi-Fi)에 연결해서 보내 주세요.`, ok: '그래도 로그아웃', no: '취소', danger: true });
    if (!go) { Sync.paint(); Sync.reopenSettings(); return; }
  }
  clearTimeout(Sync.timer);
  await Cloud.signOut();
  Sync.err = null; Sync.status = 'idle'; Sync.paint();
  Sync.reopenSettings();
  toast('로그아웃했어요');
}
function openCloudConfig() {
  const cur = Cloud.config();
  const url = h('input', { class: 'input', type: 'url', inputmode: 'url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'https://xxxx.supabase.co', value: cur ? cur.url : '', 'aria-label': 'Project URL' });
  const key = h('textarea', { class: 'input', rows: 3, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'eyJhbGciOi… 또는 sb_publishable_…', 'aria-label': 'anon public 키' });
  key.value = cur ? cur.key : '';
  const msg = h('p', { class: 'hint', role: 'status' });
  let s = null;
  const ok = h('button', { class: 'btn ink', onclick: async () => {
    ok.disabled = true; msg.textContent = '연결을 확인하는 중…';
    try { await Cloud.setConfig(url.value, key.value); closeSheet(s, true); toast('서버를 연결했어요'); Sync.paint(); openLogin(); }
    catch (e) { msg.textContent = cloudErrText(e); ok.disabled = false; }
  } }, '연결하기');
  s = openSheet({ title: '서버 연결', body: h('div', null,
    h('p', { class: 'hint', style: 'margin-bottom:10px' }, 'Supabase > Project Settings > API(또는 Data API)에서 두 값을 복사해 넣어요. 이 폰에만 저장돼요.'),
    field('Project URL', url), field('anon public 키 (publishable)', key), msg,
    Cloud.config() && Cloud.config().custom ? h('button', { class: 'btn ghost danger sm', style: 'margin-top:8px', onclick: () => { Cloud.clearConfig(); closeSheet(s, true); Sync.paint(); toast('서버 연결을 지웠어요'); } }, '연결 지우기') : null),
  foot: [ok] });
}
function openLogin() {
  if (!Cloud.config()) { openCloudConfig(); return; }
  let step = 'email', email = Cloud.lastEmail() || (Sync.st && Sync.st.email) || '', s = null, busy = false;
  const body = h('div', { class: 'login' });
  const msg = h('p', { class: 'hint', role: 'status', 'aria-live': 'polite' });
  const draw = () => {
    if (step === 'email') {
      const inp = h('input', { class: 'input', type: 'email', inputmode: 'email', autocomplete: 'email', autocapitalize: 'off', spellcheck: 'false', placeholder: 'me@example.com', value: email, 'aria-label': '이메일', 'data-autofocus': '' });
      const send = async () => {
        if (busy) return;
        email = inp.value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = '이메일 주소를 확인해 주세요.'; return; }
        busy = true; msg.textContent = '메일을 보내는 중…';
        try { await Cloud.sendCode(email); step = 'code'; msg.textContent = ''; draw(); }
        catch (e) { msg.textContent = cloudErrText(e); }
        busy = false;
      };
      bindEnter(inp, send);
      body.replaceChildren(h('p', { class: 'lead' }, '이메일로 로그인 번호를 보내 드려요. 이 폰에서는 한 번만 로그인하면 로그아웃하기 전까지 자동으로 로그인돼요.'), field('이메일', inp), msg,
        h('button', { class: 'btn ink wide', style: 'margin-top:10px', onclick: send }, '번호 받기'));
      setTimeout(() => inp.focus(), 320);
    } else {
      const inp = h('input', { class: 'input code', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: '123456', 'aria-label': '받은 번호' });
      inp.addEventListener('input', () => inp.classList.toggle('long', inp.value.length > 12));
      const verify = async () => {
        if (busy) return;
        /* a pasted login link from the email works too */
        const link = Cloud.linkToken(inp.value);
        const code = link ? inp.value.trim() : inp.value.replace(/\D/g, '');
        if (!link && code.length < 6) { msg.textContent = '메일로 받은 번호(6자리 이상)를 모두 넣어 주세요. 메일에 번호 대신 링크만 있으면 그 링크를 복사해서 넣어도 돼요.'; return; }
        busy = true; msg.textContent = '확인하는 중…';
        try { await Cloud.verifyCode(email, code); }
        catch (e) { msg.textContent = cloudErrText(e); busy = false; return; }
        /* logged in: the sheet closes right away, the first sync goes on in the background (계정·동기화 shows it) */
        await afterLogin(() => closeSheet(s, true));
        busy = false;
      };
      bindEnter(inp, verify);
      body.replaceChildren(h('p', { class: 'lead' }, `${email} 주소로 보낸 메일의 번호를 넣어 주세요. 안 보이면 스팸함도 확인해 주세요.`), field('번호', inp),
        h('p', { class: 'hint' }, '메일에 번호 없이 링크(Sign in)만 있으면, 링크를 누르지 말고 길게 눌러 복사해서 여기에 붙여 넣어도 돼요. 한 번 누른 링크는 다시 못 써요.'), msg,
        h('button', { class: 'btn ink wide', style: 'margin-top:10px', onclick: verify }, '로그인'),
        h('div', { class: 'btn-row', style: 'margin-top:6px' },
          h('button', { class: 'btn ghost sm', onclick: async () => { if (busy) return; busy = true; msg.textContent = '다시 보내는 중…'; try { await Cloud.sendCode(email); msg.textContent = '다시 보냈어요.'; } catch (e) { msg.textContent = cloudErrText(e); } busy = false; } }, '번호 다시 받기'),
          h('button', { class: 'btn ghost sm', onclick: () => { step = 'email'; msg.textContent = ''; draw(); } }, '이메일 바꾸기')));
      setTimeout(() => inp.focus(), 50);
    }
  };
  draw();
  s = openSheet({ title: '로그인', body });
}
/* a yes/no question that resolves false when the sheet is closed any other way */
function askSheet({ title, text, ok, no, danger }) {
  return new Promise(res => {
    let s = null, answered = false;
    const yes = h('button', { class: 'btn ' + (danger ? 'redb' : 'ink'), onclick: () => { answered = true; closeSheet(s, true); res(true); } }, ok || '확인');
    const nope = h('button', { class: 'btn soft', 'data-autofocus': '', onclick: () => closeSheet(s, true) }, no || '취소');
    s = openSheet({ title, body: h('p', { class: 'confirm-text' }, text || ''), foot: [nope, yes], onClose: () => { if (!answered) res(false); } });
  });
}
/* the first time on this phone: what is here and what is on the server are put together.
   ready() is called once it is settled (before the first sync, which can take a while) */
async function afterLogin(ready) {
  const u = Cloud.user();
  if (!u) { if (ready) ready(); return; }
  const old = Sync.st;
  if (old && old.uid !== u.id && entryDates().length) {
    const go = await askSheet({ title: '다른 계정의 기록이 있어요', text: `이 폰의 기록은 ${old.email || '다른 계정'} 계정과 맞추던 기록이에요. ${u.email} 계정에 합칠까요?`, ok: '합치기', no: '로그인 취소' });
    if (!go) { await Cloud.signOut(); Sync.paint(); if (ready) ready(); return; }
  }
  if (!old || old.uid !== u.id) { Sync.st = Sync.blank(u); Sync.pend.clear(); Sync.held.clear(); }
  else Sync.st.email = u.email;
  Sync.err = null; Sync.toldOut = false;
  await Sync.saveNow();
  if (ready) ready();
  toast(entryDates().length ? '로그인했어요. 이 폰의 기록과 서버의 기록을 맞추는 중이에요' : '로그인했어요. 기록을 받아 오는 중이에요');
  Sync.paint();
  await Sync.run(true);
  if (Sync.status === 'idle') toast('기록을 맞췄어요');
  else toast(Sync.errText());
}

/* ================= 앱 업데이트 (in the app, no reinstall) ================= */
let checking = null, checkingManual = false;
async function checkUpdate(manual) {
  if (!OTA.isNative && !manual) return;
  if (checking) {
    /* a check is on its way: a manual one reports itself; an automatic one is waited for and then reported */
    if (!manual || checkingManual) return;
    checkingManual = true; /* further taps wait with this one */
    const t = toastProgress('업데이트를 확인하는 중…');
    await checking.catch(() => {});
    t.done();
    if (S.update && !S.updateApk) openUpdate(S.update); else return checkUpdate(true);
    return;
  }
  const u = lsGet(LS_UI, {});
  if (!manual && u.otaAt && Date.now() - u.otaAt < 6 * 3600e3) {
    /* checked a little while ago: show what was found then (the app may have been closed since) */
    if (!S.update && u.otaNew) {
      const cur = await OTA.current();
      if (cur && u.otaNew.code > cur.code && u.otaNew.code !== OTA.state().bad) { S.update = u.otaNew; await noteApk(); softRender(); }
    }
    return;
  }
  let done = null;
  checking = new Promise(res => { done = res; });
  checkingManual = !!manual;
  const t = manual ? toastProgress('업데이트를 확인하는 중…') : null;
  try {
    const r = await OTA.check();
    uiSet('otaAt', Date.now());
    uiSet('otaNew', r.latest ? { code: r.latest.code, version: r.latest.version, notes: r.latest.notes, minApk: r.latest.minApk } : null);
    S.update = r.latest;
    await noteApk();
    if (t) t.done();
    if (r.latest) { if (manual) openUpdate(r.latest); else softRender(); }
    else if (manual && r.cur && r.published && r.published.code > r.cur.code) {
      /* published, but it didn't start on this phone before: offered again only when asked */
      toast(`새 버전 ${r.published.version}이(가) 이 폰에서 제대로 열리지 않아서 쉬고 있어요.`, { action: '다시 해 보기', onAction: () => { OTA.forgive(r.published.code); S.update = r.published; openUpdate(r.published); } });
    }
    else if (manual) toast(r.cur ? `최신 버전이에요 (${r.cur.version})` : '버전 정보를 읽지 못했어요');
  } catch (e) {
    if (t) t.done(e && /signature|bad-/.test(e.message) ? '업데이트 정보를 믿을 수 없어서 받지 않았어요' : '업데이트를 확인하지 못했어요. 인터넷을 확인해 주세요.');
  } finally { checking = null; done(); }
}
/* a version that needs a newer APK can't be installed from here: no banner on 오늘 for it */
async function noteApk() {
  const L = S.update;
  if (!L || !L.minApk) { S.updateApk = false; return; }
  const v = await Native.version();
  S.updateApk = !!(v && +v.build && +v.build < L.minApk);
}
function UpdateBanner() {
  const L = S.update;
  if (!L || !OTA.isNative) return null;
  const u = lsGet(LS_UI, {});
  if (S.updateApk || (u.otaLater && u.otaLater.code === L.code && Date.now() < u.otaLater.until)) return null;
  const box = h('div', { class: 'banner news update' },
    h('b', null, `새 버전이 나왔어요 (${L.version})`),
    L.notes && L.notes.length ? h('ul', null, L.notes.slice(0, 3).map(n => h('li', null, n))) : null,
    h('div', { class: 'btn-row', style: 'margin-top:8px' },
      h('button', { class: 'btn ink sm', 'data-fk': 'ota-open', onclick: () => openUpdate(L) }, icon('down', 16), '업데이트'),
      h('button', { class: 'btn ghost sm', onclick: () => {
        uiSet('otaLater', { code: L.code, until: Date.now() + 3 * 86400e3 });
        /* focus goes on to what follows, not lost with the banner */
        const next = box.nextElementSibling;
        box.remove();
        if (next) { if (!next.hasAttribute('tabindex')) next.setAttribute('tabindex', '-1'); next.focus({ preventScroll: true }); }
        toast('설정 > 앱 정보에서 언제든 업데이트할 수 있어요');
      } }, '나중에')));
  return box;
}
async function openUpdate(L) {
  const info = await Native.version();
  const apk = info && +info.build ? +info.build : 0;
  const needApk = L.minApk && apk && apk < L.minApk;
  const prog = h('div', { class: 'ota-prog', hidden: true, role: 'progressbar', 'aria-label': '받는 중', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 }, h('i'));
  const count = h('p', { class: 'hint', 'aria-hidden': 'true' });
  const msg = h('p', { class: 'hint', role: 'status', 'aria-live': 'polite' });
  let s = null, running = false;
  const go = h('button', { class: 'btn ink', disabled: !!needApk || !OTA.isNative, onclick: async () => {
    if (running) return;
    running = true; go.disabled = true; prog.hidden = false;
    msg.textContent = '새 버전을 받는 중…';
    try {
      await flushWrites();
      /* the list shown may be hours old: install what is newest right now */
      const fresh = await OTA.check();
      const T = fresh.latest;
      if (!T) { S.update = null; running = false; prog.hidden = true; msg.textContent = fresh.cur ? `이미 최신 버전이에요 (${fresh.cur.version}).` : '버전 정보를 읽지 못했어요.'; return; }
      if (T.minApk && apk && apk < T.minApk) { running = false; go.disabled = false; prog.hidden = true; msg.textContent = '이 버전은 새 설치 파일(APK)이 필요해요. 새 APK를 받아 설치해 주세요.'; return; }
      S.update = T;
      let said = 0;
      /* the page reloads from the new copy at the end of apply: everything typed is on disk first (and again
         just before the switch, for what changed during the download) */
      await flushWrites(); await Sync.saveNow();
      await OTA.apply(T, (done, total, fetched) => {
        const pct = Math.round(done / total * 100);
        prog.firstChild.style.width = `${pct}%`; prog.setAttribute('aria-valuenow', pct);
        count.textContent = `받는 중 ${done}/${total}${fetched ? ` · 새 파일 ${fetched}개` : ''}`;
        if (pct >= said + 25) { said = pct - pct % 25; msg.textContent = `받는 중 ${said}%`; }
      }, async () => { await flushWrites(); await Sync.saveNow(); });
      count.textContent = '';
      msg.textContent = '새 버전으로 다시 열어요…';
    } catch (e) {
      running = false; go.disabled = false; prog.hidden = true;
      msg.textContent = e && /bad-hash/.test(e.message) ? '받은 파일이 올바르지 않아서 멈췄어요. 잠시 뒤에 다시 해 주세요.' : '업데이트하지 못했어요. 인터넷을 확인하고 다시 해 주세요.';
    }
  } }, '지금 업데이트');
  s = openSheet({ title: `업데이트 ${L.version}`, body: h('div', { class: 'ota' },
    L.notes && L.notes.length ? h('ul', { class: 'ota-notes' }, L.notes.map(n => h('li', null, n))) : h('p', { class: 'hint' }, '새 버전이 나왔어요.'),
    needApk ? h('p', { class: 'banner warn' }, '이 버전은 새 설치 파일(APK)이 필요해요. 새 APK를 받아 설치해 주세요.') : h('p', { class: 'hint' }, '기록과 녹음은 그대로예요. 바뀐 파일만 받아서 앱 안에서 바꾸고, 잠깐 다시 열려요.'),
    !OTA.isNative ? h('p', { class: 'hint' }, '안드로이드 앱에서만 업데이트할 수 있어요.') : null,
    prog, count, msg),
  foot: [go], beforeClose: () => !running || (toast('받는 중이에요. 잠시만 기다려 주세요'), false) });
}
function UpdateRow() {
  const line = h('p', { class: 'hint' }, '소리일기');
  Promise.all([OTA.current(), Native.version()]).then(([cur, v]) => { line.textContent = `소리일기 ${cur ? cur.version : (v ? v.version : '')}${v ? ` · 설치 파일 ${v.version} (${v.build})` : ''}`; });
  return h('div', null, line,
    OTA.isNative ? h('button', { class: 'btn soft sm', style: 'margin-top:6px', 'data-fk': 'ota-check', onclick: () => checkUpdate(true) }, icon('repeat', 16), '업데이트 확인') : null);
}

/* leaving the app: nobody is typing now, so a change from another phone to the day being typed into is put together
   with it (its text boxes show the result at once) and everything is sent before Android may end the app */
function onAppPause() {
  Sync.boxesOk = true;
  flushWrites(); if (document.visibilityState === 'hidden') Piano.clear(); autoBackup(); Sync.run();
}
async function onAppResume() {
  Sync.boxesOk = false;
  if (S.mode === 'error') { S.mode = 'loading'; render(); await loadAll(); }
  else { retrySaves(); followToday(true); }
  if (S.mode === 'ready') { Sync.run(); checkUpdate(false); }
}
/* ================= boot ================= */
function bindViewport() {
  const vv = window.visualViewport;
  let base = window.innerHeight, lastW = window.innerWidth, nativeHeight = 0;
  const upd = () => {
    /* only a text field can bring the keyboard up; any other height change (split screen, pop-up view) is the window */
    const typing = isTyping();
    if (nativeHeight) base = nativeHeight;
    else if (window.innerWidth !== lastW || !typing) { lastW = window.innerWidth; base = window.innerHeight; }
    const vh = vv ? vv.height : window.innerHeight;
    if (!nativeHeight) base = Math.max(base, window.innerHeight);
    const overlay = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
    const root = document.documentElement;
    root.style.setProperty('--kb', (overlay > 80 ? overlay : 0) + 'px');
    root.style.setProperty('--vvh', vh + 'px');
    document.body.classList.toggle('kb', typing && base - vh > 150);
  };
  if (vv) { vv.addEventListener('resize', upd); vv.addEventListener('scroll', upd); }
  Native.onWindowChange(state => {
    nativeHeight = state.height > 0 ? state.height : 0;
    base = nativeHeight || window.innerHeight;
    lastW = window.innerWidth;
    document.body.classList.toggle('multi-window', !!state.multiWindow);
    upd();
  });
  window.addEventListener('resize', upd);
  document.addEventListener('focusout', () => setTimeout(upd, 60));
  upd();
  const tb = $('.topbar');
  const tbh = () => { if (tb) document.documentElement.style.setProperty('--tb-h', tb.offsetHeight + 'px'); };
  if (tb && window.ResizeObserver) new ResizeObserver(tbh).observe(tb);
  tbh();
  /* 오늘: a control reached by keyboard / TalkBack / switch focus is not left under the sticky bars
     (not the part headings — the bar's jump already places them — and not the bars themselves) */
  document.addEventListener('focusin', ev => {
    const el = ev.target;
    if (S.tab !== 'today' || document.body.classList.contains('kb') || !el || !el.closest || !el.closest('#view') || el.closest('.tnav') || el.classList.contains('tg-t')) return;
    let fv = false;
    try { fv = el.matches(':focus-visible'); } catch (e) { fv = false; }
    if (!fv) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== el) return;
      const t = el.getBoundingClientRect().top, sb = stickyBottom();
      if (t < sb) window.scrollBy(0, t - sb - 8);
    });
  });
  /* keep what you're typing above the keyboard */
  document.addEventListener('focusin', ev => {
    const el = ev.target;
    if (!isTyping() || !el || !el.getBoundingClientRect) return;
    setTimeout(() => {
      if (document.activeElement !== el) return;
      const vh = vv ? vv.height : window.innerHeight;
      const r = el.getBoundingClientRect();
      if (r.bottom > vh - 24 || r.top < stickyBottom() + 6) el.scrollIntoView({ block: el.tagName === 'TEXTAREA' && r.height > vh * 0.5 ? 'start' : 'center', behavior: smooth() });
    }, 320);
  });
}
function followToday(fromResume) {
  if (!(S.follow && S.mode === 'ready' && S.date !== todayStr())) return;
  S.date = todayStr();
  /* back in the app on a new day: fields and drafts are saved, so dropping the focus loses nothing,
     and taps must not land on yesterday. The clock tick never does this (someone may be typing at midnight). */
  if (fromResume === true && !S.sheetOpen && isTyping()) document.activeElement.blur();
  softRender();
}
function bindGlobal() {
  $$('.tab').forEach(b => { b.id = `main-tab-${b.dataset.tab}`; b.setAttribute('aria-controls', 'view'); });
  document.addEventListener('keydown', ev => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) return;
    const tab = ev.target.closest('[role="tab"]');
    const list = tab && tab.closest('[role="tablist"]');
    if (!list) return;
    const tabs = $$('[role="tab"]', list), i = tabs.indexOf(tab);
    const j = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    ev.preventDefault();
    tabs[j].click();
    tabs[j].focus({ preventScroll: true });
  });
  $$('.tab').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.tab;
    haptic(5);
    if (S.tab === t) {
      if (t === 'today' && S.date !== todayStr()) { goDate(todayStr()); return; }
      window.scrollTo({ top: 0, behavior: smooth() });
      return;
    }
    if (t === 'today' && S.date !== todayStr() && S.follow) S.date = todayStr();
    go(t);
  }));
  $('#btn-settings').addEventListener('click', openSettings);
  $('#save-state').addEventListener('click', retrySaves);
  $('#tb-timer').addEventListener('click', () => { const tm = lsGet(LS_TIMER, null); if (tm) goDate(tm.date); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && Sheets.length) closeSheet(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { flushWrites(); Piano.clear(); autoBackup(); }
    else followToday(true);
  });
  window.addEventListener('pagehide', () => { flushWrites(); });
  if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) { /* old webview */ } }
  bindViewport();
  NowPlaying.bind();
  let ticks = 0;
  setInterval(() => { tickTimer(); if (++ticks % 30 === 0) followToday(); }, 1000);
  /* Android back button: sheet → keyboard → tab → today → leave */
  let lastBack = 0;
  Native.onBack(() => {
    if (Sheets.length) { closeSheet(); return; }
    if (isTyping()) { const kb = document.body.classList.contains('kb'); document.activeElement.blur(); if (kb) return; }
    if (S.tab !== 'today') { go('today'); return; }
    if (S.date !== todayStr()) { goDate(todayStr()); return; }
    if (Date.now() - lastBack < 2000) { flushWrites(); Native.minimize(); return; }
    lastBack = Date.now();
    toast('한 번 더 누르면 앱을 닫아요');
  });
  Native.onPause(onAppPause);
  Native.onResume(onAppResume);
  window.addEventListener('online', () => Sync.run());
  setInterval(() => { if (document.visibilityState === 'visible') Sync.run(); }, 5 * 60000);
}
async function takeShared(list) {
  const files = [];
  let big = 0;
  for (const f of list) {
    if (f && f.size > MAX_AUDIO) { big++; continue; }
    try { files.push(await Files.readShared(f)); } catch (e) { console.warn(e); }
  }
  if (big) toast(`300MB보다 큰 파일 ${big}개는 넣을 수 없어요`);
  if (!files.length) { if (!big) toast('받은 파일을 읽지 못했어요'); return; }
  if (S.mode !== 'ready') return;
  const date = S.tab === 'today' ? S.date : todayStr();
  openImport(date, files, 'share');
}
/* the crash report Android kept (MainActivity): shown once so it can be copied and sent */
function openCrash(text) {
  const lines = String(text).split('\n'), at = +lines[0];
  const body = h('div', null,
    h('p', { class: 'hint' }, `${at ? new Date(at).toLocaleString('ko-KR') + '에 ' : ''}앱이 멈춘 기록이에요. 복사해서 보내 주시면 원인을 찾는 데 도움이 돼요. 기록과 녹음은 그대로예요.`),
    h('pre', { class: 'input', style: 'white-space:pre-wrap;font-size:11.5px;max-height:50vh;overflow:auto;margin-top:10px' }, lines.slice(1).join('\n')));
  const copy = h('button', { class: 'btn ink', onclick: () => { navigator.clipboard.writeText(text).then(() => toast('복사했어요'), () => toast('복사하지 못했어요')); } }, icon('copy', 18), '복사');
  openSheet({ title: '앱이 멈춘 기록', body, foot: [copy] });
}
let booted = false;
function afterLoad() {
  if (booted || S.mode !== 'ready') return;
  booted = true;
  /* the share folder is tidied only after the files shared at start were read (an older APK copies them there) */
  Native.onShared(takeShared).finally(() => Files.clearShareCache());
  setTimeout(() => { if (!Sheets.length) offerDraft(); }, 800);
  OTA.confirmBoot().then(() => { const v = OTA.takeUpdated(); if (v) toast(`${v} 버전으로 업데이트했어요`); }).catch(() => {});
  setTimeout(() => checkUpdate(false), 5000);
  Native.lastCrash().then(t => { if (t) setTimeout(() => toast('지난번에 앱이 갑자기 멈췄어요', { action: '기록 보기', onAction: () => openCrash(t) }), 1500); });
  if (Sync.on()) setTimeout(() => Sync.run(), 1500);
  if (!Native.isNative || window.SD_TEST) window.__sdTest = { openImport, openRecDetail, exportBackup, backupJSON, mergeDay, makeZip, S, normDay, hasContent, mergeSettings, normSettings, restDay, soreSince, insertRoutine, removeRoutine, hissWeek, render, markStop, stopTimer, openPron, openGuide, openAfterSheet, summaryText, drillsAllDone, tickTimer, Sync, Cloud, OTA, openLogin, openUpdate, checkUpdate, fp, queueWrite, flushWrites, storeAudio, audioBlob, AUD, afterLogin, audioWhy: () => audioWhy, onAppPause, onAppResume, Synth, Piano, Sound, openScaleTrainer, merge3, mergeList, mergeSet3, dayBase, setBase, bookPlan, drillPat, drillList, openSession, bookRound, activeFocus, setFocus, openWeaknessGuide };
  const R = S.settings.reminder;
  /* the switch stays on: once notifications are allowed again, the reminder comes back by itself */
  if (R.on) Native.ensureReminder(R.h, R.m, REMIND_TEXT).catch(() => {});
  setTimeout(() => autoBackup(), 4000);
}
/* what lyrics.js (가사 노트) needs from here */
window.SDUI = {
  h, icon, openSheet, closeSheet, confirmSheet, toast, haptic, autoTA, field, segBtn, bindEnter, guardUnsaved,
  /* the song's saved details (S.settings.songs), made when missing; save() after changing it */
  songMeta(key) { let m = S.settings.songs.find(x => x.k === key); if (!m) { m = { k: key, artist: '', memo: '', status: '', cat: null }; S.settings.songs.push(m); } return m; },
  save: touchSettings,
  flush: flushWrites,
  openUrl: url => Native.openUrl(url)
};
async function init() {
  Player.init();
  bindGlobal();
  render();
  await loadAll();
}
init();
})();
