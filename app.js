/* Expense Diary — daily expense tracker */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS_KEY = 'khoroch_khata_v1';
const APP_VERSION = 16; // keep in step with CACHE in sw.js
const APP_VERSION_NAME = (APP_VERSION / 10).toFixed(1); // shown to people: 16 → "1.6"

/* ================= STATE ================= */
function defaultState() {
  return { expenses: [], incomes: [], loans: [], customCats: [], customItems: {}, hidden: { cats: [], items: {} }, settings: { lang: 'both' }, lastBackup: null, hideInstall: false };
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_KEY));
    if (s && Array.isArray(s.expenses)) {
      const d = defaultState();
      return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) } };
    }
  } catch (e) { /* ignore */ }
  return defaultState();
}
let state = loadState();
function learnCustomHindi() {
  if (typeof HI_NAMES === 'undefined') return;
  Object.values(state.customItems || {}).flat().forEach(it => { if (it && it.hi && !HI_NAMES[it.en]) HI_NAMES[it.en] = it.hi; });
}
learnCustomHindi();
function saveState() {
  syncLoanEntries();
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
  catch (e) { toast(tx('সেভ করা যায়নি! ফোনের স্টোরেজ দেখুন', 'Could not save! Check storage')); }
}

/* ================= HELPERS ================= */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lang = () => state.settings.lang;
// interface text: Bangla, Hindi (from hi.js) or English ("English + বাংলা" uses English)
const tx = (bn, en) => {
  const l = lang();
  if (l === 'bn') return bn;
  if (l === 'hi') return (typeof HI_UI !== 'undefined' && (HI_UI[en] ?? HI_NAMES[en])) || en;
  return en;
};
const LANGS = [
  { id: 'en', label: 'English', sub: 'English' },
  { id: 'bn', label: 'বাংলা', sub: 'Bangla' },
  { id: 'both', label: 'English + বাংলা', sub: 'English, with Bangla names below' },
  { id: 'hi', label: 'हिन्दी', sub: 'Hindi' },
];
/** bilingual name: shows bn / en / both according to body class */
function nm(bn, en, cls = '') {
  if (lang() === 'hi') {
    const hi = typeof HI_NAMES !== 'undefined' && HI_NAMES[en];
    if (!hi || hi === en) return `<span class="nm ${cls}"><span>${esc(en || bn)}</span></span>`;
    return `<span class="nm ${cls}"><span class="hi">${esc(hi)}</span><span class="en">${esc(en)}</span></span>`;
  }
  if (!en || bn === en) return `<span class="nm ${cls}"><span>${esc(bn || en)}</span></span>`;
  return `<span class="nm ${cls}"><span class="bn">${esc(bn)}</span><span class="en">${esc(en)}</span></span>`;
}
/** UI label: both mode → bangla, otherwise chosen language */
const L = (bn, en) => esc(tx(bn, en));

const pad = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const today = () => ds(new Date());
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const loc = () => ({ bn: 'bn-IN-u-nu-latn', hi: 'hi-IN-u-nu-latn' }[lang()] || 'en-IN');
const fmtDate = (s, opts) => new Intl.DateTimeFormat(loc(), opts).format(pd(s));
const monthLabel = mk => new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric' }).format(pd(mk + '-01'));
const shiftMonth = (mk, n) => { const d = pd(mk + '-01'); d.setMonth(d.getMonth() + n); return ds(d).slice(0, 7); };
const daysInMonth = mk => { const d = pd(mk + '-01'); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const round2 = n => Math.round(n * 100) / 100;
const money = n => '₹' + round2(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sum = arr => round2(arr.reduce((a, x) => a + x.amount, 0));
const grad = c => `linear-gradient(135deg, ${c.color[0]}, ${c.color[1]})`;
const vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* */ } };

const PALETTES = [
  ['#ff9a44', '#fc6076'], ['#4facfe', '#00c6fb'], ['#43e97b', '#38a3a5'], ['#a18cd1', '#fbc2eb'],
  ['#f093fb', '#f5576c'], ['#667eea', '#764ba2'], ['#f7971e', '#ffd200'], ['#00b09b', '#96c93d'],
  ['#fc466b', '#3f5efb'], ['#ee0979', '#ff6a00'],
];
const EMOJIS = ['🛒', '🍔', '💊', '🚌', '💡', '🏠', '🧺', '👕', '🧴', '📚', '🎬', '✈️', '🎁', '📱', '🏦', '💼',
  '🏋️', '🐶', '🧾', '☕', '🍎', '🐟', '🥛', '🍬', '🔧', '🎮', '🌸', '⭐', '❤️', '💰', '🧸', '🎓', '🚗', '🍺', '🪔', '🙏'];

/* ================= PAYMENT MODES ================= */
const PAYMODES = [
  { id: 'cash', bn: 'নগদ', en: 'Cash', e: '💵' },
  { id: 'upi', bn: 'UPI', en: 'UPI', e: '📱' },
  { id: 'card', bn: 'কার্ড', en: 'Card', e: '💳' },
  { id: 'bank', bn: 'নেট ব্যাংকিং', en: 'Net Banking', e: '🏦' },
  { id: 'wallet', bn: 'ওয়ালেট', en: 'Wallet', e: '👛' },
  { id: 'other', bn: 'অন্যভাবে', en: 'Other', e: '🔹' },
];
const NO_PAY = { id: 'none', bn: 'লেখা নেই', en: 'Not set', e: '❔' };
const payInfo = id => PAYMODES.find(p => p.id === id) || NO_PAY;
const PAY_COLORS = { cash: '#20c997', upi: '#6a4cff', card: '#ff5c9a', bank: '#4facfe', wallet: '#f7971e', other: '#8e9eab', none: '#c9c2dd' };

/* ================= INCOME SOURCES ================= */
const INCOME_SOURCES = [
  { id: 'salary', bn: 'মাইনে / বেতন', en: 'Salary', e: '💼' },
  { id: 'family', bn: 'পরিবার / বন্ধুর থেকে পেলাম (ফেরত দিতে হবে না)', en: 'From family / friend (no need to return)', e: '👨‍👩‍👧' },
  { id: 'business', bn: 'ব্যবসা', en: 'Business', e: '🏪' },
  { id: 'freelance', bn: 'ফ্রিল্যান্স / পার্ট-টাইম', en: 'Freelance / Part-time', e: '💻' },
  { id: 'tuition', bn: 'টিউশন পড়ানো', en: 'Tuition (teaching)', e: '👩‍🏫' },
  { id: 'rent', bn: 'ভাড়া পেয়েছি', en: 'Rent received', e: '🏠' },
  { id: 'interest', bn: 'সুদ / লভ্যাংশ', en: 'Interest / Dividend', e: '📈' },
  { id: 'pension', bn: 'পেনশন', en: 'Pension', e: '👴' },
  { id: 'bonus', bn: 'বোনাস', en: 'Bonus', e: '🎉' },
  { id: 'scholarship', bn: 'স্কলারশিপ / বৃত্তি', en: 'Scholarship / Stipend', e: '🎓' },
  { id: 'govt', bn: 'সরকারি ভাতা / প্রকল্প', en: 'Govt Scheme / Allowance', e: '🏛️' },
  { id: 'shares', bn: 'শেয়ার / মিউচুয়াল ফান্ডের লাভ', en: 'Shares / Mutual Fund Profit', e: '📊' },
  { id: 'online', bn: 'অনলাইন আয় (YouTube ইত্যাদি)', en: 'Online Earning (YouTube etc.)', e: '🌐' },
  { id: 'insurance', bn: 'বিমার টাকা পেলাম', en: 'Insurance Claim', e: '🛡️' },
  { id: 'gift', bn: 'উপহার পেয়েছি', en: 'Gift received', e: '🎁' },
  { id: 'refund', bn: 'রিফান্ড / ক্যাশব্যাক', en: 'Refund / Cashback', e: '🔄' },
  { id: 'sold', bn: 'জিনিস বিক্রি', en: 'Sold something', e: '🏷️' },
  { id: 'other', bn: 'অন্য আয়', en: 'Other income', e: '💰' },
];
const LOAN_CAT = { id: 'loans', bn: 'ধার-দেনা', en: 'Loans', icon: '🤝', color: ['#ff9a44', '#20c997'], items: [] };
const INCOME_CAT = { id: 'income', bn: 'আয়', en: 'Income', icon: '💰', color: ['#12b886', '#38d39f'] };
const getSrc = id => INCOME_SOURCES.find(x => x.id === id) || INCOME_SOURCES[INCOME_SOURCES.length - 1];
const incList = () => state.incomes || (state.incomes = []);
const incByMonth = mk => incList().filter(x => x.date.startsWith(mk));

/* ================= CATEGORIES ================= */
/* A-Z order in the language on screen; "Others" / "Other …" / "Miscellaneous" always go last */
const shownName = x => (lang() === 'bn' ? x.bn : lang() === 'hi' ? ((typeof HI_NAMES !== 'undefined' && HI_NAMES[x.en]) || x.en) : x.en);
const isCatchAll = x => /^(others?\b|miscellaneous)/i.test(x.en || '');
function sortAZ(arr) {
  const col = new Intl.Collator({ bn: 'bn', hi: 'hi' }[lang()] || 'en', { sensitivity: 'base', numeric: true });
  return [...arr].sort((a, b) => (isCatchAll(a) - isCatchAll(b)) || col.compare(shownName(a), shownName(b)));
}

/* categories / items the user removed: built-in ones are hidden, their own ones are deleted */
const hid = () => (state.hidden ||= { cats: [], items: {} });
const isHiddenCat = id => hid().cats.includes(id);
const isHiddenItem = (cid, en) => (hid().items[cid] || []).includes(en);

function allCats(withHidden) { return sortAZ([...CATEGORIES, ...state.customCats].filter(c => withHidden || !isHiddenCat(c.id))); }
function getCat(id) {
  return (id === 'loans' ? LOAN_CAT : null) || CATEGORIES.find(c => c.id === id) || state.customCats.find(c => c.id === id) ||
    { id, bn: 'অন্যান্য', en: 'Other', icon: '🗂️', color: ['#8e9eab', '#5d6d7e'], items: [] };
}
function catItems(cat, withHidden) {
  const base = (cat.items || []).map(([bn, en, e]) => ({ bn, en, e })).filter(it => withHidden || !isHiddenItem(cat.id, it.en));
  const custom = (state.customItems[cat.id] || []).map(x => ({ ...x, custom: true }));
  return sortAZ([...custom, ...base]);
}

/* ================= AGGREGATION ================= */
const byMonth = mk => state.expenses.filter(x => x.date.startsWith(mk));
function groupByDate(arr) {
  const m = new Map();
  arr.forEach(x => { if (!m.has(x.date)) m.set(x.date, []); m.get(x.date).push(x); });
  return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => ({ date, items: items.sort((a, b) => b.ts - a.ts), total: sum(items) }));
}

/* ================= NAVIGATION ================= */
let currentView = 'daily';
let viewMonth = today().slice(0, 7);

