'use strict';
const KEY = 'promotionPlan.v1';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.hex}</svg>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad = n => String(n).padStart(2, '0');

/* ───── 日期（凌晨 4 點換日） ───── */
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayOf = t => { const d = new Date(t); d.setHours(d.getHours() - DAY_START); return ymd(d); };
const today = () => dayOf(Date.now());
const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDay = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return ymd(d); };

/* ───── 存檔 ───── */
const fresh = () => ({
  v: 1, logs: [], custom: [], favs: [...DEFAULT_FAVS], hidden: [], water: { days: {} }, goal: WATER_GOAL, body: { ex: 0, hot: false, h: 0, by: 0, sex: '', life: 1.2 }, weight: {}, food: {}, cup: 500,
  active: null, last: {}, onboarded: false, tipOff: false, set: { sound: true, vibrate: true, grace: 0 },
  trend: { mode: 'days', days: 7, from: '', to: '', unit: 'count' }, book: freshBook(), wt: { k: 'focus', unit: 'day' }
});
const TILES = [['focus', '專注', 'lock'], ['weight', '體重', 'scale'], ['kcal', '熱量赤字', 'food'], ['move', '運動', 'run'], ['water', '喝水', 'drop'], ['acts', '活動傾向', 'target']];
const num = (v, d = 0) => Number.isFinite(+v) && v !== null ? +v : d;
const isDay = v => /^\d{4}-\d\d-\d\d$/.test(v) && ymd(toDate(v)) === v;
const okCm = v => typeof v === 'number' && v >= 100 && v <= 250, okYear = v => Number.isInteger(v) && v >= 1900 && v <= new Date().getFullYear() - 10, okKcal = v => Number.isInteger(v) && v >= 1 && v <= 9999;
const okKg = v => typeof v === 'number' && v >= 20 && v <= 300;
const newCat = c => OLD_CAT[c] || c;
const newAct = (id, name = '') => id === 'bed12' ? 'bed1' : id === 'sleep7' ? 'sleep6' : id === 'study' ? OLD_TOPIC[name.split('：')[1]] || 'homework' : id;

// 讀檔與匯入都經過這裡，欄位缺漏或型別不對時補成安全的值
function normalise(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.logs)) return null;
  const f = fresh(), strs = a => Array.isArray(a) ? a.filter(x => typeof x === 'string') : [];
  const s = Object.assign(f, {
    logs: o.logs.filter(l => l && isDay(l.day) && Number.isFinite(l.exp) && Number.isFinite(l.t)).map(l => ({
      id: String(l.id || uid()), t: l.t, day: l.day, act: newAct(String(l.act || ''), String(l.name || '')), cat: CATS[newCat(l.cat)] ? newCat(l.cat) : null, name: String(l.name || ''),
      min: num(l.min), base: num(l.base), fb: num(l.fb), sb: num(l.sb), exp: Math.max(0, Math.round(l.exp)), focus: !!l.focus, ...(l.bonus ? { bonus: String(l.bonus) } : {}), ...(l.late ? { late: true } : {})
    })),
    custom: (Array.isArray(o.custom) ? o.custom : []).filter(a => a && a.id && a.name && CATS[newCat(a.cat)]).map(a => ({
      id: String(a.id), cat: newCat(a.cat), type: a.type === 'check' ? 'check' : 'timer', name: String(a.name).slice(0, 20), diff: clamp(Math.round(num(a.diff, 2)), 1, 5), min: clamp(Math.round(num(a.min, 30)), MIN_MINUTES, 180), icon: 'hex', note: '', own: true
    })),
    cup: [100, 250, 500].includes(o.cup) ? o.cup : 500, onboarded: !!o.onboarded, tipOff: !!o.tipOff
  });
  const known = l => [...new Set(strs(l).map(id => newAct(id)))].filter(id => [...ACTS, ...s.custom].some(a => a.id === id));
  if (Array.isArray(o.favs)) s.favs = known(o.favs.map(id => id === 'ball' ? 'badminton' : id));
  s.hidden = known(o.hidden);
  if (o.water && o.water.days && typeof o.water.days === 'object') { for (const d in o.water.days) if (isDay(d) && num(o.water.days[d]) > 0) s.water.days[d] = clamp(Math.round(num(o.water.days[d])), 0, 20000); }
  else {                                            // 舊版每 1000 ml 記一筆：拆成兩筆 500 ml，經驗值總和不變
    s.logs = s.logs.flatMap(l => {
      if (l.act !== 'water') return [l];
      s.water.days[l.day] = (s.water.days[l.day] || 0) + 1000;
      const half = up => { const h = { ...l, name: '喝水' }; for (const k of ['base', 'sb', 'exp']) h[k] = up ? Math.ceil(l[k] / 2) : Math.floor(l[k] / 2); return h; };
      return [half(true), { ...half(false), id: l.id + 'b' }];
    });
    if (o.water && isDay(o.water.day)) s.water.days[o.water.day] = clamp(num(o.water.ml), 0, 20000);
    s.cup = 500; if (s.favs.includes('water') || !o.favs) s.favs = [...new Set([...s.favs, 'weight'])];
  }
  s.goal = clamp(Math.round(num(o.goal, WATER_GOAL) / WATER_UNIT) * WATER_UNIT, 500, 6000);
  if (o.body && typeof o.body === 'object') s.body = { ex: clamp(Math.round(num(o.body.ex)), 0, 300), hot: !!o.body.hot, h: okCm(o.body.h) ? o.body.h : 0, by: okYear(o.body.by) ? o.body.by : 0, sex: ['m', 'f'].includes(o.body.sex) ? o.body.sex : '', life: LIFE.some(l => l[0] === o.body.life) ? o.body.life : 1.2 };
  if (o.food && typeof o.food === 'object') { for (const d in o.food) if (isDay(d) && Array.isArray(o.food[d])) { const l = o.food[d].filter(x => x && okKcal(x.k)).map(x => ({ id: String(x.id || uid()), ...(x.n ? { n: String(x.n).slice(0, 30) } : {}), m: MEALS.some(y => y[0] === x.m) ? x.m : '', k: x.k, t: num(x.t) })); if (l.length) s.food[d] = l; } }
  else if (Array.isArray(o.favs)) s.favs = [...new Set([...s.favs, 'food'])];                    // 舊資料第一次開啟時，把飲食熱量放進常用
  if (o.weight && typeof o.weight === 'object') for (const d in o.weight) if (isDay(d) && okKg(o.weight[d])) s.weight[d] = o.weight[d];
  if (o.last && typeof o.last === 'object') for (const k in o.last) { const l = o.last[k]; if (l && typeof l === 'object') s.last[k] = { min: clamp(Math.round(num(l.min, 30)), MIN_MINUTES, 180), focus: !!l.focus }; }
  if (o.set) s.set = { sound: o.set.sound !== false, vibrate: o.set.vibrate !== false, grace: [0, 5, 15].includes(o.set.grace) ? o.set.grace : 0 };
  s.book = normBook(o.book);
  const w = o.wt; if (w && typeof w === 'object') s.wt = { k: TILES.some(x => x[0] === w.k) ? w.k : 'focus', unit: w.unit === 'week' ? 'week' : 'day' };
  const a = o.active;
  if (a && a.act && Number.isFinite(a.start) && Number.isFinite(a.acc) && (a.min > 0 || a.open > 0)) s.active = { ...a, act: newAct(String(a.act), '：' + (a.topic || '')) };
  const t = o.trend;
  if (t && typeof t === 'object') s.trend = { mode: t.mode === 'all' ? 'all' : t.mode === 'range' && isDay(t.from) && isDay(t.to) && t.from <= t.to ? 'range' : 'days', days: clamp(Math.round(num(t.days, 7)), 1, 365), from: isDay(t.from) ? t.from : '', to: isDay(t.to) ? t.to : '', unit: t.unit === 'min' ? 'min' : 'count' };
  return s;
}
// 讀不出來時先把原始內容另存一份，避免被空白資料蓋掉
function load() {
  let raw = null, s = null; try { raw = localStorage.getItem(KEY); s = raw && normalise(JSON.parse(raw)); } catch (e) { }
  if (raw && !s) try { localStorage.setItem(KEY + '.bad', raw); } catch (e) { }
  return s || fresh();
}
let S = load(), saveFailed = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveFailed = false; }
  catch (e) { if (!saveFailed) toast('無法存檔，請確認瀏覽器不是無痕模式'); saveFailed = true; }
}

/* ───── 推算數值：全部由紀錄算出，刪紀錄就會自動回復 ───── */
const acts = () => [...ACTS, ...S.custom];
const actOf = id => acts().find(a => a.id === id);
const sumBy = (l, f) => l.reduce((s, x) => s + f(x), 0);
const total = () => sumBy(S.logs, l => l.exp);
function levelOf(exp, f = need) { let lv = 1; while (exp >= f(lv)) exp -= f(lv++); return { lv, cur: exp, max: f(lv) }; }
const real = () => S.logs.filter(l => !l.bonus);

function streak() {
  const days = new Set(real().filter(l => !l.late).map(l => l.day)), now = today(), frozen = new Set();
  let s = 0, best = 0, tokens = 0, back = 0, gap = 0;
  if (days.size) for (let d = [...days].sort()[0]; d <= now; d = addDay(d, 1)) {
    if (days.has(d)) { if (gap >= 3) back++; gap = 0; s++; best = Math.max(best, s); if (s % 7 === 0) tokens = Math.min(2, tokens + 1); }
    else if (d !== now) { gap++; if (s && tokens) { tokens--; frozen.add(d); } else s = 0; }
  }
  return { s, best, tokens, back, frozen, active: days.has(now) };
}
const streakPct = () => { const k = streak(), n = k.s + (k.active ? 0 : 1); return clamp((n - 1) * STREAK_STEP, 0, STREAK_MAX); };
const todayLogs = () => { const d = today(); return S.logs.filter(l => l.day === d); };
const doneToday = id => todayLogs().filter(l => l.act === id && !l.bonus);
const waterMl = (d = today()) => S.water.days[d] || 0;
const lastKg = (before = '9999') => { const d = Object.keys(S.weight).filter(k => k < before).sort().pop(); return d ? S.weight[d] : null; };
const kgText = v => v.toFixed(1);

function gainOf(a, min, focus) {
  const base = a.type === 'water' ? WATER_EXP : a.type === 'timer' ? Math.round(RATE[a.diff] * min) : checkExp(a);
  const fb = focus ? Math.round(base * FOCUS_BONUS / 100) : 0, sb = Math.round(base * streakPct() / 100);
  return { base, fb, sb, exp: base + fb + sb };
}

/* ───── 給經驗值 ───── */
function commit(change) {
  const before = levelOf(total()).lv;
  change();
  const after = levelOf(total()).lv;
  save(); render();
  return { before, after };
}
const newLog = (a, min = 0, focus = false) => ({ id: uid(), t: Date.now(), day: today(), act: a.id, cat: a.cat, name: a.name, min, ...gainOf(a, min, focus), focus: !!focus });
function award(a, o = {}) {
  const log = newLog(a, o.min, o.focus);
  return { log, ...commit(() => S.logs.push(log)) };
}
function removeLog(id) {
  const l = S.logs.find(x => x.id === id); if (!l) return;
  commit(() => { S.logs = S.logs.filter(x => x.id !== id); if (l.act === 'water') S.water.days[l.day] = Math.max(0, waterMl(l.day) - WATER_UNIT); if (l.act === 'weight') delete S.weight[l.day]; });
}
function announce(r, undo) {
  buzz(30);
  toast(r.log.name, r.log.exp, undo);
  if (r.after > r.before) showLevel(r.before, r.after);
}
function quickCheck(id) {
  const a = actOf(id), had = doneToday(id)[0];
  if (!a) return;
  if (had) { removeLog(had.id); toast('已取消：' + a.name); return; }
  const r = award(a); announce(r, () => removeLog(r.log.id));
}
// 讓今天的喝水紀錄筆數和水量一致；目標調低時不會收回已經拿到的
function syncWater() {
  const a = actOf('water'), have = doneToday('water'), cap = Math.max(S.goal / WATER_UNIT, have.length), want = Math.min(cap, Math.floor(waterMl() / WATER_UNIT));
  let got = 0;
  for (let i = have.length; i < want; i++) { const l = newLog(a); S.logs.push(l); got += l.exp; }
  for (const l of have.slice(want)) S.logs = S.logs.filter(x => x !== l);
  return got;
}
function drink(ml) {
  const prev = waterMl(), next = clamp(prev + ml, 0, 20000); if (next === prev) return;
  let got = 0;
  const r = commit(() => { S.water.days[today()] = next; got = syncWater(); });
  if (ui.sheet && ui.sheet.k === 'act') drawSheet();
  buzz(got ? 30 : 15);
  toast(prev < S.goal && next >= S.goal ? `今天已喝 ${next} ml，達到目標` : `今天已喝 ${next} ml`, got, ml > 0 ? () => drink(-ml) : null);
  if (r.after > r.before) showLevel(r.before, r.after);
}
const calcWater = (kg, ex, hot) => { const raw = Math.round(kg * WATER_PER_KG[hot ? 1 : 0] + ex * WATER_PER_MIN); return { raw, goal: clamp(Math.round(raw / WATER_UNIT) * WATER_UNIT, 1000, 6000) }; };
// 只有當天量的體重給經驗值，補記以前的只留數字
function saveWeight(day, kg) {
  const old = S.weight[day], gone = S.logs.filter(l => l.act === 'weight' && l.day === day), first = day === today() && !doneToday('weight').length, log = first ? newLog(actOf('weight')) : null;
  const r = commit(() => { if (kg === null) { delete S.weight[day]; S.logs = S.logs.filter(l => !(l.act === 'weight' && l.day === day)); } else { S.weight[day] = kg; if (log) S.logs.push(log); } });
  const back = () => { commit(() => { if (old === undefined) delete S.weight[day]; else S.weight[day] = old; S.logs = [...S.logs.filter(l => !(l.act === 'weight' && l.day === day)), ...gone]; }); if (ui.sheet) drawSheet(); };
  if (kg === null) return toast('已刪除體重紀錄', 0, back);
  buzz(30); toast(`已記錄 ${kgText(kg)} kg`, log && log.exp, back);
  if (r.after > r.before) showLevel(r.before, r.after);
}

