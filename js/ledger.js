// 記帳：操作流程與統計參考「簡單記帳」（SMoney）。資料存在 S.book，和活動的經驗值互不影響。
'use strict';

Object.assign(ICONS, {
  bread: '<path d="M4 11.500C2 8 5 5 8 5.500 10 3.500 14 3.500 16 5.500c3-.5 6 2.500 4 6V19H4zM9 9l-1.500 3M13 9l-1.500 3M17 9l-1.500 3"/>',
  bowl: '<path d="M3 11h18c0 5-3 8-6 9H9c-3-1-6-4-6-9zM14 11l6-7M10 11l5-7"/>',
  food: '<path d="M7 3v18M4 3v5.500h6V3M17 21V3c-3 1-4 5-4 10h4"/>',
  mug: '<path d="M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 11h3.500v5H17M8 6V3.500M12.500 6V3.500"/>',
  cake: '<path d="M5 12h14l-2 9H7zM5 12c-2-3 1-6 3-5 1-4 7-4 8 0 2-1 5 2 3 5M10 15v3M14 15v3"/>',
  wine: '<path d="M5 4h14l-7 8.500zM12 12.500V20M8 20.500h8M8 7.500h8"/>',
  bus: '<path d="M4 4h16v13H4zM4 11h16M7 17v3M17 17v3M7 14h1.500M15.500 14H17"/>',
  bag: '<path d="M5 8h14l1 13H4zM8.500 8V6a3.500 3.500 0 0 1 7 0v2"/>',
  cart: '<path d="M2 4h3.500l2.500 11h10.500l2.500-8H6.500M9 20h1.500M16 20h1.500"/>',
  game: '<path d="M6 7h12l3.500 11-3.500 1-3-4H9l-3 4-3.500-1zM8 9.500v3M6.500 11h3M15.500 11H17"/>',
  med: '<path d="M3.500 3.500h17v17h-17zM12 7.500v9M7.500 12h9"/>',
  home: '<path d="M3 11.500L12 4l9 7.500M5.500 10v10.500h13V10M10 20.500v-6h4v6"/>',
  gift: '<path d="M3.500 8.500h17V13h-17zM5 13h14v8H5zM12 8.500V21M12 8.500c-5 0-5-5-2.500-5S12 8.500 12 8.500s0-5 2.500-5 2.500 5-2.500 5"/>',
  people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-8 13-8 13 0M15 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.500 1 3.500 3 3.500 5.500"/>',
  phone: '<path d="M7 2.500h10v19H7zM10.500 18.500h3"/>',
  grid: '<path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>',
  wallet: '<path d="M3.500 6.500h17v13h-17zM3.500 6.500L16 3v3.500M15 11h5.500v4H15z"/>',
  coin: '<circle cx="12" cy="12" r="8.800"/><path d="M12 6v12M15.500 8.500h-5a1.750 1.750 0 0 0 0 3.500h3a1.750 1.750 0 0 1 0 3.500h-5"/>',
  cap: '<path d="M12 4l10 5-10 5L2 9zM6 11v5.500c3 3 9 3 12 0V11M22 9v6"/>',
  shirt: '<path d="M8.500 3.500L3 7l2 4.500 2.500-1V20.500h9V10.500l2.500 1L21 7l-5.500-3.500c-1 2.500-6 2.500-7 0z"/>',
  car: '<path d="M3 17v-5l2.500-6h13L21 12v5zM3 12h18M6 17v2.500M18 17v2.500M6 14.500h2M16 14.500h2"/>',
  plane: '<path d="M21.500 3L2.500 10.500l6.500 3 3 7zM9 13.500l5-5"/>',
  chart: '<path d="M4 20.500V11M10 20.500V4M16 20.500v-7M2 20.500h20"/>',
  bars: '<path d="M4 12h4v8.500H4zM10 4h4v16.500h-4zM16 9h4v11.500h-4z"/>',
  pie: '<path d="M11 4a8.500 8.500 0 1 0 9 9h-9zM14.500 2.500a8 8 0 0 1 7 7h-7z"/>',
  menu: '<path d="M3 6h18M3 12h13M3 18h8" stroke-width="2.200"/>',
  eye: '<path d="M2 12c4.500-7.500 15.500-7.500 20 0-4.500 7.500-15.500 7.500-20 0z"/><circle cx="12" cy="12" r="2.800"/>',
  eyeoff: '<path d="M2 12c4.500-7.500 15.500-7.500 20 0-4.500 7.500-15.500 7.500-20 0zM4 20.500L20 3.500"/>',
  sort: '<path d="M8 20V4L4 8M16 4v16l4-4"/>',
  tag: '<path d="M3 3.500h8.500L21 13l-8 8-9.500-9.500zM7.500 8H8"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4M5.300 5.300l2.800 2.800M15.900 15.900l2.800 2.800M18.700 5.300l-2.800 2.800M8.100 15.900l-2.800 2.800"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  back: '<path d="M8.500 5h13v14h-13L2 12zM12 9.500l5 5M17 9.500l-5 5"/>',
  plus: '<path d="M12 4v16M4 12h16" stroke-width="2.600"/>',
  repeat: '<path d="M4 11V6.500h15M15.500 3L19 6.500 15.500 10M20 13v4.500H5M8.500 14L5 17.500 8.500 21"/>'
});
const CAT_ICONS = ['bread', 'bowl', 'food', 'mug', 'cake', 'wine', 'cup', 'cart', 'bag', 'shirt', 'bus', 'car', 'plane', 'bike', 'home', 'bolt', 'phone', 'game', 'music', 'book', 'pencil', 'cap', 'med', 'gym', 'people', 'gift', 'talk', 'leaf', 'wallet', 'coin', 'chart', 'grid'];
const defaultCats = () => {
  const c = (id, type, name, icon, items = '') => ({ id, type, name, icon, budget: 0, items: items.split(' ').filter(Boolean).map(n => ({ name: n, amt: 0, auto: true })) });
  return [
    c('breakfast', 'out', '早餐', 'bread'), c('lunch', 'out', '午餐', 'bowl'), c('dinner', 'out', '晚餐', 'food'), c('drink', 'out', '飲品', 'mug'),
    c('snack', 'out', '點心', 'cake'), c('wine', 'out', '酒類', 'wine'), c('traffic', 'out', '交通', 'bus', '捷運 公車 加油'), c('shop', 'out', '購物', 'bag'),
    c('fun', 'out', '娛樂', 'game'), c('daily', 'out', '日用品', 'cart'), c('rent', 'out', '房租', 'home'), c('med', 'out', '醫療', 'med'),
    c('social', 'out', '社交', 'people'), c('gift', 'out', '禮物', 'gift'), c('digital', 'out', '數位', 'phone'), c('out-other', 'out', '其他', 'grid'),
    c('pay', 'in', '薪水', 'wallet'), c('bonus', 'in', '獎金', 'coin'), c('dividend', 'in', '股息', 'chart'), c('invest', 'in', '投資', 'bars'), c('in-other', 'in', '其他', 'grid')
  ];
};
const freshBook = () => ({ v: 2, cats: defaultCats(), tx: [], budget: 0, recur: [], fx: {}, set: { smart: false, memo: true, budget: true, cal: false, hide: false, quick: false } });
const amtOk = v => Number.isFinite(v) && v > 0 && v < 1e9;
const FREQ = { week: '每週', month: '每月', year: '每年' };
function normBook(b) {
  const f = freshBook(); if (!b || typeof b !== 'object') return f;
  const str = (v, n) => String(v ?? '').slice(0, n), cash = v => amtOk(+v) ? Math.round(+v * 100) / 100 : 0, type = v => v === 'in' ? 'in' : 'out';
  const list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  if (Array.isArray(b.cats) && (b.v === 2 || list(b.tx).length)) {
    const seen = new Set();
    f.cats = list(b.cats).filter(c => c.id && c.name && !seen.has(String(c.id)) && seen.add(String(c.id))).map(c => ({ id: String(c.id), type: type(c.type), name: str(c.name, 12), icon: ICONS[c.icon] ? c.icon : 'grid', budget: cash(c.budget), items: list(c.items).filter(i => i.name).map(i => ({ name: str(i.name, 30), amt: cash(i.amt), auto: !!i.auto || !cash(i.amt) })) }));
    for (const d of defaultCats()) if (d.id.endsWith('-other') && !seen.has(d.id)) f.cats.push(d);      // 「其他」一定要在，刪項目時帳目會移過去
  }
  const cat = (id, t) => f.cats.some(c => c.id === id && c.type === t) ? id : t + '-other';
  const base = x => { const t = type(x.type); return { id: String(x.id || uid()), type: t, cat: cat(String(x.cat), t), amt: cash(x.amt), note: str([x.item, x.note].filter(Boolean).join(' '), 60) }; };
  f.tx = list(b.tx).filter(x => isDay(x.day) && amtOk(+x.amt)).map(x => ({ ...base(x), day: x.day, t: num(x.t), ...(x.auto ? { auto: true } : {}), ...(x.fx && /^[A-Z]{3}$/.test(x.fx.c) && amtOk(+x.fx.a) ? { fx: { c: x.fx.c, a: +x.fx.a } } : {}) }));
  const days = (v, lo, hi) => [...new Set((Array.isArray(v) ? v : []).map(Number).filter(n => Number.isInteger(n) && n >= lo && n <= hi))].sort((p, q) => p - q);
  const old = x => /^\d{4}-\d\d$/.test(x.next) && x.dom ? { ...x, days: [x.dom], next: dueDay(x.next, +x.dom) } : x;      // 早期版本只存「每月幾號」
  f.recur = list(b.recur).map(old).filter(x => amtOk(+x.amt) && isDay(x.next)).map(x => ({ ...base(x), freq: FREQ[x.freq] ? x.freq : 'month', days: days(x.days, x.freq === 'week' ? 0 : 1, x.freq === 'week' ? 6 : 31), mon: clamp(Math.round(num(x.mon, 1)), 1, 12), times: clamp(Math.round(num(x.times)), 0, 999), done: Math.max(0, Math.round(num(x.done))), on: x.on !== false, next: x.next })).filter(x => x.days.length);
  f.budget = cash(b.budget);
  if (b.fx && typeof b.fx === 'object') for (const k in b.fx) if (/^[A-Z]{3}$/.test(k) && amtOk(+b.fx[k])) f.fx[k] = +b.fx[k];
  if (b.set && typeof b.set === 'object') for (const k in f.set) if (typeof b.set[k] === 'boolean') f.set[k] = b.set[k];
  return f;
}