function showView(v) {
  currentView = v;
  $$('.view').forEach(el => el.classList.toggle('active', el.id === 'view-' + v));
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function render() {
  document.body.className = 'lang-' + lang();
  $$('.nav-label').forEach(el => { el.textContent = tx(el.dataset.bn, el.dataset.en); });
  $('.brand-title').textContent = 'Expense Diary';
  $('.brand-sub').textContent = tx('প্রতিদিনের খরচের হিসাব', 'Daily spending tracker');
  document.documentElement.lang = { bn: 'bn', hi: 'hi' }[lang()] || 'en';
  if (currentView === 'daily') renderDaily();
  else if (currentView === 'monthly') renderMonthly();
  else if (currentView === 'loans') renderLoans();
  else renderSettings();
}

/* count-up animation for big numbers */
function countUp(el, to) {
  if (!el) return;
  const dur = 700, start = performance.now();
  const step = now => {
    const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = money(to * e);
    if (p < 1) requestAnimationFrame(step); else el.textContent = money(to);
  };
  requestAnimationFrame(step);
}

function monthNavHTML(total) {
  const isCurrent = viewMonth >= today().slice(0, 7);
  return `<div class="month-nav">
    <button class="mbtn" data-mshift="-1" aria-label="Previous month">‹</button>
    <div class="mid"><div class="mname">${esc(monthLabel(viewMonth))}</div>
      <div class="mtotal">${L('মোট খরচ', 'Total spent')}: <b>${money(total)}</b></div></div>
    <button class="mbtn" data-mshift="1" ${isCurrent ? 'disabled' : ''} aria-label="Next month">›</button>
  </div>`;
}

/* ================= DAILY VIEW ================= */
let deferredInstall = null;
let flashId = null;

function renderDaily() {
  const t = today(), y = addDays(t, -1), cm = t.slice(0, 7);
  const tSum = sum(state.expenses.filter(x => x.date === t));
  const ySum = sum(state.expenses.filter(x => x.date === y));
  const mSum = sum(byMonth(cm));

  // last 7 days mini chart
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(t, -i);
    week.push({ d, v: sum(state.expenses.filter(x => x.date === d)) });
  }
  const wmax = Math.max(1, ...week.map(w => w.v));
  const weekTotal = round2(week.reduce((a, w) => a + w.v, 0));
  const weekHTML = week.map((w, i) => `<button class="wrow ${w.d === t ? 'today' : ''} ${w.v ? '' : 'none'}" data-goday="${w.v ? w.d : ''}">
      <div class="wday"><b>${esc(fmtDate(w.d, { weekday: 'long' }))}</b><small>${w.d === t ? esc(tx('আজ', 'Today')) : esc(fmtDate(w.d, { day: 'numeric', month: 'short' }))}</small></div>
      <div class="wtrack"><i style="width:${w.v ? Math.max(4, (w.v / wmax) * 100) : 0}%;animation-delay:${i * 60}ms"></i></div>
      <div class="wamt">${w.v ? money(w.v) : '—'}</div></button>`).join('');

  // banners
  let banner = '';
  const needBackup = state.expenses.length >= 5 &&
    (!state.lastBackup || (Date.now() - state.lastBackup) > 7 * 864e5);
  if (deferredInstall && !state.hideInstall) {
    banner = `<div class="banner"><div class="ic">📲</div>
      <div class="tx"><b>${L('অ্যাপটি ফোনে ইনস্টল করুন', 'Install this app')}</b><small>${L('হোম স্ক্রিনে আইকন থাকবে, অফলাইনেও চলবে', 'Get a home-screen icon, works offline')}</small></div>
      <button class="btn-sm" data-act="install">${L('ইনস্টল', 'Install')}</button>
      <button class="btn-x" data-act="hide-install" aria-label="Dismiss">✕</button></div>`;
  } else if (needBackup) {
    banner = `<div class="banner"><div class="ic">💾</div>
      <div class="tx"><b>${L('ব্যাকআপ নিয়ে রাখুন', 'Time for a backup')}</b><small>${L('ফোন বদলালেও হিসাব হারাবে না', "Don't lose your data if you change phones")}</small></div>
      <button class="btn-sm" data-act="export">${L('ব্যাকআপ', 'Backup')}</button></div>`;
  }

  // day list for viewMonth
  const incM = incByMonth(viewMonth);
  const dayMap = new Map(groupByDate(byMonth(viewMonth)).map(d => [d.date, d]));
  incM.forEach(x => { if (!dayMap.has(x.date)) dayMap.set(x.date, { date: x.date, items: [], total: 0 }); });
  const days = [...dayMap.values()].sort((a, b) => b.date.localeCompare(a.date));
  days.forEach(d => { d.inc = incM.filter(x => x.date === d.date).sort((a, b) => b.ts - a.ts); });
  const monthTotal = sum(byMonth(viewMonth));
  let list;
  if (!days.length) {
    list = `<div class="empty"><div class="big">🪙</div>
      <h3>${L('এই মাসে কোনো হিসাব লেখা নেই', 'Nothing recorded this month')}</h3>
      <p>${L('নিচের + বোতাম চেপে খরচ বা আয় লিখুন', 'Tap the + button to add an expense or income')}</p>
      ${viewMonth === cm ? `<button class="btn-primary" data-act="add">＋ ${L('খরচ লিখুন', 'Add expense')}</button>` : ''}</div>`;
  } else {
    list = days.map((day, di) => {
      const isToday = day.date === t, isY = day.date === y;
      const rel = isToday ? tx('আজ', 'Today') : isY ? tx('গতকাল', 'Yesterday') : '';
      const open = openDays.has(day.date);
      return `<div class="day-card ${open ? 'open' : ''}" id="day-${day.date}" style="animation-delay:${Math.min(di, 6) * 50}ms">
        <div class="day-head" data-toggle-day="${day.date}" role="button" aria-expanded="${open}">
          <div class="day-date">
            <div class="dnum"><b>${pd(day.date).getDate()}</b><span>${esc(fmtDate(day.date, { month: 'short' }))}</span></div>
            <div><div class="dname">${esc(fmtDate(day.date, { weekday: 'long' }))}${rel ? `<span class="badge-today">${esc(rel)}</span>` : ''}</div>
              <div class="dsub">${day.items.length ? `${day.items.length} ${L('টি খরচ', day.items.length > 1 ? 'expenses' : 'expense')}` : ''}${day.items.length && day.inc.length ? ' · ' : ''}${day.inc.length ? `<span class="inc-txt">+${money(sum(day.inc))} ${L('আয়', 'income')}</span>` : ''}</div></div>
          </div>
          <div class="day-right">
            <div class="day-total"><div class="l">${L('সেদিনের খরচ', 'Day spent')}</div><div class="v">${money(day.total)}</div></div>
            <button class="ddel" data-del-day="${day.date}" aria-label="${L('এই দিনের সব মুছুন', 'Delete this day')}">${TRASH}</button>
            <span class="dchev" aria-hidden="true">▾</span>
          </div>
        </div>
        <div class="entries">${day.inc.map(incomeRowHTML).join('')}${day.items.map(entryHTML).join('')}</div>
      </div>`;
    }).join('');
  }

  $('#view-daily').innerHTML = `
    <div class="hero">
      <div class="hero-label">${L('আজকের খরচ', "Today's spending")}<span class="hero-date">${esc(fmtDate(t, { day: 'numeric', month: 'long' }))}</span></div>
      <div class="hero-amount" id="hero-amt">${money(tSum)}</div>
      <div class="hero-row">
        <div class="hero-chip"><div class="l">${L('গতকাল', 'Yesterday')}</div><div class="v">${money(ySum)}</div></div>
        <div class="hero-chip"><div class="l">${L('এই মাসে', 'This month')}</div><div class="v" id="hero-month">${money(mSum)}</div></div>
      </div>
    </div>
    ${banner}
    <div class="card week-card">
      <h4>📅 ${L('গত ৭ দিন', 'Last 7 days')}<span class="wk-total">${money(weekTotal)}</span></h4>
      ${weekHTML}
    </div>
    ${monthNavHTML(monthTotal)}
    ${balanceCardHTML(viewMonth)}
    ${days.length ? `<div class="days-tools"><span>👆 ${L('দিনে চাপ দিলে সেদিনের খরচের তালিকা খুলবে', 'Tap a day to see its list')}</span>
      <button data-act="days-all">${days.every(d => openDays.has(d.date)) ? '▴ ' + L('সব বন্ধ', 'Close all') : '▾ ' + L('সব খুলুন', 'Open all')}</button></div>` : ''}
    ${list}`;

  countUp($('#hero-amt'), tSum);
  countUp($('#hero-month'), mSum);

  if (flashId) {
    const el = $(`[data-edit="${flashId}"]`);
    if (el) { el.classList.add('flash'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    flashId = null;
  }
}

function incomeRowHTML(x) {
  return `<div class="entry-wrap inc-row ${x.fromLoan ? 'from-loan' : ''}"><button class="entry" ${x.fromLoan ? `data-loan-edit="${esc(x.fromLoan)}"` : `data-edit-income="${esc(x.id)}"`}>
    <div class="ebub" style="background:${grad(INCOME_CAT)}">${esc(x.e || '💰')}</div>
    <div class="einfo"><div class="ename">${nm(x.bn, x.en, 'inline')}</div>
      <div class="ecat">${x.fromLoan ? '🤝 ' + L('ধার-দেনা', 'Loans') : '💰 ' + L('আয়', 'Income')}${x.pay ? ` · ${payInfo(x.pay).e} ${esc(tx(payInfo(x.pay).bn, payInfo(x.pay).en))}` : ''}</div>
      ${x.note ? `<div class="enote">📝 ${esc(x.note)}</div>` : ''}</div>
    <div class="eamt inc-amt">+${money(x.amount)}</div>
  </button>${x.fromLoan ? `<span class="loan-tag" title="${L('ধার-দেনা পাতা থেকে বদলান', 'Change it on the Loans page')}">🤝</span>`
    : `<button class="edel" data-del-entry="${esc(x.id)}" aria-label="${L('মুছুন', 'Delete')}">${TRASH}</button>`}</div>`;
}

/** Income vs expense for a month. The bigger amount is coloured:
 *  red when spending is more than income, green when income is more (= saved). */
function balanceCardHTML(mk) {
  const inc = sum(incByMonth(mk)), exp = sum(byMonth(mk));
  if (!inc && !exp) return '';
  const saved = round2(inc - exp), over = exp > inc, even = inc === exp;
  const incCls = !over && !even ? 'big-green' : '', expCls = over ? 'big-red' : '';
  const pct = inc ? Math.min(100, Math.round((exp / inc) * 100)) : 100;
  return `<div class="card bal-card ${over ? 'over' : 'ok'}">
    <div class="bal-row">
      <div class="bal ${incCls}"><span>💰 ${L('আয়', 'Income')}</span><b>${money(inc)}</b></div>
      <div class="bal-vs">vs</div>
      <div class="bal ${expCls}"><span>💸 ${L('খরচ', 'Expense')}</span><b>${money(exp)}</b></div>
    </div>
    <div class="bal-bar"><i style="width:${pct}%"></i></div>
    <div class="bal-res">${!inc
      ? `${L('এই মাসের আয় লিখলে কত বাঁচল দেখাবে', 'Add your income to see how much you saved')} <button class="btn-sm inc-btn" data-act="add-income">＋ ${L('আয় লিখুন', 'Add income')}</button>`
      : over ? `⚠️ ${L('আয়ের চেয়ে বেশি খরচ', 'Spent more than earned')}: <b class="red">${money(-saved)}</b>`
      : even ? `${L('আয় আর খরচ সমান', 'Income and expense are equal')}`
      : `✅ ${L('এই মাসে সঞ্চয়', 'Saved this month')}: <b class="green">${money(saved)}</b> <span class="bal-pc">(${100 - pct}% ${L('আয়ের', 'of income')})</span>`}</div>
  </div>`;
}

let openDays = new Set();   // days whose list is open on the Daily page

function entryHTML(x) {
  const c = getCat(x.cat);
  return `<div class="entry-wrap ${x.fromLoan ? 'from-loan' : ''}"><button class="entry" ${x.fromLoan ? `data-loan-edit="${esc(x.fromLoan)}"` : `data-edit="${esc(x.id)}"`}>
    <div class="ebub" style="background:${grad(c)}">${esc(x.e || c.icon)}</div>
    <div class="einfo"><div class="ename">${nm(x.bn, x.en, 'inline')}</div>
      <div class="ecat">${esc(c.icon)} ${esc(tx(c.bn, c.en))}${x.pay ? ` · ${payInfo(x.pay).e} ${esc(tx(payInfo(x.pay).bn, payInfo(x.pay).en))}` : ''}</div>
      ${x.note ? `<div class="enote">📝 ${esc(x.note)}</div>` : ''}</div>
    <div class="eamt">${money(x.amount)}</div>
  </button>${x.fromLoan ? `<span class="loan-tag" title="${L('ধার-দেনা পাতা থেকে বদলান', 'Change it on the Loans page')}">🤝</span>`
    : `<button class="edel" data-del-entry="${esc(x.id)}" aria-label="${L('মুছুন', 'Delete')}">${TRASH}</button>`}</div>`;
}

/* ================= MONTHLY VIEW ================= */
let openCats = new Set();

function renderMonthly() {
  const mk = viewMonth, list = byMonth(mk), total = sum(list);
  const prevTotal = sum(byMonth(shiftMonth(mk, -1)));
  const dim = daysInMonth(mk);
  const isCur = mk === today().slice(0, 7);
  const elapsed = isCur ? pd(today()).getDate() : dim;
  const days = groupByDate(list);
  const maxDay = days.reduce((a, d) => (d.total > (a?.total || 0) ? d : a), null);

  let trend = '';
  if (prevTotal > 0 && total > 0) {
    const ch = Math.round(((total - prevTotal) / prevTotal) * 100);
    trend = ch >= 0
      ? `<span class="trend up">▲ ${ch}% ${L('আগের মাসের চেয়ে বেশি', 'vs last month')}</span>`
      : `<span class="trend down">▼ ${Math.abs(ch)}% ${L('আগের মাসের চেয়ে কম', 'vs last month')}</span>`;
  }

  // category breakdown
  const cmap = new Map();
  list.forEach(x => {
    if (!cmap.has(x.cat)) cmap.set(x.cat, { total: 0, items: new Map() });
    const g = cmap.get(x.cat); g.total += x.amount;
    const k = x.bn + '|' + x.en;
    g.items.set(k, { bn: x.bn, en: x.en, e: x.e, v: (g.items.get(k)?.v || 0) + x.amount, n: (g.items.get(k)?.n || 0) + 1 });
  });
  const cats = [...cmap.entries()].map(([id, g]) => ({ cat: getCat(id), total: round2(g.total), items: [...g.items.values()].sort((a, b) => b.v - a.v) }))
    .sort((a, b) => b.total - a.total);

  // donut
  const R = 80, C = 2 * Math.PI * R;
  let off = 0;
  const segs = cats.map(cg => {
    const len = total ? (cg.total / total) * C : 0;
    const s = `<circle class="seg" cx="100" cy="100" r="${R}" fill="none" stroke="${cg.cat.color[0]}" stroke-width="26"
      stroke-dasharray="0 ${C}" data-len="${len}" stroke-dashoffset="${-off}"></circle>`;
    off += len; return s;
  }).join('');

  const catRows = cats.map((cg, i) => {
    const pct = total ? Math.round((cg.total / total) * 100) : 0;
    return `<button class="catrow ${openCats.has(cg.cat.id) ? 'open' : ''}" data-cat-toggle="${esc(cg.cat.id)}">
      <div class="catrow-top">
        <div class="ebub" style="background:${grad(cg.cat)}">${esc(cg.cat.icon)}</div>
        <div class="nmwrap">${nm(cg.cat.bn, cg.cat.en)}</div>
        <span class="pct">${pct}%</span><span class="amt">${money(cg.total)}</span><span class="chev">▼</span>
      </div>
      <div class="pbar"><i style="width:${pct}%;background:${grad(cg.cat)};animation-delay:${i * 70}ms"></i></div>
      <div class="subitems">${cg.items.map(it => `<div class="subitem"><span>${esc(it.e || '')} ${nm(it.bn, it.en, 'inline')} ${it.n > 1 ? `×${it.n}` : ''}</span><b>${money(it.v)}</b></div>`).join('')}</div>
    </button>`;
  }).join('');

  // daily bars
  const dayTotals = Array.from({ length: dim }, (_, i) => {
    const d = `${mk}-${pad(i + 1)}`;
    return { d, v: sum(list.filter(x => x.date === d)) };
  });
  const dmax = Math.max(1, ...dayTotals.map(x => x.v));
  const dBars = dayTotals.map((x, i) => `<div class="col ${maxDay && x.d === maxDay.date ? 'max' : ''}" data-goday="${x.v ? x.d : ''}" title="${i + 1}: ${money(x.v)}">
    <div class="bar ${x.v ? '' : 'zero'}" style="height:${x.v ? Math.max(4, (x.v / dmax) * 100) : 2}%;animation-delay:${i * 15}ms"></div></div>`).join('');
  const dAxis = dayTotals.map((x, i) => `<span>${(i + 1) % 5 === 0 || i === 0 ? i + 1 : ''}</span>`).join('');

  // year overview
  const yr = mk.slice(0, 4);
  const months = Array.from({ length: 12 }, (_, i) => { const k = `${yr}-${pad(i + 1)}`; return { k, v: sum(byMonth(k)) }; });
  const ymax = Math.max(1, ...months.map(m => m.v));
  const yBars = months.map((m, i) => `<div class="col ${m.k === mk ? 'max' : ''}" data-gomonth="${m.k <= today().slice(0, 7) ? m.k : ''}" title="${money(m.v)}">
    <div class="bar ${m.v ? '' : 'zero'}" style="height:${m.v ? Math.max(4, (m.v / ymax) * 100) : 2}%;animation-delay:${i * 40}ms"></div></div>`).join('');
  const yAxis = months.map(m => `<span>${esc(fmtDate(m.k + '-01', { month: 'narrow' }))}</span>`).join('');

  $('#view-monthly').innerHTML = `
    ${monthNavHTML(total)}
    ${balanceCardHTML(mk)}
    ${list.length || incByMonth(mk).length ? `<button class="report-btn" data-act="report">📄 ${L('এই মাসের রিপোর্ট', 'Report for this month')}<small>${L('PDF সেভ বা শেয়ার করুন', 'Save PDF or share')}</small></button>` : ''}
    <div class="card">
      <div style="font-size:13px;color:var(--muted)">${L('এই মাসের মোট খরচ', 'Total this month')}</div>
      <div class="sum-big" id="m-total">${money(total)}</div>
      ${trend}
      <div class="stats">
        <div class="stat"><div class="l">${L('দৈনিক গড়', 'Daily avg')}</div><div class="v">${money(total / Math.max(1, elapsed))}</div></div>
        <div class="stat"><div class="l">${L('খরচের দিন', 'Spend days')}</div><div class="v">${days.length}<span class="s">/${elapsed}</span></div></div>
        <div class="stat"><div class="l">${L('সবচেয়ে বেশি', 'Highest day')}</div><div class="v">${maxDay ? money(maxDay.total) : '—'}</div>
          <div class="s">${maxDay ? esc(fmtDate(maxDay.date, { day: 'numeric', month: 'short' })) : ''}</div></div>
      </div>
    </div>
    ${!list.length ? `<div class="empty"><div class="big">📊</div><h3>${L('এই মাসের কোনো হিসাব নেই', 'Nothing recorded this month')}</h3></div>` : `
    <div class="card">
      <h4>🍩 ${L('কোন খাতে কত খরচ', 'Spending by category')}</h4>
      <div class="donut-wrap">
        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--line)" stroke-width="26"></circle>${segs}</svg>
        <div class="donut-center"><div class="l">${cats.length} ${L('টি খাত', 'categories')}</div><div class="v">${money(total)}</div></div>
      </div>
      ${catRows}
      <div class="hint">👆 ${L('ক্যাটাগরিতে চাপ দিলে ভেতরের জিনিসের হিসাব দেখাবে', 'Tap a category to see item details')}</div>
    </div>
    ${incomeSourcesHTML(mk)}
    <div class="card">
      <h4>💳 ${L('কীভাবে খরচ হল', 'Paid by')}</h4>
      ${payBreakdown(list).map(({ p, v, pct }) => `<div class="catrow" style="cursor:default">
        <div class="catrow-top"><div class="ebub" style="background:${PAY_COLORS[p.id]}">${p.e}</div>
          <div class="nmwrap">${esc(tx(p.bn, p.en))}</div><span class="pct">${pct}%</span><span class="amt">${money(v)}</span></div>
        <div class="pbar"><i style="width:${pct}%;background:${PAY_COLORS[p.id]}"></i></div></div>`).join('')}
    </div>
    <div class="card">
      <h4>📅 ${L('দিন অনুযায়ী খরচ', 'Day by day')}</h4>
      <div class="dchart">${dBars}</div><div class="daxis">${dAxis}</div>
      <div class="hint">👆 ${L('বারে চাপ দিলে সেই দিনের হিসাব খুলবে', 'Tap a bar to open that day')}</div>
    </div>`}
    <div class="card">
      <h4>📈 ${L('বছরের হিসাব', 'Year overview')} ${esc(yr)} — <span class="num">${money(months.reduce((a, m) => a + m.v, 0))}</span></h4>
      <div class="dchart" style="height:100px">${yBars}</div><div class="daxis">${yAxis}</div>
    </div>`;

  countUp($('#m-total'), total);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('#view-monthly circle.seg').forEach(c => c.setAttribute('stroke-dasharray', `${c.dataset.len} ${C}`));
  }));
}

function incomeBreakdown(mk) {
  const list = incByMonth(mk), total = sum(list), m = new Map();
  list.forEach(x => { const k = x.src + '|' + x.bn; const g = m.get(k) || { x, v: 0 }; g.v += x.amount; m.set(k, g); });
  return [...m.values()].sort((a, b) => b.v - a.v).map(g => ({ x: g.x, v: round2(g.v), pct: total ? Math.round((g.v / total) * 100) : 0 }));
}
function incomeSourcesHTML(mk) {
  const rows = incomeBreakdown(mk);
  if (!rows.length) return '';
  return `<div class="card"><h4>💰 ${L('কোথা থেকে আয়', 'Income sources')}</h4>
    ${rows.map(({ x, v, pct }) => `<div class="catrow" style="cursor:default">
      <div class="catrow-top"><div class="ebub" style="background:${grad(INCOME_CAT)}">${esc(x.e)}</div>
        <div class="nmwrap">${nm(x.bn, x.en)}</div><span class="pct">${pct}%</span><span class="amt inc-amt">+${money(v)}</span></div>
      <div class="pbar"><i style="width:${pct}%;background:${grad(INCOME_CAT)}"></i></div></div>`).join('')}</div>`;
}

function payBreakdown(list) {
  const total = sum(list), m = new Map();
  list.forEach(x => { const k = x.pay || 'none'; m.set(k, (m.get(k) || 0) + x.amount); });
  return [...m.entries()].sort((a, b) => b[1] - a[1])
    .map(([k, v]) => ({ p: payInfo(k), v: round2(v), pct: total ? Math.round((v / total) * 100) : 0 }));
}

/* ================= REPORT: MENU, SHARE AS TEXT / IMAGE ================= */
function reportMenu() {
  modal(`<h3>📄 ${L('মাসিক রিপোর্ট', 'Monthly report')} — ${esc(monthLabel(viewMonth))}</h3>
    <p>${L('কীভাবে রিপোর্টটা চান?', 'How would you like the report?')}</p>
    <button class="set-btn" data-act="rep-img"><span class="ic">🖼️</span><span>${L('ছবি হিসেবে শেয়ার করুন', 'Share as a picture')}<small>${L('WhatsApp, Facebook বা যেকোনো অ্যাপে পাঠান', 'Send on WhatsApp, Facebook or any app')}</small></span></button>
    <button class="set-btn" data-act="rep-txt"><span class="ic">💬</span><span>${L('মেসেজ হিসেবে শেয়ার করুন', 'Share as a message')}<small>${L('লেখা আকারে ছোট হিসাব', 'A short written summary')}</small></span></button>
    <button class="set-btn" data-act="rep-pdf"><span class="ic">📄</span><span>${L('PDF সেভ বা প্রিন্ট করুন', 'Save as PDF or print')}<small>${L('প্রিন্টের পাতায় "Save as PDF" বেছে নিন', 'Choose "Save as PDF" on the print page')}</small></span></button>
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বন্ধ করুন', 'Close')}</button></div>`, card => {
    card.querySelector('[data-m=cancel]').onclick = () => closeModal();
  });
}

function reportData(mk) {
  const list = byMonth(mk), incs = incByMonth(mk);
  const exp = sum(list), inc = sum(incs);
  const cm = new Map();
  list.forEach(x => cm.set(x.cat, (cm.get(x.cat) || 0) + x.amount));
  const cats = [...cm.entries()].map(([id, v]) => ({ c: getCat(id), v: round2(v), pct: exp ? Math.round((v / exp) * 100) : 0 })).sort((a, b) => b.v - a.v);
  const dim = daysInMonth(mk), elapsed = mk === today().slice(0, 7) ? pd(today()).getDate() : dim;
  return { mk, list, incs, exp, inc, saved: round2(inc - exp), cats, pays: payBreakdown(list), avg: exp / Math.max(1, elapsed) };
}

function reportText(mk) {
  const d = reportData(mk);
  const lines = [`📒 Expense Diary — ${monthLabel(mk)}`, ''];
  if (d.inc) lines.push(`💰 ${tx('আয়', 'Income')}: ${money(d.inc)}`);
  lines.push(`💸 ${tx('খরচ', 'Expense')}: ${money(d.exp)}`);
  if (d.inc) lines.push(d.saved >= 0 ? `✅ ${tx('সঞ্চয়', 'Saved')}: ${money(d.saved)}` : `⚠️ ${tx('বেশি খরচ', 'Overspent')}: ${money(-d.saved)}`);
  if (d.cats.length) {
    lines.push('', `📊 ${tx('কোন খাতে কত খরচ', 'Spending by category')}:`);
    d.cats.slice(0, 8).forEach(c => lines.push(`${c.c.icon} ${tx(c.c.bn, c.c.en)} — ${money(c.v)} (${c.pct}%)`));
  }
  if (d.pays.length && d.exp) lines.push('', `💳 ${tx('কীভাবে খরচ হল', 'Paid by')}: ` + d.pays.map(p => `${tx(p.p.bn, p.p.en)} ${money(p.v)}`).join(', '));
  return lines.join('\n');
}