/* ───── 計時 ───── */
const T = () => S.active;
const elapsed = (a = T()) => a ? a.acc + (a.run ? Math.max(0, Date.now() - a.start) : 0) : 0;
const counts = a => a.type === 'timer' && a.cat === 'move';  // 運動沒有目標時間，從 0 往上計
const capOf = a => a.cap || MOVE_CAP;
const capMs = a => a.open ? a.open * 60000 : a.min * 60000 * (a.focus ? 1 : 2);   // 一般計時最多累計到目標的兩倍，避免忘記按結束
const goalMs = a => a.open ? capMs(a) : a.min * 60000;
const doneMin = a => Math.floor(Math.min(elapsed(a), capMs(a)) / 60000 + .001), leastMin = a => a.open ? 1 : MIN_MINUTES;
let wake = null, tickId = 0, audio = null;
async function holdScreen(on) {
  try {
    if (!on) { if (wake) await wake.release(); wake = null; return; }
    if (!('wakeLock' in navigator)) { ui.noWake = true; return; }
    if (!wake || wake.released) wake = await navigator.wakeLock.request('screen');
    ui.noWake = false;
    if (!T() || !T().focus || !T().run) { await wake.release(); wake = null; }
  } catch (e) { ui.noWake = true; }
  if (on && ui.timer) tick();
}
function buzz(p) { if (S.set.vibrate && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }
function primeAudio() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { } }
function chime() {
  if (!S.set.sound || !audio) return;
  try {
    [523, 784, 1047].forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .17;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .7);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .75);
    });
  } catch (e) { }
}
const focusOf = a => !counts(a) && !!(a.lock || (S.last[a.id] ? S.last[a.id].focus : a.cat === 'study'));
function startTimer(id, min, focus) {
  const a = actOf(id); if (!a) return;
  primeAudio();
  const open = counts(a) ? capOf(a) : 0; if (open) { min = 0; focus = false; } else S.last[id] = { min, focus };
  S.active = { act: id, min, focus, ...(open ? { open } : {}), start: Date.now(), acc: 0, run: true, rung: false, broken: 0, hid: 0 };
  save(); closeSheet(); openTimer();
}
function restartFocus() { const a = T(); primeAudio(); Object.assign(a, { start: Date.now(), acc: 0, run: true, rung: false, broken: 0, hid: 0 }); save(); openTimer(); }
function openTimer() { clearToast(); ui.timer = true; guard(); drawTimer(); render(); if (T().focus && T().run) holdScreen(true); }
function endTimer() { S.active = null; ui.timer = false; save(); holdScreen(false); drawTimer(); render(); }
function pauseTimer() { const a = T(); if (a.run) { a.acc = elapsed(a); a.run = false; } else { a.start = Date.now(); a.run = true; } save(); drawTimer(); render(); }
function breakFocus(at) {
  const a = T(); if (!a || !a.focus || !a.run) return;
  a.broken = clamp((at || Date.now()) - a.start, 1, a.min * 60000); a.acc = 0; a.run = false; a.hid = 0;
  save(); holdScreen(false); ui.timer = true; closeSheet(); drawTimer();
}
function finishTimer() {
  const a = T(); if (!a) return;
  const act = actOf(a.act), min = doneMin(a);
  if (!act || min < leastMin(a)) { endTimer(); toast(`未滿 ${leastMin(a)} 分鐘，沒有獲得經驗值`); return; }
  const again = { ...a };
  endTimer();
  showResult(award(act, { min: a.focus ? a.min : min, focus: a.focus }), again);
}
function tick() {
  const a = T(); if (!a) return;
  if (a.focus && a.run && !document.hidden && elapsed(a) >= a.min * 60000) { chime(); buzz([200, 90, 200, 90, 400]); finishTimer(); return; }
  if (!a.focus && !a.rung && elapsed(a) >= goalMs(a)) { a.rung = true; save(); chime(); buzz([200, 90, 200]); if (ui.timer) drawTimer(); }
  const t = clock(a);
  const bar = $('#activebar b'); if (bar) bar.textContent = t;
  if (!ui.timer) return;
  const el = $('.t-time'); if (el && !a.broken) { el.textContent = t; el.classList.toggle('long', t.length > 5); }
  $('#timer').style.setProperty('--h', Math.min(100, elapsed(a) / (a.open ? 36000 : a.min * 600)) + '%');
  const e = $('#t-exp'), act = e && actOf(a.act); if (act) e.textContent = '+' + gainOf(act, doneMin(a), false).exp;
  const n = $('#t-wake'); if (n) n.hidden = !ui.noWake;
}
const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600); return (h ? h + ':' + pad(Math.floor(s / 60) % 60) : pad(Math.floor(s / 60))) + ':' + pad(s % 60); };
const clock = a => { if (a.open) return hms(Math.min(elapsed(a), capMs(a))); const left = a.min * 60000 - elapsed(a); return left > 0 ? hms(left + 999) : '+' + hms(Math.min(-left, capMs(a) - a.min * 60000)); };

// 專注模式的核心：頁面一離開畫面就記下時間，超過緩衝秒數就歸零
function onHide() { const a = T(); if (!a || !a.focus || !a.run || a.hid) return; a.hid = Date.now(); if (!S.set.grace) breakFocus(a.hid); else save(); }
function onShow() {
  const a = T();
  if (a && a.focus && a.hid) { const at = a.hid; if (Date.now() - at > S.set.grace * 1000) breakFocus(at); else { a.hid = 0; save(); } }
  if (a && a.focus && a.run) holdScreen(true);
  render(); if (ui.timer) drawTimer();
}
document.addEventListener('visibilitychange', () => document.hidden ? onHide() : onShow());
window.addEventListener('pagehide', onHide);

/* ───── 畫面 ───── */
const ui = { tab: 'home', filter: 'fav', sheet: null, timer: false, month: null, day: null, noWake: false };
const NAV = [['home', '行動', 'target'], ['log', '紀錄', 'cal'], ['trend', '趨勢', 'chart'], ['book', '記帳', 'wallet'], ['me', '檔案', 'card']];
const diffBars = d => `<span class="diff" role="img" aria-label="難度 ${d}">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= d ? 'on' : ''}"></i>`).join('')}</span>`;

let shown = null;
function drawGauge() {
  const l = levelOf(total()), g = $('#gauge');
  const html = `<div class="g-lv"><small>LV</small>${l.lv}</div><div class="g-side"><div class="g-exp">${l.cur}<span> / ${l.max} EXP</span></div><div class="g-next">再 ${l.max - l.cur} 升級</div></div>`;
  const paint = () => { $('.g-base').innerHTML = html; $('.g-fill').innerHTML = html; g.setAttribute('aria-valuemax', l.max); g.setAttribute('aria-valuenow', l.cur); g.setAttribute('aria-valuetext', `等級 ${l.lv}，經驗值 ${l.cur} / ${l.max}`); };
  const pct = l.cur / l.max * 100 + '%';
  clearTimeout(drawGauge.t);
  if (shown !== null && l.lv > shown) {             // 升級：先塗滿，再從零開始
    g.style.setProperty('--p', '100%');
    drawGauge.t = setTimeout(() => { g.classList.add('jump'); g.style.setProperty('--p', '0%'); paint(); g.offsetWidth; g.classList.remove('jump'); g.style.setProperty('--p', pct); }, 900);
  } else { paint(); g.style.setProperty('--p', pct); }
  shown = l.lv;
}

function actRow(a) {
  const logs = doneToday(a.id), mins = sumBy(logs, l => l.min), running = T() && T().act === a.id;
  let f, meta, btn, exp, sub, label;
  if (a.type === 'water') {
    const ml = waterMl(); f = ml / S.goal; meta = `${ml} / ${S.goal} ml`; exp = gainOf(a).exp; sub = `每 ${WATER_UNIT} ml`;
    btn = '+' + S.cup; label = `喝水加 ${S.cup} ml`;
  } else if (a.type === 'weight') {
    const kg = S.weight[today()], last = lastKg(today()); f = kg ? 1 : 0; meta = kg ? `${kgText(kg)} kg` : last ? `上次 ${kgText(last)} kg` : ''; exp = logs.length ? logs[0].exp : gainOf(a).exp; sub = '';
    btn = ico(kg ? 'check' : 'pencil'); label = kg ? '修改今天的體重' : '記錄今天的體重';
  } else if (a.type === 'food') {
    const k = eaten(today()); f = k ? 1 : 0; meta = k ? `${nf(k)} 大卡` : ''; exp = logs.length ? logs[0].exp : gainOf(a).exp; sub = '';
    btn = ico('plus'); label = '加入餐點熱量';
  } else if (a.type === 'check') {
    f = logs.length; meta = logs.length ? '已完成' : ''; exp = logs.length ? logs[0].exp : gainOf(a).exp; sub = '';
    btn = ico('check'); label = (logs.length ? '取消' : '完成') + a.name;
  } else if (counts(a)) {
    f = mins ? 1 : 0; exp = mins ? sumBy(logs, l => l.exp) : RATE[a.diff]; meta = running ? '計時中' : mins ? `今天 ${mins} 分` : '每分鐘';
    btn = ico(running ? 'clock' : 'play'); label = running ? '回到計時' : '開始' + a.name;
  } else {
    const min = S.last[a.id] ? S.last[a.id].min : a.min, focus = focusOf(a);
    f = mins / min; meta = mins ? `今天 ${mins} 分` : ''; exp = gainOf(a, min, focus).exp; sub = min + ' 分鐘';
    btn = ico('play'); label = running ? '回到計時' : '開始' + a.name;
  }
  return `<div class="row cell ${f >= 1 ? 'done' : f > 0 ? 'part' : ''}" style="--f:${clamp(f, 0, 1) * 100}%">
    <button class="row-main" data-a="open" data-id="${esc(a.id)}"><span class="row-txt"><span class="row-name">${esc(a.name)}</span><span class="row-meta"><b>+${exp}</b>${meta || sub}</span></span></button>
    <button class="row-act" data-a="quick" data-id="${esc(a.id)}" aria-label="${esc(label)}">${btn}</button></div>`;
}

/* 喝水瓶子：每瓶 500 ml，目標以內畫空瓶，超過目標的再往後加 */
const bottle = f => `<svg class="bt" viewBox="0 0 26 56" aria-hidden="true"><path d="M9 1.500h8v5H9z" fill="${f > 0 ? '#bfe9fb' : '#6b7178'}"/><g clip-path="url(#bt-c)"><path d="M0 8h26v48H0z" fill="#16181a"/><path d="M0 ${55 - 45 * f}h26V56H0z" fill="var(--act)"/></g><path d="M10 8.500h6v4.500l6.500 6.500v35h-19v-35L10 13z" fill="none" stroke="${f > 0 ? '#bfe9fb' : '#6b7178'}" stroke-width="1.800"/></svg>`;
function bottles() {
  const ml = waterMl(), n = Math.max(S.goal / WATER_UNIT, Math.ceil(ml / WATER_UNIT));
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="bt-c"><path d="M10 8.500h6v4.500l6.500 6.500v35h-19v-35L10 13z"/></clipPath></svg><span class="bts ${n > 6 ? 'many' : ''}">${[...Array(n)].map((_, i) => bottle(clamp(ml / WATER_UNIT - i, 0, 1))).join('')}</span>`;
}
const waterLeft = () => { const d = S.goal - waterMl(); return d > 0 ? `還差 ${d} ml` : d ? `達標 +${-d} ml` : '已達標'; };
function waterCard() {
  const ml = waterMl();
  return `<section class="water"><div class="w-top"><h2>喝水</h2><p><b>${ml}</b> ml<span>${waterLeft()}</span></p><button data-a="goal" aria-label="每日目標 ${S.goal} ml，點一下修改">目標 ${S.goal}${ico('right')}</button></div>
    <div class="w-bot"><button class="w-bts" data-a="open" data-id="water" aria-label="今天已喝 ${ml} ml，${waterLeft()}">${bottles()}</button><button class="w-min" data-a="drink" data-n="-${S.cup}" aria-label="減 ${S.cup} ml" ${ml ? '' : 'disabled'}>−</button><button class="w-add" data-a="drink" data-n="${S.cup}">+${S.cup}</button></div></section>`;
}

const mealName = m => (MEALS.find(x => x[0] === m) || [0, '未分類'])[1];
// 沒指定哪一餐時，依現在時間先選好
const mealNow = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < 4 || h >= 21 ? 'n' : h < 10.5 ? 'b' : h < 14 ? 'l' : h < 17 ? 's' : 'd'; };
const mealsOf = d => [...MEALS.map(x => x[0]), ''].map(m => ({ m, l: (S.food[d] || []).filter(x => (x.m || '') === m) })).filter(x => x.l.length).map(x => ({ ...x, k: sumBy(x.l, y => y.k) }));
const defName = v => v < 0 ? '盈餘' : '赤字';
// 缺身體資料或當天體重時，帶使用者去補
const burnName = d => d === today() ? '全天消耗' : '預估消耗', defLabel = (d, v) => (d === today() ? '目前' : '熱量') + defName(v);
const burnAsk = d => bodyOk() ? { a: `data-a="weigh" data-k="${d}"`, t: '記錄早晨體重' } : { a: 'data-a="body"', t: '填寫身體資料' };
// 五餐按鈕：主畫面和紀錄共用；沒有餐別的舊資料多一格
function mealBtns(d) {
  const by = Object.fromEntries(mealsOf(d).map(x => [x.m, x.k])), l = by[''] ? [...MEALS, ['', '未分類']] : MEALS;
  return `<div class="meals" style="--n:${l.length}">${l.map(([m, n]) => `<button data-a="food" data-k="${d}" data-m="${m}" class="${by[m] ? 'on' : ''}" aria-label="${n}，${by[m] ? nf(by[m]) + ' 大卡' : '尚未記錄'}">${n}${by[m] ? `<b>${nf(by[m])}</b>` : ico('plus')}</button>`).join('')}</div>`;
}
function foodCard() {
  const d = today(), e = eaten(d), b = burnOf(d), v = deficit(d, b), ask = burnAsk(d);
  return `<section class="fcard"><div class="w-top"><h2>熱量<small>大卡</small></h2><button data-a="tkcal">赤字趨勢${ico('right')}</button></div>${mealBtns(d)}
    ${e ? `<div class="f-bot"><p>吃進<b>${nf(e)}</b></p>${v === null ? `<button ${ask.a}>${bodyOk() ? '記錄體重看赤字' : '填身體資料看赤字'}${ico('right')}</button>` : `<p>全天消耗<b>${nf(b.total)}</b></p><p>目前${defName(v)}<b>${nf(Math.abs(v))}</b></p>`}</div>` : ''}</section>`;
}