/* ───── 計算 ───── */
const B = () => S.book;
const bcat = id => B().cats.find(c => c.id === id) || { id, name: '其他', icon: 'grid', items: [], budget: 0 };
const money = n => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
const mshort = n => Math.abs(n) >= 10000 ? (Math.round(n / 1000) / 10) + '萬' : Math.round(n).toLocaleString('en-US');
const lastDom = m => { const d = toDate(m + '-01'); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const addMonth = (m, n) => { const d = toDate(m + '-01'); d.setMonth(d.getMonth() + n); return ymd(d).slice(0, 7); };
const txIn = (from, to, type) => B().tx.filter(x => x.day >= from && x.day <= to && (!type || x.type === type));
const r2 = v => Math.round(v * 100) / 100;
const sumAmt = l => r2(sumBy(l, x => x.amt));
const netOf = l => { const o = sumAmt(l.filter(x => x.type === 'out')), i = sumAmt(l.filter(x => x.type === 'in')); return { out: o, in: i, net: r2(i - o) }; };
const bookMonth = () => ui.bm || today().slice(0, 7);
const ymText = m => `${+m.slice(0, 4)}年 ${+m.slice(5)}月`;
const dayText = k => `${k.replace(/-/g, '/')} 星期${'日一二三四五六'[toDate(k).getDay()]}`;
const byTime = (a, b) => b.day.localeCompare(a.day) || b.t - a.t;

// 計算機：先乘除後加減，結尾多按的運算符號會忽略
function calcExp(s) {
  const t = String(s).match(/\d+\.?\d*|\.\d+|[+−×÷]/g) || []; while (t.length && /[+−×÷]/.test(t[t.length - 1])) t.pop();
  if (!t.length) return 0;
  const st = [parseFloat(t[0])];
  for (let i = 1; i < t.length; i += 2) { const v = parseFloat(t[i + 1]); if (t[i] === '×') st.push(st.pop() * v); else if (t[i] === '÷') st.push(st.pop() / v); else st.push(t[i] === '−' ? -v : v); }
  const v = r2(st.reduce((a, b) => a + b, 0)); return Number.isFinite(v) ? v : 0;
}
function pressKey(s, k) {
  if (k === 'AC') return '';
  if (k === 'back') return s.slice(0, -1);
  if (k === '00') return pressKey(pressKey(s, '0'), '0');
  if (/[+−×÷]/.test(k)) return !s ? '' : /[+−×÷]$/.test(s) ? s.slice(0, -1) + k : s + k;
  const cur = s.split(/[+−×÷]/).pop();
  if (k === '.') return cur.includes('.') ? s : s + (cur ? '.' : '0.');
  if (cur.replace('.', '').length >= 9 || /\.\d\d$/.test(cur)) return s;
  return (cur === '0' ? s.slice(0, -1) : s) + k;
}

// 固定收支：下一個到期日（含 from 當天）；當月沒有那一天時算在月底
const dueDay = (m, dom) => `${m}-${pad(Math.min(dom, lastDom(m)))}`;
function nextDue(r, from) {
  if (r.freq === 'week') { for (let i = 0; i < 7; i++) { const d = addDay(from, i); if (r.days.includes(toDate(d).getDay())) return d; } }
  const step = r.freq === 'year' ? 12 : 1; let m = r.freq === 'year' ? `${from.slice(0, 4)}-${pad(r.mon)}` : from.slice(0, 7);
  for (let i = 0; i < 3; i++, m = addMonth(m, step)) { const d = r.days.map(x => dueDay(m, x)).filter(x => x >= from).sort()[0]; if (d) return d; }
  return addDay(from, 1);
}
function runRecur() {
  let n = 0; const now = today();
  for (const r of B().recur) for (let i = 0; i < 800 && r.on && r.next <= now; i++) {
    B().tx.push({ id: uid(), type: r.type, cat: r.cat, amt: r.amt, note: r.note, day: r.next, t: Date.now(), auto: true }); n++; r.done++;
    r.next = nextDue(r, addDay(r.next, 1)); if (r.times && r.done >= r.times) r.on = false;
  }
  return n;
}
const recurText = r => `${FREQ[r.freq]}${r.freq === 'year' ? r.mon + '月' : ''}${r.days.map(d => r.freq === 'week' ? '日一二三四五六'[d] : d + '日').join('、')}，${r.times ? `${r.done}/${r.times} 次` : '無限次'}`;

// 智能排序：最近 90 天用得越多的項目排越前面
function sortedCats(type) {
  const l = B().cats.filter(c => c.type === type); if (!B().set.smart) return l;
  const from = addDay(today(), -90), n = {}; for (const x of B().tx) if (x.day >= from) n[x.cat] = (n[x.cat] || 0) + 1;
  return l.map((c, i) => [c, i]).sort((a, b) => (n[b[0].id] || 0) - (n[a[0].id] || 0) || a[1] - b[1]).map(x => x[0]);
}
// 建議項目：這個項目最近記過、但沒有設成細項的備註，點一下帶入備註與金額
function suggest(cat) {
  const c = bcat(cat), out = [], seen = new Set([...c.items.map(i => i.name), '']);
  if (B().set.memo) for (const x of B().tx.filter(x => x.cat === cat).sort((a, b) => b.t - a.t)) { if (out.length >= 10) break; if (!seen.has(x.note)) { seen.add(x.note); out.push({ note: x.note, amt: x.amt }); } }
  return out;
}
// 細項有自訂金額就固定用它；沒填金額的，記住最近一次輸入的
function keepPrice(cat, note) { const it = bcat(cat).items.find(i => i.name === note), l = B().tx.filter(x => x.cat === cat && x.note === note && !x.auto).sort((a, b) => b.t - a.t)[0]; if (it && it.auto && note) it.amt = l ? l.amt : 0; }
const bookStreak = () => { const d = new Set(B().tx.filter(x => !x.auto).map(x => x.day)); let k = today(), n = 0; if (!d.has(k)) k = addDay(k, -1); while (d.has(k)) { n++; k = addDay(k, -1); } return n; };

// 報表期間；本月、今年還沒過完時，只和前期的同一段日子比
function bookRange(o) {
  const now = today(), m = o.m, lab = (a, b) => `${a.replace(/-/g, '/')}～${b.replace(/-/g, '/')}`;
  if (o.p === 'range') { const n = daysBetween(o.from, o.to); return { from: o.from, to: o.to, pf: addDay(o.from, -n), pt: addDay(o.from, -1), label: lab(o.from, o.to), was: `前 ${n} 天` }; }
  if (o.p === 'half') { const a = addMonth(m, -5); return { from: a + '-01', to: dueDay(m, 31), pf: addMonth(m, -11) + '-01', pt: dueDay(addMonth(m, -6), 31), label: `${ymText(a)}～${ymText(m)}`, was: '再前 6 個月' }; }
  if (o.p === 'year') { const y = m.slice(0, 4), cur = y === now.slice(0, 4), py = String(+y - 1); return { from: y + '-01-01', to: y + '-12-31', pf: py + '-01-01', pt: cur ? dueDay(`${py}-${now.slice(5, 7)}`, +now.slice(8)) : py + '-12-31', label: `${+y}年`, was: cur ? '去年同期' : '前一年' }; }
  const cur = m === now.slice(0, 7), pm = addMonth(m, -1);
  return { from: m + '-01', to: dueDay(m, 31), pf: pm + '-01', pt: cur ? dueDay(pm, +now.slice(8)) : dueDay(pm, 31), label: ymText(m), was: cur ? '上個月同期' : '前一個月' };
}
function slots(r, year) {
  const daily = !year && daysBetween(r.from, r.to) <= 62, l = [];
  if (daily) for (let d = r.from; d <= r.to; d = addDay(d, 1)) l.push({ k: d, name: mdy(d) });
  else for (let m = r.from.slice(0, 7); m <= r.to.slice(0, 7); m = addMonth(m, 1)) l.push({ k: m, name: year ? +m.slice(5) + '月' : `${m.slice(0, 4)}/${+m.slice(5)}` });
  return { daily, l };
}
function bookStats(o) {
  const r = bookRange(o), now = txIn(r.from, r.to, o.type), old = txIn(r.pf, r.pt, o.type), by = {};
  for (const [l, k] of [[now, 'v'], [old, 'p']]) for (const x of l) { const c = by[x.cat] = by[x.cat] || { id: x.cat, v: 0, p: 0, n: 0 }; c[k] = r2(c[k] + x.amt); if (k === 'v') c.n++; }
  const cats = Object.values(by).filter(c => c.v > 0).sort((a, b) => b.v - a.v), s = slots(r, o.p === 'year' || o.p === 'half'), at = {};
  const bars = s.l.map(b => at[b.k] = { ...b, v: 0 }); for (const x of now) { const b = at[s.daily ? x.day : x.day.slice(0, 7)]; b.v = r2(b.v + x.amt); }
  return { r, cats, bars, daily: s.daily, total: sumAmt(now), prev: sumAmt(old), hasPrev: old.length > 0 };
}
function balanceStats(o) {
  const r = bookRange(o), l = txIn(r.from, r.to), s = slots(r, o.p === 'year' || o.p === 'half'), at = {}, end = today();
  const pts = s.l.filter(b => b.k <= (s.daily ? end : end.slice(0, 7)) || l.some(x => x.day.startsWith(b.k))).map(b => at[b.k] = { ...b, l: [] }); for (const x of l) { const b = at[s.daily ? x.day : x.day.slice(0, 7)]; if (b) b.l.push(x); }
  for (const p of pts) Object.assign(p, netOf(p.l), { n: p.l.length });
  return { r, pts, daily: s.daily, ...netOf(l) };
}

/* ───── 圖表 ───── */
const PIE = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];
const pieColor = i => PIE[i] || (i % 2 ? '#5f656c' : '#82888f');
// 細環：外圈是刻度，內圈依占比分段；沒有資料時畫一圈灰
function donut(parts, center, label) {
  const sum = sumBy(parts, p => p.v), R = 60, C = 2 * Math.PI * R, l = parts.filter(p => p.v > 0), gap = l.length > 1 ? 3 : 0; let at = 0;
  const arcs = l.map(p => { const len = p.v / sum * C, s = `<circle cx="80" cy="80" r="${R}" stroke="${p.c}" stroke-dasharray="${Math.max(.8, len - gap)} ${C}" stroke-dashoffset="${-at}"/>`; at += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 160 160" role="img" aria-label="${esc(label)}"><circle cx="80" cy="80" r="75" fill="none" stroke="#5b6168" stroke-width="5" stroke-dasharray="1.2 ${2 * Math.PI * 75 / 60 - 1.2}"/><g transform="rotate(-90 80 80)" fill="none" stroke-width="14">${arcs}</g></svg><div>${center}</div></div>`;
}
const niceStep = (v, n) => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6, 1e7, 5e7, 1e8, 5e8, 1e9].find(s => v / s <= n + .001) || 2e9;
const CW = 347;
function xLabels(list, daily, H, month) { const every = list.length <= 12 ? 1 : Math.ceil(list.length / 6); return list.filter((_, i) => i % every === 0).map(b => `<text x="${b.x}" y="${H - 6}" text-anchor="middle">${daily ? (month ? +b.k.slice(8) : mdy(b.k)) : +b.k.slice(5) + (list.length <= 6 ? '月' : '')}</text>`).join(''); }
function barChart(id, bars, daily, month, type, on = -1) {
  const H = 156, L = 42, R = 6, T0 = 10, y0 = H - 22, max = Math.max(1, ...bars.map(b => b.v)), step = niceStep(max, 3), hi = Math.ceil(max / step) * step;
  const slot = (CW - L - R) / bars.length, bw = Math.min(24, Math.max(3, slot - 2)), y = v => T0 + (1 - v / hi) * (y0 - T0);
  const pts = bars.map((b, i) => ({ ...b, x: L + slot * (i + .5) })); ui.charts = { ...ui.charts, [id]: pts };
  let grid = ''; for (let v = 0; v <= hi; v += step) grid += `<path d="M${L} ${y(v)}H${CW - R}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${mshort(v)}</text>`;
  const bar = (b, i) => { if (!b.v) return '<path class="bar"/>'; const a = b.x - bw / 2, t = Math.min(y(b.v), y0 - 1), q = Math.min(4, bw / 2, y0 - t); return `<path class="bar ${i === on ? 'on' : ''}" d="M${a} ${y0}V${t + q}Q${a} ${t} ${a + q} ${t}H${a + bw - q}Q${a + bw} ${t} ${a + bw} ${t + q}V${y0}z"/>`; };
  return `<div class="chart b-${type}"><svg id="${id}" class="hit" viewBox="0 0 ${CW} ${H}" tabindex="0" role="img" aria-label="金額長條圖"><g class="grid">${grid}</g>${pts.map(bar).join('')}${xLabels(pts, daily, H, month)}</svg></div>`;
}
function lineChart(s, month) {
  const H = 210, L = 46, R = 10, T0 = 12, y0 = H - 24, vals = s.pts.flatMap(p => [p.out, p.in, p.net]), top = Math.max(1, ...vals), low = Math.min(0, ...vals), step = niceStep(top - low, 5), hi = Math.ceil(top / step) * step, lo = Math.floor(low / step) * step;
  const n = s.pts.length, x = i => n < 2 ? (L + CW - R) / 2 : L + i / (n - 1) * (CW - L - R), y = v => T0 + (hi - v) / (hi - lo) * (y0 - T0);
  const pts = s.pts.map((p, i) => ({ ...p, x: +x(i).toFixed(1), y: { out: y(p.out), in: y(p.in), net: y(p.net) } })); ui.charts = { ...ui.charts, lchart: pts };
  let grid = ''; for (let v = lo; v <= hi + .001; v += step) grid += `<path d="M${L} ${y(v)}H${CW - R}" ${v ? '' : 'class="zero"'}/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${mshort(v)}</text>`;
  return `<div class="chart"><svg id="lchart" class="hit" viewBox="0 0 ${CW} ${H}" tabindex="0" role="img" aria-label="支出、收入、結餘折線圖"><g class="grid">${grid}</g><path class="cross" d=""/>${['out', 'in', 'net'].map(k => `<g class="s-${k}"><path d="M${pts.map(p => p.x + ' ' + p.y[k].toFixed(1)).join('L')}"/>${pts.map(p => `<circle cx="${p.x}" cy="${p.y[k].toFixed(1)}" r="${n > 40 ? 0 : 3}"/>`).join('')}</g>`).join('')}${xLabels(pts, s.daily, H, month)}</svg></div>`;
}
function pickChart(id, i) {
  const p = (ui.charts || {})[id], c = $('#' + id), b = p && p[i]; if (!b || !c) return; ui.ci = i;
  if (id === 'lchart') { c.querySelector('.cross').setAttribute('d', `M${b.x} 8V186`); $('#l-read').innerHTML = lineRead(b); }
  else { c.querySelectorAll('.bar').forEach((e, j) => e.classList.toggle('on', j === i)); $(`#${id}-read`).textContent = `${b.name}　${money(b.v)}`; }
}
const lineRead = b => `<span>${b.name}</span><span class="k-out">支出 <b class="out">${money(b.out)}</b></span><span class="k-in">收入 <b class="in">${money(b.in)}</b></span><span class="k-net">結餘 <b>${money(b.net)}</b></span>`;
function hitChart(e) {
  const c = e.target.closest && e.target.closest('svg.hit'), p = c && (ui.charts || {})[c.id]; if (!p || !p.length) return;
  const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * CW; let k = 0; p.forEach((q, i) => { if (Math.abs(q.x - x) < Math.abs(p[k].x - x)) k = i; }); pickChart(c.id, k);
}
document.addEventListener('pointerdown', hitChart); document.addEventListener('pointermove', hitChart);
document.addEventListener('keydown', e => { const c = e.target; if (c.matches && c.matches('svg.hit') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); pickChart(c.id, clamp((ui.ci ?? -1) + (e.key === 'ArrowLeft' ? -1 : 1), 0, ui.charts[c.id].length - 1)); } });