async function shareReportText() {
  const text = reportText(viewMonth);
  try {
    if (navigator.share) { await navigator.share({ title: `Expense Diary — ${monthLabel(viewMonth)}`, text }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('📋 ' + tx('কপি হয়েছে — যেকোনো অ্যাপে পেস্ট করুন', 'Copied — paste it in any app')); }
  catch (e) { toast(tx('শেয়ার করা গেল না', 'Could not share')); }
}

async function drawReportCard(mk) {
  const d = reportData(mk);
  const FONT = '"Hind Siliguri", "Nirmala UI", "Noto Sans", sans-serif', NUM = 'Poppins, ' + FONT;
  try { await Promise.all([document.fonts.load(`700 40px "Hind Siliguri"`), document.fonts.load('700 40px Poppins')]); } catch (e) { /* use system fonts */ }
  const cats = d.cats.slice(0, 8);
  const W = 1080, H = 470 + (d.inc ? 250 : 200) + (cats.length ? 110 + cats.length * 92 : 0) + (d.pays.length && d.exp ? 190 : 0) + 110;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  const txt = (t, x, y, font, color, align = 'left') => { c.font = font; c.fillStyle = color; c.textAlign = align; c.fillText(t, x, y); };
  const fit = (t, maxW, font) => { c.font = font; if (c.measureText(t).width <= maxW) return t; while (t.length > 1 && c.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t + '…'; };

  c.fillStyle = '#f3f0fb'; c.fillRect(0, 0, W, H);
  // header
  const g = c.createLinearGradient(0, 0, W, 360); g.addColorStop(0, '#6a4cff'); g.addColorStop(.55, '#a84cff'); g.addColorStop(1, '#ff5c9a');
  rr(40, 40, W - 80, 340, 48); c.fillStyle = g; c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(W - 120, 90, 170, 0, Math.PI * 2); c.fill();
  const logo = new Image(); logo.src = 'icons/icon-192.png';
  await new Promise(r => { logo.onload = r; logo.onerror = r; });
  if (logo.naturalWidth) c.drawImage(logo, 90, 90, 120, 120);
  txt('Expense Diary', 240, 145, `700 56px ${FONT}`, '#fff');
  txt(tx('মাসিক রিপোর্ট', 'Monthly report'), 240, 200, `500 36px ${FONT}`, 'rgba(255,255,255,.9)');
  txt(monthLabel(mk), 90, 320, `700 64px ${FONT}`, '#fff');

  // income / expense / saved boxes
  let y = 420;
  const box = (x, w, label, val, bg, fg) => {
    rr(x, y, w, 190, 36); c.fillStyle = bg; c.fill();
    txt(label, x + 32, y + 64, `600 32px ${FONT}`, fg === '#fff' ? 'rgba(255,255,255,.9)' : '#7a7393');
    txt(fit(money(val), w - 64, `700 54px ${NUM}`), x + 32, y + 145, `700 54px ${NUM}`, fg);
  };
  if (d.inc) {
    const over = d.exp > d.inc, bw = (W - 80 - 40) / 3;
    box(40, bw, '💰 ' + tx('আয়', 'Income'), d.inc, !over && d.inc !== d.exp ? '#12b886' : '#fff', !over && d.inc !== d.exp ? '#fff' : '#1c1438');
    box(60 + bw, bw, '💸 ' + tx('খরচ', 'Expense'), d.exp, over ? '#f03e3e' : '#fff', over ? '#fff' : '#1c1438');
    box(80 + bw * 2, bw, (d.saved >= 0 ? '✅ ' + tx('সঞ্চয়', 'Saved') : '⚠️ ' + tx('বেশি খরচ', 'Overspent')), Math.abs(d.saved), '#fff', d.saved >= 0 ? '#0ca678' : '#e03131');
    y += 250;
  } else {
    const bw = (W - 80 - 20) / 2;
    box(40, bw, '💸 ' + tx('মোট খরচ', 'Total spent'), d.exp, '#fff', '#6a4cff');
    box(60 + bw, bw, tx('দৈনিক গড়', 'Daily average'), d.avg, '#fff', '#1c1438');
    y += 250;
  }

  // categories
  if (cats.length) {
    rr(40, y - 10, W - 80, 90 + cats.length * 92, 40); c.fillStyle = '#fff'; c.fill();
    txt('📊 ' + tx('কোন খাতে কত খরচ', 'Spending by category'), 80, y + 50, `700 38px ${FONT}`, '#1c1438');
    y += 100;
    cats.forEach(k => {
      txt(k.c.icon, 80, y + 30, `40px ${FONT}`, '#000');
      txt(fit(tx(k.c.bn, k.c.en), 520, `600 34px ${FONT}`), 140, y + 28, `600 34px ${FONT}`, '#1c1438');
      txt(money(k.v), W - 80, y + 28, `700 34px ${NUM}`, '#1c1438', 'right');
      txt(k.pct + '%', W - 300, y + 28, `500 28px ${NUM}`, '#7a7393', 'right');
      rr(140, y + 46, W - 220, 14, 7); c.fillStyle = '#ebe7f5'; c.fill();
      const bg2 = c.createLinearGradient(140, 0, W - 80, 0); bg2.addColorStop(0, k.c.color[0]); bg2.addColorStop(1, k.c.color[1]);
      rr(140, y + 46, Math.max(14, (W - 220) * k.pct / 100), 14, 7); c.fillStyle = bg2; c.fill();
      y += 92;
    });
    y += 30;
  }

  // payment modes
  if (d.pays.length && d.exp) {
    txt('💳 ' + tx('কীভাবে খরচ হল', 'Paid by'), 60, y + 40, `700 36px ${FONT}`, '#1c1438');
    let x = 60; y += 70;
    d.pays.forEach(p => {
      const label = `${p.p.e} ${tx(p.p.bn, p.p.en)}  ${money(p.v)}`;
      c.font = `600 30px ${FONT}`; const w = c.measureText(label).width + 48;
      if (x + w > W - 60) { x = 60; y += 76; }
      rr(x, y, w, 62, 31); c.fillStyle = '#fff'; c.fill();
      txt(label, x + 24, y + 42, `600 30px ${FONT}`, PAY_COLORS[p.p.id] === '#c9c2dd' ? '#7a7393' : PAY_COLORS[p.p.id]);
      x += w + 14;
    });
    y += 110;
  }
  txt(`Expense Diary · ${shortDate(today())}`, W / 2, H - 50, `500 28px ${FONT}`, '#a59dc4', 'center');
  return new Promise(res => cv.toBlob(res, 'image/png'));
}

async function shareReportImage() {
  toast('🖼️ ' + tx('ছবি তৈরি হচ্ছে…', 'Making the picture…'));
  const mk = viewMonth;
  const blob = await drawReportCard(mk);
  const name = `Expense-Diary-${mk}.png`;
  const file = new File([blob], name, { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: `Expense Diary — ${monthLabel(mk)}` });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  toast('✓ ' + tx('ছবি Downloads-এ সেভ হয়েছে', 'Picture saved in Downloads'));
}

/* ================= MONTHLY PDF REPORT ================= */
function printReport() {
  const mk = viewMonth;
  const list = byMonth(mk).sort((a, b) => a.date.localeCompare(b.date) || a.ts - b.ts);
  const incs = incByMonth(mk).sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length && !incs.length) { toast(tx('এই মাসে কোনো হিসাব নেই', 'Nothing recorded this month')); return; }
  const incTotal = sum(incs);
  const total = sum(list), prev = sum(byMonth(shiftMonth(mk, -1)));
  const dim = daysInMonth(mk), isCur = mk === today().slice(0, 7);
  const elapsed = isCur ? pd(today()).getDate() : dim;
  const days = groupByDate(list).reverse();
  const maxDay = days.reduce((a, d) => (d.total > (a?.total || 0) ? d : a), null);
  const change = prev > 0 ? Math.round(((total - prev) / prev) * 100) : null;

  const cmap = new Map();
  list.forEach(x => {
    const g = cmap.get(x.cat) || { n: 0, v: 0, items: new Map() };
    g.n++; g.v += x.amount;
    const k = tx(x.bn, x.en); g.items.set(k, round2((g.items.get(k) || 0) + x.amount));
    cmap.set(x.cat, g);
  });
  const cats = [...cmap.entries()].map(([id, g]) => ({ c: getCat(id), ...g, v: round2(g.v) })).sort((a, b) => b.v - a.v);
  const pend = loanList().filter(x => !x.settled);
  const owe = pend.filter(x => x.type === 'took'), get = pend.filter(x => x.type === 'gave');
  const longDate = d => fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short' });

  $('#print-report').innerHTML = `<div class="rp">
    <div class="rp-head">
      <img src="icons/icon-192.png" alt="">
      <div class="rp-ht"><h1>Expense Diary</h1><div>${L('মাসিক খরচের রিপোর্ট', 'Monthly expense report')}</div></div>
      <div class="rp-month"><b>${esc(monthLabel(mk))}</b><span>${L('তৈরি', 'Generated')}: ${esc(shortDate(today()))}</span></div>
    </div>
    <div class="rp-stats">
      <div class="rp-stat main"><span>${L('মোট খরচ', 'Total spent')}</span><b>${money(total)}</b>
        ${change !== null ? `<em>${change >= 0 ? '▲' : '▼'} ${Math.abs(change)}% ${L('আগের মাসের তুলনায়', 'vs last month')} (${money(prev)})</em>` : ''}</div>
      <div class="rp-stat"><span>${L('দৈনিক গড়', 'Daily average')}</span><b>${money(total / Math.max(1, elapsed))}</b></div>
      <div class="rp-stat"><span>${L('খরচের দিন', 'Days with spending')}</span><b>${days.length} / ${elapsed}</b></div>
      <div class="rp-stat"><span>${L('সবচেয়ে বেশি', 'Highest day')}</span><b>${maxDay ? money(maxDay.total) : '—'}</b><em>${maxDay ? esc(longDate(maxDay.date)) : ''}</em></div>
    </div>
    ${incTotal ? `<div class="rp-bal ${total > incTotal ? 'over' : 'ok'}">
      <div><span>💰 ${L('আয়', 'Income')}</span><b class="${total <= incTotal && total !== incTotal ? 'g' : ''}">${money(incTotal)}</b></div>
      <div><span>💸 ${L('খরচ', 'Expense')}</span><b class="${total > incTotal ? 'rd' : ''}">${money(total)}</b></div>
      <div><span>${total > incTotal ? '⚠️ ' + L('বেশি খরচ', 'Overspent') : '✅ ' + L('সঞ্চয়', 'Saved')}</span><b class="${total > incTotal ? 'rd' : 'g'}">${money(Math.abs(incTotal - total))}</b></div>
    </div>
    <h2>${L('আয়', 'Income')}</h2>
    <table><thead><tr><th>${L('তারিখ', 'Date')}</th><th>${L('কোথা থেকে', 'Source')}</th><th>${L('কীভাবে পেলেন', 'Received in')}</th><th class="r">${L('টাকা', 'Amount')}</th></tr></thead><tbody>
      ${incs.map(x => `<tr><td class="nw">${esc(longDate(x.date))}</td><td>${esc(x.e)} ${esc(tx(x.bn, x.en))}${x.note ? ` <i class="small">(${esc(x.note)})</i>` : ''}</td>
        <td>${x.pay ? esc(tx(payInfo(x.pay).bn, payInfo(x.pay).en)) : ''}</td><td class="r b g">+${money(x.amount)}</td></tr>`).join('')}
    </tbody><tfoot><tr><td colspan="3">${L('মোট আয়', 'Total income')}</td><td class="r">${money(incTotal)}</td></tr></tfoot></table>` : ''}

    ${list.length ? `<h2>${L('ক্যাটাগরি অনুযায়ী', 'By category')}</h2>
    <table><thead><tr><th>${L('ক্যাটাগরি', 'Category')}</th><th>${L('কী কী', 'Items')}</th><th class="r">${L('টাকা', 'Amount')}</th><th class="r">%</th></tr></thead><tbody>
      ${cats.map(g => `<tr><td class="nw"><span class="rp-dot" style="background:${g.c.color[0]}"></span>${esc(g.c.icon)} ${esc(tx(g.c.bn, g.c.en))}</td>
        <td class="small">${[...g.items.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} ${money(v)}`).join(', ')}</td>
        <td class="r b">${money(g.v)}</td><td class="r">${Math.round((g.v / total) * 100)}%</td></tr>`).join('')}
    </tbody><tfoot><tr><td colspan="2">${L('মোট', 'Total')}</td><td class="r">${money(total)}</td><td class="r">100%</td></tr></tfoot></table>

    <h2>${L('কীভাবে খরচ হল', 'Paid by')}</h2>
    <div class="rp-pay">${payBreakdown(list).map(({ p, v, pct }) => `<div><span>${p.e} ${esc(tx(p.bn, p.en))}</span><b>${money(v)}</b><em>${pct}%</em></div>`).join('')}</div>

    <h2>${L('দিন অনুযায়ী হিসাব', 'Day by day')}</h2>
    <table><thead><tr><th>${L('তারিখ', 'Date')}</th><th>${L('কী কারণে কত', 'What & how much')}</th><th class="r">${L('দিনের মোট', 'Day total')}</th></tr></thead><tbody>
      ${days.map(d => `<tr><td class="nw">${esc(longDate(d.date))}</td>
        <td class="small">${d.items.slice().reverse().map(x => `${esc(x.e || '')} ${esc(tx(x.bn, x.en))} <b>${money(x.amount)}</b>${x.note ? ` <i>(${esc(x.note)})</i>` : ''}`).join(' · ')}</td>
        <td class="r b">${money(d.total)}</td></tr>`).join('')}
    </tbody><tfoot><tr><td colspan="2">${L('মাসের মোট', 'Month total')}</td><td class="r">${money(total)}</td></tr></tfoot></table>` : ''}

    ${pend.length ? `<h2>${L('বাকি ধার-দেনা', 'Pending loans')}</h2>
    <div class="rp-loans"><div class="owe">${L('আমাকে শোধ করতে হবে', 'I have to pay')}: <b>${money(sumLeft(owe))}</b></div>
      <div class="get">${L('আমি ফেরত পাব', 'I will get back')}: <b>${money(sumLeft(get))}</b></div></div>
    <table><thead><tr><th>${L('নাম', 'Person')}</th><th>${L('ধরন', 'Type')}</th><th>${L('তারিখ', 'Date')}</th><th class="r">${L('বাকি', 'Left')}</th></tr></thead><tbody>
      ${pend.sort((a, b) => a.date.localeCompare(b.date)).map(x => `<tr><td>${esc(x.person)}</td><td>${esc(loanText(x.type).tag)}</td>
        <td class="nw">${esc(shortDate(x.date))}</td><td class="r b">${money(leftOf(x))}${paidOf(x) ? ` <span class="small">/ ${money(x.amount)}</span>` : ''}</td></tr>`).join('')}
    </tbody></table>` : ''}

    <div class="rp-foot">Expense Diary · ${esc(monthLabel(mk))}</div>
  </div>`;

  const oldTitle = document.title;
  document.title = `Expense-Diary-${mk}`;
  const done = () => { document.title = oldTitle; $('#print-report').innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  const img = $('#print-report img');
  const go = () => setTimeout(() => window.print(), 150);
  if (img.complete) go(); else { img.onload = go; img.onerror = go; }
}

/* ================= SETTINGS VIEW ================= */
function langListHTML() {
  return LANGS.map(l => `<button class="lang-opt ${lang() === l.id ? 'on' : ''}" data-lang="${l.id}">
    <span class="lang-radio"></span><span class="lang-txt"><b>${esc(l.label)}</b><small>${esc(l.sub)}</small></span>
    ${lang() === l.id ? '<span class="lang-check">✓</span>' : ''}</button>`).join('');
}
function langMenu() {
  modal(`<h3>🌐 ${L('ভাষা বেছে নিন', 'Choose language')}</h3><div class="lang-card">${langListHTML()}</div>
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বন্ধ করুন', 'Close')}</button></div>`, card => {
    card.querySelector('[data-m=cancel]').onclick = () => closeModal();
  });
}