function viewHome() {
  const k = streak(), vis = acts().filter(a => !S.hidden.includes(a.id));
  const gained = sumBy(todayLogs(), l => l.exp), pct = streakPct();
  const [card, fcard] = ['water', 'food'].map(id => S.favs.includes(id) && !S.hidden.includes(id));
  const list = vis.filter(a => ui.filter === 'fav' ? S.favs.includes(a.id) && !(card && a.id === 'water') && !(fcard && a.id === 'food') : a.cat === ui.filter);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<div class="strip"><div>連續<b>${k.s} 天</b></div><div>今天<b>+${gained} EXP</b></div><div>加成<b>+${pct}%</b></div></div>
  ${!standalone && !S.tipOff ? `<div class="tip"><button data-a="install">加入手機主畫面，就能像 App 一樣開啟</button><button data-a="tipoff" aria-label="關閉提示">${ico('close')}</button></div>` : ''}
  ${card ? waterCard() : ''}${fcard ? foodCard() : ''}
  <div class="chips tabs" id="tabs">${[['fav', '常用'], ...Object.entries(CATS).map(([k, c]) => [k, c.name])].map(([k, n]) => `<button class="chip" data-a="filter" data-k="${k}" aria-pressed="${ui.filter === k}">${n}</button>`).join('')}</div>
  ${list.length ? `<div class="acts">${list.map(actRow).join('')}</div>` : `<p class="empty">${ui.filter === 'fav' ? '還沒有常用活動。點開任一活動，按星號就會出現在這裡。' : '這個分類目前沒有活動。'}</p>`}
  <button class="btn" data-a="new">新增自訂活動</button>`;
}

function viewLog() {
  const now = today(), m = ui.month || now.slice(0, 7), sel = ui.day || now, k = streak();
  const byDay = {}; for (const l of S.logs) byDay[l.day] = (byDay[l.day] || 0) + l.exp;
  const first = toDate(m + '-01'), lead = (first.getDay() + 6) % 7, days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const hasKg = Object.keys(S.weight).some(d => d.startsWith(m));
  let cells = '';
  for (let d = 1; d <= days; d++) {
    const key = `${m}-${pad(d)}`, e = byDay[key] || 0, kg = S.weight[key];
    cells += `<button class="day ${key === now ? 'today' : ''}" ${d === 1 ? `style="grid-column:${lead + 1};--f:${Math.min(100, e / 2)}%"` : `style="--f:${Math.min(100, e / 2)}%"`} data-a="day" data-k="${key}" ${key > now ? 'disabled' : ''} aria-pressed="${key === sel}" aria-label="${d} 日，${e} EXP${kg ? `，體重 ${kgText(kg)} 公斤` : ''}">${d}${kg ? `<b class="kg">${kgText(kg)}</b>` : ''}<em>${e || (k.frozen.has(key) ? '休整' : '')}</em></button>`;
  }
  const logs = S.logs.filter(l => l.day === sel && !['water', 'weight', 'food'].includes(l.act)).sort((a, b) => b.t - a.t), dt = toDate(sel), burn = burnOf(sel), def = deficit(sel), ask = burnAsk(sel), none = '<small>沒記飲食</small>', lack = '缺' + (bodyOk() ? '當天體重' : '身體資料'), meals = mealsOf(sel);
  return `<div class="cal-head"><button class="ib" data-a="month" data-n="-1" aria-label="上個月">${ico('left')}</button><h2><button class="ym" data-a="pickmonth">${first.getFullYear()} 年 ${first.getMonth() + 1} 月${ico('down')}</button></h2><button class="ib" data-a="month" data-n="1" aria-label="下個月" ${m >= now.slice(0, 7) ? 'disabled style="visibility:hidden"' : ''}>${ico('right')}</button></div>
  <div class="cal ${hasKg ? 'tall' : ''}">${[...'一二三四五六日'].map(w => `<div class="wd">${w}</div>`).join('')}${cells}</div>
  ${hasKg ? '<p class="cal-key"><b class="kg">62.0</b>早晨體重 kg<em>120</em>當天 EXP</p>' : ''}
  <div class="head"><h2>${dt.getMonth() + 1} 月 ${dt.getDate()} 日</h2><span>${byDay[sel] || 0} EXP</span></div>
  <div class="sum daysum q4"><button ${sel === now ? 'data-a="open" data-id="water"' : `data-a="wday" data-k="${sel}"`}>喝水<b>${waterMl(sel) ? waterMl(sel) + '<small>ml</small>' : '<small>點一下記錄</small>'}</b></button><button data-a="weigh" data-k="${sel}">早晨體重<b>${S.weight[sel] ? kgText(S.weight[sel]) + '<small>kg</small>' : '<small>點一下記錄</small>'}</b></button>${burn ? `<div>${burnName(sel)}<b>${nf(burn.total)}<small>大卡</small></b></div>` : `<button ${ask.a}>${burnName(sel)}<b><small>${lack}</small></b></button>`}${def !== null ? `<div>${defLabel(sel, def)}<b>${nf(Math.abs(def))}<small>大卡</small></b></div>` : burn ? `<div>熱量赤字<b>${none}</b></div>` : `<button ${ask.a}>熱量赤字<b><small>${lack}</small></b></button>`}</div>
  <div class="head"><h2>飲食</h2><span>${meals.length ? `吃進 ${nf(eaten(sel))} 大卡` : '沒有紀錄'}</span></div>
  ${mealBtns(sel)}
  <div class="head"><h2>活動</h2>${sel < now ? `<button class="hb" data-a="late" data-k="${sel}">${ico('plus')}補記活動</button>` : ''}</div>
  ${logs.length ? logs.map(l => { const d = new Date(l.t); return `<div class="log"><time>${l.late ? '補記' : pad(d.getHours()) + ':' + pad(d.getMinutes())}</time><span>${esc(l.name)}${l.min ? `<small>${l.min} 分鐘${l.focus ? '，專注模式' : ''}</small>` : ''}</span><b>${l.late ? '' : '+' + l.exp}</b>${l.bonus || l.act === 'food' ? '<i></i>' : `<button data-a="dellog" data-id="${esc(l.id)}" aria-label="刪除 ${esc(l.name)}">${ico('trash')}</button>`}</div>`; }).join('') : '<p class="empty">這天沒有活動紀錄。</p>'}`;
}
/* 熱量：吃進的手動輸入，消耗由身體資料、體重與當天運動推算 */
const nf = v => Math.round(v).toLocaleString('en-US');
const eaten = d => sumBy(S.food[d] || [], x => x.k);
const bmrOf = (kg, cm, age, sex) => 10 * kg + 6.25 * cm - 5 * age + (sex === 'm' ? 5 : -161);
const bodyOk = () => !!(S.body.h && S.body.by && S.body.sex);
// 只用當天早晨的體重，沒量就不估算，不拿別天的數字代替；一次算很多天時共用同一份運動紀錄
function burner() {
  const b = S.body, mv = {};
  for (const l of S.logs) if (l.cat === 'move' && l.min) { const a = actOf(l.act); mv[l.day] = (mv[l.day] || 0) + ((a ? a.met || MET_DIFF[a.diff] : OLD_MET[l.act] || MET_DIFF[2]) - 1) * l.min / 60; }
  return d => {
    const kg = S.weight[d]; if (!kg || !bodyOk()) return null;
    const bmr = bmrOf(kg, b.h, +d.slice(0, 4) - b.by, b.sex), life = bmr * (b.life - 1), move = (mv[d] || 0) * kg;
    return { kg, bmr, life, move, total: Math.round(bmr + life + move) };
  };
}
const burnOf = d => burner()(d);
// 赤字 = 消耗 − 吃進；兩邊都有紀錄才計算
const deficit = (d, b = burnOf(d)) => b && S.food[d] ? b.total - eaten(d) : null;
// 當天第一次記錄給經驗值；全部刪掉就收回
function saveFood(day, list, msg) {
  const old = S.food[day], gone = S.logs.filter(l => l.act === 'food' && l.day === day), first = day === today() && list.length && !doneToday('food').length, log = first ? newLog(actOf('food')) : null;
  const r = commit(() => { if (list.length) S.food[day] = list; else { delete S.food[day]; S.logs = S.logs.filter(l => !(l.act === 'food' && l.day === day)); } if (log) S.logs.push(log); });
  const back = () => { commit(() => { if (old) S.food[day] = old; else delete S.food[day]; S.logs = [...S.logs.filter(l => !(l.act === 'food' && l.day === day)), ...gone]; }); if (ui.sheet) drawSheet(); };
  drawSheet(); buzz(15); toast(msg, log && log.exp, back); if (r.after > r.before) showLevel(r.before, r.after);
}

/* 趨勢：一段期間的變化，並和前一段同樣長度的期間比較 */
const TREND_DAYS = [7, 30, 90], TREND_TOP = 6, WD = '日一二三四五六';
const mdy = k => { const [y, m, d] = k.split('-').map(Number); return (y === toDate(today()).getFullYear() ? '' : y + '/') + m + '/' + d; };
const minText = m => m < 60 ? m + ' 分' : `${Math.floor(m / 60)} 小時${m % 60 ? ' ' + m % 60 + ' 分' : ''}`;
const minBig = (m, t) => m < 60 ? `${t(m)}分` : `${t(Math.floor(m / 60))}小時${m % 60 ? t(m % 60) + '分' : ''}`;
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000) + 1;
const monday = d => addDay(d, -((toDate(d).getDay() + 6) % 7));
const r1 = v => Math.round(v * 10) / 10, signKg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + kgText(Math.abs(v));
const minDay = l => l.reduce((m, d) => d < m ? d : m, '9999-99-99');
const firstDay = () => minDay([...real().map(l => l.day), ...Object.keys(S.water.days), ...Object.keys(S.food)]);
// cmp：前一段期間從頭到尾都在使用 App 才比較
function period(first) {
  const t = S.trend, now = today(), all = t.mode === 'all', to = t.mode === 'range' ? t.to : now, from = t.mode === 'range' ? t.from : all ? (first < now ? first : now) : addDay(now, 1 - t.days), n = daysBetween(from, to), pfrom = addDay(from, -n);
  return { from, to, n, pfrom, all, cmp: !all && firstDay() <= pfrom, week: S.wt.unit === 'week' };
}
const nowName = p => S.trend.mode === 'days' ? `最近 ${p.n} 天` : p.all ? '所有時間' : `${mdy(p.from)}～${mdy(p.to)}`;
function trendData(o = {}) {
  const unit = o.unit || S.trend.unit, f = o.f || (() => true), r = real(), p = period(minDay(r.map(l => l.day))), by = {}, wet = new Set();
  for (const l of r) {
    if (l.act === 'weight' || l.act === 'food' || !f(l)) continue;
    if (l.act === 'water') { if (wet.has(l.day)) continue; wet.add(l.day); }
    const cur = l.day >= p.from && l.day <= p.to, prev = l.day >= p.pfrom && l.day < p.from;
    if (!cur && !prev) continue;
    const a = actOf(l.act), x = by[l.act] = by[l.act] || { id: l.act, name: a ? a.name : l.name, icon: a ? a.icon : 'hex', v: 0, p: 0 };
    x[cur ? 'v' : 'p'] += unit === 'min' ? l.min : 1;
  }
  const all = Object.values(by), list = all.filter(x => x.v > 0).sort((a, b) => b.v - a.v || a.name.localeCompare(b.name));
  return { ...p, unit, list, sum: sumBy(list, x => x.v), all };
}
function trendRows(d, top) {
  const text = v => d.unit === 'min' ? minText(v) : v + ' 次', shown = top ? d.list.slice(0, top) : ui.trendAll ? d.list : d.list.slice(0, TREND_TOP);
  return shown.map(o => { const df = o.v - o.p; return `<div class="row trend" style="--f:${o.v / d.list[0].v * 100}%"><div class="row-main">${ico(o.icon)}<span class="row-txt"><span class="row-name">${esc(o.name)}</span><span class="row-meta">${Math.round(o.v / d.sum * 100)}%${d.cmp ? `<span>${df ? `比前期${df > 0 ? '多' : '少'} ${text(Math.abs(df))}` : '和前期相同'}</span>` : ''}</span></span><b class="row-val">${text(o.v)}</b></div></div>`; }).join('')
    + (!top && d.list.length > TREND_TOP ? `<button class="btn" data-a="tall">${ui.trendAll ? '收合' : `顯示全部 ${d.list.length} 項`}</button>` : '');
}
function actsHtml() {
  const t = S.trend, d = trendData(), top = d.list[0], up = d.cmp ? d.all.filter(o => o.v > o.p).sort((a, b) => (b.v - b.p) - (a.v - a.p))[0] : null;
  return `${perChips()}<div class="seg" role="group" aria-label="統計方式">${[['count', '次數'], ['min', '時間']].map(([k, n]) => `<button data-a="tunit" data-k="${k}" aria-pressed="${t.unit === k}">${n}</button>`).join('')}</div>
  <p class="t-sum">${mdy(d.from)}～${mdy(d.to)}，共 ${d.n} 天。${top ? `最常做的是<b>${esc(top.name)}</b>，佔 ${Math.round(top.v / d.sum * 100)}%。${up ? `和前 ${d.n} 天相比，<b>${esc(up.name)}</b>增加最多。` : ''}` : ''}</p>
  ${trendRows(d) || `<p class="empty">${t.unit === 'min' ? '這段期間沒有計時活動的紀錄。' : '這段期間沒有紀錄。'}</p>`}
  ${t.unit === 'min' && top ? '<p class="sub">喝水與打卡沒有時間，不列入這裡。</p>' : ''}`;
}
function perChips() {
  const t = S.trend, own = t.mode === 'range' || t.mode === 'days' && !TREND_DAYS.includes(t.days), chip = (a, k, n, on) => `<button class="chip" data-a="${a}" data-k="${k}" aria-pressed="${on}">${n}</button>`;
  return `<div class="chips wper">${TREND_DAYS.map(n => chip('tdays', n, n + ' 天', t.mode === 'days' && t.days === n)).join('')}${chip('tdays', 'all', '所有時間', t.mode === 'all')}${chip('tcustom', '', own && t.mode === 'days' ? t.days + ' 天' : '自訂', own)}</div>`;
}
// 把期間切成一天或一週一格；一週從星期一開始
function grid(p) { const start = p.week ? monday(p.from) : p.from, n = p.week ? Math.round((daysBetween(start, monday(p.to)) - 1) / 7) + 1 : p.n; return { start, n, at: i => addDay(start, i * (p.week ? 7 : 1)) }; }
const dayName = (k, week) => week ? `<span>${mdy(k)}～${mdy(addDay(k, 6))}</span>` : `<span>${mdy(k)} 週${WD[toDate(k).getDay()]}</span>`;

/* 體重：一週取當週平均；沒量的日子留白，線在那裡斷開 */
function weightData() {
  const all = Object.keys(S.weight).sort(), p = period(all[0] || '9999-99-99'), g = grid(p), raw = all.filter(d => d >= p.from && d <= p.to).map(d => ({ d, v: S.weight[d] })), by = {}, pts = [];
  for (const r of raw) { const k = p.week ? monday(r.d) : r.d; if (!by[k]) pts.push(by[k] = { k, l: [] }); by[k].l.push(r.v); }
  for (const x of pts) { x.i = Math.round((daysBetween(g.start, x.k) - 1) / (p.week ? 7 : 1)); x.n = x.l.length; x.v = r1(sumBy(x.l, v => v) / x.n); }
  return { ...p, raw, pts, days: p.n, n: g.n, start: g.start };
}
/* 專注、運動、喝水：每格加總。一週的格子算完整的一週，不會因為期間從週中開始而變矮 */
const isFocus = l => l.cat === 'study' || l.focus, SUMS = {
  focus: { f: isFocus, name: '專注時間', note: '計入深度學習，以及開啟專注模式的活動。' }, move: { f: l => l.cat === 'move', name: '運動時間', note: '' }, water: { name: '喝水量', note: '' }
};
function sumData(k) {
  const by = {}, f = SUMS[k].f, now = today(); if (f) { for (const l of real()) if (l.min && f(l)) by[l.day] = (by[l.day] || 0) + l.min; } else for (const d in S.water.days) if (S.water.days[d]) by[d] = S.water.days[d];
  const days = Object.keys(by), p = period(minDay(days)), g = grid(p), sum = (a, b) => sumBy(days, d => d >= a && d < b ? by[d] : 0), end = addDay(p.to, 1);
  const pts = [...Array(g.n)].map((_, i) => ({ i, k: g.at(i), v: 0 })); for (const d of days) { const i = Math.floor((daysBetween(g.start, d) - 1) / (p.week ? 7 : 1)); if (i >= 0 && i < g.n && d <= now) pts[i].v += by[d]; }
  const inn = days.filter(d => d >= p.from && d <= p.to), max = inn.reduce((m, d) => !m || by[d] > by[m] ? d : m, '');
  return { ...p, days: p.n, n: g.n, start: g.start, pts, total: sum(p.from, end), prev: sum(p.pfrom, p.from), used: inn.length, pused: days.filter(d => d >= p.pfrom && d < p.from).length, max, maxV: by[max] || 0 };
}
// 平均只算熱量和體重都有填的日子；今天還沒結束，不計入（一週只有今天時才顯示今天）
function kcalAvg(l, burn, live) {
  const now = today(), all = l.map(d => ({ d, b: burn(d) })).filter(x => x.b && S.food[x.d]), past = all.filter(x => x.d !== now), now1 = !!live && !past.length && all.length > 0, u = now1 ? all : past, avg = f => u.length ? Math.round(sumBy(u, f) / u.length) : null;
  return { live: now1, n: u.length, v: avg(x => x.b.total - eaten(x.d)), e: avg(x => eaten(x.d)), b: avg(x => x.b.total) };
}
function kcalData() {
  const p = period(minDay(Object.keys(S.food))), g = grid(p), burn = burner(), span = (a, n) => [...Array(n)].map((_, i) => addDay(a, i)), pts = [];
  for (let i = 0; i < g.n; i++) {
    const k = g.at(i), a = kcalAvg(p.week ? span(k, 7).filter(d => d >= p.from && d <= p.to) : [k], burn, true);
    if (a.n) pts.push({ i, k, ...a });
  }
  return { ...p, days: p.n, n: g.n, start: g.start, pts, avg: kcalAvg(span(p.from, p.n), burn), old: kcalAvg(p.cmp ? span(p.pfrom, p.n) : [], burn), burn };
}

/* 共用圖表：bar 畫長條（負值往零線以下），否則畫折線；沒有資料的格子留白。點圖表會讀出那一格 */
function trendChart(d, o) {
  const H = clamp(window.innerHeight - 640, 140, 236), T0 = 12, y0 = H - 30, box = Math.min(document.body.clientWidth || 375, 560) - 28 - 40, pad0 = 18, step = d.n < 2 ? 0 : Math.max((box - pad0 * 2) / (d.n - 1), Math.min(9, 3600 / d.n)), W = Math.max(box, Math.round(step * (d.n - 1) + pad0 * 2));
  const vs = d.pts.map(p => p.v); let lo0 = Math.min(...vs, ...(o.bar ? [0] : [])), hi0 = Math.max(...vs, ...(o.bar ? [0] : [])); if (hi0 - lo0 < o.min) { if (o.bar) hi0 = lo0 + o.min; else { const m = (hi0 + lo0) / 2; lo0 = m - o.min / 2; hi0 = m + o.min / 2; } }
  const s = o.steps.find(s => Math.ceil(hi0 / s) - Math.floor(lo0 / s) <= 5) || Math.ceil((hi0 - lo0) / 4), lo = Math.floor(lo0 / s) * s, hi = Math.ceil(hi0 / s) * s, y = v => +(T0 + (hi - v) / (hi - lo) * (y0 - T0)).toFixed(1), x = i => +(d.n < 2 ? W / 2 : pad0 + step * i).toFixed(1);
  const bw = d.n < 2 ? 26 : clamp(step * .64, 1.5, 26), zero = o.bar ? y(0) : y0, dia = (p, r) => `M${p.x} ${p.y - r}l${r} ${r} ${-r} ${r} ${-r} ${-r}z`, col = p => { if (!p.v) return ''; const t = y(p.v), c = Math.min(5, bw / 2, Math.abs(zero - t)); return `M${+(p.x - bw / 2).toFixed(1)} ${zero}V${t}h${+(bw - c).toFixed(1)}l${c} ${p.v > 0 ? c : -c}V${zero}z`; };
  for (const p of d.pts) { p.x = x(p.i); p.y = y(p.v); p.hd = o.bar ? col(p) : dia(p, 7); }
  ui.cy = [T0, y0]; ui.pts = d.pts; ui.wW = W; ui.read = o.read;
  let rule = '', left = '', ticks = ''; for (let v = lo; v <= hi + .001; v += s) { rule += `<path d="M0 ${y(v)}H${W}" ${lo < 0 && !v ? 'class="zero"' : ''}/>`; left += `<text x="36" y="${y(v) + 4}" text-anchor="end">${o.fmt(v, s)}</text>`; }
  const every = step ? Math.max(1, Math.ceil(42 / step)) : 1; for (let i = 0; i < d.n; i++) { const big = (d.n - 1 - i) % every === 0; ticks += `<path d="M${x(i)} ${y0}v${big ? 8 : 4}" ${big ? 'class="big"' : ''}/>` + (big ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${addDay(d.start, i * (d.week ? 7 : 1)).slice(5).split('-').map(Number).join('/')}</text>` : ''); }
  const z = d.pts[d.pts.length - 1], segs = []; for (const p of d.pts) { const l = segs[segs.length - 1]; if (l && p.i - l[l.length - 1].i === 1) l.push(p); else segs.push([p]); }
  const runs = segs.filter(l => l.length > 1), ln = l => l.map(p => p.x + ' ' + p.y).join('L'), dots = step >= 8 || d.n < 2 ? d.pts : [...segs.filter(l => l.length < 2).flat(), z], cross = `<path id="w-cross" d="M${z.x} ${T0}V${y0}"/>`, dot = `<path id="w-dot" class="${z.live ? 'live' : ''}" d="${z.hd}"/>`;
  return `<p id="w-read">${o.read(z)}</p><div class="wplot"><svg width="40" height="${H}" aria-hidden="true">${left}</svg><div id="w-scroll" class="${W > box ? 'wide' : ''}"><svg id="wchart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${o.label}，${mdy(d.from)} 到 ${mdy(d.to)}，左右鍵可逐格讀數字"><defs><linearGradient id="w-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#29b2ea" stop-opacity=".38"/><stop offset="1" stop-color="#29b2ea" stop-opacity=".04"/></linearGradient></defs>
    <g class="grid">${rule}</g><g class="wticks">${ticks}</g>${o.bar ? `<path class="wb" d="${d.pts.filter(p => p.v > 0 && !p.live).map(col).join('')}"/><path class="wb neg" d="${d.pts.filter(p => p.v < 0 && !p.live).map(col).join('')}"/><path class="wb live" d="${d.pts.filter(p => p.live).map(col).join('')}"/>${cross}${dot}`
      : `<path class="ar-f" d="${runs.map(l => `M${l[0].x} ${y0}L${ln(l)}L${l[l.length - 1].x} ${y0}z`).join('')}"/>${cross}<path class="ln" d="${runs.map(l => 'M' + ln(l)).join('')}"/><path class="wd-s" d="${dots.map(p => dia(p, 4.5)).join('')}"/>${dot}`}</svg></div></div>`;
}
const chartBox = (d, html, key = '') => `<section class="wbox"><div class="w-h"><span>${mdy(d.from)}～${mdy(d.to)}</span><div class="seg" role="group" aria-label="橫軸每格">${[['day', '每格一天'], ['week', '每格一週']].map(([k, n]) => `<button data-a="wunit" data-k="${k}" aria-pressed="${S.wt.unit === k}">${n}</button>`).join('')}</div></div>${html || '<p class="none">這段期間沒有紀錄</p>'}${html ? key : ''}</section>`;
const card = (n, v, s) => `<div>${n}<b>${v}</b>${s}</div>`;
// 兩段期間用同一個比例的色條並排比較
function cmpHtml(d, cur, prev, text, what, say) {
  if (d.all) return ''; if (!d.cmp || cur === null || prev === null) return `<p class="sub">前 ${d.days} 天有完整紀錄後，這裡會顯示比較。</p>`;
  const m = Math.max(Math.abs(cur), Math.abs(prev), 1), df = cur - prev, bar = (n, v, c) => `<div class="cr ${c}" style="--f:${Math.abs(v) / m * 100}%"><span>${n}</span><i></i><b>${text(v)}</b></div>`;
  return `<section class="cmp"><h2>和前 ${d.days} 天比較</h2>${bar(S.trend.mode === 'days' ? `這 ${d.days} 天` : '選定期間', cur, 'cur')}${bar(`前 ${d.days} 天`, prev, '')}<p>${say ? say(cur, prev) : df ? `${what}${df > 0 ? '多' : '少'} <b>${text(Math.abs(df))}</b>${prev > 0 && cur >= 0 ? `（${df > 0 ? '+' : '−'}${Math.round(Math.abs(df) / prev * 100)}%）` : ''}` : `${what}相同`}</p></section>`;
}
function sumHtml(k) {
  const d = sumData(k), c = SUMS[k], water = k === 'water', text = water ? v => nf(v) + ' ml' : minText, small = water ? v => nf(v) + '<small>ml</small>' : v => minBig(v, x => x).replace(/小時/, '<small>小時</small> ').replace(/分/, '<small>分</small>'), avg = Math.round(d.total / (water ? d.used || 1 : d.days));
  const opt = { bar: true, min: water ? 1000 : 30, label: c.name, steps: water ? [500, 1000, 2000, 5000, 10000, 20000, 50000] : [10, 20, 30, 60, 120, 180, 300, 600, 1200, 3000], fmt: water ? v => v / 1000 + 'L' : (v, s) => !v ? '0' : s % 60 ? v + '分' : v / 60 + '時', read: p => dayName(p.k, d.week) + (p.v ? `<b>${text(p.v)}</b>` : '沒有紀錄') };
  const rows = c.f && d.total ? trendData({ unit: 'min', f: c.f }) : null, long = c.f ? real().filter(l => l.day >= d.from && l.day <= d.to && c.f(l)).reduce((m, l) => Math.max(m, l.min), 0) : 0;
  return `<section class="wt t"><div><span>${nowName(d)}${water ? '，平均每天喝水' : '的' + c.name}</span>${water && !d.used ? '<p class="wt-no">沒有紀錄</p>' : `<p>${water ? `<b>${nf(avg)}</b>ml` : minBig(d.total, x => `<b>${x}</b>`)}</p>`}</div></section>${perChips()}${chartBox(d, d.total ? trendChart(d, opt) : '')}${water ? cmpHtml(d, d.used ? avg : null, d.pused ? Math.round(d.prev / d.pused) : null, text, '有紀錄的日子平均') : cmpHtml(d, d.total, d.prev, text, c.name)}
  ${d.total ? `<div class="sum wsum q4">${water ? card('總共', small(d.total), `${d.days} 天內`) : card('每天平均', small(avg), `共 ${d.days} 天`)}${card('最多的一天', small(d.maxV), mdy(d.max))}${water ? card('每日目標', small(S.goal), `達到 ${Math.round(avg / S.goal * 100)}%`) : card('最長一次', small(long), '單次紀錄')}${card('有紀錄', `${d.used}<small>天</small>`, `佔 ${Math.round(d.used / d.days * 100)}%`)}</div>` : ''}
  ${rows ? `<div class="head"><h2>時間分配</h2></div>${trendRows(rows)}` : ''}${c.note ? `<p class="sub">${c.note}</p>` : ''}`;
}
// 前後都是赤字（或都是盈餘）就說增減多少，換邊時直接說從哪裡變成哪裡
const defSay = (c, p) => c === p ? '平均每天相同' : (c < 0) === (p < 0) ? `平均每天${defName(c)}${Math.abs(c) > Math.abs(p) ? '增加' : '減少'} <b>${nf(Math.abs(c - p))} 大卡</b>` : `平均每天從${defName(p)} ${nf(Math.abs(p))} 變成<b>${defName(c)} ${nf(Math.abs(c))}</b>`;
function kcalHtml() {
  const d = kcalData(), now = today(), b = d.burn(now), e = eaten(now), v = deficit(now, b), all = Object.keys(S.food).sort().reverse(), a = d.avg, list = all.slice(0, ui.wAll ? undefined : 7), ask = burnAsk(now), u = '<small>大卡</small>';
  const opt = { bar: true, min: 1000, label: '熱量赤字', steps: [200, 500, 1000, 2000, 5000, 10000], fmt: v => v < 0 ? '−' + -v : v, read: p => `${dayName(p.k, d.week)}<em class="${p.v < 0 ? 'e-out' : 'e-in'}">${p.live ? '目前' : ''}${defName(p.v)}<b>${nf(Math.abs(p.v))}</b></em><span>吃進 ${nf(p.e)}，消耗 ${nf(p.b)}</span>` };
  return `<section class="wt"><div><span>${v === null ? '今天吃進' : `今天目前${defName(v)}`}</span>${e ? `<p><b>${nf(v === null ? e : Math.abs(v))}</b>大卡</p>` : '<p class="wt-no">尚未記錄</p>'}${v === null ? '' : `<span>吃進 ${nf(e)}，全天消耗 ${nf(b.total)}</span>`}</div><button data-a="food" data-k="${now}" data-add="1">${ico('plus')}加一筆</button></section>
  ${b ? '' : `<button class="set" ${ask.a}><span>${ask.t}<small>${bodyOk() ? '有當天體重才能算出赤字' : '身高、出生年、性別'}</small></span>${ico('right')}</button>`}${perChips()}${chartBox(d, d.pts.length ? trendChart(d, opt) : '', `<p class="lg"><span class="e-in">赤字</span>${d.pts.some(p => p.v < 0) ? '<span class="e-out">盈餘</span>' : ''}${d.pts.some(p => p.live) ? '<span class="e-live">今天，還沒結束</span>' : ''}${d.week ? '每天平均' : ''}</p>`)}
  ${a.n ? `${cmpHtml(d, a.v, d.old.v, v => `${defName(v)} ${nf(Math.abs(v))}`, '', defSay)}<div class="sum wsum q4">${card('平均' + defName(a.v), nf(Math.abs(a.v)) + u, '消耗減吃進')}${card('平均吃進', nf(a.e) + u, '每天')}${card('平均消耗', nf(a.b) + u, '每天')}${card('資料完整', `${a.n}<small>天</small>`, `期間共 ${d.days} 天`)}</div>` : ''}
  <p class="sub">缺熱量或早晨體重的日子留白，平均不含今天。</p>${list.length ? `<div class="head"><h2>每天的赤字</h2><span>點一天可修改</span></div>${list.map(k => { const x = deficit(k, d.burn(k)); const main = `<button class="wrow" data-a="food" data-k="${k}"><span>${mdy(k)}<small>週${WD[toDate(k).getDay()]}</small></span><em>吃進 ${nf(eaten(k))}</em>${x === null ? '' : `<em>${defName(x)}</em><b>${nf(Math.abs(x))}</b>`}</button>`; return x === null ? `<div class="wmiss">${main}<button ${burnAsk(k).a}>${bodyOk() ? '補體重' : '填資料'}</button></div>` : main; }).join('')}${all.length > 7 ? `<button class="btn" data-a="wall">${ui.wAll ? '收合' : `顯示全部 ${all.length} 天`}</button>` : ''}` : ''}`;
}
function weightHtml() {
  const d = weightData(), all = Object.keys(S.weight).sort().reverse(), kg = S.weight[today()], last = all[0], ps = d.raw, u = '<small>kg</small>';
  const top = `<section class="wt"><div><span>${last ? (kg ? '今天早晨' : `最近一次，${mdy(last)}`) : '早晨體重'}</span>${last ? `<p><b>${kgText(S.weight[last])}</b>kg</p>` : '<p class="wt-no">尚未記錄</p>'}</div><button data-a="weigh" data-k="${today()}">${ico(kg ? 'pencil' : 'plus')}${kg ? '修改' : '記錄今天'}</button></section>`;
  if (!last) return top + '<p class="empty none">記下第一筆體重後，這裡會出現變化圖。</p>';
  const hi = ps.reduce((a, p) => p.v > a.v ? p : a, ps[0]), lo = ps.reduce((a, p) => p.v < a.v ? p : a, ps[0]), df = ps.length ? r1(ps[ps.length - 1].v - ps[0].v) : 0, list = all.slice(0, ui.wAll ? undefined : 7);
  const opt = { min: 2, label: '體重折線圖', steps: [.5, 1, 2, 5, 10, 20, 50], fmt: (v, s) => s < 1 ? v.toFixed(1) : v, read: p => `${dayName(p.k, d.week)}<b>${kgText(p.v)}</b> kg${d.week ? `<small>${p.n} 天平均</small>` : ''}` };
  return `${top}${perChips()}${chartBox(d, d.pts.length ? trendChart(d, opt) : '')}
  ${ps.length ? `<div class="sum wsum q4">${card('期間變化', signKg(df) + u, `共 ${ps.length} 筆`)}${card('平均', kgText(r1(sumBy(ps, p => p.v) / ps.length)) + u, `${mdy(ps[0].d)} 起`)}${card('最高', kgText(hi.v) + u, mdy(hi.d))}${card('最低', kgText(lo.v) + u, mdy(lo.d))}</div>` : ''}
  <div class="head"><h2>體重紀錄</h2><span>點一筆可修改</span></div>
  ${list.map((k, i) => { const p = all[i + 1], c = p ? r1(S.weight[k] - S.weight[p]) : null; return `<button class="wrow" data-a="weigh" data-k="${k}"><span>${mdy(k)}<small>週${WD[toDate(k).getDay()]}</small></span><em>${c === null ? '第一筆' : c ? signKg(c) : '持平'}</em><b>${kgText(S.weight[k])}</b></button>`; }).join('')}
  ${all.length > 7 ? `<button class="btn" data-a="wall">${ui.wAll ? '收合' : `顯示全部 ${all.length} 筆`}</button>` : ''}<p class="sub">要補記以前的體重，請到「紀錄」點選日期。</p>`;
}
function viewTrend() {
  const k = S.wt.k, tiles = TILES.map(([id, n, i]) => `<button data-a="titem" data-k="${id}" aria-pressed="${k === id}">${ico(i)}${n}</button>`).join('');
  return `<div class="tt" role="group" aria-label="要看的項目">${tiles}</div>${k === 'weight' ? weightHtml() : k === 'kcal' ? kcalHtml() : k === 'acts' ? actsHtml() : sumHtml(k)}`;
}
function bodyHtml() {
  const b = S.body, x = burnOf(today()), part = (c, n, v) => `<div class="${c}"><span>${n}</span><b>${nf(v)}</b></div>`;
  const who = bodyOk() ? `${b.h} cm，${b.by} 年生，${b.sex === 'm' ? '男' : '女'}，${LIFE.find(l => l[0] === b.life)[1]}` : '';
  if (x) return `<button class="burn" data-a="body" aria-label="修改身體資料"><span class="b-top"><span>今天預估消耗<small>${who}</small></span><span class="b-num"><b>${nf(x.total)}</b>大卡</span>${ico('pencil')}</span><span class="b-bar" aria-hidden="true"><i style="flex:${x.bmr}"></i><i style="flex:${x.life}"></i>${x.move ? `<i style="flex:${x.move}"></i>` : ''}</span><span class="b-key">${part('k1', '靜止代謝', x.bmr)}${part('k2', '日常活動', x.life)}${part('k3', '運動', x.move)}</span></button>`;
  return `<div class="b-none">${bodyOk() ? `<button class="set" data-a="weigh" data-k="${today()}"><span>記錄早晨體重<small>有體重才能估算每日消耗</small></span>${ico('right')}</button>` : ''}<button class="set" data-a="body"><span>${bodyOk() ? '身體資料' : '填寫身高等資料'}<small>${who || '搭配早晨體重，估算每天消耗的熱量'}</small></span>${ico(bodyOk() ? 'pencil' : 'right')}</button></div>`;
}
function pickPoint(i) {
  const p = ui.pts && ui.pts[i]; if (!p || !$('#wchart')) return; ui.pi = i;
  $('#w-cross').setAttribute('d', `M${p.x} ${ui.cy[0]}V${ui.cy[1]}`); $('#w-dot').setAttribute('d', p.hd); $('#w-dot').classList.toggle('live', !!p.live); $('#w-read').innerHTML = ui.read(p);
}
function chartMove(e) {
  const c = e.target.closest && e.target.closest('#wchart'); if (!c || !ui.pts) return;
  const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * ui.wW; let k = 0;
  ui.pts.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(ui.pts[k].x - x)) k = i; }); pickPoint(k);
}
document.addEventListener('pointerdown', chartMove); document.addEventListener('pointermove', chartMove);
document.addEventListener('keydown', e => { if (e.target.id === 'wchart' && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); pickPoint(clamp((ui.pi ?? ui.pts.length - 1) + (e.key === 'ArrowLeft' ? -1 : 1), 0, ui.pts.length - 1)); } });
window.addEventListener('resize', () => { if (ui.tab === 'trend' && !ui.sheet) render(); });
function viewMe() {
  const k = streak();
  const tr = trendData();
  return `${bodyHtml()}
  <div class="head"><h2>活動傾向<small>${nowName(tr)}</small></h2><button class="hb" data-a="tacts">看全部${ico('right')}</button></div>${trendRows(tr, 3) || '<p class="empty">這段期間沒有紀錄。</p>'}
  <div class="sum in"><div>最長連續<b>${k.best}<small>天</small></b></div><div>休整日<b>${k.tokens}<small>/ 2</small></b></div></div>
  <p class="sub">每連續 7 天得一個休整日，漏掉一天時自動抵用。</p>
  <div class="head"><h2>設定</h2></div>
  <div class="sets"><button class="set" data-a="manage"><span>管理活動</span>${ico('right')}</button>
  <button class="set" data-a="grace"><span>專注時離開</span><b>${S.set.grace ? S.set.grace + ' 秒後歸零' : '立即歸零'}</b></button>
  <button class="set" role="switch" aria-checked="${S.set.sound}" data-a="set" data-k="sound"><span>完成音效</span><i class="sw"></i></button>
  <button class="set" role="switch" aria-checked="${S.set.vibrate}" data-a="set" data-k="vibrate"><span>震動</span><i class="sw"></i></button>
  <button class="set" data-a="export"><span>備份</span>${ico('right')}</button>
  <button class="set" data-a="import"><span>還原備份</span>${ico('right')}</button>
  <button class="set" data-a="install"><span>加入主畫面</span>${ico('right')}</button>
  <button class="set" data-a="reset"><span style="color:#ff9d88">清除全部紀錄</span></button></div>
  <p class="sub">資料只存在這支手機，記得偶爾備份。</p>`;
}