/* ───── 首頁 ───── */
const segm = (list, cur, a, cls = '') => `<div class="seg ${cls}" role="group">${list.map(([k, n]) => `<button data-a="${a}" data-k="${k}" class="c-${k}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;
const txRow = (x, day) => { const c = bcat(x.cat), sub = [day ? mdy(x.day) : '', x.note ? c.name : '', x.fx ? `${x.fx.c} ${x.fx.a.toLocaleString('en-US')}` : '', x.auto ? '固定收支' : ''].filter(Boolean).join('　'); return `<div class="swipe"><button class="tx" data-a="btx" data-id="${esc(x.id)}">${ico(c.icon)}<span>${esc(x.note || c.name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span><b class="${x.type}">${(x.type === 'in' ? '+' : '−') + money(x.amt)}</b></button><button class="sdel" data-a="bdel" data-id="${esc(x.id)}" aria-label="刪除 ${esc(x.note || c.name)}" tabindex="-1">${ico('trash')}</button></div>`; };
// 一天一組：左邊是日期，右邊是當天的帳
const dayGroup = (d, g) => { const [y, m, n] = d.split('-').map(Number), s = netOf(g); return `<section class="dgrp"><div class="ddate" role="heading" aria-level="3" aria-label="${dayText(d)}"><b>${pad(n)}</b><span>週${'日一二三四五六'[toDate(d).getDay()]}</span><small>${y === toDate(today()).getFullYear() ? '' : y + '/'}${m}月</small></div><div class="drows">${g.length ? `<p class="dsum" ${g.length > 1 ? '' : 'hidden'}>${s.out ? `支出 <b class="out">${money(s.out)}</b>` : ''}${s.in ? `收入 <b class="in">${money(s.in)}</b>` : ''}</p>${g.map(x => txRow(x)).join('')}` : '<p class="dsum">這天沒有記帳</p>'}</div></section>`; };
const dayCards = l => { const s = [...l].sort(byTime), days = [...new Set(s.map(x => x.day))]; return days.map(d => dayGroup(d, s.filter(x => x.day === d))).join(''); };
const LIST_MAX = 200;
const listHtml = l => { const s = [...l].sort(byTime); return dayCards(s.slice(0, ui.more ? undefined : LIST_MAX)) + (s.length > LIST_MAX && !ui.more ? `<button class="btn" data-a="bmore">顯示全部 ${s.length} 筆</button>` : ''); };