function renderSettings() {
  const lg = lang();
  const customItemsFlat = [];
  Object.entries(state.customItems).forEach(([cid, arr]) => arr.forEach(it => customItemsFlat.push({ cid, it })));
  const first = state.expenses.reduce((a, x) => (!a || x.date < a ? x.date : a), null);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;

  $('#view-settings').innerHTML = `
    <div class="set-title">🌐 ${L('ভাষা', 'Language')}</div>
    <div class="card lang-card">${langListHTML()}</div>

    ${!isStandalone ? `<div class="set-title">📲 ${L('অ্যাপ ইনস্টল', 'Install app')}</div>
    <div class="card">
      ${deferredInstall ? `<button class="set-btn" data-act="install"><span class="ic">📲</span><span>${L('ফোনে ইনস্টল করুন', 'Install on this device')}<small>${L('হোম স্ক্রিনে আইকন যোগ হবে', 'Adds an icon to your home screen')}</small></span></button>` :
        `<p style="margin:0;font-size:14px;line-height:1.5;color:var(--muted)">${L('Chrome-এ মেনু (⋮) চেপে "Add to Home screen" / "Install app" বেছে নিন। iPhone-এ Safari-র Share (⬆️) বোতাম চেপে "Add to Home Screen"।',
          'In Chrome, open the menu (⋮) and choose "Install app" / "Add to Home screen". On iPhone, tap Share (⬆️) in Safari, then "Add to Home Screen".')}</p>`}
    </div>` : ''}

    <div class="set-title">🔒 ${L('অ্যাপ লক (PIN)', 'App lock (PIN)')}</div>
    <div class="card">
      ${state.settings.pin ? `
        <button class="set-btn" data-act="pin-change"><span class="ic">🔁</span><span>${L('PIN বদলান', 'Change PIN')}<small>${L('PIN লক চালু আছে', 'PIN lock is on')} ✓</small></span></button>
        ${state.settings.bio
          ? `<button class="set-btn" data-act="bio-off"><span class="ic">👆</span><span>${L('ফিঙ্গারপ্রিন্ট দিয়ে খোলা বন্ধ করুন', 'Turn off fingerprint unlock')}<small>${L('ফিঙ্গারপ্রিন্ট চালু আছে', 'Fingerprint unlock is on')} ✓</small></span></button>`
          : `<button class="set-btn" data-act="bio-on" ${bioAvailable ? '' : 'disabled'}><span class="ic">👆</span><span>${L('ফিঙ্গারপ্রিন্ট দিয়েও খুলুন', 'Also unlock with fingerprint')}<small>${bioAvailable ? L('ফোনের ফিঙ্গারপ্রিন্ট বা ফেস লক দিয়ে খুলবে', "Uses your phone's fingerprint or face unlock") : L('এই ফোন/ব্রাউজারে পাওয়া যাচ্ছে না', 'Not available on this phone or browser')}</small></span></button>`}
        <button class="set-btn" data-act="pin-remove"><span class="ic">🔓</span><span>${L('PIN লক বন্ধ করুন', 'Turn off PIN lock')}</span></button>` : `
        <button class="set-btn" data-act="pin-set"><span class="ic">🔒</span><span>${L('PIN লক চালু করুন', 'Set a PIN lock')}<small>${L('অ্যাপ খুলতে ৪ সংখ্যার PIN লাগবে', 'Ask for a 4-digit PIN to open the app')}</small></span></button>`}
      <p class="tip">💡 ${L('অ্যাপ ৩০ সেকেন্ডের বেশি বন্ধ থাকলে আবার PIN চাইবে। PIN ভুলে গেলে সব হিসাব মুছে নতুন করে শুরু করতে হবে, তাই নিয়মিত ব্যাকআপ রাখুন।', 'The app asks again after 30 seconds in the background. If you forget the PIN, all data has to be reset, so keep a backup.')}</p>
    </div>

    <div class="set-title">💾 ${L('ব্যাকআপ ও রিস্টোর', 'Backup & Restore')}</div>
    <div class="card">
      <div class="explain">
        <div><b>⬇️ ${L('ব্যাকআপ', 'Backup')}</b> = ${L('আপনার সব হিসাব (খরচ, আয়, ধার-দেনা) একটা ফাইলে ফোনে সেভ করা।', 'save all your records (expenses, income, loans) into one file on your phone.')}</div>
        <div><b>⬆️ ${L('রিস্টোর', 'Restore')}</b> = ${L('ফোন বদলালে বা অ্যাপ মুছে গেলে সেই ফাইল থেকে সব হিসাব ফেরত আনা।', 'bring everything back from that file, e.g. on a new phone or after reinstalling.')}</div>
      </div>
      <button class="set-btn" data-act="export"><span class="ic">⬇️</span><span>${L('ব্যাকআপ ফাইল ফোনে সেভ করুন', 'Save a backup file to this phone')}
        <small>${L('Downloads ফোল্ডারে সেভ হবে', 'Saved in your Downloads folder')} · ${state.lastBackup ? L('শেষ ব্যাকআপ: ', 'last backup: ') + esc(new Date(state.lastBackup).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' })) : L('এখনও নেওয়া হয়নি', 'never taken yet')}</small></span></button>
      ${canShareFiles() ? `<button class="set-btn" data-act="share-backup"><span class="ic">📤</span><span>${L('ব্যাকআপ WhatsApp / Drive / Email-এ পাঠান', 'Send backup to WhatsApp / Drive / Email')}<small>${L('ফোন হারালেও যাতে একটা কপি থাকে', 'Keeps a copy even if the phone is lost')}</small></span></button>` : ''}
      <button class="set-btn" data-act="import"><span class="ic">⬆️</span><span>${L('ব্যাকআপ ফাইল থেকে হিসাব ফেরত আনুন', 'Restore records from a backup file')}<small>${L('আগে সেভ করা ফাইলটা বেছে নিন। এখনকার কিছু মুছবে না।', 'Pick the file you saved before. Nothing here gets deleted.')}</small></span></button>
    </div>

    <div class="set-title">📊 ${L('Excel ফাইল', 'Excel sheets')}</div>
    <div class="card">
      <button class="set-btn" data-act="csv"><span class="ic">📊</span><span>${L('খরচ ও আয়ের Excel (CSV)', 'Expenses & income (CSV)')}<small>${L('Excel বা Google Sheets-এ খোলা যাবে', 'Opens in Excel or Google Sheets')}</small></span></button>
      <button class="set-btn" data-act="loans-csv"><span class="ic">🤝</span><span>${L('ধার-দেনার Excel (CSV)', 'Loans (CSV)')}<small>${L('কার থেকে নিলেন, কাকে দিলেন', 'Money borrowed and lent')}</small></span></button>
    </div>

    <div class="set-title">🗂️ ${L('ক্যাটাগরি ও জিনিস', 'Categories & items')}</div>
    <div class="card">
      <button class="set-btn" data-act="manage-list"><span class="ic">🗂️</span><span>${L('তালিকা সাজান — লুকান, মুছুন বা ফেরত আনুন', 'Manage list — hide, delete or bring back')}
        <small>${(() => { const n = hid().cats.length + Object.values(hid().items).reduce((a, x) => a + x.length, 0); return n ? `${n} ${L('টি লুকানো আছে', 'hidden right now')}` : L('যেকোনো ক্যাটাগরি বা জিনিস সরাতে পারবেন', 'Remove any category or item'); })()}</small></span></button>
    </div>

    <div class="set-title">⭐ ${L('আমার যোগ করা', 'My custom entries')}</div>
    <div class="card">
      <button class="set-btn" data-act="new-cat"><span class="ic">➕</span><span>${L('নতুন ক্যাটাগরি যোগ করুন', 'Add a new category')}</span></button>
      ${state.customCats.map(c => `<div class="custom-row"><div class="ebub" style="background:${grad(c)};width:34px;height:34px;font-size:17px;border-radius:10px">${esc(c.icon)}</div>
        <div class="grow">${nm(c.bn, c.en)}<small>${L('ক্যাটাগরি', 'Category')}</small></div><button class="del" data-del-cat="${esc(c.id)}">${L('মুছুন', 'Delete')}</button></div>`).join('')}
      ${customItemsFlat.map(({ cid, it }) => `<div class="custom-row"><div style="font-size:22px;width:34px;text-align:center">${esc(it.e)}</div>
        <div class="grow">${nm(it.bn, it.en)}<small>${esc(getCat(cid).icon)} ${esc(tx(getCat(cid).bn, getCat(cid).en))}</small></div>
        <button class="del" data-del-item="${esc(cid)}|${esc(it.id)}">${L('মুছুন', 'Delete')}</button></div>`).join('')}
      ${!state.customCats.length && !customItemsFlat.length ? `<p style="margin:6px 0 0;font-size:13px;color:var(--muted)">${L('খরচ লেখার সময় তালিকায় না থাকলে "+ নতুন" চেপে নিজের জিনিস যোগ করতে পারবেন।', 'While adding an expense, tap "+ New" to add your own item.')}</p>` : ''}
    </div>

    <div class="set-title">📒 ${L('তথ্য', 'Info')}</div>
    <div class="card">
      <div class="custom-row"><div class="grow">${L('মোট এন্ট্রি', 'Total entries')}</div><b class="num">${state.expenses.length}</b></div>
      <div class="custom-row"><div class="grow">${L('সব সময়ের মোট খরচ', 'All-time total')}</div><b class="num">${money(sum(state.expenses))}</b></div>
      ${first ? `<div class="custom-row"><div class="grow">${L('হিসাব শুরু', 'Tracking since')}</div><b>${esc(fmtDate(first, { day: 'numeric', month: 'short', year: 'numeric' }))}</b></div>` : ''}
    </div>

    <div class="set-title">🗑️ ${L('খরচ মোছা', 'Delete expenses')}</div>
    <div class="card">
      <button class="set-btn" data-act="del-range"><span class="ic">📅</span><span>${L('একটা মাস বা তারিখের খরচ মুছুন', 'Delete a month or date range')}<small>${L('যেকোনো সময়ের তালিকা মুছে ফেলুন', 'Clear the list for any period')}</small></span></button>
      <button class="set-btn danger" data-act="wipe"><span class="ic">⚠️</span><span>${L('সব হিসাব মুছে ফেলুন', 'Delete all data')}<small>${L('সব খরচ, ধার-দেনা ও নিজের যোগ করা জিনিস', 'All expenses, loans and custom items')}</small></span></button>
      <p class="tip">💡 ${L('একটা খরচ মুছতে তালিকায় তার পাশের 🗑️ চাপুন। পুরো দিনের খরচ মুছতে দিনের কার্ডের 🗑️ চাপুন। মোছার পর কয়েক সেকেন্ড "ফেরত আনুন" চাপলে ফিরে আসবে।', 'Tap 🗑️ next to an expense to delete it, or the 🗑️ on a day card to delete that whole day. Tap "Undo" right after deleting to bring it back.')}</p>
    </div>
    <div class="about">🔒 ${L('আপনার সব হিসাব শুধু এই ফোনেই থাকে — কোথাও পাঠানো হয় না।', 'Your data stays only on this device — never uploaded.')}<br>Expense Diary · ${L('ভার্সন', 'version')} ${APP_VERSION_NAME}</div>`;
}

/* ================= LOANS (ধার-দেনা) ================= */
let loanFilter = 'all';      // all | took | gave
let loanStatus = 'pending';  // pending | settled | all
const loanList = () => state.loans || (state.loans = []);
const paidOf = x => round2((x.payments || []).reduce((a, p) => a + p.amount, 0));
const leftOf = x => (x.settled ? 0 : Math.max(0, round2(x.amount - paidOf(x))));
const sumLeft = arr => round2(arr.reduce((a, x) => a + leftOf(x), 0));
const CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function loanText(type) {
  return type === 'took'
    ? { tag: tx('ধার নিয়েছি', 'I borrowed'), tick: tx('শোধ করেছি', 'Repaid'), done: tx('শোধ করেছি', 'Repaid on'), icon: '📥' }
    : { tag: tx('ধার দিয়েছি', 'I lent'), tick: tx('ফেরত পেয়েছি', 'Got back'), done: tx('ফেরত পেয়েছি', 'Got back on'), icon: '📤' };
}
const shortDate = d => fmtDate(d, { day: 'numeric', month: 'short', year: 'numeric' });

function loanRowHTML(x) {
  const t = loanText(x.type), initial = [...x.person.trim()][0] || '?';
  return `<div class="loan ${x.type} ${x.settled ? 'done' : ''}" id="loan-${esc(x.id)}">
    <button class="ltick ${x.settled ? 'on' : ''}" data-loan-tick="${esc(x.id)}" aria-label="${esc(t.tick)}">
      <span class="box">${CHECK}</span><span class="cap">${esc(t.tick)}</span></button>
    <button class="lbody" data-loan-edit="${esc(x.id)}">
      <div class="lav">${esc(initial.toUpperCase())}</div>
      <div class="linfo"><div class="lname">${esc(x.person)}</div>
        <div class="lmeta"><span class="ltag">${t.icon} ${esc(t.tag)}</span> · ${esc(shortDate(x.date))}${x.pay ? ` · ${esc(payLabel(x.pay))}` : ''}</div>
        ${x.note ? `<div class="enote">📝 ${esc(x.note)}</div>` : ''}
        ${!x.settled && paidOf(x) > 0 ? `<div class="lprog"><i style="width:${Math.min(100, (paidOf(x) / x.amount) * 100)}%"></i></div>
          <div class="lpart">${money(paidOf(x))} ${L(x.type === 'took' ? 'শোধ করেছি' : 'ফেরত পেয়েছি', x.type === 'took' ? 'repaid' : 'received')} · <b>${money(leftOf(x))} ${L('বাকি', 'left')}</b></div>` : ''}
        ${x.settled ? `<div class="lsettled">✓ ${esc(t.done)} ${x.settledDate ? esc(shortDate(x.settledDate)) : ''}${x.settlePay ? ` · ${esc(payLabel(x.settlePay))}` : ''}</div>` : ''}</div>
      <div class="lamt">${!x.settled && paidOf(x) > 0 ? `${money(leftOf(x))}<small>${L('মোট', 'of')} ${money(x.amount)}</small>` : money(x.amount)}</div>
    </button></div>`;
}

function renderLoans() {
  const all = loanList(), pend = all.filter(x => !x.settled);
  const owe = pend.filter(x => x.type === 'took'), get = pend.filter(x => x.type === 'gave');

  // person-wise balance of pending records
  const people = new Map();
  pend.forEach(x => {
    const k = x.person.trim().toLowerCase();
    const p = people.get(k) || { name: x.person.trim(), net: 0 };
    p.net = round2(p.net + (x.type === 'gave' ? leftOf(x) : -leftOf(x)));
    people.set(k, p);
  });
  const plist = [...people.values()].filter(p => p.net !== 0).sort((a, b) => Math.abs(b.net) - Math.abs(a.net));

  const list = all.filter(x => (loanFilter === 'all' || x.type === loanFilter) &&
      (loanStatus === 'all' || (loanStatus === 'settled') === !!x.settled))
    .sort((a, b) => b.date.localeCompare(a.date) || b.ts - a.ts);

  const seg = (attr, cur, opts) => `<div class="seg">${opts.map(([v, label]) =>
    `<button data-${attr}="${v}" class="${cur === v ? 'on' : ''}">${label}</button>`).join('')}</div>`;

  $('#view-loans').innerHTML = `
    <div class="loan-sum">
      <div class="ls owe"><div class="l">📥 ${L('আমাকে শোধ করতে হবে', 'I have to pay')}</div>
        <div class="v" id="ls-owe">${money(sumLeft(owe))}</div><div class="s">${owe.length} ${L('টি বাকি', owe.length === 1 ? 'pending' : 'pending')}</div></div>
      <div class="ls get"><div class="l">📤 ${L('আমি ফেরত পাব', 'I will get back')}</div>
        <div class="v" id="ls-get">${money(sumLeft(get))}</div><div class="s">${get.length} ${L('টি বাকি', 'pending')}</div></div>
    </div>
    <button class="btn-primary full" data-act="add-loan">＋ ${L('নতুন ধার-দেনা লিখুন', 'Add money borrowed / lent')}</button>
    <label class="flow-toggle"><input type="checkbox" id="loan-flows" ${state.settings.loanFlows === false ? '' : 'checked'}>
      <span>${L('ধার-দেনা আয় ও খরচের হিসাবে ধরুন', 'Count loans in income & expense')}
      <small>${L('দিলে বা শোধ করলে খরচ, নিলে বা ফেরত পেলে আয়', 'Lending or repaying = expense · borrowing or getting back = income')}</small></span></label>

    ${plist.length ? `<div class="card" style="margin-top:14px">
      <h4>👥 ${L('কার সঙ্গে কত বাকি', 'Balance by person')}</h4>
      ${plist.map(p => `<div class="prow"><div class="lav sm">${esc(([...p.name][0] || '?').toUpperCase())}</div>
        <div class="grow">${esc(p.name)}</div>
        <div class="pnet ${p.net > 0 ? 'get' : 'owe'}">${p.net > 0 ? L('দেবে', 'owes you') : L('দিতে হবে', 'you owe')} <b>${money(Math.abs(p.net))}</b></div></div>`).join('')}
    </div>` : ''}

    <div class="loan-filters">
      ${seg('lfilter', loanFilter, [['all', L('সব', 'All')], ['took', '📥 ' + L('নিয়েছি', 'Borrowed')], ['gave', '📤 ' + L('দিয়েছি', 'Lent')]])}
      ${seg('lstatus', loanStatus, [['pending', L('বাকি', 'Pending')], ['settled', '✓ ' + L('শোধ হয়েছে', 'Settled')], ['all', L('সব', 'All')]])}
    </div>

    ${list.length ? `<div class="loan-list">${list.map(loanRowHTML).join('')}</div>
      <div class="hint" style="text-align:center">☑️ ${L('পুরো শোধ হলে বাঁদিকের বক্সে টিক দিন। কিছুটা শোধ বা এডিট করতে নামে চাপুন।', 'Tick the box when it is fully paid back. Tap the name to edit or add a part payment.')}</div>`
    : `<div class="empty"><div class="big">🤝</div>
      <h3>${all.length ? L('এখানে কিছু নেই', 'Nothing here') : L('এখনও কোনো ধার-দেনা লেখা নেই', 'No loans recorded yet')}</h3>
      <p>${all.length ? L('ওপরের ফিল্টার বদলে দেখুন', 'Try another filter above') : L('কারও থেকে টাকা নিলে বা কাউকে দিলে এখানে লিখে রাখুন', 'Note down money you borrow from or lend to someone')}</p></div>`}`;

  countUp($('#ls-owe'), sumLeft(owe));
  countUp($('#ls-get'), sumLeft(get));
}

/* ---- loans in the income / expense accounts ----
   Lending money or repaying a loan = expense; borrowing or getting money back = income.
   These entries are rebuilt from the loans every time the data is saved. */
function syncLoanEntries() {
  state.expenses = state.expenses.filter(x => !x.fromLoan);
  state.incomes = incList().filter(x => !x.fromLoan);
  if (state.settings.loanFlows === false) return;
  loanList().forEach(l => {
    const P = l.person.trim(), gave = l.type === 'gave';
    const tsOf = (d, k) => pd(d).getTime() + 43200000 + k;
    const out = (id, date, amount, pay, bn, en, e, note, k) => state.expenses.push(
      { id, ts: tsOf(date, k), date, cat: 'loans', bn, en, e, amount, pay: pay || null, note: note || '', fromLoan: l.id });
    const inn = (id, date, amount, pay, bn, en, e, note, k) => state.incomes.push(
      { id, ts: tsOf(date, k), date, src: 'loan', bn, en, e, amount, pay: pay || null, note: note || '', fromLoan: l.id });
    const back = gave
      ? [`ধার ফেরত পেলাম — ${P}`, `Got back from ${P}`, '📥']
      : [`ধার শোধ করলাম — ${P}`, `Repaid to ${P}`, '📤'];
    // 1. the loan itself
    if (gave) out('L' + l.id, l.date, l.amount, l.pay, `ধার দিলাম — ${P}`, `Lent to ${P}`, '📤', l.note, 0);
    else inn('L' + l.id, l.date, l.amount, l.pay, `ধার নিলাম — ${P}`, `Borrowed from ${P}`, '📥', l.note, 0);
    // 2. part payments
    (l.payments || []).forEach((p, i) => (gave ? inn : out)('L' + l.id + 'p' + p.id, p.date, p.amount, p.pay, ...back, '', i + 1));
    // 3. the rest, when ticked as fully settled
    const rest = round2(l.amount - paidOf(l));
    if (l.settled && rest > 0) (gave ? inn : out)('L' + l.id + 's', l.settledDate || l.date, rest, l.settlePay, ...back, '', 99);
  });
}

/* payment-mode chips inside a popup */
function payPickHTML(name, cur) {
  return `<div class="chips pay-chips mini" data-paypick="${name}">${PAYMODES.map(p =>
    `<button type="button" class="chip ${cur === p.id ? 'on' : ''}" data-pp="${p.id}"><span class="e">${p.e}</span>${esc(tx(p.bn, p.en))}</button>`).join('')}</div>`;
}
function wirePayPick(card, name, onPick) {
  const bs = card.querySelectorAll(`[data-paypick="${name}"] [data-pp]`);
  bs.forEach(b => b.onclick = () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(b.dataset.pp); });
}
const payOptions = cur => PAYMODES.map(p => `<option value="${p.id}" ${cur === p.id ? 'selected' : ''}>${p.e} ${esc(tx(p.bn, p.en))}</option>`).join('');
const payLabel = id => (id ? `${payInfo(id).e} ${tx(payInfo(id).bn, payInfo(id).en)}` : '');

function toggleLoan(id) {
  const x = loanList().find(l => l.id === id);
  if (!x) return;
  if (!x.settled) return settleForm(x);
  const prev = { settled: true, settledDate: x.settledDate, settlePay: x.settlePay };
  x.settled = false; x.settledDate = null;
  saveState(); vibrate(15); render();
  toast(tx('আবার বাকি হিসেবে রাখা হল', 'Marked as pending again'), {
    label: tx('ফেরত আনুন', 'Undo'), fn: () => { Object.assign(x, prev); saveState(); render(); },
  });
}