function render() {
  const sc = $('#tabs') ? $('#tabs').scrollLeft : 0;
  $('#main').innerHTML = ({ home: viewHome, log: viewLog, trend: viewTrend, book: viewBook, me: viewMe })[ui.tab]();
  if ($('#tabs')) $('#tabs').scrollLeft = sc; const ws = $('#w-scroll'); if (ws) ws.scrollLeft = 99999;
  $('#nav').innerHTML = NAV.map(([k, n, i]) => `<button data-a="tab" data-k="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${ico(i)}${n}</button>`).join('');
  const a = T(), show = a && !ui.timer;
  $('#activebar').innerHTML = show ? `<button data-a="timer">${ico(a.run ? 'clock' : 'play')}<span>${esc((actOf(a.act) || {}).name)}${a.broken ? '（已中斷）' : a.run ? '' : '（暫停中）'}</span><b>${clock(a)}</b></button>` : '';
  $('#fab').innerHTML = ui.tab === 'book' ? `<button data-a="badd">${ico('plus')}記一筆</button>` : '';
  document.body.classList.toggle('has-active', !!show); document.body.classList.toggle('has-fab', ui.tab === 'book');
  drawGauge();
}

function drawTimer() {
  const el = $('#timer'), a = T();
  el.hidden = !(ui.timer && a); lockBody();
  if (el.hidden) { el.innerHTML = ''; return; }
  const act = actOf(a.act) || { name: '已刪除的活動', icon: 'hex', diff: 1, type: 'timer' }, over = !a.focus && elapsed(a) >= goalMs(a);
  el.className = a.broken ? 'broken' : over ? 'full' : '';
  const g = gainOf(act, a.min, a.focus);
  el.innerHTML = `<div class="t-fill"></div><div class="t-in">
    <div class="t-top">${ico(a.focus ? 'lock' : act.icon)}<div style="flex:1"><h2>${esc(act.name)}</h2><p>${a.open ? `每分鐘 ${RATE[act.diff]} EXP` : `${a.focus ? '專注模式' : '一般計時'}，目標 ${a.min} 分鐘`}</p></div>${a.focus ? '' : `<button class="ib" data-a="min" aria-label="縮小計時畫面">${ico('down')}</button>`}</div>
    <div class="t-mid">${a.broken
      ? `<div class="t-time">00:00</div><p class="t-note">你離開了畫面，${hms(a.broken)} 的進度已歸零。深呼吸一下，從頭再來一次。</p>`
      : `<div class="t-time">${clock(a)}</div><p class="t-note">${a.focus ? '切換到其他畫面或關閉螢幕，進度就會歸零。' : over ? (a.open ? `一次最多計 ${a.open / 60} 小時，已停止累計。` : '已達標，可以領取經驗值，或繼續累計。') : a.run ? '可以關閉螢幕或使用其他 App，時間會照算。' : '暫停中'}</p><p class="t-note" id="t-wake" ${ui.noWake && a.focus ? '' : 'hidden'} style="color:#ffc4b7">這支手機無法自動保持螢幕開啟，請先把自動鎖定時間調長。</p>`}
    </div>
    ${a.broken ? '' : `<div class="gain"><span>${a.open ? `目前獲得${streakPct() ? `，含連續加成 ${streakPct()}%` : ''}` : over ? '現在領取' : '完成可得'}</span><b ${a.open || over ? 'id="t-exp"' : ''}>+${a.open || over ? gainOf(act, doneMin(a), false).exp : g.exp}</b></div>`}
    <div class="btns ${a.focus && !a.broken ? '' : 'two'}">${a.broken ? '<button class="btn" data-a="quit">先休息</button><button class="btn pri" data-a="again">重新開始</button>'
      : a.focus ? '<button class="btn" data-a="giveup">放棄</button>'
      : `<button class="btn" data-a="pause">${a.run ? '暫停' : '繼續'}</button><button class="btn ${over || a.open ? 'pri' : 'lite'}" data-a="finish">${over && !a.open ? '領取經驗值' : '結束'}</button>`}</div></div>`;
  if (!a.broken) tick();
}
const lockBody = () => document.body.classList.toggle('locked', !$('#timer').hidden || !$('#sheet').hidden || !$('#over').hidden);