// 支出、收入、結餘三塊斜切面板；在報表裡也用來切換要看哪一種
const plates = (s, sel, a) => `<div class="plates">${[['out', '支出', s.out], ['in', '收入', s.in], ['net', '結餘', s.net]].map(([k, n, v]) => `<button class="pl-${k}" data-a="${a}" data-k="${k}" ${sel ? `aria-pressed="${sel === k}"` : ''}><span>${n}</span><b>${B().set.hide && !sel && k !== 'out' ? '＊＊＊' : money(v)}</b></button>`).join('')}</div>`;
function viewBook() {
  const cal = ui.bcal ?? B().set.cal, m = bookMonth(), all = ui.ball && !cal, l = all ? B().tx : txIn(m + '-01', m + '-31'), end = m >= B().tx.reduce((a, x) => x.day > a ? x.day : a, today()).slice(0, 7);
  const arrow = n => all ? '' : `<button class="ar" data-a="bmonth" data-n="${n}" aria-label="${n < 0 ? '上個月' : '下個月'}" ${n > 0 && end ? 'disabled' : ''}>${ico(n < 0 ? 'left' : 'right')}</button>`;
  return `<div class="btop"><button data-a="bview" data-k="list" aria-pressed="${!cal}">明細</button><button data-a="bview" data-k="cal" aria-pressed="${!!cal}">月曆</button><button data-a="breport">報表</button><button class="ib" data-a="bmenu" aria-label="更多記帳功能">${ico('menu')}</button></div>
    <div class="bmon">${arrow(-1)}<button data-a="bpick" aria-label="選擇月份，目前${all ? '全部' : ymText(m)}">${all ? '<b>全部</b>' : `<b>${pad(+m.slice(5))}</b><span>${+m.slice(0, 4)}年<br>${+m.slice(5)}月</span>`}${ico('down')}</button>${arrow(1)}${cal ? '<button class="now" data-a="btoday">回到今天</button>' : `<button class="ib" data-a="bhide" aria-label="${B().set.hide ? '顯示' : '隱藏'}結餘">${ico(B().set.hide ? 'eyeoff' : 'eye')}</button>`}</div>
    ${cal ? bookCalHtml(m, l) : bookHomeHtml(m, l, all)}`;
}
function bookHomeHtml(m, l, all) {
  const s = netOf(l), hide = B().set.hide, bud = B().budget, left = r2(bud - s.out), cur = m === today().slice(0, 7), rest = lastDom(m) - +today().slice(8) + 1, top = Math.max(s.in, s.out), over = r2(s.out - s.in);
  const say = !top ? '還沒有收支' : !s.in ? '這段期間還沒有收入' : over > 0 ? `支出比收入多 ${money(over)}` : `花掉收入的 ${Math.round(s.out / s.in * 100)}%`;
  return `<section class="led"><div class="l-net"><span>${all ? '累計' : cur ? '本月' : +m.slice(5) + '月'}結餘</span><b>${hide ? '＊＊＊' : money(s.net)}</b></div>
      ${hide ? '' : `<div class="l-track ${top ? '' : 'nil'} ${s.out >= s.in ? 'full' : ''}" style="--f:${top ? s.out / top * 100 : 0}%" aria-hidden="true"></div><p class="l-say">${say}</p>`}
      <div class="l-two"><button class="pl-out" data-a="breport" data-k="out"><span>支出</span><b>${money(s.out)}</b></button><button class="pl-in" data-a="breport" data-k="in"><span>收入</span><b>${hide ? '＊＊＊' : money(s.in)}</b></button></div>
      ${B().set.budget && !all ? `<button class="l-bud ${bud && left < 0 ? 'over' : ''}" style="--f:${bud ? Math.min(100, s.out / bud * 100) : 0}%" data-a="bbudget">${bud ? `<span>${left < 0 ? '超出預算' : '預算剩餘'} <b>${money(Math.abs(left))}</b></span><small>${left > 0 && cur ? `每天可花 ${money(Math.floor(left / rest))}` : `預算 ${money(bud)}`}</small>` : '<span>設定每月預算</span>' + ico('right')}</button>` : ''}</section>
    ${l.length ? listHtml(l) : '<p class="empty none">還沒有紀錄。按「記一筆」開始。</p>'}`;
}
function bookCalHtml(m, l) {
  const now = today(), sel = ui.bd && ui.bd.startsWith(m) ? ui.bd : now.startsWith(m) ? now : m + '-01', sum = {}, lead = (toDate(m + '-01').getDay() + 6) % 7, run = bookStreak();
  for (const x of l) { const d = sum[x.day] = sum[x.day] || { out: 0, in: 0 }; d[x.type] = r2(d[x.type] + x.amt); }
  const cells = [...Array(lastDom(m))].map((_, i) => { const k = `${m}-${pad(i + 1)}`, d = sum[k] || { out: 0, in: 0 }; return `<button class="day money ${k === now ? 'today' : ''}" ${i ? '' : `style="grid-column:${lead + 1}"`} data-a="bday" data-k="${k}" aria-pressed="${k === sel}" aria-label="${i + 1} 日，支出 ${d.out}，收入 ${d.in}">${i + 1}<i>${d.in ? '+' + mshort(d.in) : ''}</i><em>${d.out ? mshort(d.out) : ''}</em></button>`; }).join('');
  return `<div class="cal">${[...'一二三四五六日'].map(w => `<div class="wd">${w}</div>`).join('')}${cells}</div>${plates(netOf(l), '', 'breport')}${run ? `<p class="sub">連續記帳 ${run} 天</p>` : ''}${dayGroup(sel, l.filter(x => x.day === sel).sort(byTime))}`;
}