/* ticking a loan: ask how and when it was settled */
function settleForm(x) {
  const took = x.type === 'took', rest = leftOf(x);
  let pay = x.settlePay || x.pay || 'cash';
  modal(`<h3>✅ ${took ? L('ধার শোধ করলেন?', 'Paid it back?') : L('টাকা ফেরত পেলেন?', 'Got the money back?')}</h3>
    <p><b>${esc(x.person)}</b> — <b class="num">${money(rest)}</b>${paidOf(x) ? ` (${L('বাকি টাকা', 'the amount left')})` : ''}
      ${state.settings.loanFlows === false ? '' : `<br>${took ? L('শোধ করা টাকা খরচ হিসেবে লেখা হবে।', 'The money you pay back is counted as an expense.')
        : L('ফেরত পাওয়া টাকা আয় হিসেবে লেখা হবে।', 'The money you get back is counted as income.')}`}</p>
    <label>${took ? L('কীভাবে শোধ করলেন?', 'Paid back by') : L('কীভাবে ফেরত পেলেন?', 'Got it back by')}</label>
    ${payPickHTML('settle', pay)}
    <label>${L('তারিখ', 'Date')}</label>
    <input type="date" class="date-input wide" id="st-date" value="${today()}" min="${x.date}" max="${today()}">
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>
    <button class="btn-primary" data-m="ok">✓ ${took ? L('শোধ হয়েছে', 'Repaid') : L('ফেরত পেয়েছি', 'Got back')}</button></div>`, card => {
    wirePayPick(card, 'settle', v => { pay = v; });
    card.querySelector('[data-m=cancel]').onclick = () => closeModal();
    card.querySelector('[data-m=ok]').onclick = () => {
      const prev = { settled: x.settled, settledDate: x.settledDate, settlePay: x.settlePay };
      x.settled = true; x.settledDate = card.querySelector('#st-date').value || today(); x.settlePay = pay;
      saveState(); closeModal(); vibrate(20); burst('✅'); render();
      toast(`✓ ${x.person} — ${money(rest)} ${loanText(x.type).tick} · ${payLabel(pay)}`, {
        label: tx('ফেরত আনুন', 'Undo'), fn: () => { Object.assign(x, prev); saveState(); render(); },
      });
    };
  });
}

function loanForm(id) {
  const ex = id ? loanList().find(x => x.id === id) : null;
  let type = ex ? ex.type : 'took';
  let pay = ex ? (ex.pay || 'cash') : (state.settings.lastPay || 'cash');
  const names = [...new Set(loanList().map(x => x.person.trim()))];
  modal(`<h3>${ex ? '✏️ ' + L('ধার-দেনা এডিট', 'Edit loan') : '🤝 ' + L('নতুন ধার-দেনা', 'New loan record')}</h3>
    <div class="seg lf-type">
      <button data-t="took">📥 ${L('আমি নিলাম', 'I borrowed')}</button>
      <button data-t="gave">📤 ${L('আমি দিলাম', 'I lent')}</button></div>
    <label id="lf-plabel"></label>
    <input type="text" id="lf-person" list="lf-names" maxlength="40" autocomplete="off" value="${ex ? esc(ex.person) : ''}" placeholder="${esc(tx('নাম লিখুন', 'Name'))}">
    <datalist id="lf-names">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <label>${L('টাকার পরিমাণ', 'Amount')} (₹)</label>
    <input type="number" id="lf-amt" inputmode="decimal" min="0" step="0.01" value="${ex ? ex.amount : ''}" placeholder="0">
    <label id="lf-paylabel"></label>
    ${payPickHTML('loan', pay)}
    <label>${L('তারিখ', 'Date')}</label>
    <input type="date" class="date-input wide" id="lf-date" value="${ex ? ex.date : today()}" max="${today()}">
    <label>${L('নোট (ইচ্ছামতো)', 'Note (optional)')}</label>
    <input type="text" id="lf-note" maxlength="80" value="${ex ? esc(ex.note || '') : ''}" placeholder="${esc(tx('যেমন: ভাড়ার জন্য', 'e.g. for rent'))}">
    <p class="lf-flow" id="lf-flow"></p>
    ${ex ? `<div class="lf-parts"><label id="lf-parts-l"></label><div id="lf-parts-list"></div>
      <div class="lf-padd"><input type="number" id="lf-pamt" inputmode="decimal" min="0" step="0.01" placeholder="₹ ${esc(tx('কত টাকা', 'Amount'))}">
        <input type="date" class="date-input" id="lf-pdate" value="${today()}" max="${today()}">
        <select id="lf-ppay" class="sel mini">${payOptions(ex.pay || 'cash')}</select>
        <button class="btn-sm" data-m="addpart">＋ ${L('যোগ', 'Add')}</button></div>
      <div class="lf-left" id="lf-left"></div></div>` : ''}
    ${ex ? `<label class="lf-check"><input type="checkbox" id="lf-settled" ${ex.settled ? 'checked' : ''}><span id="lf-slabel"></span></label>
      <div id="lf-sbox" class="lf-sbox" style="${ex.settled ? '' : 'display:none'}">
        <input type="date" class="date-input" id="lf-sdate" value="${ex.settledDate || today()}" max="${today()}">
        <select id="lf-spay" class="sel mini">${payOptions(ex.settlePay || ex.pay || 'cash')}</select></div>` : ''}
    <div class="modal-actions">
      ${ex ? `<button class="btn-del" data-m="del">🗑️</button>` : `<button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>`}
      <button class="btn-primary" data-m="ok">✓ ${L('সেভ করুন', 'Save')}</button></div>`, card => {
    let parts = ex ? (ex.payments || []).map(p => ({ ...p })) : [];
    wirePayPick(card, 'loan', v => { pay = v; });
    const paintParts = () => {
      if (!ex) return;
      card.querySelector('#lf-parts-l').textContent = type === 'took'
        ? tx('কিছুটা শোধ করেছেন? (আংশিক শোধ)', 'Paid back a part?') : tx('কিছুটা ফেরত পেয়েছেন? (আংশিক)', 'Got a part back?');
      card.querySelector('#lf-parts-list').innerHTML = parts.map((p, i) => `<div class="lf-prow">
        <span>✓ ${esc(shortDate(p.date))}${p.pay ? ` · ${esc(payLabel(p.pay))}` : ''}</span><b>${money(p.amount)}</b><button class="btn-x" data-rmpart="${i}" aria-label="Remove">✕</button></div>`).join('');
      card.querySelectorAll('[data-rmpart]').forEach(b => b.onclick = () => { parts.splice(Number(b.dataset.rmpart), 1); paintParts(); });
      const total = round2(Number(card.querySelector('#lf-amt').value) || 0);
      const paid = round2(parts.reduce((a, p) => a + p.amount, 0));
      card.querySelector('#lf-left').innerHTML = paid
        ? `${L('মোট', 'Total')} ${money(total)} − ${money(paid)} = <b>${money(Math.max(0, round2(total - paid)))} ${L('বাকি', 'left')}</b>` : '';
    };
    const paint = () => {
      paintParts();
      card.querySelectorAll('.lf-type button').forEach(b => b.classList.toggle('on', b.dataset.t === type));
      card.querySelector('#lf-plabel').textContent = type === 'took'
        ? tx('কার কাছ থেকে নিলেন?', 'Who did you borrow from?') : tx('কাকে দিলেন?', 'Who did you lend to?');
      card.querySelector('#lf-paylabel').textContent = type === 'took' ? tx('কীভাবে পেলেন?', 'Received in') : tx('কীভাবে দিলেন?', 'Paid by');
      card.querySelector('#lf-flow').textContent = state.settings.loanFlows === false ? '' : (type === 'took'
        ? tx('💡 নেওয়া টাকা আয়ে, আর শোধ করা টাকা খরচে লেখা হবে।', '💡 Money you borrow is counted as income, and paying it back as an expense.')
        : tx('💡 দেওয়া টাকা খরচে, আর ফেরত পাওয়া টাকা আয়ে লেখা হবে।', '💡 Money you lend is counted as an expense, and getting it back as income.'));
      const sl = card.querySelector('#lf-slabel');
      if (sl) sl.textContent = type === 'took' ? tx('শোধ করে দিয়েছি', 'I have repaid this') : tx('টাকা ফেরত পেয়েছি', 'I got this money back');
    };
    paint();
    if (!ex) setTimeout(() => card.querySelector('#lf-person').focus(), 250);
    card.querySelectorAll('.lf-type button').forEach(b => b.onclick = () => { type = b.dataset.t; paint(); });
    const sc = card.querySelector('#lf-settled');
    if (sc) sc.onchange = () => { card.querySelector('#lf-sbox').style.display = sc.checked ? '' : 'none'; };
    const cancel = card.querySelector('[data-m=cancel]');
    if (cancel) cancel.onclick = closeModal;
    const addPart = card.querySelector('[data-m=addpart]');
    if (addPart) {
      card.querySelector('#lf-amt').addEventListener('input', paintParts);
      addPart.onclick = () => {
        const a = round2(Number(card.querySelector('#lf-pamt').value));
        const d = card.querySelector('#lf-pdate').value || today();
        if (!(a > 0)) { toast(tx('কত টাকা লিখুন', 'Enter an amount')); return; }
        parts.push({ id: uid(), amount: a, date: d, pay: card.querySelector('#lf-ppay').value });
        parts.sort((x, y) => x.date.localeCompare(y.date));
        card.querySelector('#lf-pamt').value = ''; vibrate(15); paintParts();
      };
    }
    const del = card.querySelector('[data-m=del]');
    if (del) del.onclick = () => {
      closeModal();
      confirmBox(tx('এই হিসাবটা মুছবেন?', 'Delete this record?'), `${ex.person} — ${money(ex.amount)} (${shortDate(ex.date)})`, tx('মুছুন', 'Delete'), () => {
        const i = state.loans.indexOf(ex);
        state.loans.splice(i, 1); saveState(); render();
        toast('🗑️ ' + tx('মুছে ফেলা হয়েছে', 'Deleted'), { label: tx('ফেরত আনুন', 'Undo'), fn: () => { state.loans.splice(i, 0, ex); saveState(); render(); } });
      });
    };
    card.querySelector('[data-m=ok]').onclick = () => {
      const person = card.querySelector('#lf-person').value.trim();
      const amount = round2(Number(card.querySelector('#lf-amt').value));
      const date = card.querySelector('#lf-date').value;
      const note = card.querySelector('#lf-note').value.trim();
      if (!person) { toast(tx('নাম লিখুন', 'Please enter a name')); return; }
      if (!(amount > 0)) { toast(tx('টাকার পরিমাণ লিখুন', 'Enter an amount')); return; }
      if (!date) { toast(tx('তারিখ দিন', 'Pick a date')); return; }
      if (ex) {
        Object.assign(ex, { type, person, amount, date, note, pay, payments: parts });
        const paid = round2(parts.reduce((a, p) => a + p.amount, 0));
        if (sc && sc.checked) {
          ex.settled = true; ex.settledDate = card.querySelector('#lf-sdate').value || today(); ex.settlePay = card.querySelector('#lf-spay').value;
        } else if (paid >= amount) { ex.settled = true; ex.settledDate = parts[parts.length - 1].date; }
        else { ex.settled = false; ex.settledDate = null; }
      } else {
        loanList().push({ id: uid(), ts: Date.now(), type, person, amount, date, note, pay, settled: false, settledDate: null });
        loanStatus = loanStatus === 'settled' ? 'pending' : loanStatus;
      }
      saveState(); closeModal(); vibrate(25); render();
      toast('✓ ' + (ex ? tx('আপডেট হয়েছে', 'Updated') : `${money(amount)} — ${person} ${tx('লেখা হয়েছে', 'saved')}`));
    };
  });
}

function exportLoansCSV() {
  const rows = [['Date', 'Type', 'Person', 'Amount (INR)', 'Given / received by', 'Paid back (INR)', 'Remaining (INR)', 'Note', 'Status', 'Settled on', 'Settled by']];
  [...loanList()].sort((a, b) => a.date.localeCompare(b.date)).forEach(x => rows.push([
    x.date, x.type === 'took' ? 'Borrowed' : 'Lent', x.person, x.amount, x.pay ? payInfo(x.pay).en : '', x.settled ? x.amount : paidOf(x), leftOf(x), x.note || '',
    x.settled ? (x.type === 'took' ? 'Repaid' : 'Got back') : 'Pending', x.settledDate || '', x.settlePay ? payInfo(x.settlePay).en : '']));
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  download(`expense-diary-loans-${today()}.csv`, '﻿' + csv, 'text/csv;charset=utf-8');
  toast('✓ ' + tx('CSV ডাউনলোড হয়েছে', 'CSV downloaded'));
}

/* ================= ADD / EDIT FLOW ================= */
let add = null;

function openAdd() {
  add = { kind: 'expense', step: 1, cat: null, item: null, amount: '', date: today(), note: '', pay: state.settings.lastPay || 'cash', editId: null };
  openSheet();
}
function openEdit(id) {
  const x = state.expenses.find(e => e.id === id);
  if (!x) return;
  add = { kind: 'expense', step: 3, cat: x.cat, item: { bn: x.bn, en: x.en, e: x.e }, amount: String(x.amount), date: x.date, note: x.note || '', pay: x.pay || null, editId: id };
  openSheet();
}
function openAddIncome() {
  openAdd(); add.kind = 'income'; add.pay = state.settings.lastIncPay || 'bank'; renderStep();
}
function openEditIncome(id) {
  const x = incList().find(e => e.id === id);
  if (!x) return;
  add = { kind: 'income', step: 3, cat: x.src, item: { bn: x.bn, en: x.en, e: x.e }, amount: String(x.amount), date: x.date, note: x.note || '', pay: x.pay || null, editId: id };
  openSheet();
}
function openSheet() {
  editList = false;
  const sh = $('#sheet');
  sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  renderStep();
}
function closeSheet() {
  const sh = $('#sheet');
  if (!sh.classList.contains('open')) return;
  sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  add = null;
}
function goStep(n) { add.step = n; renderStep(); $('#sheet-body').scrollTop = 0; }
function sheetBack() {
  if (!add) return;
  if (add.step === 1 || (add.editId && add.step === 3)) closeSheet();
  else goStep(add.kind === 'income' ? 1 : add.step - 1);
}

function recentItems() {
  const seen = new Set(), out = [];
  state.expenses.filter(x => !x.fromLoan).sort((a, b) => b.ts - a.ts).forEach(x => {
    const k = x.cat + '|' + x.bn;
    if (!seen.has(k) && out.length < 10) { seen.add(k); out.push(x); }
  });
  return out;
}

function renderStep() {
  const inc = add.kind === 'income';
  const titles = {
    1: inc ? tx('কোথা থেকে আয় হল?', 'Where did the money come from?') : tx('কীসের জন্য খরচ?', 'What did you spend on?'),
    2: tx('জিনিস বেছে নিন', 'Choose an item'),
    3: add.editId ? (inc ? tx('আয় এডিট করুন', 'Edit income') : tx('খরচ এডিট করুন', 'Edit expense'))
      : (inc ? tx('কত টাকা আয় হল?', 'How much did you get?') : tx('কত টাকা খরচ?', 'How much?')),
  };
  $('#sheet').classList.toggle('income-mode', inc);
  $('#sheet-title').textContent = titles[add.step];
  $$('.steps i').forEach((el, i) => el.classList.toggle('on', i === add.step - 1));
  const body = $('#sheet-body');
  if (add.step === 1) body.innerHTML = kindSegHTML() + (inc ? incomeStep1HTML() : step1HTML());
  else if (add.step === 2) body.innerHTML = step2HTML();
  else body.innerHTML = step3HTML();
  body.firstElementChild?.classList.add('step-anim');
}

function kindSegHTML() {
  if (add.editId) return '';
  return `<div class="seg kind-seg">
    <button data-kind="expense" class="${add.kind === 'expense' ? 'on' : ''}">💸 ${L('খরচ', 'Expense')}</button>
    <button data-kind="income" class="${add.kind === 'income' ? 'on inc' : ''}">💰 ${L('আয়', 'Income')}</button></div>`;
}
function incomeStep1HTML() {
  return `<div>
    <div class="sec-title">💰 ${L('আয়ের উৎস বেছে নিন', 'Pick where the money came from')}</div>
    <div class="grid">${sortAZ(INCOME_SOURCES).map((x, i) => `<button class="tile" data-pick-src="${x.id}" style="animation-delay:${i * 20}ms">
      <div class="ti" style="background:${grad(INCOME_CAT)}">${x.e}</div><div class="tn">${nm(x.bn, x.en)}</div></button>`).join('')}</div></div>`;
}
function step1HTML() {
  const rec = recentItems();
  return `<div>
    <div class="search"><input id="q-all" type="search" autocomplete="off" placeholder="${esc(tx('খুঁজুন… যেমন: chal, dudh, jilipi, ওষুধ', 'Search… e.g. chal, dudh, jalebi, Bus'))}"></div>
    <div id="q-results" class="results"></div>
    <div id="step1-main">
      ${rec.length ? `<div class="sec-title">⚡ ${L('সম্প্রতি ব্যবহৃত', 'Recently used')}</div>
      <div class="chips">${rec.map((x, i) => `<button class="chip" data-recent="${i}"><span class="e">${esc(x.e)}</span>${esc(tx(x.bn, x.en))}</button>`).join('')}</div>` : ''}
      <div class="sec-row"><div class="sec-title">📂 ${L('ক্যাটাগরি বেছে নিন', 'Pick a category')}</div>${editBtnHTML()}</div>
      ${editHintHTML()}
      <div class="grid ${editList ? 'editing' : ''}">
        ${allCats().map((c, i) => `<button class="tile" data-pick-cat="${esc(c.id)}" style="animation-delay:${i * 18}ms"><span class="tile-x">✕</span>
          <div class="ti" style="background:${grad(c)}">${esc(c.icon)}</div>
          <div class="tn">${nm(c.bn, c.en)}</div><div class="tc">${catItems(c).length} ${L('টি জিনিস', 'items')}</div></button>`).join('')}
        <button class="tile add" data-act="new-cat"><div class="ti">＋</div><div class="tn">${L('নতুন ক্যাটাগরি', 'New category')}</div></button>
      </div>
    </div></div>`;
}

function step2HTML() {
  const c = getCat(add.cat), items = catItems(c);
  return `<div>
    <div class="cat-banner" style="background:${grad(c)}"><div class="ci">${esc(c.icon)}</div>
      <div><div class="cn">${nm(c.bn, c.en)}</div><div class="cc">${items.length} ${L('টি জিনিস থেকে বেছে নিন', 'items to choose from')}</div></div></div>
    <div class="search"><input id="q-cat" type="search" autocomplete="off" placeholder="${esc(tx('এই ক্যাটাগরিতে খুঁজুন…', 'Search in this category…'))}"></div>
    <div id="cat-sugg"></div>
    <div class="sec-row"><div class="sec-title">🧾 ${L('জিনিস বেছে নিন', 'Pick an item')}</div>${editBtnHTML()}</div>
    ${editHintHTML()}
    <div class="grid items-grid ${editList ? 'editing' : ''}" id="items-grid">
      <button class="tile add" data-act="new-item"><div class="ti">＋</div><div class="tn">${L('নতুন জিনিস', 'New item')}</div></button>
      ${items.map((it, i) => `<button class="tile" data-pick-item="${i}" style="animation-delay:${Math.min(i, 30) * 12}ms"><span class="tile-x">✕</span>
        <div class="ti">${esc(it.e)}</div><div class="tn">${nm(it.bn, it.en)}</div></button>`).join('')}
    </div></div>`;
}