/* ───── 底部面板 ───── */
let sheetFocus = null;
function openSheet(o) { clearToast(); sheetFocus = document.activeElement; ui.sheet = o; ui.stack = []; guard(); drawSheet(true); }
// 記帳的面板可以一層層往內開，返回時回到上一層；選單只是入口，不留在裡面
function pushSheet(o) { const p = ui.sheet; if (!p) return openSheet(o); if (p.k !== 'bmenu') { p.top = $('.panel').scrollTop; ui.stack.push(p); } clearToast(); ui.sheet = o; guard(); drawSheet(true); }
function backSheet() { const p = ui.stack && ui.stack.pop(); if (!p) return closeSheet(); ui.sheet = p; drawSheet(true); $('.panel').style.animation = 'none'; }
// 使用者自己要離開面板時走這裡：還有沒存的內容就先問
const DIRTY = {
  food: o => o.kcal && (!o.was || o.was !== [+o.kcal, o.m].join('|')) ? `${o.m ? mealName(o.m) + ' ' : ''}${esc(o.kcal)} 大卡還沒${o.id ? '儲存' : '加入'}。` : '',
  weight: o => { const i = $('#w-kg'); if (i) o.kg = i.value; return o.kg && +o.kg !== +o.was ? `${esc(o.kg)} kg 還沒儲存。` : ''; },
  wday: o => +o.ml !== +o.was ? `${esc(o.ml || 0)} ml 還沒儲存。` : '',
  body: o => o.was !== [o.h, o.by, o.sex, o.life].join('|') ? '身體資料還沒儲存。' : ''
};
function leaveSheet() {
  const o = ui.sheet; if (!o) return; keepFields();
  const text = DIRTY[o.k] && DIRTY[o.k](o); if (!text) return backSheet();
  pushSheet({ k: 'confirm', title: '要放棄輸入嗎？', text, no: '繼續輸入', yes: '放棄', danger: true, fn: backSheet });
}
function closeSheet() { if (!ui.sheet) return; ui.sheet = null; ui.stack = []; $('#sheet').hidden = true; $('#sheet').innerHTML = ''; lockBody(); if (sheetFocus && sheetFocus.isConnected) sheetFocus.focus({ preventScroll: true }); }
const pHead = (t, extra = '') => `<div class="p-head"><h2>${t}</h2>${extra}<button class="ib" data-a="close" aria-label="關閉">${ico('close')}</button></div>`;
const chipSet = (list, cur, a) => `<div class="chips wrap">${list.map(([v, n]) => `<button class="chip" style="background:${v === cur ? '' : 'var(--panel2)'}" data-a="${a}" data-k="${v}" aria-pressed="${v === cur}">${n}</button>`).join('')}</div>`;