/* ───── 面板 ───── */
const fHead = (t, right = '') => `<div class="f-head"><button class="ib" data-a="back" aria-label="返回">${ico('left')}</button><h2>${t}</h2><div>${right}</div></div>`;
const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '00', '0', '.', '+'];
const CUR = { JPY: '日圓', USD: '美元', KRW: '韓元', CNY: '人民幣', HKD: '港幣', EUR: '歐元', THB: '泰銖', GBP: '英鎊', SGD: '新加坡幣', AUD: '澳幣', VND: '越南盾', MYR: '馬來幣' };
const reportNew = o => ({ k: 'report', type: 'out', p: 'month', m: bookMonth(), chart: 'pie', asc: false, from: bookMonth() + '-01', to: today(), ...o });
const FULL = new Set(['entry', 'report', 'bcats', 'bcat', 'brecur', 'bredit', 'bset', 'bsearch', 'clist', 'bbudget']);
const switchRow = (k, n, on, sub = '') => `<button class="toggle" role="switch" aria-checked="${on}" data-a="bopt" data-k="${k}"><span>${n}${sub ? `<small>${sub}</small>` : ''}</span><i class="sw"></i></button>`;
const catPick = o => `<div class="cats">${sortedCats(o.type).map(c => `<button data-a="bcat" data-k="${esc(c.id)}" aria-pressed="${c.id === o.cat}">${ico(c.icon)}<span>${esc(c.name)}</span></button>`).join('')}</div>`;
const subPanel = o => { const c = bcat(o.cat); return `<div class="subs"><div class="s-head"><b>${esc(c.name)}的細項</b>${c.items.length ? '<button data-a="bsedit">編輯</button>' : ''}</div><div class="s-list">${c.items.map((it, i) => `<button data-s="${i}" data-a="bsub" data-n="${i}" aria-pressed="${it.name === o.note}"><span>${esc(it.name)}</span>${it.amt ? `<b>${money(it.amt)}</b>` : ''}</button>`).join('')}<button class="s-new" data-a="bsnew">${ico('plus')}新增細項</button></div></div>`; };
function entryCats(o) {
  const l = sortedCats(o.type), at = l.findIndex(c => c.id === o.cat), end = Math.min(l.length, (Math.floor(at / 4) + 1) * 4);
  const t = c => `<button data-c="${esc(c.id)}" data-a="bcat" data-k="${esc(c.id)}" aria-pressed="${c.id === o.cat}">${ico(c.icon)}<span>${esc(c.name)}</span></button>`;
  return `<div class="cats pick4" style="--col:${at % 4}">${l.slice(0, end).map(t).join('')}${at < 0 ? '' : subPanel(o)}${l.slice(end).map(t).join('')}</div>`;
}
const BookSheets = {
  bsub(o) { return `${pHead(`新增${esc(bcat(o.cat).name)}的細項`)}<label class="field" style="margin-top:0">名稱<input id="s-name" data-f="name" maxlength="30" value="${esc(o.name)}" placeholder="例如：捷運去車站" autocomplete="off"></label><label class="field">固定金額（可不填）<input data-f="amt" type="number" inputmode="decimal" min="0" value="${esc(o.amt)}"></label><p class="sub">不填金額時，會記住你上次輸入的金額。</p><div class="btns"><button class="btn pri" data-a="bssave">新增</button></div>`; },
  bmenu() { return `${pHead('記帳')}${[['breport', 'pie', '帳務報表'], ['bcats', 'grid', '項目管理'], ['brecur', 'repeat', '固定收支'], ['bbudget', 'coin', '每月預算'], ['bsearch', 'search', '搜尋'], ['bset', 'gear', '功能設定']].map(([a, i, n]) => `<button class="set" data-a="${a}">${ico(i)}<span>${n}</span></button>`).join('')}`; },
  entry(o) {
    const v = calcExp(o.exp), c = bcat(o.cat), has = /[+−×÷]/.test(o.exp), rate = o.cur && (o.was || B().fx[o.cur]), tags = suggest(o.cat);
    return `<div class="f-head"><button class="ib" data-a="back" aria-label="返回">${ico('left')}</button>${segm([['out', '支出'], ['in', '收入']], o.type, 'bkind', 'duo')}<div>${o.id ? `<button class="ib" data-a="bdel" data-id="${esc(o.id)}" aria-label="刪除這筆">${ico('trash')}</button>` : ''}</div></div>
      <div class="scroll">${entryCats(o)}</div>
      ${tags.length ? `<div class="tags"><i>最近</i>${tags.map((t, i) => `<button data-a="btag" data-n="${i}" aria-pressed="${t.note === o.note}">${esc(t.note)}${t.amt ? `<small>${money(t.amt)}</small>` : ''}</button>`).join('')}</div>` : ''}
      <div class="pad ${o.type}"><div class="arow"><button data-a="bfx" class="cur" aria-label="選擇幣別">${o.cur || 'TWD'}</button><div class="amt" aria-live="polite"><b>${has ? money(v) : '$' + (esc(o.exp) || '0')}</b>${has ? `<small>${esc(o.exp)}</small>` : rate ? `<small>約 ${money(r2(v * rate))}</small>` : ''}</div><button data-a="bkey" data-k="AC">清除</button><button data-a="bkey" data-k="back" aria-label="刪除一個數字">${ico('back')}</button></div>
      <div class="nrow">${ico(c.icon)}<input data-f="note" id="b-note" maxlength="60" placeholder="備註" value="${esc(o.note)}" aria-label="備註" autocomplete="off" enterkeyhint="done"></div>
      <div class="keys">${KEYS.map(k => `<button data-a="bkey" data-k="${k}" class="${/[+−×÷]/.test(k) ? 'op' : ''}">${k}</button>`).join('')}</div>
      <div class="p-foot"><div class="dbar"><button data-a="bdate" data-n="-1" aria-label="前一天">${ico('left')}</button><label><span>${o.day === today() ? '今天' : mdy(o.day)} 週${'日一二三四五六'[toDate(o.day).getDay()]}</span><input type="date" id="b-day" value="${esc(o.day)}" aria-label="日期，${dayText(o.day)}"></label><button data-a="bdate" data-n="1" aria-label="後一天">${ico('right')}</button></div><button class="ok" data-a="bkey" data-k="OK">${o.id ? '儲存' : '記下'}</button></div></div>`;
  },
  bfx(o) {
    return `${pHead('選擇幣別')}<div class="chips wrap"><button class="chip" data-a="bfxset" data-k="" aria-pressed="${!o.cur}">TWD 台幣</button>${Object.entries(CUR).map(([k, n]) => `<button class="chip" data-a="bfxset" data-k="${k}" aria-pressed="${o.cur === k}">${k} ${n}</button>`).join('')}</div>
      ${o.cur ? `<label class="field">1 ${o.cur} 等於多少台幣<input data-f="rate" type="number" inputmode="decimal" min="0" step="any" value="${esc(o.rate)}"></label><p class="sub">匯率由你輸入，之後記同一種外幣會自動帶入。改匯率不影響已經記下的帳。</p>` : ''}<div class="btns"><button class="btn pri" data-a="bfxok">確定</button></div>`;
  },
  report(o) {
    const nav = `<div class="cal-head">${o.p === 'range' ? `<button class="ym" style="margin:auto" data-a="brange">${bookRange(o).label}${ico('down')}</button>` : `<button class="ib" data-a="rnav" data-n="-1" aria-label="往前">${ico('left')}</button><h2>${bookRange(o).label}</h2><button class="ib" data-a="rnav" data-n="1" aria-label="往後" ${(o.p === 'year' ? o.m.slice(0, 4) >= today().slice(0, 4) : o.m >= today().slice(0, 7)) ? 'disabled' : ''}>${ico('right')}</button>`}</div>`;
    const r = bookRange(o), bar = o.chart === 'bar', head = `${fHead('帳務報表', o.type === 'net' ? '' : `<button class="ib" data-a="rchart" aria-label="${bar ? '改看占比圖' : '改看長條圖'}">${ico(bar ? 'pie' : 'bars')}</button>`)}${segm([['month', '月'], ['half', '近6個月'], ['year', '年'], ['range', '自訂']], o.p, 'rper', 'per')}${nav}${plates(netOf(txIn(r.from, r.to)), o.type, 'rtype')}`;
    const sort = `<button class="ib" data-a="rsort" aria-label="切換排序">${ico('sort')}</button>`;
    if (o.type === 'net') {
      const s = balanceStats(o), rows = s.pts.filter(p => p.n); if (!o.asc) rows.reverse();
      return `${head}${rows.length ? `<div class="lread" id="l-read">${lineRead({ name: '合計', out: s.out, in: s.in, net: s.net })}</div>${lineChart(s, o.p === 'month')}<section class="dcard"><div class="dhead"><b>日期明細</b>${sort}</div>${rows.map(p => `<button class="rrow" data-a="rday" data-k="${p.k}"><span>${s.daily ? `${+p.k.slice(5, 7)}月${+p.k.slice(8)}日` : `${+p.k.slice(0, 4)}年 ${+p.k.slice(5)}月`}</span><small><em class="out">${p.out ? money(p.out) : ''}</em><em class="in">${p.in ? money(p.in) : ''}</em></small><b>${money(p.net)}</b></button>`).join('')}</section>` : '<p class="empty none">這段期間沒有紀錄</p>'}`;
    }
    const s = bookStats(o), w = o.type === 'in' ? '收入' : '支出', side = c => `<p><i style="background:${c.c}"></i><span>${c.n}</span><b>${c.p}</b></p>`;
    if (!s.total) return `${head}<p class="empty none">這段期間沒有${w}</p>`;
    const pct = v => (v / s.total * 100).toFixed(1) + '%', top = s.cats.slice(0, 3), more = s.cats.slice(3), rows = s.cats.map((c, i) => ({ ...c, i })), df = r2(s.total - s.prev); if (o.asc) rows.reverse();
    const six = [...Array(6)].map((_, i) => { const m = addMonth(o.m, i - 5), v = sumAmt(txIn(m + '-01', m + '-31', o.type)); return { k: m, name: ymText(m), v }; });
    return `${head}${bar ? `<div class="rbar"><p>點圖表看每${s.daily ? '天' : '月'}的數字<b id="bchart-read"></b></p>${barChart('bchart', s.bars, s.daily, o.p === 'month', o.type)}</div>`
      : `<div class="share">${donut(s.cats.map((c, i) => ({ v: c.v, c: pieColor(i) })), `<b>${s.cats.length}</b><small>個項目</small>`, `總${w} ${s.total}，` + s.cats.map(c => `${bcat(c.id).name} ${pct(c.v)}`).join('，'))}<div>${top.map((c, i) => side({ c: pieColor(i), n: esc(bcat(c.id).name), p: pct(c.v) })).join('')}${more.length ? side({ c: '#5f656c', n: `其餘 ${more.length} 項`, p: pct(sumBy(more, c => c.v)) }) : ''}</div></div>`}
      <section class="dcard"><div class="dhead"><b>${w}明細</b>${sort}</div>${rows.map(c => { const k = bcat(c.id), d = r2(c.v - c.p), bud = o.p === 'month' && o.type === 'out' && k.budget, sub = [s.hasPrev ? (d ? `比${s.r.was}${d > 0 ? '多' : '少'} ${money(Math.abs(d))}` : `和${s.r.was}相同`) : `${c.n} 筆`, bud ? (c.v > bud ? `超出預算 ${money(r2(c.v - bud))}` : `預算剩 ${money(r2(bud - c.v))}`) : ''].filter(Boolean).join('　'); return `<button class="tx rk" style="--f:${c.v / s.cats[0].v * 100}%;--c:${pieColor(c.i)}" data-a="rcat" data-k="${esc(c.id)}"><i class="cb" style="background:${pieColor(c.i)}">${ico(k.icon)}</i><span>${esc(k.name)}<small>${sub}</small></span><b class="${o.type}">${money(c.v)}<small>${pct(c.v)}</small></b></button>`; }).join('')}</section>
      ${o.p === 'month' ? `<section class="dcard"><div class="dhead"><b>跨月${w}比較</b><span id="mchart-read">${s.hasPrev ? (df ? `比${s.r.was}${df > 0 ? '多' : '少'} ${money(Math.abs(df))}` : `和${s.r.was}相同`) : ''}</span></div>${barChart('mchart', six, false, false, o.type, 5)}</section>` : ''}`;
  },
  clist(o) { const l = B().tx.filter(x => (!o.cat || x.cat === o.cat) && x.day >= o.from && x.day <= o.to), s = netOf(l); return `${fHead(esc(o.title))}<div class="msum"><span>共 <b>${l.length}</b> 筆</span>${s.out ? `<span>支出 <b class="out">${money(s.out)}</b></span>` : ''}${s.in ? `<span>收入 <b class="in">${money(s.in)}</b></span>` : ''}</div>${l.length ? listHtml(l) : '<p class="empty none">沒有紀錄</p>'}`; },
  bcats(o) {
    return `${fHead('項目管理', `<button class="ib" data-a="bcmode" aria-label="${o.edit ? '完成編輯' : '編輯項目'}">${ico(o.edit ? 'check' : 'pencil')}</button>`)}${switchRow('smart', '開啟智能排序', B().set.smart, '常用的項目自動排在前面')}
      <div style="margin-top:10px">${segm([['out', '支出'], ['in', '收入']], o.type, 'bctype', 'duo wide')}</div><p class="hint">${o.edit ? '點擊圖示進行編輯，長按可以移動或刪除' : '點擊進入帳務列表，長按可以移動或刪除'}</p>
      <div class="cats big ${o.edit ? 'edit' : ''}" id="cat-grid">${(o.edit ? B().cats.filter(c => c.type === o.type) : sortedCats(o.type)).map(c => `<div data-c="${esc(c.id)}"><button data-a="bcgo" data-k="${esc(c.id)}">${ico(c.icon)}<span>${esc(c.name)}</span></button>${o.edit && !c.id.endsWith('-other') ? `<button class="minus" data-a="bcdel" data-k="${esc(c.id)}" aria-label="刪除 ${esc(c.name)}">−</button>` : ''}</div>`).join('')}</div>
      <div class="btns"><button class="btn lite" data-a="bcnew">新增項目</button></div>`;
  },
  bcat(o) {
    return `${fHead(`${o.id ? '編輯' : '新增'}${o.type === 'in' ? '收入' : '支出'}項目`)}<div class="nrow">${ico(o.icon)}<input data-f="name" maxlength="12" placeholder="項目名稱" value="${esc(o.name)}" aria-label="項目名稱" autocomplete="off"></div>
      <div class="cats icons">${CAT_ICONS.map((i, n) => `<button data-a="bicon" data-k="${i}" aria-pressed="${i === o.icon}" aria-label="圖示 ${n + 1}">${ico(i)}</button>`).join('')}</div>
      <div class="head"><h2>細項</h2><span>沒填金額會記住上次輸入的</span></div>
      ${o.items.map((it, n) => `<div class="irow"><input class="bi" data-f="iname${n}" maxlength="30" placeholder="名稱" value="${esc(it.name)}" aria-label="項目名稱"><input class="bi" data-f="iamt${n}" type="number" inputmode="decimal" min="0" placeholder="固定金額" value="${esc(it.amt || '')}" aria-label="預設金額"><button class="ib" data-a="bidel" data-n="${n}" aria-label="刪除 ${esc(it.name)}">${ico('trash')}</button></div>`).join('')}<button class="btn" data-a="biadd">新增細項</button>
      ${o.type === 'out' ? `<label class="field">這個項目的每月預算（可不填）<input data-f="budget" type="number" inputmode="decimal" min="0" value="${esc(o.budget || '')}"></label>` : ''}<div class="btns"><button class="btn pri" data-a="bcsave">確認</button></div>`;
  },
  bbudget(o) {
    const m = today().slice(0, 7), l = txIn(m + '-01', m + '-31', 'out'), cs = B().cats.filter(c => c.type === 'out');
    return `${fHead('每月預算')}<label class="field">全部支出<input data-f="v" type="number" inputmode="decimal" min="0" value="${esc(o.v)}" placeholder="留空就是不設定"></label><div class="head"><h2>項目預算</h2><span>本月已花</span></div>
      ${cs.map((c, i) => `<div class="irow bud"><span>${ico(c.icon)}${esc(c.name)}</span><small>${money(sumAmt(l.filter(x => x.cat === c.id)))}</small><input class="bi" data-f="cb${i}" type="number" inputmode="decimal" min="0" placeholder="未設定" value="${esc(o['cb' + i] ?? (c.budget || ''))}" aria-label="${esc(c.name)}的預算"></div>`).join('')}<div class="btns stick"><button class="btn pri" data-a="bbsave">儲存</button></div>`;
  },
  brecur() { return `${fHead('固定收支')}<p class="hint">點一筆可編輯</p>${B().recur.map(r => { const c = bcat(r.cat); return `<div class="rec"><button data-a="bredit" data-k="${esc(r.id)}">${ico(c.icon)}<span>${esc(r.note || c.name)} <b class="${r.type}">${money(r.amt)}</b><small>${esc(c.name)}，${recurText(r)}</small></span></button><button role="switch" aria-checked="${r.on}" data-a="bron" data-k="${esc(r.id)}" aria-label="啟用 ${esc(r.note || c.name)}"><i class="sw"></i></button></div>`; }).join('')}<button class="btn" data-a="bredit" data-k="">${ico('plus')}新增固定收支</button>`; },
  bredit(o) {
    const days = o.freq === 'week' ? [1, 2, 3, 4, 5, 6, 0].map(d => [d, '日一二三四五六'[d]]) : [...Array(31)].map((_, i) => [i + 1, i + 1]);
    return `${fHead(o.id ? '編輯固定收支' : '新增固定收支')}${segm([['out', '支出'], ['in', '收入']], o.type, 'bkind', 'duo wide')}<div style="margin-top:8px">${catPick(o)}</div>
      <div class="dates"><label class="field">名稱<input data-f="note" maxlength="60" value="${esc(o.note)}" autocomplete="off"></label><label class="field">金額<input data-f="amt" type="number" inputmode="decimal" min="0" value="${esc(o.amt)}"></label></div>
      <p class="sub">頻率</p>${segm([['week', '每週'], ['month', '每月'], ['year', '每年']], o.freq, 'brfreq', 'wide2')}
      ${o.freq === 'year' ? `<div class="chips wrap" style="margin-top:8px">${[...Array(12)].map((_, i) => `<button class="chip" data-a="brmon" data-k="${i + 1}" aria-pressed="${o.mon === i + 1}">${i + 1}月</button>`).join('')}</div>` : ''}
      <div class="dpick">${days.map(([d, n]) => `<button data-a="brday" data-k="${d}" aria-pressed="${o.days.includes(d)}">${n}</button>`).join('')}</div><p class="sub">${o.freq === 'year' ? '' : '可以選好幾天。'}${o.freq === 'week' ? '' : '當月沒有那一天時，記在月底。'}</p>
      <label class="field">次數（留空就是無限次）<input data-f="times" type="number" inputmode="numeric" min="0" max="999" value="${esc(o.times || '')}"></label>
      <div class="btns ${o.id ? 'two' : ''}">${o.id ? '<button class="btn warn" data-a="brdel">刪除</button>' : ''}<button class="btn pri" data-a="brsave">確認</button></div>`;
  },
  brange(o) { return `${pHead('自訂期間')}<div class="dates"><label class="field">開始日期<input data-f="from" type="date" value="${esc(o.from)}"></label><label class="field">結束日期<input data-f="to" type="date" value="${esc(o.to)}"></label></div><div class="btns"><button class="btn pri" data-a="brgsave">套用</button></div>`; },
  bset() {
    const s = B().set;
    return `${fHead('功能設定')}${switchRow('smart', '開啟智能排序', s.smart)}${switchRow('memo', '開啟智能備註', s.memo, '記帳時列出這個項目最近用過的備註')}${switchRow('quick', '點細項直接記下', s.quick, '有金額的細項點一下就完成記帳，不用按 OK')}${switchRow('budget', '首頁顯示預算畫面', s.budget, '顯示在記帳頁的收支面板底部')}${switchRow('cal', '首頁起始畫面用月曆', s.cal)}${switchRow('hide', '隱藏結餘', s.hide)}
      <button class="toggle" data-a="bcsv"><span>匯出 CSV 檔案<small>可用 Excel 或 Google 試算表開啟</small></span>${ico('right')}</button>`;
  },
  bsearch(o) {
    const q = (o.q || '').trim().toLowerCase(), l = q ? B().tx.filter(x => [x.note, bcat(x.cat).name, String(x.amt)].some(t => t.toLowerCase().includes(q))) : [], s = netOf(l);
    return `${fHead('搜尋')}<input class="bi" data-f="q" id="b-q" type="search" enterkeyhint="search" placeholder="備註、項目或金額" value="${esc(o.q)}" aria-label="搜尋帳目"><div id="b-res">${!q ? '' : l.length ? `<div class="msum"><span>共 <b>${l.length}</b> 筆</span><span>支出 <b class="out">${money(s.out)}</b></span><span>收入 <b class="in">${money(s.in)}</b></span></div>${listHtml(l)}` : '<p class="empty none">找不到符合的紀錄</p>'}</div>`;
  }
};
document.addEventListener('input', e => {
  const o = O(); if (e.target.id === 'b-q') { o.q = e.target.value; const t = document.createElement('div'); t.innerHTML = BookSheets.bsearch(o); $('#b-res').innerHTML = t.querySelector('#b-res').innerHTML; }
});
document.addEventListener('change', e => { if (e.target.id === 'b-day' && isDay(e.target.value)) { keepFields(); O().day = e.target.value; drawSheet(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'b-note') e.target.blur(); });
// 重畫面板前先把輸入框的內容收回來，避免打到一半的字不見
function keepFields() { if (ui.sheet) document.querySelectorAll('#sheet [data-f]').forEach(i => { ui.sheet[i.dataset.f] = i.value; }); }
const keepItems = o => { o.items.forEach((it, n) => { it.name = o['iname' + n] ?? it.name; it.amt = o['iamt' + n] ?? it.amt; }); for (const k in o) if (/^i(name|amt)\d/.test(k)) delete o[k]; };
const newEntry = day => ({ k: 'entry', id: '', type: 'out', cat: sortedCats('out')[0].id, exp: '', note: '', cur: '', day: day || today() });
// 點細項或最近的備註：有金額就帶入；沒有金額時，只清掉上一個細項帶入的數字
function fillAmt(o, v) { if (v) { o.exp = String(v); o.filled = true; o.cur = ''; o.was = 0; } else if (o.filled) { o.exp = ''; o.filled = false; } }
const editCat = id => { const c = JSON.parse(JSON.stringify(bcat(id))); c.items.forEach(i => { i.was = i.amt; }); pushSheet({ ...c, k: 'bcat' }); };
const refresh = () => { render(); if (ui.sheet) drawSheet(); };
function dropCat(id, to) { for (const l of [B().tx, B().recur]) for (const x of l) if (x.cat === id) x.cat = to; B().cats = B().cats.filter(c => c.id !== id); }

const BookActions = {
  back() { backSheet(); },
  bmenu() { pushSheet({ k: 'bmenu' }); }, bpick() { openSheet({ k: 'month', y: +bookMonth().slice(0, 4), book: true }); },
  bmonth(d) { ui.bm = addMonth(bookMonth(), +d.n); ui.bd = null; ui.more = false; render(); }, ballon() { ui.ball = true; ui.bcal = false; closeSheet(); render(); },
  btoday() { ui.bm = null; ui.bd = today(); render(); }, bview(d) { ui.bcal = d.k === 'cal'; render(); }, bday(d) { ui.bd = d.k; render(); }, bmore() { ui.more = true; refresh(); },
  bhide() { B().set.hide = !B().set.hide; save(); render(); }, bopt(d) { B().set[d.k] = !B().set[d.k]; if (d.k === 'cal') ui.bcal = null; save(); refresh(); },
  badd() { openSheet(newEntry((ui.bcal ?? B().set.cal) && ui.bd ? ui.bd : '')); },
  btx(d) { const x = B().tx.find(t => t.id === d.id); if (x) pushSheet({ k: 'entry', id: x.id, type: x.type, cat: x.cat, note: x.note, day: x.day, cur: x.fx ? x.fx.c : '', exp: String(x.fx ? x.fx.a : x.amt), was: x.fx ? x.amt / x.fx.a : 0 }); },
  bkind(d) { const o = O(); if (o.type === d.k) return; o.type = d.k; o.cat = sortedCats(d.k)[0].id; drawSheet(); },
  bcat(d) { O().cat = d.k; drawSheet(); },
  btag(d) { const o = O(), t = suggest(o.cat)[+d.n]; o.note = t.note; fillAmt(o, t.amt); drawSheet(); },
  bsub(d) { const o = O(), t = bcat(o.cat).items[+d.n]; o.note = t.name; fillAmt(o, t.amt); if (t.amt && B().set.quick && !o.id) return BookActions.bsave(); drawSheet(); },
  bsnew() { const o = O(), v = calcExp(o.exp), n = (o.note || '').trim(); pushSheet({ k: 'bsub', cat: o.cat, name: bcat(o.cat).items.some(i => i.name === n) ? '' : n.slice(0, 30), amt: !o.cur && amtOk(v) ? v : '' }); $('#s-name').focus(); },
  bssave() { const o = O(), n = o.name.trim(), v = +o.amt, c = bcat(o.cat); if (!n) return toast('請輸入細項名稱'); if (c.items.some(i => i.name === n)) return toast('這個細項已經有了'); if (o.amt !== '' && v !== 0 && !amtOk(v)) return toast('請輸入正確的金額'); c.items.push({ name: n, amt: amtOk(v) ? r2(v) : 0, auto: !amtOk(v) }); save(); backSheet(); const e = O(); e.note = n; if (amtOk(v)) fillAmt(e, r2(v)); drawSheet(); },
  bsedit() { editCat(O().cat); },
  bdate(d) { const o = O(); o.day = addDay(o.day, +d.n); drawSheet(); },
  bkey(d) { if (d.k === 'OK') return BookActions.bsave(); const o = O(); o.exp = pressKey(o.filled && /[\d.]/.test(d.k) ? '' : o.exp, d.k); o.filled = false; drawSheet(); },
  bfx() { const o = O(); pushSheet({ k: 'bfx', cur: o.cur, rate: o.cur ? B().fx[o.cur] || '' : '' }); }, bfxset(d) { const o = O(); o.cur = d.k; o.rate = d.k ? B().fx[d.k] || '' : ''; drawSheet(); },
  bfxok() { const o = O(); if (o.cur) { if (!amtOk(+o.rate)) return toast('請輸入匯率'); B().fx[o.cur] = +o.rate; save(); } backSheet(); O().cur = o.cur; O().was = 0; drawSheet(); },
  bsave() {
    const o = O(), v = calcExp(o.exp), amt = r2(o.cur ? v * (o.was || B().fx[o.cur]) : v); if (!amtOk(amt)) return toast('請輸入金額');
    const old = B().tx.find(t => t.id === o.id), x = { id: o.id || uid(), type: o.type, cat: o.cat, amt, note: (o.note || '').trim(), day: o.day, t: old ? old.t : Date.now(), ...(old && old.auto ? { auto: true } : {}), ...(o.cur ? { fx: { c: o.cur, a: v } } : {}) };
    if (old) B().tx[B().tx.indexOf(old)] = x; else { B().tx.push(x); ui.bm = x.day.slice(0, 7); ui.bd = x.day; }
    keepPrice(x.cat, x.note);
    save(); buzz(20); backSheet(); render(); toast(`${old ? '已修改' : '已記下'} ${x.note || bcat(x.cat).name} ${money(amt)}`, 0, old ? null : () => { B().tx = B().tx.filter(t => t.id !== x.id); keepPrice(x.cat, x.note); save(); refresh(); });
  },
  bdel(d) { const x = B().tx.find(t => t.id === d.id); if (!x) return; pushSheet({ k: 'confirm', title: '刪除', text: `請問您確定要刪除此筆紀錄？<br>${esc(x.note || bcat(x.cat).name)} ${money(x.amt)}`, yes: '確認', danger: true, fn() { B().tx = B().tx.filter(t => t.id !== x.id); save(); if (O() && O().k === 'entry') backSheet(); refresh(); toast('已刪除', 0, () => { B().tx.push(x); save(); refresh(); }); } }); },
  // 報表
  breport(d) { pushSheet(reportNew({ p: ui.ball ? 'year' : 'month', type: d.k || 'out' })); }, rtype(d) { const o = O(); o.type = d.k; drawSheet(); },
  rper(d) { const o = O(); o.p = d.k; drawSheet(); }, rnav(d) { const o = O(), now = today().slice(0, 7), m = addMonth(o.m, +d.n * (o.p === 'year' ? 12 : 1)); o.m = m > now ? now : m; drawSheet(); },
  rchart() { const o = O(); o.chart = o.chart === 'pie' ? 'bar' : 'pie'; drawSheet(); }, rsort() { O().asc = !O().asc; drawSheet(); },
  rcat(d) { const r = bookRange(O()); pushSheet({ k: 'clist', cat: d.k, from: r.from, to: r.to, title: bcat(d.k).name }); },
  rday(d) { const mon = d.k.length === 7; pushSheet({ k: 'clist', from: mon ? d.k + '-01' : d.k, to: mon ? d.k + '-31' : d.k, title: mon ? ymText(d.k) : dayText(d.k) }); },
  brange() { pushSheet({ k: 'brange', from: O().from, to: O().to }); },
  brgsave() { const o = O(); if (!isDay(o.from) || !isDay(o.to)) return toast('請選擇開始與結束日期'); const [from, to] = [o.from, o.to].sort(); if (daysBetween(from, to) > 3660) return toast('期間最長 10 年'); backSheet(); Object.assign(O(), { from, to }); drawSheet(); },
  // 項目
  bcats() { pushSheet({ k: 'bcats', type: 'out', edit: false }); }, bctype(d) { O().type = d.k; drawSheet(); }, bcmode() { O().edit = !O().edit; drawSheet(); },
  bcgo(d) { if (O().edit) editCat(d.k); else pushSheet({ k: 'clist', cat: d.k, from: '0000', to: '9999', title: bcat(d.k).name }); },
  bcnew() { pushSheet({ k: 'bcat', id: '', type: O().type, name: '', icon: 'grid', budget: 0, items: [] }); },
  bicon(d) { keepItems(O()); O().icon = d.k; drawSheet(); }, biadd() { const o = O(); keepItems(o); o.items.push({ name: '', amt: '', auto: true }); drawSheet(); $(`[data-f=iname${o.items.length - 1}]`).focus(); }, bidel(d) { const o = O(); keepItems(o); o.items.splice(+d.n, 1); drawSheet(); },
  bcsave() {
    const o = O(); keepItems(o); const name = o.name.trim(); if (!name) return toast('請輸入項目名稱');
    const seen = new Set(), items = o.items.map(i => ({ name: String(i.name).trim(), amt: amtOk(+i.amt) ? r2(+i.amt) : 0, auto: !amtOk(+i.amt) || (!!i.auto && +i.amt === i.was) })).filter(i => i.name && !seen.has(i.name) && seen.add(i.name));
    const c = { id: o.id || 'k' + uid(), type: o.type, name, icon: o.icon, budget: amtOk(+o.budget) ? r2(+o.budget) : 0, items }, l = B().cats, i = l.findIndex(x => x.id === c.id);
    if (i >= 0) l[i] = c; else { const at = l.findIndex(x => x.id === o.type + '-other'); l.splice(at < 0 ? l.length : at + 1, 0, c); }
    save(); render(); backSheet(); toast('已儲存：' + name);
  },
  bcdel(d) { const c = bcat(d.k), n = B().tx.filter(x => x.cat === c.id).length; pushSheet({ k: 'confirm', title: `刪除「${esc(c.name)}」？`, text: n ? `已記的 ${n} 筆帳目會保留，改歸到「其他」。` : '這個項目還沒有帳目。', yes: '確認', danger: true, fn() { dropCat(c.id, c.type + '-other'); save(); refresh(); } }); },
  // 預算、固定收支、搜尋、設定
  bbudget() { pushSheet({ k: 'bbudget', v: B().budget || '' }); },
  bbsave() { const o = O(), ok = v => v === '' || v === undefined || +v === 0 || amtOk(+v), cs = B().cats.filter(c => c.type === 'out'); if (!ok(o.v) || cs.some((_, i) => !ok(o['cb' + i]))) return toast('請輸入正確的金額'); const val = v => amtOk(+v) ? r2(+v) : 0; B().budget = val(o.v); cs.forEach((c, i) => { c.budget = val(o['cb' + i]); }); save(); backSheet(); render(); toast('已儲存預算'); },
  brecur() { pushSheet({ k: 'brecur' }); },
  bredit(d) { const r = B().recur.find(x => x.id === d.k); pushSheet(r ? { ...JSON.parse(JSON.stringify(r)), k: 'bredit' } : { k: 'bredit', id: '', type: 'out', cat: sortedCats('out')[0].id, note: '', amt: '', freq: 'month', days: [+today().slice(8)], mon: +today().slice(5, 7), times: '' }); },
  brfreq(d) { const o = O(); if (o.freq === d.k) return; o.freq = d.k; o.days = d.k === 'week' ? [toDate(today()).getDay()] : [+today().slice(8)]; drawSheet(); }, brmon(d) { O().mon = +d.k; drawSheet(); },
  brday(d) { const o = O(), n = +d.k; o.days = o.freq === 'year' ? [n] : o.days.includes(n) ? (o.days.length > 1 ? o.days.filter(x => x !== n) : o.days) : [...o.days, n].sort((a, b) => a - b); drawSheet(); },
  brsave() {
    const o = O(), times = o.times === '' || o.times === undefined ? 0 : +o.times; if (!amtOk(+o.amt)) return toast('請輸入金額'); if (!Number.isInteger(times) || times < 0 || times > 999) return toast('次數請輸入 0 到 999');
    const old = B().recur.find(x => x.id === o.id), r = { id: o.id || uid(), type: o.type, cat: o.cat, amt: r2(+o.amt), note: (o.note || '').trim(), freq: o.freq, days: o.days, mon: o.mon, times, done: old ? old.done : 0, on: old ? old.on : true };
    const same = old && old.freq === r.freq && old.mon === r.mon && String(old.days) === String(r.days); r.next = same ? old.next : nextDue(r, old ? addDay(today(), 1) : today()); if (times && r.done >= times) r.on = false;
    if (old) B().recur[B().recur.indexOf(old)] = r; else B().recur.push(r); const n = runRecur(); save(); render(); backSheet(); toast(n ? '已儲存，今天這筆已經記入' : '已儲存');
  },
  bron(d) { const r = B().recur.find(x => x.id === d.k); r.on = !r.on; if (r.on) { if (r.times && r.done >= r.times) r.done = 0; if (r.next <= today()) r.next = nextDue(r, addDay(today(), 1)); } save(); refresh(); },
  brdel() { const id = O().id; pushSheet({ k: 'confirm', title: '刪除這筆固定收支？', text: '之後不再自動記入，已記的帳目會保留。', yes: '確認', danger: true, fn() { B().recur = B().recur.filter(x => x.id !== id); save(); backSheet(); render(); } }); },
  bsearch() { pushSheet({ k: 'bsearch', q: '' }); $('#b-q').focus(); }, bset() { pushSheet({ k: 'bset' }); },
  bcsv() {
    if (!B().tx.length) return toast('還沒有帳目可以匯出');
    // 開頭是 = + - @ 的文字會被試算表當成公式，前面加單引號
    const q = v => { let s = String(v); if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = [['日期', '類型', '項目', '金額', '備註', '外幣'], ...[...B().tx].sort(byTime).reverse().map(x => [x.day, x.type === 'in' ? '收入' : '支出', bcat(x.cat).name, x.amt, x.note, x.fx ? `${x.fx.c} ${x.fx.a}` : ''])];
    shareFile(`記帳-${today()}.csv`, '\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv', '已下載 CSV');
  }
};

/* ───── 手勢：左滑刪除、長壓移動項目 ───── */
let sw = null, drag = null;
document.addEventListener('pointerdown', e => {
  const row = e.target.closest('.swipe'); document.querySelectorAll('.swipe.open').forEach(r => { if (r !== row) r.classList.remove('open'); });
  sw = row ? { row, x: e.clientX, y: e.clientY, open: row.classList.contains('open'), dx: 0 } : null;
  const tile = e.target.closest('#sheet [data-c], #sheet [data-s]'); clearTimeout(drag && drag.t); drag = null;
  if (tile && !e.target.closest('.minus')) { const d = drag = { tile, x: e.clientX, y: e.clientY, on: false }; d.t = setTimeout(() => liftTile(d), 400); }
});
document.addEventListener('pointermove', e => {
  if (sw) { sw.dx = e.clientX - sw.x; if (Math.abs(sw.dx) > 8 && Math.abs(sw.dx) > Math.abs(e.clientY - sw.y)) { sw.moved = true; sw.row.firstElementChild.style.transform = `translateX(${clamp((sw.open ? -72 : 0) + sw.dx, -72, 0)}px)`; } }
  if (!drag) return;
  if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) { clearTimeout(drag.t); drag = null; } return; }
  drag.ghost.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`;
  const z = drag.zone, r = z.getBoundingClientRect(); drag.del = !z.classList.contains('no') && e.clientY >= r.top; z.classList.toggle('on', drag.del);
  const s = drag.tile.dataset.s === undefined ? '[data-c]' : '[data-s]', over = !drag.del && drag.move && document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest && x.closest(s)).find(x => x && x !== drag.tile && !drag.ghost.contains(x) && x.parentNode === drag.tile.parentNode);
  if (over) { const l = [...over.parentNode.children]; over[l.indexOf(over) > l.indexOf(drag.tile) ? 'after' : 'before'](drag.tile); drag.moved = true; }
});
let mute = false;
// 長按項目或細項：浮起來跟著手指走，畫面底下出現刪除區，拖過去放開就刪掉；拖到別格上則是換位置
function liftTile(d) {
  const r = d.tile.getBoundingClientRect(), sub = d.tile.dataset.s !== undefined, keep = !sub && d.tile.dataset.c.endsWith('-other');
  d.on = true; d.move = sub || O().k === 'bcats' && O().edit || !B().set.smart; buzz(20);
  d.ghost = d.tile.cloneNode(true); d.ghost.className = 'ghost ' + (sub ? 'g-sub' : ''); d.ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; d.tile.classList.add('lift');
  d.zone = document.createElement('div'); d.zone.className = 'zone' + (keep ? ' no' : ''); d.zone.innerHTML = keep ? '「其他」不能刪除' : ico('trash') + `拖到這裡刪除${sub ? '細項' : '項目'}`; document.body.append(d.zone, d.ghost);
}
function dropTile(d, cancel) {
  const o = O(), sub = d.tile.dataset.s !== undefined; if (cancel || !o) return ui.sheet && drawSheet();
  if (d.del) {
    const was = JSON.stringify([B().cats, B().tx, B().recur]), c = bcat(sub ? o.cat : d.tile.dataset.c), n = B().tx.filter(x => x.cat === c.id).length, name = sub ? c.items[+d.tile.dataset.s].name : c.name;
    if (sub) c.items.splice(+d.tile.dataset.s, 1); else { dropCat(c.id, c.type + '-other'); if (o.cat === c.id) o.cat = c.type + '-other'; }
    save(); refresh(); return toast(`已刪除${sub ? '細項' : '項目'}「${name}」` + (!sub && n ? `，${n} 筆帳目改歸「其他」` : ''), 0, () => { [B().cats, B().tx, B().recur] = JSON.parse(was); save(); refresh(); });
  }
  if (!d.moved) return;
  const l = [...d.tile.parentNode.children];
  if (sub) { const c = bcat(o.cat), m = l.filter(x => x.dataset.s !== undefined).map(x => c.items[+x.dataset.s]); c.items = m; }
  else { const ids = l.filter(x => x.dataset.c).map(x => x.dataset.c), m = ids.map(id => B().cats.find(c => c.id === id)); let i = 0; B().cats = B().cats.map(c => ids.includes(c.id) ? m[i++] : c); }
  save(); refresh();
}
function endGesture(e) {
  if (sw && sw.moved) { sw.row.firstElementChild.style.transform = ''; sw.row.classList.toggle('open', (sw.open ? -72 : 0) + sw.dx < -36); mute = true; setTimeout(() => { mute = false; }, 60); }
  sw = null;
  if (drag) { clearTimeout(drag.t); if (drag.on) { mute = true; setTimeout(() => { mute = false; }, 60); drag.tile.classList.remove('lift'); drag.ghost.remove(); drag.zone.remove(); const d = drag; drag = null; dropTile(d, e && e.type === 'pointercancel'); } drag = null; }
}
document.addEventListener('pointerup', endGesture); document.addEventListener('pointercancel', endGesture);
document.addEventListener('touchmove', e => { if (drag && drag.on) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#sheet [data-c], #sheet [data-s]')) e.preventDefault(); });
document.addEventListener('click', e => { if (mute) { e.stopPropagation(); e.preventDefault(); } }, true);