function step3HTML() {
  const inc = add.kind === 'income';
  const c = inc ? INCOME_CAT : getCat(add.cat), it = add.item, t = today(), y = addDays(t, -1);
  return `<div>
    <div class="sel-card" style="background:${grad(c)}">
      <div class="si">${esc(it.e || c.icon)}</div>
      <div class="sn">${nm(it.bn, it.en)}<div class="sc">${esc(c.icon)} ${esc(tx(c.bn, c.en))}</div></div>
      <button class="chg" data-act="change-item">${L('বদলান', 'Change')}</button>
    </div>
    <div class="amount-box"><div class="l">${L('টাকার পরিমাণ', 'Amount')}</div>
      <div class="amount-display" id="amt-display"></div></div>
    <div class="quick">${[10, 20, 50, 100, 500].map(v => `<button data-plus="${v}">+${v}</button>`).join('')}</div>
    <div class="sec-title" style="margin-bottom:6px">${inc ? L('কীভাবে পেলেন?', 'Received in') : L('কীভাবে দিলেন?', 'Paid by')}</div>
    <div class="chips pay-chips">${PAYMODES.map(p => `<button class="chip ${add.pay === p.id ? 'on' : ''}" data-pay="${p.id}"><span class="e">${p.e}</span>${esc(tx(p.bn, p.en))}</button>`).join('')}</div>
    <div class="field-row">
      <button class="dchip ${add.date === t ? 'on' : ''}" data-date="${t}">${L('আজ', 'Today')}</button>
      <button class="dchip ${add.date === y ? 'on' : ''}" data-date="${y}">${L('গতকাল', 'Yesterday')}</button>
      <input type="date" class="date-input" id="date-in" value="${add.date}" max="${t}">
    </div>
    <input type="text" class="note-input" id="note-in" maxlength="80" value="${esc(add.note)}" placeholder="📝 ${esc(inc && add.cat === 'family' ? tx('কে দিলেন? যেমন: বাবা, দাদা, বন্ধু রাহুল', 'Who gave it? e.g. Father, brother, friend Rahul') : tx('নোট (ইচ্ছামতো) — যেমন: মায়ের জন্য', 'Note (optional) — e.g. for mom'))}">
    <div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map(k => `<button data-key="${k}">${k}</button>`).join('')}</div>
    <div class="save-row">
      ${add.editId ? `<button class="btn-del" data-act="delete">🗑️</button>` : ''}
      <button class="btn-primary" id="save-btn" data-act="save">✓ ${add.editId ? L('আপডেট করুন', 'Update') : L('সেভ করুন', 'Save')}</button>
    </div></div>`;
  // amount display filled by updateAmount() after render
}

function updateAmount(bump) {
  const el = $('#amt-display');
  if (!el) return;
  const a = add.amount;
  const shown = a ? (a.includes('.') ? Number(a.split('.')[0]).toLocaleString('en-IN') + '.' + a.split('.')[1] : Number(a).toLocaleString('en-IN')) : '0';
  el.innerHTML = `<span class="cur">₹</span>${shown}`;
  el.classList.toggle('zero', !a || Number(a) === 0);
  if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  const sb = $('#save-btn'); if (sb) sb.disabled = !(Number(a) > 0);
}

function pressKey(k) {
  let a = add.amount;
  if (k === '⌫') a = a.slice(0, -1);
  else if (k === '.') { if (!a.includes('.')) a = (a || '0') + '.'; }
  else {
    if (a.includes('.') && a.split('.')[1].length >= 2) return;
    if (a.replace('.', '').length >= 9) return;
    a = a === '0' ? k : a + k;
  }
  add.amount = a; vibrate(8); updateAmount(true);
}

function saveExpense() {
  const amount = round2(Number(add.amount));
  if (!(amount > 0)) { toast(tx('টাকার পরিমাণ লিখুন', 'Enter an amount')); return; }
  const note = ($('#note-in')?.value || '').trim();
  const date = $('#date-in')?.value || add.date;
  if (add.kind === 'income') return saveIncome(amount, note, date);
  const rec = { cat: add.cat, bn: add.item.bn, en: add.item.en, e: add.item.e, amount, note, date, pay: add.pay || null };
  if (add.pay) state.settings.lastPay = add.pay;
  let id;
  if (add.editId) {
    const x = state.expenses.find(e => e.id === add.editId);
    Object.assign(x, rec); id = x.id;
    toast('✓ ' + tx('আপডেট হয়েছে', 'Updated'));
  } else {
    id = uid();
    state.expenses.push({ id, ts: Date.now(), ...rec });
    toast(`✓ ${money(amount)} — ${tx(rec.bn, rec.en)} ${tx('লেখা হয়েছে', 'saved')}`);
    burst(add.item.e || '💸');
  }
  saveState(); vibrate(25);
  flashId = id; viewMonth = date.slice(0, 7); openDays.add(date);
  closeSheet();
  if (currentView !== 'daily') showView('daily'); else render();
}

function saveIncome(amount, note, date) {
  const rec = { src: add.cat, bn: add.item.bn, en: add.item.en, e: add.item.e, amount, note, date, pay: add.pay || null };
  if (add.pay) state.settings.lastIncPay = add.pay;
  let id;
  if (add.editId) {
    const x = incList().find(e => e.id === add.editId);
    Object.assign(x, rec); id = x.id;
    toast('✓ ' + tx('আপডেট হয়েছে', 'Updated'));
  } else {
    id = uid();
    incList().push({ id, ts: Date.now(), ...rec });
    toast(`💰 +${money(amount)} ${tx('আয় লেখা হয়েছে', 'income saved')}`);
    burst('💰');
  }
  saveState(); vibrate(25);
  flashId = id; viewMonth = date.slice(0, 7); openDays.add(date);
  closeSheet();
  if (currentView !== 'daily') showView('daily'); else render();
}

/* ================= MODALS ================= */
function modal(html, onReady) {
  const m = $('#modal');
  $('#modal-card').innerHTML = html;
  m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
  onReady && onReady($('#modal-card'));
}
function closeModal() {
  const m = $('#modal'); m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
  mgOpen = null;
  if (exitAsked) { exitAsked = false; refillGuards(); }
}