function sheetHtml(o) {
  if (BookSheets[o.k]) return BookSheets[o.k](o);
  if (o.k === 'confirm') return `${pHead(o.title)}<p>${o.text}</p><div class="btns two"><button class="btn" data-a="close">${o.no || '取消'}</button><button class="btn ${o.danger ? 'warn' : 'pri'}" data-a="yes">${o.yes}</button></div>`;
  if (o.k === 'install') {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return `${pHead('加入主畫面')}${ui.prompt ? '<div class="btns"><button class="btn pri" data-a="doinstall">安裝</button></div>' : ios
      ? '<p>用 Safari 開啟本頁，按下方的分享按鈕，選「加入主畫面」。</p><p class="sub">主畫面版本的紀錄和 Safari 是分開的，建議先加入再開始使用。</p>'
      : '<p>用 Chrome 開啟本頁，按右上角選單，選「加到主畫面」或「安裝應用程式」。</p>'}`;
  }
  if (o.k === 'hello') return `<div class="p-head"><h2>想養成哪些習慣？</h2></div><p>先選三到五項就好，之後隨時可以更換。</p>
    ${Object.entries(CATS).map(([c, n]) => `<p class="sub">${n.name}</p>` + ACTS.filter(a => a.cat === c).map(a => `<button class="pick" data-a="fav" data-id="${a.id}" aria-pressed="${S.favs.includes(a.id)}">${ico(a.icon)}<span>${a.name}</span><em>${a.type === 'timer' ? `每分鐘 ${RATE[a.diff]}` : '+' + (a.type === 'water' ? WATER_EXP : checkExp(a))}</em></button>`).join('')).join('')}
    <div class="btns" style="position:sticky;bottom:0"><button class="btn pri" data-a="begin" ${S.favs.length ? '' : 'disabled'}>選好 ${S.favs.length} 項，開始</button></div>`;
  if (o.k === 'month') {
    const now = today(), cur = o.book ? bookMonth() : ui.month || now.slice(0, 7), has = new Set((o.book ? B().tx.map(x => x.day) : [...S.logs.map(l => l.day), ...Object.keys(S.weight), ...Object.keys(S.food), ...Object.keys(S.water.days)]).map(d => d.slice(0, 7))), ny = +now.slice(0, 4);
    return `${pHead('選擇年月')}<div class="stepper year"><button data-a="year" data-n="-1" aria-label="前一年" ${o.y <= 2000 ? 'disabled' : ''}>${ico('left')}</button><div>${o.y}<small>年</small></div><button data-a="year" data-n="1" aria-label="後一年" ${o.y >= ny ? 'disabled' : ''}>${ico('right')}</button></div>
      <div class="months">${[...Array(12)].map((_, i) => { const k = `${o.y}-${pad(i + 1)}`; return `<button data-a="gomonth" data-k="${k}" class="${has.has(k) ? 'has' : ''}" aria-pressed="${k === cur}" ${k > now.slice(0, 7) && !(o.book && has.has(k)) ? 'disabled' : ''}>${i + 1} 月</button>`; }).join('')}</div><p class="sub">底線代表那個月有紀錄。</p>${o.book ? '<div class="btns"><button class="btn" data-a="ballon">全部</button></div>' : ''}`;
  }
  if (o.k === 'weight') {
    const a = actOf('weight'), has = S.weight[o.day] !== undefined, d = toDate(o.day);
    return `${pHead(o.day === today() ? '早晨體重' : `${d.getMonth() + 1} 月 ${d.getDate()} 日的體重`)}<p class="sub" style="margin-top:0">${a.note}</p>
      <div class="stepper kgs"><button data-a="kg" data-n="-0.1" aria-label="減 0.1 公斤">−</button><label><input id="w-kg" type="number" inputmode="decimal" step="0.1" min="20" max="300" value="${esc(o.kg)}" placeholder="0.0" aria-label="體重，公斤"><small>kg</small></label><button data-a="kg" data-n="0.1" aria-label="加 0.1 公斤">+</button></div>
      <div class="btns ${has ? 'two' : ''}">${has ? '<button class="btn warn" data-a="kgdel">刪除</button>' : ''}<button class="btn pri" data-a="kgsave">儲存</button></div>`;
  }
  if (o.k === 'wday') { const d = toDate(o.day); return `${pHead(`${d.getMonth() + 1} 月 ${d.getDate()} 日喝的水`)}<p class="sub" style="margin-top:0">補記不給經驗值，也不影響連續天數。</p>
    <div class="stepper kgs ml"><button data-a="wstep" data-n="-250" aria-label="減 250 ml">−</button><label><input data-f="ml" type="number" inputmode="numeric" min="0" max="20000" value="${esc(o.ml)}" placeholder="0" enterkeyhint="done" aria-label="當天喝水總量，ml"><small>ml</small></label><button data-a="wstep" data-n="250" aria-label="加 250 ml">+</button></div>
    <div class="btns"><button class="btn pri" data-a="wsave">儲存</button></div>`; }
  if (o.k === 'late') {
    const d = toDate(o.day), a = actOf(o.id), done = new Set(S.logs.filter(l => l.day === o.day).map(l => l.act)), list = acts().filter(x => ['timer', 'check'].includes(x.type) && !S.hidden.includes(x.id));
    return `${pHead(`補記 ${d.getMonth() + 1} 月 ${d.getDate()} 日的活動`)}<p class="sub" style="margin-top:0">補記不給經驗值，也不影響連續天數。</p>
      ${Object.entries(CATS).map(([c, n]) => { const l = list.filter(x => x.cat === c); return l.length ? `<p class="sub">${n.name}</p><div class="chips wrap">${l.map(x => `<button class="chip" style="background:${x.id === o.id ? '' : 'var(--panel2)'}" data-a="lpick" data-k="${esc(x.id)}" aria-pressed="${x.id === o.id}" ${x.type === 'check' && done.has(x.id) ? 'disabled' : ''}>${esc(x.name)}</button>`).join('')}</div>` : ''; }).join('')}
      <div class="lfoot">${a && a.type === 'timer' ? `<div class="stepper"><button data-a="step" data-n="-5" aria-label="減 5 分鐘">−</button><div>${o.min}<small>分鐘</small></div><button data-a="step" data-n="5" aria-label="加 5 分鐘">+</button></div>` : ''}<button class="btn pri" data-a="lsave" ${a ? '' : 'disabled'}>${a ? '補記' + esc(a.name) : '先選一項活動'}</button></div>`;
  }
  if (o.k === 'goal') return `${pHead('每日飲水目標')}
    <div class="stepper"><button data-a="gstep" data-n="-500" aria-label="減 500 ml">−</button><div>${o.goal}<small>ml</small></div><button data-a="gstep" data-n="500" aria-label="加 500 ml">+</button></div>
    <p class="sub">等於 ${o.goal / WATER_UNIT} 瓶，每瓶 ${WATER_UNIT} ml。</p>
    <div class="head"><h2>用身體數據估算</h2></div>
    <div class="dates"><label class="field" style="margin-top:0">體重 kg<input id="g-kg" type="number" inputmode="decimal" step="0.1" value="${esc(o.kg)}"></label><label class="field" style="margin-top:0">每天運動分鐘<input id="g-ex" type="number" inputmode="numeric" value="${esc(o.ex)}"></label></div>
    <button class="toggle" role="switch" aria-checked="${o.hot}" data-a="hot"><span>天氣熱或容易流汗</span><i class="sw"></i></button>
    <div class="btns" style="margin-top:8px"><button class="btn lite" data-a="calc">估算</button></div>
    ${o.res ? `<p class="calc">${o.res}</p>` : ''}
    <p class="sub">算法：體重 × ${WATER_PER_KG[0]} ml（天熱或容易流汗用 ${WATER_PER_KG[1]} ml），運動每 20 分鐘加 ${WATER_PER_MIN * 20} ml。國健署建議 19 歲以上男性每天 2400 ml、女性 2100 ml。只適用一般健康成人；懷孕、哺乳，或有腎臟、心臟疾病時，請依醫師建議。</p>
    <div class="btns"><button class="btn pri" data-a="gsave">儲存目標</button></div>`;
  if (o.k === 'trend') return `${pHead('自訂統計期間')}${chipSet([['days', '最近天數'], ['range', '指定期間']], o.mode, 'tmode')}
    ${o.mode === 'days' ? `<label class="field">最近幾天（1～365）<input id="t-days" type="number" inputmode="numeric" min="1" max="365" value="${esc(o.days)}"></label>`
      : `<div class="dates"><label class="field">開始日期<input id="t-from" type="date" max="${today()}" value="${esc(o.from)}"></label><label class="field">結束日期<input id="t-to" type="date" max="${today()}" value="${esc(o.to)}"></label></div>`}
    <div class="btns"><button class="btn pri" data-a="tsave">套用</button></div>`;
  if (o.k === 'food') {
    const l = mealsOf(o.day), d = toDate(o.day), b = burnOf(o.day), v = deficit(o.day, b), ask = burnAsk(o.day), e = eaten(o.day), tile = (n, x) => `<div>${n}<b>${x}</b></div>`;
    return `${pHead(o.day === today() ? '今天的熱量' : `${d.getMonth() + 1} 月 ${d.getDate()} 日的熱量`)}
      <div class="kc2">${tile('吃進', e ? nf(e) : '—')}${b ? tile(o.day === today() ? '全天消耗' : '預估消耗', nf(b.total)) + tile(o.day === today() && v !== null ? '目前' + defName(v) : defName(v), v === null ? '—' : nf(Math.abs(v))) : `<button ${ask.a}>計算赤字<b class="s">${ask.t}</b></button>`}</div>
      <div class="seg m5" role="group" aria-label="哪一餐">${MEALS.map(([k, n]) => `<button data-a="fmeal" data-k="${k}" aria-pressed="${o.m === k}">${n}</button>`).join('')}</div>
      <label class="field kcal">大卡<input data-f="kcal" type="number" inputmode="numeric" enterkeyhint="done" min="1" max="9999" value="${esc(o.kcal)}"></label>
      <div class="btns ${o.id ? 'two' : ''}" style="margin-top:8px">${o.id ? '<button class="btn" data-a="fcancel">取消修改</button>' : ''}<button class="btn pri" data-a="fadd">${o.id ? '儲存修改' : o.m ? '加入' + mealName(o.m) : '加入'}</button></div>
      ${l.length ? `<div class="flist">${l.map(g => `<p class="sub">${mealName(g.m)}<b>${nf(g.k)}</b></p>` + g.l.map(x => `<div class="log ${x.id === o.id ? 'on' : ''}"><button class="fx" data-a="fedit" data-id="${esc(x.id)}" aria-label="修改 ${nf(x.k)} 大卡">${nf(x.k)}<small>大卡</small></button><button data-a="fdel" data-id="${esc(x.id)}" aria-label="刪除 ${nf(x.k)} 大卡">${ico('trash')}</button></div>`).join('')).join('')}</div>` : ''}`;
  }
  if (o.k === 'body') return `${pHead('身體資料')}<div class="dates"><label class="field" style="margin-top:0">身高 cm<input data-f="h" type="number" inputmode="decimal" step="0.1" min="100" max="250" value="${esc(o.h)}"></label><label class="field" style="margin-top:0">出生年（西元）<input data-f="by" type="number" inputmode="numeric" value="${esc(o.by)}"></label></div>
    <p class="sub">性別</p>${chipSet([['m', '男'], ['f', '女']], o.sex, 'psex')}<p class="sub">運動以外的活動量</p>${LIFE.map(([v, n, t]) => { const kg = S.weight[today()], h = +o.h, by = +o.by, k = kg && okCm(h) && okYear(by) && o.sex ? nf(bmrOf(kg, h, today().slice(0, 4) - by, o.sex) * v) : ''; return `<button class="lvl" data-a="plife" data-k="${v}" aria-pressed="${v === o.life}"><span>${n}<small>${t}</small></span>${k ? `<b>${k}<small>大卡</small></b>` : ''}</button>`; }).join('')}
    <p class="sub">每日消耗 = 靜止代謝 × 活動量（${LIFE.map(l => l[0]).join('、')}）+ 當天記錄的運動。靜止代謝用 Mifflin-St Jeor 公式，體重取當天早晨的數字，沒量的日子不計算。結果是估計值，和實際可能差一成以上。</p>
    <div class="btns"><button class="btn pri" data-a="psave">儲存</button></div>`;
  if (o.k === 'manage') return `${pHead('管理活動')}<p class="sub">關閉後不會出現在清單，已有的紀錄會保留。</p>${acts().map(a => `<button class="toggle" role="switch" aria-checked="${!S.hidden.includes(a.id)}" data-a="hide" data-id="${esc(a.id)}">${ico(a.icon)}<span>${esc(a.name)}</span><i class="sw"></i></button>`).join('')}`;
  if (o.k === 'edit') {
    const e = o.e;
    return `${pHead(e.id ? '編輯活動' : '新增自訂活動')}
    <label class="field">名稱<input id="e-name" maxlength="20" value="${esc(e.name)}" autocomplete="off"></label>
    <p class="sub">分類</p>${chipSet(Object.entries(CATS).map(([k, c]) => [k, c.name]), e.cat, 'ecat')}
    <p class="sub">方式</p>${chipSet([['timer', '計時'], ['check', '每天打卡一次']], e.type, 'etype')}
    <p class="sub">難度</p>${chipSet([1, 2, 3, 4, 5].map(n => [n, String(n)]), e.diff, 'ediff')}
    ${e.type === 'timer' && e.cat !== 'move' ? `<p class="sub">預設時間</p>${chipSet([10, 15, 20, 30, 45, 60].map(n => [n, n + ' 分']), e.min, 'emin')}` : ''}
    <div class="gain"><span>${e.type === 'timer' ? '每分鐘' : '每次'}</span><b>+${e.type === 'timer' ? RATE[e.diff] : CHECK[e.diff]}</b></div>
    <div class="btns ${e.id ? 'two' : ''}">${e.id ? '<button class="btn warn" data-a="edel">刪除</button>' : ''}<button class="btn pri" data-a="esave">儲存</button></div>`;
  }
  const a = actOf(o.id), fav = S.favs.includes(a.id);
  const head = pHead(esc(a.name), `${a.own ? `<button class="ib" data-a="edit" aria-label="編輯活動">${ico('diary')}</button>` : ''}<button class="ib ${fav ? 'on' : ''}" data-a="fav" data-id="${esc(a.id)}" aria-pressed="${fav}" aria-label="設為常用">${ico('star')}</button>`);
  const per = a.type === 'timer' ? `每分鐘 ${RATE[a.diff]} EXP` : a.type === 'check' ? `每次 ${checkExp(a)} EXP` : `每 ${WATER_UNIT} ml ${WATER_EXP} EXP`;
  const info = `<div class="stat"><span>難度 ${diffBars(a.diff)}</span><span>${per}</span></div>${a.note ? `<p class="sub">${a.note}</p>` : ''}`;
  const pct = streakPct();
  if (a.type === 'water') return `${head}${info}<div class="w-bts">${bottles()}</div><div class="gain"><span>${waterLeft()}</span><b>${waterMl()} ml</b></div>
    <p class="sub">每次加入的水量</p>${chipSet([100, 250, 500].map(n => [n, n + ' ml']), S.cup, 'cup')}
    <div class="btns two"><button class="btn" data-a="drink" data-n="-${S.cup}" ${waterMl() ? '' : 'disabled'}>減 ${S.cup}</button><button class="btn pri" data-a="drink" data-n="${S.cup}">加 ${S.cup}</button></div><div class="btns" style="margin-top:8px"><button class="btn" data-a="goal">每日目標 ${S.goal} ml</button></div>`;
  if (a.type === 'check') { const d = doneToday(a.id).length; return `${head}${info}<div class="gain"><span>${d ? '今天已完成' : pct ? `含連續加成 ${pct}%` : '完成可得'}</span><b>+${d ? doneToday(a.id)[0].exp : gainOf(a).exp}</b></div><div class="btns"><button class="btn ${d ? '' : 'pri'}" data-a="checkin" data-id="${esc(a.id)}">${d ? '取消今天的打卡' : '完成'}</button></div>`; }
  const g = gainOf(a, o.min, o.focus);
  if (counts(a)) return `${head}${info}
    <div class="btns"><button class="btn pri" data-a="start">開始計時</button></div>
    <p class="sub">已經做完的話，選分鐘數補登</p>${chipSet([15, 30, 45, 60, 90, 120].map(n => [n, String(n)]), o.min, 'dur')}
    <div class="stepper"><button data-a="step" data-n="-5" aria-label="減 5 分鐘">−</button><div>${o.min}<small>分鐘</small></div><button data-a="step" data-n="5" aria-label="加 5 分鐘">+</button></div>
    <div class="btns" style="margin-top:8px"><button class="btn" data-a="manual">補登 ${o.min} 分鐘，+${g.exp} EXP</button></div>`;
  return `${head}${info}
    <p class="sub">時間</p>${chipSet([10, 15, 25, 30, 45, 60, 90].map(n => [n, String(n)]), o.min, 'dur')}
    <div class="stepper"><button data-a="step" data-n="-5" aria-label="減 5 分鐘">−</button><div>${o.min}<small>分鐘</small></div><button data-a="step" data-n="5" aria-label="加 5 分鐘">+</button></div>
    <button class="toggle" role="switch" aria-checked="${o.focus}" data-a="focus" ${a.lock ? 'disabled' : ''}>${ico('lock')}<span>專注模式，經驗值 +${FOCUS_BONUS}%<small>${a.lock ? '固定開啟。' : ''}切換到其他畫面，進度就會歸零</small></span><i class="sw"></i></button>
    <div class="gain"><span>完成可得${pct ? `，含連續加成 ${pct}%` : ''}</span><b>+${g.exp}</b></div>
    <div class="btns ${a.lock ? '' : 'two'}">${a.lock ? '' : `<button class="btn" data-a="manual">已經做完，補登</button>`}<button class="btn pri" data-a="start">開始</button></div>`;
}
function drawSheet(first) {
  const el = $('#sheet'), old = $('.panel'), top = first ? ui.sheet.top || 0 : old ? old.scrollTop : 0, inner = !first && $('.panel .scroll') ? $('.panel .scroll').scrollTop : 0, f = document.activeElement, sel = f && el.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"]` + (f.dataset.k ? `[data-k="${CSS.escape(f.dataset.k)}"]` : '') + (f.dataset.id ? `[data-id="${CSS.escape(f.dataset.id)}"]` : '') : '';
  el.hidden = false;
  el.innerHTML = `<div class="panel ${FULL.has(ui.sheet.k) ? 'full p-' + ui.sheet.k : ''}" role="dialog" aria-modal="true" tabindex="-1" ${first ? '' : 'style="animation:none"'}>${sheetHtml(ui.sheet)}</div>`;
  $('.panel').scrollTop = top; if (inner) $('.panel .scroll').scrollTop = inner; showSubs(); lockBody();
  const back = !first && sel && el.querySelector(sel); (back || $('.panel')).focus({ preventScroll: true });
}
// 記帳選了分類後，把展開的細項捲進畫面
function showSubs() { const s = $('.panel .scroll'), b = $('.subs'), k = ui.sheet.cat; if (!s || !b || ui.sheet.shown === k) return; ui.sheet.shown = k; const t = b.offsetTop - s.offsetTop, h = s.clientHeight; if (t + b.offsetHeight > s.scrollTop + h || t < s.scrollTop) s.scrollTop = Math.min(t - 68, t + b.offsetHeight - h + 4); }
const confirmBox = o => openSheet({ k: 'confirm', ...o });
function openAct(id) {
  const a = actOf(id); if (!a) return;
  if (a.type === 'timer' && T()) { if (T().act === id) return openTimer(); toast('請先結束進行中的計時'); return; }
  if (a.type === 'weight') return A.weigh({ k: today() });
  if (a.type === 'food') return A.food({ k: today(), add: 1 });
  const l = S.last[id] || {};
  openSheet({ k: 'act', id, min: l.min || a.min, focus: focusOf(a) });
}

/* ───── 結算、升級、提示 ───── */
let afterOver = null;
function showOver(cls, html, next) { afterOver = next || null; const o = $('#over'); o.className = cls; o.innerHTML = `<div class="o-in" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; o.hidden = false; o.scrollTop = 0; guard(); lockBody(); $('.o-in').focus({ preventScroll: true }); }
function closeOver() { const n = afterOver; afterOver = null; $('#over').hidden = true; lockBody(); if (n) n(); }
function showResult(r, again) {
  const l = r.log;
  showOver('', `<h2>行動完成</h2><p>${esc(l.name)}，${l.min} 分鐘</p><div class="o-body"><div class="o-big">+${l.exp}<small>EXP</small></div>
    <div class="lines"><div><span>行動時間</span><b>+${l.base}</b></div>${l.fb ? `<div><span>專注模式加成</span><b>+${l.fb}</b></div>` : ''}${l.sb ? `<div><span>連續行動加成</span><b>+${l.sb}</b></div>` : ''}</div></div>
    <div class="btns ${again ? 'two' : ''}">${again ? '<button class="btn" data-a="repeat">再來一輪</button>' : ''}<button class="btn pri" data-a="over">確認</button></div>`,
    r.after > r.before ? () => showLevel(r.before, r.after) : null);
  ui.repeat = again;
}
function showLevel(a, b) {
  buzz([60, 60, 160]); chime();
  showOver('lvup', `<h2>等級提升</h2><div class="o-body"><div class="o-big">${b}</div><div class="lines"><div><span>等級</span><b>${a} → ${b}</b></div><div><span>下一級需要</span><b>${need(b)} EXP</b></div></div></div><div class="btns"><button class="btn" data-a="over">繼續前進</button></div>`);
}
let toastT = 0, undoFn = null;
function clearToast() { clearTimeout(toastT); undoFn = null; $('#toast').innerHTML = ''; }
function toast(text, exp, undo) {
  clearTimeout(toastT); undoFn = undo || null;
  $('#toast').innerHTML = `<div class="toast">${exp ? `<b>+${exp}</b>` : ''}<span>${esc(text)}</span>${undo ? '<button data-a="undo">復原</button>' : ''}</div>`;
  toastT = setTimeout(() => { $('#toast').innerHTML = ''; undoFn = null; }, undo ? 5000 : 2800);
}

/* 手機返回鍵：先關面板，不直接離開 App */
function guard() { if (!history.state || !history.state.g) history.pushState({ g: 1 }, ''); }
window.addEventListener('popstate', () => {
  const hello = ui.sheet && ui.sheet.k === 'hello';
  if (hello) return guard();
  if (ui.sheet) leaveSheet();
  else if (!$('#over').hidden) closeOver();
  else if (ui.timer && T()) { if (T().focus && !T().broken) { guard(); A.giveup(); return; } if (T().broken) endTimer(); else A.min(); }
  if (ui.sheet || ui.timer || !$('#over').hidden) guard();
});

/* ───── 備份 ───── */
async function exportData() {
  const name = `晉升計畫備份-${today()}.json`, text = JSON.stringify({ ...S, active: null });
  shareFile(name, text, 'application/json', '已下載備份檔');
}
async function shareFile(name, text, type, done) {
  const file = new File([text], name, { type });
  try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const u = URL.createObjectURL(file), l = document.createElement('a'); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
  toast(done);
}
$('#file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let d = null; try { d = normalise(JSON.parse(await f.text())); } catch (x) { }
  if (!d) return toast('這不是晉升計畫的備份檔');
  const l = levelOf(sumBy(d.logs, x => x.exp));
  confirmBox({ title: '還原這份備份？', text: `備份內容：等級 ${l.lv}，${d.logs.length} 筆紀錄、${d.book.tx.length} 筆帳目。目前手機上的資料會全部被取代。`, yes: '還原', danger: true, fn() { d.active = null; d.onboarded = true; S = d; shown = null; ui.timer = false; holdScreen(false); save(); render(); toast('已還原備份'); } });
});

/* ───── 操作 ───── */
const O = () => ui.sheet;
const A = {
  tab(d) { ui.tab = d.k; ui.month = ui.day = ui.bm = ui.bd = ui.bcal = null; ui.ball = ui.more = ui.wAll = false; ui.pi = null; render(); scrollTo(0, 0); },
  filter(d) { ui.filter = d.k; render(); },
  open(d) { openAct(d.id); },
  quick(d) { const a = actOf(d.id); a.type === 'water' ? drink(S.cup) : a.type === 'check' ? quickCheck(d.id) : counts(a) && !T() ? startTimer(a.id) : openAct(d.id); },
  goal() { openSheet({ k: 'goal', goal: S.goal, kg: lastKg() || '', ex: S.body.ex || '', hot: S.body.hot, res: '' }); },
  gstep(d) { keepGoal(); O().goal = clamp(O().goal + +d.n, 500, 6000); drawSheet(); },
  hot() { keepGoal(); O().hot = !O().hot; drawSheet(); },
  calc() {
    keepGoal(); const o = O(), kg = +o.kg, ex = Math.round(+o.ex || 0);
    if (!okKg(kg)) return toast('請輸入 20 到 300 公斤的體重'); if (ex < 0 || ex > 300) return toast('運動時間請輸入 0 到 300 分鐘');
    const c = calcWater(kg, ex, o.hot); o.goal = c.goal;
    o.res = `${kg} × ${WATER_PER_KG[o.hot ? 1 : 0]}${ex ? ` + ${ex} × ${WATER_PER_MIN}` : ''} = ${c.raw} ml，取最接近的整瓶，目標 ${c.goal} ml。`; drawSheet();
  },
  gsave() { keepGoal(); const o = O(); let got = 0; closeSheet(); const r = commit(() => { S.goal = o.goal; Object.assign(S.body, { ex: clamp(Math.round(+o.ex || 0), 0, 300), hot: o.hot }); got = syncWater(); }); toast(`每日目標 ${S.goal} ml`, got); if (r.after > r.before) showLevel(r.before, r.after); },
  // 過去日期的喝水：直接改總量
  wday(d) { const v = waterMl(d.k); pushSheet({ k: 'wday', day: d.k, ml: v || '', was: v || 0 }); const i = $('[data-f=ml]'); if (i) { i.focus(); i.select(); } },
  wstep(d) { O().ml = clamp((+O().ml || 0) + +d.n, 0, 20000); drawSheet(); },
  wsave() { const o = O(), v = Math.round(+o.ml || 0), old = S.water.days[o.day], put = x => { commit(() => { if (x) S.water.days[o.day] = x; else delete S.water.days[o.day]; }); }; if (v < 0 || v > 20000) return toast('水量請輸入 0 到 20000 ml'); backSheet(); put(v); buzz(15); toast(v ? `已補記喝水 ${nf(v)} ml` : '已清除喝水紀錄', 0, () => put(old)); },
  late(d) { pushSheet({ k: 'late', day: d.k, id: '', min: 30 }); },
  lpick(d) { const a = actOf(d.k), l = S.last[d.k]; Object.assign(O(), { id: d.k, min: l ? l.min : a.min || 30 }); drawSheet(); },
  lsave() { const o = O(), a = actOf(o.id); if (!a) return toast('先選一項活動'); const log = { ...newLog(a, a.type === 'timer' ? o.min : 0), day: o.day, t: toDate(o.day).getTime() + 432e5 + S.logs.filter(l => l.day === o.day).length, base: 0, fb: 0, sb: 0, exp: 0, late: true }; backSheet(); commit(() => S.logs.push(log)); buzz(15); toast('已補記：' + a.name, 0, () => removeLog(log.id)); },
  weigh(d) { const v = S.weight[d.k] ?? lastKg(d.k); pushSheet({ k: 'weight', day: d.k, kg: v ? kgText(v) : '', was: v ? kgText(v) : '' }); const i = $('#w-kg'); if (i) { i.focus(); i.select(); } },
  kg(d) { const v = +$('#w-kg').value; if (!v) return $('#w-kg').focus(); $('#w-kg').value = kgText(clamp(v + +d.n, 20, 300)); },
  kgsave() { const v = Math.round(+$('#w-kg').value * 10) / 10, day = O().day; if (!okKg(v)) return toast('請輸入 20 到 300 公斤的體重'); backSheet(); saveWeight(day, v); if (O()) drawSheet(); },
  kgdel() { const day = O().day; backSheet(); saveWeight(day, null); if (O()) drawSheet(); },
  pickmonth() { openSheet({ k: 'month', y: +(ui.month || today()).slice(0, 4) }); },
  year(d) { O().y += +d.n; drawSheet(); },
  gomonth(d) { const now = today(); if (O().book) { ui.bm = d.k; ui.bd = null; ui.ball = ui.more = false; closeSheet(); return render(); } ui.month = d.k; ui.day = now.startsWith(d.k) ? now : d.k + '-01'; closeSheet(); render(); },
  close() { leaveSheet(); },
  yes() { const f = O().fn; backSheet(); f(); },
  fav(d) { S.favs = S.favs.includes(d.id) ? S.favs.filter(x => x !== d.id) : [...S.favs, d.id]; save(); drawSheet(); render(); },
  begin() { S.onboarded = true; save(); closeSheet(); render(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); },
  hide(d) { S.hidden = S.hidden.includes(d.id) ? S.hidden.filter(x => x !== d.id) : [...S.hidden, d.id]; save(); drawSheet(); render(); },
  manage() { openSheet({ k: 'manage' }); },
  new() { openSheet({ k: 'edit', e: { id: '', name: '', cat: CATS[ui.filter] ? ui.filter : 'health', type: 'timer', diff: 2, min: 30 } }); },
  edit() { openSheet({ k: 'edit', e: { ...actOf(O().id) } }); },
  ecat(d) { keepName(); O().e.cat = d.k; drawSheet(); }, etype(d) { keepName(); O().e.type = d.k; drawSheet(); },
  ediff(d) { keepName(); O().e.diff = +d.k; drawSheet(); }, emin(d) { keepName(); O().e.min = +d.k; drawSheet(); },
  esave() {
    keepName(); const e = O().e; e.name = e.name.trim(); if (!e.name) { toast('請輸入活動名稱'); $('#e-name').focus(); return; }
    if (T() && T().act === e.id) return toast('請先結束進行中的計時');
    const a = { ...e, id: e.id || 'c' + uid(), icon: 'hex', note: '', own: true };
    if (e.id) { S.custom = S.custom.map(x => x.id === e.id ? a : x); delete S.last[a.id]; } else { S.custom.push(a); S.favs.push(a.id); }
    save(); closeSheet(); render(); toast('已儲存：' + a.name);
  },
  edel() { const e = O().e; if (T() && T().act === e.id) return toast('請先結束進行中的計時'); confirmBox({ title: '刪除這個活動？', text: '已獲得的經驗值與紀錄會保留。', yes: '刪除', danger: true, fn() { S.custom = S.custom.filter(x => x.id !== e.id); S.favs = S.favs.filter(x => x !== e.id); save(); render(); } }); },
  cup(d) { S.cup = +d.k; save(); drawSheet(); render(); },
  drink(d) { drink(+d.n); },
  checkin(d) { closeSheet(); quickCheck(d.id); },
  dur(d) { O().min = +d.k; drawSheet(); },
  step(d) { const a = actOf(O().id); O().min = clamp(O().min + +d.n, MIN_MINUTES, a && counts(a) ? capOf(a) : 180); drawSheet(); },
  focus() { O().focus = !O().focus; drawSheet(); },
  start() { const o = O(); startTimer(o.id, o.min, o.focus); },
  manual() { const o = O(); S.last[o.id] = { min: o.min, focus: o.focus }; closeSheet(); const r = award(actOf(o.id), { min: o.min }); announce(r, () => removeLog(r.log.id)); },
  timer() { openTimer(); }, min() { ui.timer = false; drawTimer(); render(); }, pause() { pauseTimer(); },
  finish() { if (doneMin(T()) < leastMin(T())) confirmBox({ title: '現在結束？', text: `未滿 ${leastMin(T())} 分鐘，不會獲得經驗值。`, no: '繼續計時', yes: '結束', danger: true, fn: finishTimer }); else finishTimer(); },
  giveup() { confirmBox({ title: '放棄這次專注？', text: '目前的進度會歸零，不會獲得經驗值。', no: '繼續專注', yes: '放棄', danger: true, fn: endTimer }); },
  quit() { endTimer(); }, again() { restartFocus(); },
  repeat() { const a = ui.repeat; afterOver = null; $('#over').hidden = true; startTimer(a.act, a.min, a.focus); lockBody(); },
  over() { closeOver(); },
  undo() { const f = undoFn; $('#toast').innerHTML = ''; undoFn = null; if (f) { f(); toast('已復原'); } },
  month(d) { const m = toDate((ui.month || today().slice(0, 7)) + '-01'); m.setMonth(m.getMonth() + +d.n); ui.month = ymd(m).slice(0, 7); render(); },
  day(d) { ui.day = d.k; ui.month = d.k.slice(0, 7); render(); },
  dellog(d) { const l = S.logs.find(x => x.id === d.id); confirmBox({ title: '刪除這筆紀錄？', text: l.late ? `${esc(l.name)}，補記的紀錄。` : `${esc(l.name)}，將扣回 ${l.exp} EXP。`, yes: '刪除', danger: true, fn: () => removeLog(d.id) }); },
  tdays(d) { if (d.k === 'all') S.trend.mode = 'all'; else Object.assign(S.trend, { mode: 'days', days: +d.k }); ui.pi = null; save(); render(); },
  tacts() { S.wt.k = 'acts'; save(); A.tab({ k: 'trend' }); },
  titem(d) { S.wt.k = d.k; ui.pi = null; ui.wAll = ui.trendAll = false; save(); render(); },
  tkcal() { S.wt.k = 'kcal'; save(); A.tab({ k: 'trend' }); },
  food(d) { const m = d.m || (d.k === today() ? mealNow() : ''); openSheet({ k: 'food', day: d.k, m, id: '', kcal: '' }); if (m && (d.add || d.m && !(S.food[d.k] || []).some(x => x.m === m))) $('[data-f=kcal]').focus(); },
  fmeal(d) { const o = O(); o.m = d.k; drawSheet(); if (!o.id && !o.kcal) $('[data-f=kcal]').focus(); },
  fcancel() { Object.assign(O(), { id: '', kcal: '', was: '' }); drawSheet(); },
  fedit(d) { const o = O(), x = S.food[o.day].find(x => x.id === d.id); Object.assign(o, { id: x.id, m: x.m || '', kcal: x.k, was: [x.k, x.m || ''].join('|') }); drawSheet(); },
  fadd() { const o = O(), k = Math.round(+o.kcal); if (!o.m && !o.id) return toast('先選是哪一餐'); if (!okKcal(k)) { toast('熱量請輸入 1 到 9999 大卡'); return $('[data-f=kcal]').focus(); } const x = { id: o.id || uid(), m: o.m, k, t: Date.now() }; const had = !!o.id; Object.assign(o, { id: '', kcal: '', was: '' }); saveFood(o.day, had ? S.food[o.day].map(y => y.id === x.id ? { ...y, m: x.m, k } : y) : [...(S.food[o.day] || []), x], had ? '已修改' : `${mealName(o.m)}已加入 ${nf(k)} 大卡`); },
  fdel(d) { const o = O(); if (o.id === d.id) Object.assign(o, { id: '', kcal: '', was: '' }); saveFood(o.day, S.food[o.day].filter(x => x.id !== d.id), '已刪除'); },
  body() { const b = S.body; pushSheet({ k: 'body', h: b.h || '', by: b.by || '', sex: b.sex, life: b.life, was: [b.h || '', b.by || '', b.sex, b.life].join('|') }); },
  psex(d) { O().sex = d.k; drawSheet(); }, plife(d) { O().life = +d.k; drawSheet(); },
  psave() { const o = O(), h = Math.round(+o.h * 10) / 10, by = +o.by; if (!okCm(h)) return toast('身高請輸入 100 到 250 公分'); if (!okYear(by)) return toast('請輸入西元出生年，例如 2002'); if (!o.sex) return toast('請選擇性別，公式需要用到'); Object.assign(S.body, { h, by, sex: o.sex, life: o.life }); save(); backSheet(); render(); toast('已儲存身體資料'); },
  tunit(d) { S.trend.unit = d.k; save(); render(); },
  tall() { ui.trendAll = !ui.trendAll; render(); },
  wunit(d) { S.wt.unit = d.k; ui.pi = null; save(); render(); }, wall() { ui.wAll = !ui.wAll; render(); },
  tcustom() { const t = S.trend, now = today(); openSheet({ k: 'trend', mode: t.mode === 'range' ? 'range' : 'days', days: t.days, from: t.from || now.slice(0, 8) + '01', to: t.to || now }); },
  tmode(d) { keepTrend(); O().mode = d.k; drawSheet(); },
  tsave() {
    keepTrend(); const o = O(), now = today();
    if (o.mode === 'days') {
      const n = +o.days; if (!Number.isInteger(n) || n < 1 || n > 365) return toast('天數請輸入 1 到 365');
      Object.assign(S.trend, { mode: 'days', days: n }); ui.pi = null;
    } else {
      if (!isDay(o.from) || !isDay(o.to)) return toast('請選擇開始與結束日期');
      const [a, b] = [o.from, o.to].sort(); if (b > now) return toast('結束日期不能晚於今天');
      Object.assign(S.trend, { mode: 'range', from: a, to: b }); ui.pi = null;
    }
    save(); closeSheet(); render();
  },
  set(d) { S.set[d.k] = !S.set[d.k]; save(); render(); },
  grace() { S.set.grace = { 0: 5, 5: 15, 15: 0 }[S.set.grace]; save(); render(); },
  install() { openSheet({ k: 'install' }); },
  tipoff() { S.tipOff = true; save(); render(); },
  async doinstall() { const p = ui.prompt; ui.prompt = null; closeSheet(); p.prompt(); },
  export() { exportData(); }, import() { $('#file').click(); },
  reset() { confirmBox({ title: '清除全部紀錄？', text: '等級、紀錄、體重、熱量、帳目與自訂活動都會刪除，無法復原。建議先備份。', yes: '全部清除', danger: true, fn() { S = fresh(); shown = null; ui.timer = false; holdScreen(false); save(); drawTimer(); render(); openSheet({ k: 'hello' }); } }); }
};
Object.assign(A, BookActions);
function keepGoal() { for (const k of ['kg', 'ex']) { const i = $('#g-' + k); if (i) O()[k] = i.value; } }
function keepTrend() { for (const k of ['days', 'from', 'to']) { const i = $('#t-' + k); if (i) O()[k] = i.value; } }
function keepName() { const i = $('#e-name'); if (i) O().e.name = i.value; }
document.addEventListener('click', e => {
  if (e.target.id === 'sheet' && ui.sheet.k !== 'hello') return leaveSheet();
  keepFields();
  const b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b.dataset);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ui.sheet && ui.sheet.k !== 'hello') return leaveSheet();
  if (e.key !== 'Enter' || e.isComposing || !ui.sheet || e.target.tagName !== 'INPUT') return;
  const f = { food: 'fadd', weight: 'kgsave', wday: 'wsave', body: 'psave' }[ui.sheet.k]; if (!f) return;
  e.preventDefault(); keepFields(); A[f]();
});
// iPhone 會忽略 viewport 的禁止縮放，要另外擋掉雙指手勢
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
// 手機鍵盤跳出時，把面板推到鍵盤上方，按鈕才不會被蓋住
function fitKeyboard(h) { const v = h > 120 ? Math.round(h) : 0; if (v === fitKeyboard.v) return; fitKeyboard.v = v; document.documentElement.style.setProperty('--kb', v + 'px'); const f = document.activeElement; if (v && f && f.closest && f.closest('.panel')) f.scrollIntoView({ block: 'nearest' }); }
if (window.visualViewport) { const vv = window.visualViewport, fit = () => fitKeyboard(vv.scale > 1.01 ? 0 : window.innerHeight - vv.height - vv.offsetTop); vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ui.prompt = e; });
window.addEventListener('storage', e => { if (e.key === KEY) { S = load(); if (!T()) ui.timer = false; drawTimer(); render(); } });

/* ───── 啟動 ───── */
if (T() && T().focus) { ui.timer = true; if (T().run) breakFocus(T().hid || Date.now()); }   // 專注途中頁面被關掉或重新整理也算離開
const auto = runRecur();
save();
render(); drawTimer();
if (auto) toast(`已自動記入 ${auto} 筆固定收支`);
if (!S.onboarded) openSheet({ k: 'hello' });
let curDay = today();
setInterval(() => { tick(); if (today() !== curDay) { curDay = today(); if (runRecur()) save(); if (!document.hidden && !ui.sheet) render(); } }, 500);
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