function confirmBox(title, text, okText, onOk, danger = true) {
  modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p>
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>
    <button class="${danger ? 'btn-danger' : 'btn-primary'}" data-m="ok">${esc(okText)}</button></div>`, card => {
    card.querySelector('[data-m=cancel]').onclick = closeModal;
    card.querySelector('[data-m=ok]').onclick = () => { closeModal(); onOk(); };
  });
}

function nameForm({ title, sub, defEmoji, withEmoji = true, onSave }) {
  let chosen = defEmoji;
  modal(`<h3>${esc(title)}</h3><p>${esc(sub)}</p>
    <label>${L('নাম (বাংলায়)', 'Name in Bangla')}</label><input type="text" id="f-bn" maxlength="40" placeholder="যেমন: দুধের প্যাকেট">
    <label>${L('নাম (English-এ, ইচ্ছামতো)', 'Name in English')}</label><input type="text" id="f-en" maxlength="40" placeholder="e.g. Milk packet">
    ${withEmoji ? `<label>${L('আইকন বেছে নিন', 'Pick an icon')}</label>
    <div class="emojis">${EMOJIS.map(e => `<button data-emo="${e}" class="${e === chosen ? 'on' : ''}">${e}</button>`).join('')}</div>` : ''}
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>
    <button class="btn-primary" data-m="ok">${L('যোগ করুন', 'Add')}</button></div>`, card => {
    setTimeout(() => card.querySelector(lang() === 'bn' ? '#f-bn' : '#f-en').focus(), 250);
    card.querySelectorAll('[data-emo]').forEach(b => b.onclick = () => {
      chosen = b.dataset.emo; card.querySelectorAll('[data-emo]').forEach(x => x.classList.toggle('on', x === b));
    });
    card.querySelector('[data-m=cancel]').onclick = closeModal;
    card.querySelector('[data-m=ok]').onclick = () => {
      const bn = card.querySelector('#f-bn').value.trim(), en = card.querySelector('#f-en').value.trim();
      if (!bn && !en) { toast(tx('একটা নাম লিখুন', 'Please enter a name')); return; }
      closeModal(); onSave({ bn: bn || en, en: en || bn, e: chosen });
    };
  });
}

function newCategory() {
  nameForm({
    title: tx('নতুন ক্যাটাগরি', 'New category'), sub: tx('তালিকায় নেই এমন খাত যোগ করুন', 'Add a category that is not in the list'),
    defEmoji: '⭐', onSave: ({ bn, en, e }) => {
      const c = { id: 'c_' + uid(), bn, en, icon: e, color: PALETTES[state.customCats.length % PALETTES.length], items: [] };
      state.customCats.push(c); saveState();
      toast('✓ ' + tx('ক্যাটাগরি যোগ হয়েছে', 'Category added'));
      if (add) { add.cat = c.id; goStep(2); } else render();
    },
  });
}
function newItem() {
  const c = getCat(add.cat), q = ($('#q-cat')?.value || '').trim();
  const r = q ? smartSearch(q, c.id) : null;
  smartAddForm((r && (r.ideas[0] || r.guess)) || { bn: '', en: '', e: c.icon, cat: c.id });
}

/* ---------- search results with suggestions ---------- */
let lastIdeas = [];
function ideaCardHTML(x, k, isGuess) {
  const c = getCat(x.cat);
  const name = lang() === 'bn' ? (x.bn || x.en) : lang() === 'hi' ? (x.hi || x.en) : x.en;
  const sub = lang() === 'both' ? x.bn : lang() === 'hi' ? x.en : '';
  return `<div class="idea ${isGuess ? 'guess' : ''}">
    <div class="idea-l">✨ ${isGuess ? L('এই নামে আলাদা কোনো জিনিস নেই — নতুন জিনিস হিসেবে যোগ করুন', 'No item with exactly this name — add it as a new item')
      : L('তালিকায় আলাদা করে নেই — চাইলে নতুন জিনিস হিসেবে যোগ করুন', 'Not in the list on its own — add it as a new item if you like')}</div>
    <div class="idea-row"><div class="ebub" style="background:${grad(c)}">${esc(x.e)}</div>
      <div class="einfo"><div class="ename">${esc(name)}${sub && sub !== name ? ` <span class="idea-sub">${esc(sub)}</span>` : ''}</div>
        <div class="ecat">${L('আইকন', 'Icon')} ${esc(x.e)} · ${L('ক্যাটাগরি', 'Category')}: ${esc(c.icon)} ${esc(tx(c.bn, c.en))}</div></div>
      <button class="btn-sm" data-idea="${k}">＋ ${L('যোগ', 'Add')}</button></div>
    ${isGuess ? `<div class="idea-hint">${L('নাম, আইকন আর ক্যাটাগরি পরের ধাপে বদলে নিতে পারবেন', 'You can change the name, icon and category in the next step')}</div>` : ''}
  </div>`;
}
function searchResultsHTML(q) {
  const r = smartSearch(q);
  lastIdeas = [...r.ideas, ...(r.guess ? [r.guess] : [])];
  const row = p => `<button class="entry" data-search="${esc(p.c.id)}|${p.i}">
      <div class="ebub" style="background:${grad(p.c)}">${esc(p.it.e)}</div>
      <div class="einfo"><div class="ename">${nm(p.it.bn, p.it.en, 'inline')}</div><div class="ecat">${esc(p.c.icon)} ${esc(tx(p.c.bn, p.c.en))}</div></div>
      <div class="eamt" style="color:var(--primary)">›</div></button>`;
  const suggHTML = r.sugg.length ? `<div class="sec-title">💡 ${L('আপনি সম্ভবত এটা খুঁজছেন', 'You are probably looking for')}</div>${r.sugg.map(row).join('')}` : '';
  const hitsHTML = r.hits.length ? `<div class="sec-title">🔎 ${L('নামে মিলেছে', 'Matching names')}</div>${r.hits.map(row).join('')}` : '';
  const bestFirst = r.hits.length && r.hits[0].score >= 100;
  return (bestFirst ? hitsHTML + suggHTML : suggHTML + hitsHTML)
    + r.ideas.map((x, k) => ideaCardHTML(x, k, false)).join('')
    + (r.guess ? ideaCardHTML(r.guess, r.ideas.length, true) : '');
}

function smartAddForm(x) {
  let chosen = x.e || '🧾';
  const emojis = [chosen, ...EMOJIS.filter(e => e !== chosen)];
  modal(`<h3>✨ ${L('নতুন জিনিস যোগ করুন', 'Add a new item')}</h3>
    <label>${L('নাম (বাংলায়)', 'Name in Bangla')}</label><input type="text" id="f-bn" maxlength="40" value="${esc(x.bn || '')}" placeholder="যেমন: জিলিপি">
    <label>${L('নাম (English-এ)', 'Name in English')}</label><input type="text" id="f-en" maxlength="40" value="${esc(x.en || '')}" placeholder="e.g. Jalebi">
    <label>${L('ক্যাটাগরি', 'Category')}</label>
    <select id="f-cat" class="sel">${allCats().map(c => `<option value="${esc(c.id)}" ${c.id === x.cat ? 'selected' : ''}>${esc(c.icon)} ${esc(tx(c.bn, c.en))}</option>`).join('')}</select>
    <label>${L('আইকন', 'Icon')}</label>
    <div class="emojis">${emojis.map(e => `<button data-emo="${e}" class="${e === chosen ? 'on' : ''}">${e}</button>`).join('')}</div>
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>
    <button class="btn-primary" data-m="ok">${L('যোগ করুন', 'Add')}</button></div>`, card => {
    card.querySelectorAll('[data-emo]').forEach(b => b.onclick = () => {
      chosen = b.dataset.emo; card.querySelectorAll('[data-emo]').forEach(y => y.classList.toggle('on', y === b));
    });
    card.querySelector('[data-m=cancel]').onclick = () => closeModal();
    card.querySelector('[data-m=ok]').onclick = () => {
      const bn = card.querySelector('#f-bn').value.trim(), en = card.querySelector('#f-en').value.trim();
      if (!bn && !en) { toast(tx('একটা নাম লিখুন', 'Please enter a name')); return; }
      const cat = card.querySelector('#f-cat').value;
      const it = { id: uid(), bn: bn || en, en: en || bn, e: chosen };
      if (x.hi && it.en === x.en) { it.hi = x.hi; if (typeof HI_NAMES !== 'undefined') HI_NAMES[it.en] = x.hi; }
      (state.customItems[cat] ||= []).unshift(it); saveState(); closeModal();
      toast('✓ ' + tx('নতুন জিনিস যোগ হয়েছে', 'New item added'));
      if (add) { add.kind = 'expense'; add.cat = cat; add.item = { bn: it.bn, en: it.en, e: it.e }; goStep(3); } else render();
    };
  });
}

/* ================= REMOVE / HIDE CATEGORIES & ITEMS ================= */
let editList = false;   // "Edit" mode in the add-expense lists
let mgOpen = null;      // categories opened in the Settings list manager (null = manager closed)
const isCustomCat = id => id.startsWith('c_');

function editBtnHTML() {
  return `<button class="edit-btn ${editList ? 'on' : ''}" data-act="edit-list">${editList ? '✓ ' + L('হয়ে গেছে', 'Done') : '✏️ ' + L('সরান', 'Remove')}</button>`;
}
function editHintHTML() {
  return editList ? `<div class="edit-hint">${L('যেটা সরাতে চান তাতে চাপুন। আগের খরচ মুছবে না।', 'Tap the one you want to remove. Past expenses stay.')}</div>` : '';
}

/* each returns an "undo" function */
function removeCatNow(id) {
  if (isCustomCat(id)) {
    const k = state.customCats.findIndex(x => x.id === id), cat = state.customCats[k], items = state.customItems[id];
    state.customCats.splice(k, 1); delete state.customItems[id];
    return () => { state.customCats.splice(k, 0, cat); if (items) state.customItems[id] = items; };
  }
  hid().cats.push(id);
  return () => { hid().cats = hid().cats.filter(x => x !== id); };
}
function removeItemNow(cid, it) {
  if (it.custom) {
    const arr = state.customItems[cid] || [], k = arr.findIndex(x => x.id === it.id), orig = arr[k];
    arr.splice(k, 1);
    return () => arr.splice(k, 0, orig);
  }
  (hid().items[cid] ||= []).push(it.en);
  return () => { hid().items[cid] = (hid().items[cid] || []).filter(x => x !== it.en); };
}
function refreshLists() {
  if (add) renderStep(); else render();
  if (mgOpen && $('#modal').classList.contains('open')) renderManager();
}
function afterListChange(undo, msg) {
  saveState(); vibrate(15); refreshLists();
  toast(msg, { label: tx('ফেরত আনুন', 'Undo'), fn: () => { undo(); saveState(); refreshLists(); } });
}
function askRemoveCat(id) {
  const c = getCat(id);
  confirmBox(tx('ক্যাটাগরি সরাবেন?', 'Remove this category?'),
    `${c.icon} ${tx(c.bn, c.en)} — ` + (isCustomCat(id)
      ? tx('আপনার যোগ করা ক্যাটাগরিটা মুছে যাবে। আগের খরচ থেকে যাবে।', 'Your own category will be deleted. Past expenses stay.')
      : tx('তালিকা থেকে লুকিয়ে যাবে। আগের খরচ থেকে যাবে। Settings → তালিকা সাজান থেকে আবার ফেরত আনা যাবে।', 'It will be hidden from the list. Past expenses stay. You can bring it back from Settings → Manage list.')),
    tx('সরিয়ে দিন', 'Remove'), () => afterListChange(removeCatNow(id), '🗑️ ' + tx('ক্যাটাগরি সরানো হয়েছে', 'Category removed')));
}
function askRemoveItem(cid, it) {
  confirmBox(tx('জিনিসটা সরাবেন?', 'Remove this item?'),
    `${it.e} ${tx(it.bn, it.en)} — ` + (it.custom
      ? tx('আপনার যোগ করা জিনিসটা মুছে যাবে। আগের খরচ থেকে যাবে।', 'Your own item will be deleted. Past expenses stay.')
      : tx('তালিকা থেকে লুকিয়ে যাবে। আগের খরচ থেকে যাবে। Settings → তালিকা সাজান থেকে আবার ফেরত আনা যাবে।', 'It will be hidden from the list. Past expenses stay. You can bring it back from Settings → Manage list.')),
    tx('সরিয়ে দিন', 'Remove'), () => afterListChange(removeItemNow(cid, it), '🗑️ ' + tx('জিনিস সরানো হয়েছে', 'Item removed')));
}

/* Settings → Manage list: hide, delete or bring back any category or item */
function renderManager() {
  const card = $('#modal-card'), keep = card.scrollTop;
  const nHidden = hid().cats.length + Object.values(hid().items).reduce((a, x) => a + x.length, 0);
  const rows = allCats(true).map(c => {
    const off = isHiddenCat(c.id), open = mgOpen.has(c.id), items = catItems(c, true);
    const shown = items.filter(it => it.custom || !isHiddenItem(c.id, it.en)).length;
    return `<div class="mg-cat ${off ? 'off' : ''}">
      <div class="mg-row">
        <button class="mg-head" data-mg-open="${esc(c.id)}"><span class="ebub mg-ic" style="background:${grad(c)}">${esc(c.icon)}</span>
          <span class="mg-name">${nm(c.bn, c.en)}<small>${off ? L('লুকানো আছে', 'Hidden') : `${shown}/${items.length} ${L('টি জিনিস দেখাচ্ছে', 'items shown')}`}</small></span>
          <span class="mg-chev">${open ? '▴' : '▾'}</span></button>
        <button class="mg-btn ${off ? 'show' : ''}" data-mg-cat="${esc(c.id)}">${off ? '↩️ ' + L('ফেরত', 'Show') : isCustomCat(c.id) ? L('মুছুন', 'Delete') : L('লুকান', 'Hide')}</button>
      </div>
      ${open ? `<div class="mg-items">${items.map((it, k) => {
        const ih = !it.custom && isHiddenItem(c.id, it.en);
        return `<div class="mg-item ${ih ? 'off' : ''}"><span class="mg-iname">${esc(it.e)} ${nm(it.bn, it.en, 'inline')}</span>
          <button class="mg-btn sm ${ih ? 'show' : ''}" data-mg-item="${esc(c.id)}|${k}">${ih ? '↩️ ' + L('ফেরত', 'Show') : it.custom ? L('মুছুন', 'Delete') : L('লুকান', 'Hide')}</button></div>`;
      }).join('')}</div>` : ''}
    </div>`;
  }).join('');
  modal(`<h3>🗂️ ${L('ক্যাটাগরি ও জিনিসের তালিকা', 'Categories & items')}</h3>
    <p>${L('যা কাজে লাগে না লুকিয়ে রাখুন বা মুছে দিন। আগের খরচ মুছবে না। ক্যাটাগরিতে চাপ দিলে ভেতরের জিনিস দেখাবে।', "Hide or delete what you don't use. Past expenses stay. Tap a category to see its items.")}</p>
    ${nHidden ? `<button class="mg-restore" data-act="mg-restore-all">↩️ ${L('লুকানো সব ফেরত আনুন', 'Bring back everything hidden')} (${nHidden})</button>` : ''}
    <div class="mg-list">${rows}</div>
    <div class="modal-actions"><button class="btn-ghost" data-m="close">${L('বন্ধ করুন', 'Close')}</button></div>`, c => {
    c.querySelector('[data-m=close]').onclick = () => closeModal();
  });
  card.scrollTop = keep;
}

/* ================= PIN LOCK ================= */
let pinCtx = null, pinBuf = '', pinFails = 0, pinBlockedUntil = 0, hiddenAt = 0;
const RELOCK_MS = 30000; // lock again after 30 s in the background
const FP_ICON = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 11v3a8 8 0 0 1-1.3 4.4"/><path d="M8.6 7.5A5 5 0 0 1 17 11v1.5a12 12 0 0 1-.7 4"/><path d="M7 11a5 5 0 0 1 .4-2"/><path d="M7 14.5V11"/><path d="M9.5 21a10 10 0 0 0 1.4-2.2"/><path d="M14.5 21.5c.5-1 .9-2 1.1-3"/><path d="M4.6 16a12 12 0 0 0 .4-3.5V11a7 7 0 0 1 12.6-4.2"/><path d="M19.5 9.5a7 7 0 0 1 .5 2.5v.5a15 15 0 0 1-.4 3.5"/></svg>';

async function hashPin(pin, salt) {
  const data = new TextEncoder().encode(salt + ':' + pin);
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261; // fallback when not on https
  for (const b of data) { h ^= b; h = Math.imul(h, 16777619); }
  return 'f' + (h >>> 0).toString(16);
}
async function checkPin(pin) { const p = state.settings.pin; return !!p && (await hashPin(pin, p.salt)) === p.hash; }

function openPinPad(ctx) {
  pinCtx = ctx; pinBuf = '';
  const lk = $('#lock'); lk.classList.add('show'); lk.setAttribute('aria-hidden', 'false');
  $('#lock-reset').hidden = true; $('#lock .lock-inner').hidden = false;
  const bio = ctx.mode === 'unlock' && state.settings.bio;
  $('#lock-pad').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
    .map(k => (k ? `<button data-pin="${k}">${k}</button>`
      : bio ? `<button class="bio-btn" data-act="bio" aria-label="Fingerprint">${FP_ICON}</button>` : '<span></span>')).join('');
  paintPin(ctx.msg || '', !!ctx.msg);
}
function closePinPad() {
  pinCtx = null;
  const lk = $('#lock'); lk.classList.remove('show'); lk.setAttribute('aria-hidden', 'true');
}
function paintPin(msg, err) {
  $('#lock-title').textContent = pinCtx.title;
  const m = $('#lock-msg'); m.textContent = msg || ''; m.classList.toggle('err', !!err);
  $$('#pin-dots i').forEach((d, i) => d.classList.toggle('on', i < pinBuf.length));
  const c = $('#lock-cancel'); c.hidden = !pinCtx.cancelable; c.textContent = tx('বাতিল', 'Cancel');
  const f = $('#lock-forgot'); f.hidden = pinCtx.mode !== 'unlock'; f.textContent = tx('PIN ভুলে গেছেন?', 'Forgot PIN?');
}
function pinShake(msg) {
  pinBuf = ''; paintPin(msg, true); vibrate([60, 40, 60]);
  const d = $('#pin-dots'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake');
}
async function pinPress(k) {
  if (!pinCtx) return;
  if (pinCtx.mode === 'unlock' && Date.now() < pinBlockedUntil) {
    pinShake(tx('অনেকবার ভুল হয়েছে। একটু পরে চেষ্টা করুন', 'Too many wrong tries. Please wait a moment'));
    return;
  }
  if (k === '⌫') pinBuf = pinBuf.slice(0, -1);
  else if (pinBuf.length < 4) pinBuf += k;
  vibrate(8); paintPin('');
  if (pinBuf.length === 4) {
    const v = pinBuf, ctx = pinCtx;
    await new Promise(r => setTimeout(r, 160));
    if (pinCtx === ctx) ctx.onDone(v);
  }
}
function lockApp() {
  document.documentElement.classList.add('locked');
  if (state.settings.bio) setTimeout(bioUnlock, 350);
  openPinPad({
    mode: 'unlock', title: state.settings.bio ? tx('আঙুল ছোঁয়ান বা PIN দিন', 'Use fingerprint or enter PIN') : tx('PIN দিয়ে খুলুন', 'Enter your PIN'),
    onDone: async pin => {
      if (await checkPin(pin)) {
        pinFails = 0; document.documentElement.classList.remove('locked'); closePinPad(); render();
      } else if (++pinFails >= 5) {
        pinFails = 0; pinBlockedUntil = Date.now() + 30000;
        pinShake(tx('৫ বার ভুল হয়েছে। ৩০ সেকেন্ড পরে চেষ্টা করুন', 'Too many wrong tries. Wait 30 seconds'));
      } else pinShake(tx('ভুল PIN, আবার চেষ্টা করুন', 'Wrong PIN, try again'));
    },
  });
}
function setPinFlow(msg) {
  openPinPad({
    mode: 'set', cancelable: true, msg, title: tx('নতুন ৪ সংখ্যার PIN দিন', 'Choose a 4-digit PIN'),
    onDone: p1 => openPinPad({
      mode: 'set', cancelable: true, title: tx('একই PIN আবার দিন', 'Enter the same PIN again'),
      onDone: async p2 => {
        if (p1 !== p2) return setPinFlow(tx('দুটো PIN মেলেনি, আবার দিন', "The PINs didn't match. Try again"));
        const salt = uid();
        state.settings.pin = { salt, hash: await hashPin(p1, salt) };
        saveState(); closePinPad(); render();
        toast('🔒 ' + tx('PIN লক চালু হয়েছে', 'PIN lock is on'));
      },
    }),
  });
}
function verifyPinThen(fn) {
  openPinPad({
    mode: 'verify', cancelable: true, title: tx('এখনকার PIN দিন', 'Enter your current PIN'),
    onDone: async p => { if (await checkPin(p)) fn(); else pinShake(tx('ভুল PIN', 'Wrong PIN')); },
  });
}
/* ---- fingerprint / face unlock (phone's own screen lock via WebAuthn) ---- */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)), c => c.charCodeAt(0));
let bioAvailable = false;
(async () => {
  try {
    bioAvailable = !!(window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable &&
      await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  } catch (e) { bioAvailable = false; }
  if (currentView === 'settings') render();
  if (pinCtx && pinCtx.mode === 'unlock') paintPin('');
})();

async function bioRegister() {
  try {
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'Expense Diary', id: location.hostname },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'expense-diary', displayName: 'Expense Diary' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000, attestation: 'none',
    } });
    state.settings.bio = { id: b64u(cred.rawId) }; saveState(); render();
    toast('👆 ' + tx('ফিঙ্গারপ্রিন্ট দিয়ে খোলা চালু হয়েছে', 'Fingerprint unlock is on'));
  } catch (e) {
    toast(tx('ফিঙ্গারপ্রিন্ট চালু করা গেল না', 'Could not turn on fingerprint unlock'));
  }
}
let bioBusy = false;
async function bioUnlock() {
  if (bioBusy || !state.settings.bio || !pinCtx || pinCtx.mode !== 'unlock') return;
  bioBusy = true;
  try {
    await navigator.credentials.get({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: 'public-key', id: unb64u(state.settings.bio.id), transports: ['internal'] }],
      userVerification: 'required', timeout: 60000, rpId: location.hostname,
    } });
    pinFails = 0; document.documentElement.classList.remove('locked'); closePinPad(); render();
  } catch (e) {
    if (pinCtx) paintPin(tx('PIN দিয়েও খুলতে পারেন', 'You can also use your PIN'));
  } finally { bioBusy = false; }
}

function showResetPanel(step) {
  $('#lock .lock-inner').hidden = true;
  const r = $('#lock-reset'); r.hidden = false;
  r.innerHTML = step === 1
    ? `<div class="lock-big">🔑</div><div class="lock-title">${L('PIN ভুলে গেছেন?', 'Forgot your PIN?')}</div>
      <p>${L('PIN ছাড়া অ্যাপ খোলার একমাত্র উপায় হল এই ফোনের সব হিসাব মুছে নতুন করে শুরু করা। আগে নেওয়া ব্যাকআপ ফাইল থাকলে পরে Settings → Restore দিয়ে সব ফেরত আনতে পারবেন।', 'The only way to open the app without the PIN is to delete all data on this phone and start again. If you have a backup file, you can bring everything back later from Settings → Restore.')}</p>
      <button class="lock-danger" data-reset="2">${L('সব মুছে নতুন করে শুরু করুন', 'Delete all data and reset')}</button>
      <button class="lock-back" data-reset="back">${L('ফিরে যান', 'Go back')}</button>`
    : `<div class="lock-big">⚠️</div><div class="lock-title">${L('আপনি কি নিশ্চিত?', 'Are you sure?')}</div>
      <p>${L('সব খরচ আর ধার-দেনার হিসাব চিরতরে মুছে যাবে। এটা আর ফেরানো যাবে না।', 'Every expense and loan record will be deleted for good. This cannot be undone.')}</p>
      <button class="lock-danger" data-reset="do">${L('হ্যাঁ, সব মুছে দিন', 'Yes, delete everything')}</button>
      <button class="lock-back" data-reset="back">${L('না, ফিরে যান', 'No, go back')}</button>`;
}

/* ================= TOAST & FX ================= */
let toastTimer;
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = esc(msg) + (action ? ` <button class="toast-btn">${esc(action.label)}</button>` : '');
  t.classList.toggle('has-action', !!action);
  if (action) t.querySelector('.toast-btn').onclick = () => { t.classList.remove('show'); action.fn(); };
  t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), action ? 6000 : 2400);
}

/* ================= DELETING (with undo) ================= */
const TRASH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/></svg>';

/** remove every expense matching `test`, then offer Undo */
function removeExpenses(test0) {
  const test = x => !x.fromLoan && test0(x);   // loan entries are changed on the Loans page
  const remE = state.expenses.filter(test), remI = incList().filter(test), n = remE.length + remI.length;
  if (!n) { toast(tx('মোছার মতো কিছু নেই', 'Nothing to delete')); return; }
  state.expenses = state.expenses.filter(x => !test(x));
  state.incomes = incList().filter(x => !test(x));
  saveState(); render(); vibrate(20);
  toast(`🗑️ ${n} ${tx('টি হিসাব মোছা হয়েছে', n > 1 ? 'records deleted' : 'record deleted')}`, {
    label: tx('ফেরত আনুন', 'Undo'),
    fn: () => { state.expenses.push(...remE); incList().push(...remI); saveState(); render(); toast('↩️ ' + tx('ফেরত আনা হয়েছে', 'Restored')); },
  });
}

function deleteEntry(id) {
  const isInc = incList().some(e => e.id === id);
  const x = isInc ? incList().find(e => e.id === id) : state.expenses.find(e => e.id === id);
  if (!x) return;
  confirmBox(isInc ? tx('এই আয়টা মুছবেন?', 'Delete this income?') : tx('এই খরচটা মুছবেন?', 'Delete this expense?'),
    `${x.e || ''} ${tx(x.bn, x.en)} — ${money(x.amount)} (${fmtDate(x.date, { day: 'numeric', month: 'short', year: 'numeric' })})`,
    tx('মুছুন', 'Delete'), () => removeExpenses(e => e.id === id));
}

function deleteDay(date) {
  const n = [...state.expenses, ...incList()].filter(x => x.date === date && !x.fromLoan);
  confirmBox(tx('এই দিনের সব হিসাব মুছবেন?', "Delete everything on this day?"),
    `${fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} — ${n.length} ${tx('টি হিসাব', n.length > 1 ? 'records' : 'record')}`,
    tx('সব মুছুন', 'Delete all'), () => removeExpenses(x => x.date === date));
}

/** settings: choose a month (or a date range) and delete everything in it */
function deleteRangeForm() {
  const t = today();
  modal(`<h3>🗑️ ${L('খরচের তালিকা মুছুন', 'Delete expenses')}</h3>
    <p>${L('একটা মাস বা কয়েকটা তারিখ বেছে নিন। সেই সময়ের সব খরচ মুছে যাবে।', 'Pick a month or a date range. Every expense in it will be deleted.')}</p>
    <div class="seg" id="rg-mode"><button class="on" data-mode="month">${L('একটা মাস', 'A month')}</button><button data-mode="range">${L('তারিখ থেকে তারিখ', 'Date range')}</button></div>
    <div id="rg-month"><label>${L('মাস', 'Month')}</label><input type="month" class="date-input wide" id="rg-m" value="${viewMonth}" max="${t.slice(0, 7)}"></div>
    <div id="rg-range" style="display:none">
      <label>${L('শুরুর তারিখ', 'From')}</label><input type="date" class="date-input wide" id="rg-from" value="${t.slice(0, 8)}01" max="${t}">
      <label>${L('শেষ তারিখ', 'To')}</label><input type="date" class="date-input wide" id="rg-to" value="${t}" max="${t}">
    </div>
    <div class="rg-preview" id="rg-preview"></div>
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>
    <button class="btn-danger" data-m="ok">${L('মুছুন', 'Delete')}</button></div>`, card => {
    let mode = 'month';
    const test = () => {
      if (mode === 'month') { const m = card.querySelector('#rg-m').value; return x => !!m && x.date.startsWith(m); }
      let a = card.querySelector('#rg-from').value, b = card.querySelector('#rg-to').value;
      if (a && b && a > b) [a, b] = [b, a];
      return x => !!a && !!b && x.date >= a && x.date <= b;
    };
    const preview = () => {
      const hit = [...state.expenses, ...incList()].filter(x => !x.fromLoan).filter(test());
      card.querySelector('#rg-preview').innerHTML = hit.length
        ? `${hit.length} ${L('টি হিসাব (খরচ ও আয়) মুছে যাবে', hit.length > 1 ? 'records (expenses & income) will be deleted' : 'record will be deleted')}`
        : L('এই সময়ে কোনো খরচ নেই', 'No expenses in this period');
      card.querySelector('[data-m=ok]').disabled = !hit.length;
    };
    card.querySelectorAll('#rg-mode button').forEach(b => b.onclick = () => {
      mode = b.dataset.mode;
      card.querySelectorAll('#rg-mode button').forEach(x => x.classList.toggle('on', x === b));
      card.querySelector('#rg-month').style.display = mode === 'month' ? '' : 'none';
      card.querySelector('#rg-range').style.display = mode === 'range' ? '' : 'none';
      preview();
    });
    card.querySelectorAll('input').forEach(i => i.oninput = preview);
    preview();
    card.querySelector('[data-m=cancel]').onclick = closeModal;
    card.querySelector('[data-m=ok]').onclick = () => { const tst = test(); closeModal(); removeExpenses(tst); };
  });
}
function burst(emoji) {
  const fab = $('#fab').getBoundingClientRect();
  const pieces = [emoji, '💸', '✨', emoji, '🪙', '✨', emoji, '💰'];
  pieces.forEach((e, i) => {
    const s = document.createElement('div');
    s.className = 'burst'; s.textContent = e;
    s.style.left = fab.left + fab.width / 2 - 13 + 'px'; s.style.top = fab.top + 'px';
    const ang = (-160 + (140 / (pieces.length - 1)) * i) * Math.PI / 180;
    const dist = 120 + Math.random() * 80;
    s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
    s.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
    s.style.animationDelay = i * 30 + 'ms';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  });
}

/* ================= BACKUP ================= */
function download(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const backupName = () => `expense-diary-backup-${today()}.json`;
const backupJSON = () => JSON.stringify({ app: 'expense-diary', version: 2, exportedAt: new Date().toISOString(), data: state }, null, 1);
function exportBackup() {
  download(backupName(), backupJSON(), 'application/json');
  state.lastBackup = Date.now(); saveState(); render();
  toast('✓ ' + tx('Downloads ফোল্ডারে সেভ হয়েছে: ', 'Saved in Downloads: ') + backupName());
}
function canShareFiles() {
  try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] })); }
  catch (e) { return false; }
}
async function shareBackup() {
  try {
    await navigator.share({ files: [new File([backupJSON()], backupName(), { type: 'application/json' })], title: 'Expense Diary backup' });
    state.lastBackup = Date.now(); saveState(); render();
    toast('✓ ' + tx('ব্যাকআপ পাঠানো হয়েছে', 'Backup shared'));
  } catch (e) { if (e && e.name !== 'AbortError') toast(tx('পাঠানো গেল না, "সেভ করুন" ব্যবহার করুন', 'Could not share, use "Save" instead')); }
}
function restoreInfo() {
  modal(`<h3>⬆️ ${L('ব্যাকআপ থেকে ফেরত আনুন', 'Restore from backup')}</h3>
    <p>${tx('পরের ধাপে ফোনের ফাইল খুলবে। <b>expense-diary-backup-…json</b> নামের ফাইলটা বেছে নিন (সাধারণত Downloads ফোল্ডারে থাকে)।', 'Next, your phone\'s files will open. Pick the file named <b>expense-diary-backup-…json</b> (usually in the Downloads folder).')}</p>
    <p>${L('ফাইলের সব হিসাব এই অ্যাপে যোগ হবে। এখনকার কোনো হিসাব মুছবে না, একই হিসাব দুবার যোগ হবে না।', 'All records in the file are added here. Nothing here is deleted, and nothing is added twice.')}</p>
    <div class="modal-actions"><button class="btn-ghost" data-m="cancel">${L('বাতিল', 'Cancel')}</button>
    <button class="btn-primary" data-m="ok">📂 ${L('ফাইল বেছে নিন', 'Choose file')}</button></div>`, card => {
    card.querySelector('[data-m=cancel]').onclick = () => closeModal();
    card.querySelector('[data-m=ok]').onclick = () => { closeModal(); $('#import-file').click(); };
  });
}
function exportCSV() {
  const rows = [['Date', 'Type', 'Category / Source', 'Item', 'Amount (INR)', 'Paid by / Received in', 'Note']];
  [...state.expenses, ...incList()].sort((a, b) => a.date.localeCompare(b.date) || a.ts - b.ts).forEach(x => {
    if (x.src) { rows.push([x.date, 'Income', tx(INCOME_CAT.bn, INCOME_CAT.en), tx(x.bn, x.en), x.amount, x.pay ? payInfo(x.pay).en : '', x.note || '']); return; }
    const c = getCat(x.cat);
    rows.push([x.date, 'Expense', tx(c.bn, c.en), tx(x.bn, x.en), x.amount, x.pay ? payInfo(x.pay).en : '', x.note || '']);
  });
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  download(`expense-diary-${today()}.csv`, '﻿' + csv, 'text/csv;charset=utf-8');
  toast('✓ ' + tx('CSV ডাউনলোড হয়েছে', 'CSV downloaded'));
}
function importBackup(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result);
      const d = j.data || j;
      if (!Array.isArray(d.expenses)) throw new Error('bad');
      const ids = new Set(state.expenses.map(x => x.id));
      let added = 0;
      d.expenses.forEach(x => {
        if (x && x.id && !ids.has(x.id) && typeof x.amount === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(x.date)) {
          state.expenses.push(x); ids.add(x.id); added++;
        }
      });
      (d.customCats || []).forEach(c => { if (!state.customCats.some(x => x.id === c.id)) state.customCats.push(c); });
      const iids = new Set(incList().map(x => x.id));
      (d.incomes || []).forEach(x => {
        if (x && x.id && !iids.has(x.id) && typeof x.amount === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(x.date)) { incList().push(x); iids.add(x.id); added++; }
      });
      const lids = new Set(loanList().map(x => x.id));
      (d.loans || []).forEach(x => {
        if (x && x.id && !lids.has(x.id) && typeof x.amount === 'number' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && (x.type === 'took' || x.type === 'gave')) {
          loanList().push(x); lids.add(x.id); added++;
        }
      });
      Object.entries(d.customItems || {}).forEach(([cid, arr]) => {
        const cur = (state.customItems[cid] ||= []);
        arr.forEach(it => { if (!cur.some(x => x.id === it.id)) cur.push(it); });
      });
      saveState(); render();
      toast(`✓ ${added} ${tx('টি হিসাব ফেরত আনা হয়েছে', 'records restored')}`);
    } catch (e) {
      toast(tx('এই ফাইলটা সঠিক ব্যাকআপ নয়', 'This is not a valid backup file'));
    }
  };
  r.readAsText(file);
}

/* ================= EVENTS ================= */
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-goday], [data-gomonth], [data-toggle-day]');
  if (!t) return;
  const d = t.dataset;

  if (d.pin) return pinPress(d.pin);
  if (d.toggleDay) {
    const open = !openDays.has(d.toggleDay);
    open ? openDays.add(d.toggleDay) : openDays.delete(d.toggleDay);
    t.closest('.day-card').classList.toggle('open', open); t.setAttribute('aria-expanded', open); vibrate(8);
    return;
  }
  if (d.idea !== undefined) return smartAddForm(lastIdeas[Number(d.idea)]);
  if (t.id === 'lock-cancel') return closePinPad();
  if (t.id === 'lock-forgot') return showResetPanel(1);
  if (d.reset) {
    if (d.reset === '2') return showResetPanel(2);
    if (d.reset === 'back') { $('#lock-reset').hidden = true; $('#lock .lock-inner').hidden = false; return; }
    const lg = state.settings.lang; state = defaultState(); state.settings.lang = lg; saveState();
    document.documentElement.classList.remove('locked'); closePinPad(); render();
    return toast(tx('সব মুছে নতুন করে শুরু হয়েছে', 'App has been reset'));
  }
  if (t.classList.contains('nav-btn')) return showView(d.view);
  if (t.id === 'fab') return openAdd();
  if (t.id === 'sheet-close') return closeSheet();
  if (t.id === 'sheet-back') return sheetBack();

  if (d.mshift) { viewMonth = shiftMonth(viewMonth, Number(d.mshift)); return render(); }
  if (d.edit) return openEdit(d.edit);
  if (d.catToggle) {
    openCats.has(d.catToggle) ? openCats.delete(d.catToggle) : openCats.add(d.catToggle);
    t.classList.toggle('open'); return;
  }
  if (d.goday) { flashId = null; openDays.add(d.goday); viewMonth = d.goday.slice(0, 7); showView('daily'); setTimeout(() => $('#day-' + d.goday)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); return; }
  if (d.gomonth) { viewMonth = d.gomonth; return render(); }
  if (d.lang) {
    state.settings.lang = d.lang; saveState();
    if ($('#modal').classList.contains('open')) closeModal();
    render(); return toast('🌐 ' + tx('ভাষা বদলেছে', 'Language changed'));
  }
  if (t.id === 'btn-lang') return langMenu();
  if (d.delCat) {
    const c = getCat(d.delCat);
    return confirmBox(tx('ক্যাটাগরি মুছবেন?', 'Delete category?'), `${c.icon} ${tx(c.bn, c.en)} — ${tx('আগের খরচগুলো থেকে যাবে, শুধু তালিকা থেকে সরে যাবে।', 'Past expenses stay, it is only removed from the list.')}`,
      tx('মুছুন', 'Delete'), () => { state.customCats = state.customCats.filter(x => x.id !== d.delCat); delete state.customItems[d.delCat]; saveState(); render(); });
  }
  if (d.loanTick) return toggleLoan(d.loanTick);
  if (d.loanEdit) return loanForm(d.loanEdit);
  if (d.lfilter) { loanFilter = d.lfilter; return render(); }
  if (d.lstatus) { loanStatus = d.lstatus; return render(); }
  if (d.delEntry) return deleteEntry(d.delEntry);
  if (d.delDay) return deleteDay(d.delDay);
  if (d.delItem) {
    const [cid, iid] = d.delItem.split('|');
    state.customItems[cid] = (state.customItems[cid] || []).filter(x => x.id !== iid);
    saveState(); render(); return toast(tx('মুছে ফেলা হয়েছে', 'Deleted'));
  }

  // add flow
  if (d.kind) { add.kind = d.kind; add.pay = d.kind === 'income' ? (state.settings.lastIncPay || 'bank') : (state.settings.lastPay || 'cash'); return renderStep(); }
  if (d.pickSrc) { const x = getSrc(d.pickSrc); add.cat = x.id; add.item = { bn: x.bn, en: x.en, e: x.e }; vibrate(10); return goStep(3); }
  if (d.editIncome) return openEditIncome(d.editIncome);
  if (editList && d.pickCat) return askRemoveCat(d.pickCat);
  if (editList && d.pickItem !== undefined) return askRemoveItem(add.cat, catItems(getCat(add.cat))[Number(d.pickItem)]);
  if (d.mgOpen) { mgOpen.has(d.mgOpen) ? mgOpen.delete(d.mgOpen) : mgOpen.add(d.mgOpen); return renderManager(); }
  if (d.mgCat) {
    if (isHiddenCat(d.mgCat)) { hid().cats = hid().cats.filter(x => x !== d.mgCat); saveState(); return refreshLists(); }
    return afterListChange(removeCatNow(d.mgCat), '🗑️ ' + tx('ক্যাটাগরি সরানো হয়েছে', 'Category removed'));
  }
  if (d.mgItem) {
    const [cid, k] = d.mgItem.split('|'), it = catItems(getCat(cid), true)[Number(k)];
    if (!it.custom && isHiddenItem(cid, it.en)) { hid().items[cid] = hid().items[cid].filter(x => x !== it.en); saveState(); return refreshLists(); }
    return afterListChange(removeItemNow(cid, it), '🗑️ ' + tx('জিনিস সরানো হয়েছে', 'Item removed'));
  }
  if (d.pickCat) { add.cat = d.pickCat; return goStep(2); }
  if (d.pickItem !== undefined) { add.item = catItems(getCat(add.cat))[Number(d.pickItem)]; vibrate(10); return goStep(3); }
  if (d.recent !== undefined) {
    const x = recentItems()[Number(d.recent)];
    add.cat = x.cat; add.item = { bn: x.bn, en: x.en, e: x.e }; return goStep(3);
  }
  if (d.search) {
    const [cid, idx] = d.search.split('|');
    add.cat = cid; add.item = catItems(getCat(cid))[Number(idx)]; return goStep(3);
  }
  if (d.pay) {
    add.pay = d.pay; vibrate(8);
    $$('.pay-chips .chip').forEach(b => b.classList.toggle('on', b === t)); return;
  }
  if (d.key) return pressKey(d.key);
  if (d.plus) { add.amount = String(round2(Number(add.amount || 0) + Number(d.plus))); vibrate(8); return updateAmount(true); }
  if (d.date) {
    add.date = d.date; $('#date-in').value = d.date;
    $$('.dchip').forEach(b => b.classList.toggle('on', b === t)); return;
  }

  switch (d.act) {
    case 'add': return openAdd();
    case 'edit-list': editList = !editList; vibrate(8); return renderStep();
    case 'manage-list': mgOpen = new Set(); return renderManager();
    case 'mg-restore-all': state.hidden = { cats: [], items: {} }; saveState(); refreshLists(); return toast('↩️ ' + tx('সব ফেরত আনা হয়েছে', 'Everything is back'));
    case 'days-all': {
      const ds = [...new Set([...byMonth(viewMonth), ...incByMonth(viewMonth)].map(x => x.date))];
      const allOpen = ds.every(x => openDays.has(x));
      ds.forEach(x => (allOpen ? openDays.delete(x) : openDays.add(x)));
      return render();
    }
    case 'add-income': return openAddIncome();
    case 'save': return saveExpense();
    case 'change-item': add.note = $('#note-in').value; add.date = $('#date-in').value || add.date; return goStep(1);
    case 'delete':
      return confirmBox(add.kind === 'income' ? tx('এই আয়টা মুছবেন?', 'Delete this income?') : tx('এই খরচটা মুছবেন?', 'Delete this expense?'), `${tx(add.item.bn, add.item.en)} — ${money(Number(add.amount))}`, tx('মুছুন', 'Delete'), () => {
        const id = add.editId; closeSheet(); removeExpenses(x => x.id === id);
      });
    case 'del-range': return deleteRangeForm();
    case 'new-cat': return newCategory();
    case 'new-item': return newItem();
    case 'export': return exportBackup();
    case 'csv': return exportCSV();
    case 'report': return reportMenu();
    case 'rep-pdf': closeModal(); return printReport();
    case 'rep-img': closeModal(); return shareReportImage();
    case 'rep-txt': closeModal(); return shareReportText();
    case 'pin-set': return setPinFlow();
    case 'bio': return bioUnlock();
    case 'bio-on': return bioRegister();
    case 'bio-off': state.settings.bio = null; saveState(); render(); return toast(tx('ফিঙ্গারপ্রিন্ট দিয়ে খোলা বন্ধ হয়েছে', 'Fingerprint unlock is off'));
    case 'pin-change': return verifyPinThen(() => setPinFlow());
    case 'pin-remove': return verifyPinThen(() => {
      state.settings.pin = null; state.settings.bio = null; saveState(); closePinPad(); render();
      toast('🔓 ' + tx('PIN লক বন্ধ হয়েছে', 'PIN lock is off'));
    });
    case 'loans-csv': return exportLoansCSV();
    case 'add-loan': return loanForm();
    case 'import': return restoreInfo();
    case 'share-backup': return shareBackup();
    case 'install':
      if (deferredInstall) {
        deferredInstall.prompt();
        deferredInstall.userChoice.finally(() => { deferredInstall = null; render(); });
      }
      return;
    case 'hide-install': state.hideInstall = true; saveState(); return render();
    case 'wipe':
      return confirmBox(tx('সব হিসাব মুছে ফেলবেন?', 'Delete everything?'),
        tx('সব খরচ, ধার-দেনা ও নিজের যোগ করা জিনিস চিরতরে মুছে যাবে। আগে ব্যাকআপ নিয়ে রাখুন!', 'All expenses, loans and custom items will be permanently deleted. Take a backup first!'),
        tx('হ্যাঁ, সব মুছুন', 'Yes, delete all'), () => {
          const lg = state.settings.lang; state = defaultState(); state.settings.lang = lg; saveState(); render();
          toast(tx('সব মুছে ফেলা হয়েছে', 'All data deleted'));
        });
  }
});

// search inputs
document.addEventListener('change', e => {
  if (e.target.id === 'loan-flows') {
    state.settings.loanFlows = e.target.checked; saveState(); render();
    toast(e.target.checked ? tx('ধার-দেনা এখন আয়-খরচে ধরা হচ্ছে', 'Loans now count in income & expense')
      : tx('ধার-দেনা আয়-খরচে ধরা হচ্ছে না', 'Loans no longer count in income & expense'));
  }
});

document.addEventListener('input', e => {
  if (e.target.id === 'q-all') {
    const q = e.target.value.trim().toLowerCase();
    const main = $('#step1-main'), res = $('#q-results');
    if (!q) { main.style.display = ''; res.innerHTML = ''; return; }
    main.style.display = 'none';
    res.innerHTML = searchResultsHTML(e.target.value);
  }
  if (e.target.id === 'q-cat') {
    const q = e.target.value.trim(), box = $('#cat-sugg');
    const tiles = $$('#items-grid [data-pick-item]');
    if (!q) { tiles.forEach(el => { el.style.display = ''; }); box.innerHTML = ''; return; }
    const r = smartSearch(q, add.cat);
    const show = new Set([...r.sugg, ...r.hits].map(p => p.i));
    tiles.forEach(el => { el.style.display = show.has(Number(el.dataset.pickItem)) ? '' : 'none'; });
    lastIdeas = [...r.ideas, ...(r.guess ? [r.guess] : [])];
    box.innerHTML = r.ideas.map((x, k) => ideaCardHTML(x, k, false)).join('') + (r.guess ? ideaCardHTML(r.guess, r.ideas.length, true) : '');
  }
  if (e.target.id === 'date-in') {
    add.date = e.target.value;
    $$('.dchip').forEach(b => b.classList.toggle('on', b.dataset.date === add.date));
  }
});

// keyboard support for amount (desktop)
document.addEventListener('keydown', e => {
  if (pinCtx) {
    if (/^[0-9]$/.test(e.key)) pinPress(e.key);
    else if (e.key === 'Backspace') pinPress('⌫');
    else if (e.key === 'Escape' && pinCtx.cancelable) closePinPad();
    e.preventDefault(); return;
  }
  if (!add || add.step !== 3 || $('#modal').classList.contains('open')) return;
  if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    if (e.key === 'Enter') saveExpense();
    return;
  }
  if (/^[0-9.]$/.test(e.key)) pressKey(e.key);
  else if (e.key === 'Backspace') pressKey('⌫');
  else if (e.key === 'Enter') saveExpense();
  else if (e.key === 'Escape') closeSheet();
});

// sheet rendered → fill amount
new MutationObserver(() => { if (add && add.step === 3) updateAmount(false); }).observe($('#sheet-body'), { childList: true });

$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
$('#import-file').addEventListener('change', e => { const f = e.target.files[0]; if (f) importBackup(f); e.target.value = ''; });

/* ================= PHONE BACK BUTTON =================
   The app keeps a few "guard" history entries on top of its first page. Each press of the
   phone's back button removes one; we undo one step inside the app (close a popup, go back a
   step, go to Daily) instead of leaving. On the Daily page we ask before closing.
   Chrome ignores history entries that a page adds without a tap from the user, so guards are
   only added (refilled) right when the user taps or types — never from code on its own. */
const GUARD_MAX = 4;
let guardDepth = 0, exitAsked = false, ignorePop = 0;
function refillGuards() {
  if (exitAsked) return;
  if (navigator.userActivation && !navigator.userActivation.isActive) return;
  while (guardDepth < GUARD_MAX) { guardDepth++; history.pushState({ guard: guardDepth }, ''); }
}
['click', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, refillGuards, true));

function askExit() {
  exitAsked = true;
  modal(`<div class="exit-ic">👋</div><h3 style="text-align:center">${L('অ্যাপ বন্ধ করবেন?', 'Close Expense Diary?')}</h3>
    <p style="text-align:center">${L('আপনি কি নিশ্চিত যে অ্যাপটা বন্ধ করতে চান?', 'Are you sure you want to close the app?')}</p>
    <div class="modal-actions"><button class="btn-ghost" data-m="stay">${L('না, থাকুন', 'No, stay')}</button>
    <button class="btn-primary" data-m="exit">${L('হ্যাঁ, বন্ধ করুন', 'Yes, close')}</button></div>`, card => {
    card.querySelector('[data-m=stay]').onclick = () => closeModal();
    card.querySelector('[data-m=exit]').onclick = leaveApp;
  });
}
function leaveApp() {
  exitAsked = false;
  const m = $('#modal'); m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
  window.close();                                   // closes the installed app on most phones
  setTimeout(() => {                                // still open → go to the first page, so one more back closes it
    if (guardDepth > 0) { ignorePop++; history.go(-guardDepth); }
    toast(tx('বন্ধ করতে আরেকবার Back চাপুন', 'Press back once more to close'));
  }, 250);
}
window.addEventListener('popstate', e => {
  guardDepth = (e.state && e.state.guard) || 0;
  if (ignorePop) { ignorePop--; return; }
  if (exitAsked) return leaveApp();                 // back pressed again on the "close?" question
  if ($('#lock').classList.contains('show')) {
    if (pinCtx && pinCtx.cancelable) closePinPad();
    return;
  }
  if ($('#modal').classList.contains('open')) return closeModal();
  if ($('#sheet').classList.contains('open')) {
    if (add && add.step > 1 && !(add.editId && add.step === 3)) goStep(add.kind === 'income' && add.step === 3 ? 1 : add.step - 1);
    else closeSheet();
    return;
  }
  if (currentView !== 'daily') return showView('daily');
  askExit();
});
history.replaceState({ root: 1 }, '');

// re-render when the day changes (app left open overnight)
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (state.settings.pin && !document.documentElement.classList.contains('locked') && hiddenAt && Date.now() - hiddenAt > RELOCK_MS) lockApp();
  if (today() !== lastDay) { lastDay = today(); viewMonth = today().slice(0, 7); render(); }
});

/* ================= PWA ================= */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; render(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; toast('🎉 ' + tx('অ্যাপ ইনস্টল হয়েছে!', 'App installed!')); render(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // An installed app can stay open in the phone's memory for days. Look for a new version
  // every time it comes back to the screen, and reload into it when one arrives.
  const hadController = !!navigator.serviceWorker.controller;
  let lastActive = Date.now(), reloading = false;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lastActive = Date.now(); });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    const busy = $('#sheet').classList.contains('open') || $('#modal').classList.contains('open') || pinCtx;
    if (!busy && Date.now() - lastActive < 20000) { reloading = true; location.reload(); return; }
    toast('🔄 ' + tx('অ্যাপের নতুন আপডেট এসেছে', 'A new version of the app is ready'), {
      label: tx('আপডেট করুন', 'Update'), fn: () => { reloading = true; location.reload(); },
    });
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {}));
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

syncLoanEntries();
if (state.settings.pin) lockApp();
render();
