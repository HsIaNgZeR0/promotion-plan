// 規則測試：node tests/logic.js（用最小的假 DOM 載入 App，控制時間來驗證）
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const code = fs.readFileSync(root + '/js/data.js', 'utf8') + '\n' + fs.readFileSync(root + '/js/ledger.js', 'utf8').replace(/^'use strict';/m, '') + '\n' + fs.readFileSync(root + '/js/app.js', 'utf8').replace(/^'use strict';/, '')
  + '\n;globalThis.X={A,ui,mealNow,defSay,DIRTY,award,actOf,streak,streakPct,levelOf,total,calcWater,saveWeight,calcExp,pressKey,runRecur,bookStats,bookRange,balanceStats,weightData,sumData,kcalData,burnOf,deficit,mealsOf,eaten,nextDue,suggest,sortedCats,dropCat,normBook,dueDay,normalise,fresh,drink,startTimer,elapsed,tick,finishTimer,pauseTimer,onHide,onShow,removeLog,commit,gainOf,waterMl,today,dayOf,trendData,focusOf,get S(){return S},set S(v){S=v}};';
let now = new Date(2026, 11, 25, 12, 0, 0).getTime();
function boot(store = {}) {
  const el = () => new Proxy({ style: { setProperty() { } }, classList: { add() { }, remove() { }, toggle() { } }, dataset: {}, hidden: true, innerHTML: '', focus() { }, select() { }, setAttribute() { }, addEventListener() { }, querySelector: () => null, scrollLeft: 0, isConnected: false, contains: () => false, scrollIntoView() { }, offsetWidth: 0, click() { } }, { set(t, k, v) { t[k] = v; return true; } });
  const els = {}, D = class extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } };
  const doc = { hidden: false, querySelector: s => els[s] = els[s] || el(), addEventListener() { }, body: el(), createElement: el, activeElement: null };
  const ctx = { document: doc, navigator: {}, location: { protocol: 'file:' }, history: { state: null, pushState() { } }, matchMedia: () => ({ matches: false }), localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, setInterval() { }, setTimeout() { }, clearTimeout() { }, scrollTo() { }, scrollBy() { }, CSS: { escape: x => x }, Date: D, console };
  ctx.window = ctx; ctx.addEventListener = () => { };
  vm.createContext(ctx); vm.runInContext(code, ctx); ctx.X.doc = doc; ctx.X.store = store; ctx.X.S.onboarded = true; return ctx.X;
}
const MIN = 60000, DAY = 86400000, T0 = now;
const tests = {
  '難度越高每分鐘經驗值越多'() { const x = boot(); const g = id => x.gainOf(x.actOf(id), 30, false).base; assert(g('walk') < g('bike') && g('bike') < g('climb') && g('climb') < g('run') && g('climb') === g('badminton') && g('gym') === g('run')); assert.equal(g('run'), 75);
    assert.equal(x.actOf('walk') && ['walk', 'bike', 'climb', 'gym', 'badminton', 'run'].every(k => x.actOf(k).cat === 'move'), true); for (const k of ['stretch', 'ball', 'swim', 'hiit']) assert.equal(x.actOf(k), undefined); },
  '每 500 ml 給一次到目標為止，水量持續累計，復原會扣回'() {
    const x = boot(), n = () => x.S.logs.filter(l => l.act === 'water').length;
    x.drink(250); assert.equal(n(), 0); x.drink(250); assert.equal(n(), 1); assert.equal(x.total(), 5); for (let i = 0; i < 5; i++) x.drink(500);
    assert.equal(x.waterMl(), 3000); assert.equal(n(), 4); x.drink(-500); assert.equal(n(), 4); x.drink(-1000); assert.equal(n(), 3); x.removeLog(x.S.logs[0].id); assert.equal(x.waterMl(), 1000); assert.equal(n(), 2);
    x.S.goal = 3000; x.drink(2000); assert.equal(n(), 6); x.S.goal = 1000; x.drink(500); assert.equal(n(), 6);
  },
  '飲水目標估算'() { const x = boot(); assert.deepEqual({ ...x.calcWater(60, 30, false) }, { raw: 2100, goal: 2000 }); assert.deepEqual({ ...x.calcWater(70, 60, true) }, { raw: 3050, goal: 3000 }); },
  '早晨體重：當天給一次經驗值，補記不給，刪除會收回'() {
    const x = boot(), y = x.dayOf(T0 - DAY); x.saveWeight(y, 61.5); assert.equal(x.total(), 0); x.saveWeight(x.today(), 62.3); x.saveWeight(x.today(), 62.1); assert.equal(x.total(), 10); assert.equal(x.S.weight[x.today()], 62.1);
    x.removeLog(x.S.logs[0].id); assert.equal(x.S.weight[x.today()], undefined); assert.equal(x.S.weight[y], 61.5); assert.equal(x.total(), 0);
    const s = x.normalise({ logs: [], water: { days: {} }, weight: { '2026-12-01': 60, '2026-12-02': '<b>', '2026-12-03': 999 } }); assert.equal(Object.keys(s.weight).length, 1);
  },
  '舊版喝水紀錄轉換後經驗值不變'() {
    const x = boot(), s = x.normalise({ logs: [{ id: 'a', t: T0, day: '2026-12-24', act: 'water', cat: 'health', name: '喝水 1000 ml', base: 20, sb: 3, exp: 23 }, { id: 'b', t: T0, day: '2026-12-25', act: 'water', cat: 'health', name: '喝水 1000 ml', base: 20, exp: 20 }], favs: ['water'], water: { day: '2026-12-25', ml: 1500 } });
    assert.equal(s.logs.length, 4); assert.equal(s.logs.reduce((a, l) => a + l.exp, 0), 43); assert.equal(s.water.days['2026-12-24'], 1000); assert.equal(s.water.days['2026-12-25'], 1500); assert(s.favs.includes('weight'));
    const again = x.normalise(JSON.parse(JSON.stringify(s))); assert.equal(again.logs.length, 4);
  },
  '專注完成給經驗值與加成'() { const x = boot(); x.startTimer('homework', 25, true, '課業'); now += 24 * MIN; x.tick(); assert(x.S.active); now += MIN; x.tick(); assert.equal(x.S.active, null); const l = x.S.logs.find(l => l.act === 'homework'); assert.equal(l.exp, 60); assert.equal(l.min, 25); },
  '專注中離開畫面立即歸零'() { const x = boot(); x.startTimer('homework', 25, true, '課業'); now += 20 * MIN; x.doc.hidden = true; x.onHide(); assert.equal(x.elapsed(), 0); assert.equal(x.S.active.broken, 20 * MIN); now += 10 * MIN; x.doc.hidden = false; x.onShow(); x.tick(); assert.equal(x.S.logs.length, 0); x.A.again(); assert(x.S.active.run && x.elapsed() === 0); },
  '緩衝秒數內回來不歸零，超過就歸零'() { const x = boot(); x.S.set.grace = 5; x.startTimer('homework', 25, true, ''); now += 5 * MIN; x.onHide(); now += 4000; x.onShow(); assert(!x.S.active.broken); x.onHide(); now += 6000; x.onShow(); assert(x.S.active.broken); },
  '專注中重新整理或關閉頁面也會歸零'() { const x = boot(); x.startTimer('homework', 25, true, ''); now += 9 * MIN; const y = boot(x.store); assert(y.S.active.broken); assert.equal(y.S.logs.length, 0); },
  '一般計時可在背景與重開後繼續'() { const x = boot(); x.startTimer('run', 30, false, ''); now += 10 * MIN; x.onHide(); const y = boot(x.store); now += 10 * MIN; y.pauseTimer(); now += 60 * MIN; assert.equal(Math.round(y.elapsed() / MIN), 20); y.pauseTimer(); now += 5 * MIN; y.finishTimer(); assert.equal(y.S.logs.find(l => l.act === 'run').min, 25); },
  '一般計時最多累計兩倍，未滿 5 分鐘不給'() { const x = boot(); x.startTimer('reading', 30, false, ''); now += 9 * 60 * MIN; x.finishTimer(); assert.equal(x.S.logs.find(l => l.act === 'reading').min, 60); x.startTimer('reading', 30, false, ''); now += 4 * MIN; x.finishTimer(); assert.equal(x.S.logs.filter(l => l.act === 'reading').length, 1); },
  '運動依實際分鐘給分，沒有目標時間'() {
    const x = boot(), last = () => x.S.logs.at(-1); x.startTimer('run', 30, true); assert.deepEqual([x.S.active.min, x.S.active.focus, x.S.active.open], [0, false, 180]);
    now += 7.5 * MIN; x.tick(); x.finishTimer(); assert.deepEqual([last().min, last().base, last().fb], [7, 18, 0]);
    x.startTimer('walk'); now += 1.2 * MIN; x.finishTimer(); assert.deepEqual([last().act, last().min, last().base], ['walk', 1, 1]);
    x.startTimer('walk'); now += .9 * MIN; x.finishTimer(); assert.equal(x.S.logs.length, 2);
    x.startTimer('gym'); now += 60 * MIN; const y = boot(x.store); assert.equal(y.S.active.open, 180); now += 30 * MIN; y.finishTimer(); assert.equal(y.S.logs.at(-1).min, 90);
    for (const [k, m] of [['walk', 180], ['bike', 300], ['climb', 600]]) { x.startTimer(k); now += 20 * 60 * MIN; x.tick(); x.finishTimer(); assert.equal(last().min, m); }
  },
  '移除的運動：舊紀錄、經驗值和消耗不變，打球的星號換成羽球'() {
    const x = boot(), d = '2026-12-25', b = { h: 171, by: 2006, sex: 'm', life: 1.375 }, s = act => x.normalise({ logs: [{ id: '1', t: T0, day: d, act, cat: 'move', name: '游泳', min: 60, exp: 150 }], favs: ['ball', 'swim', 'run'], custom: [], body: b, weight: { [d]: 60 } });
    x.S = s('swim'); assert.equal(x.total(), 150); assert.equal(x.S.favs.join(), 'badminton,run,food'); assert.equal(x.trendData().list[0].name, '游泳'); assert.equal(Math.round(x.burnOf(d).move), 288);
  },
  '連續天數、休整日與加成上限'() { const x = boot(); const add = n => x.S.logs.push({ id: 'd' + n, t: T0, day: x.dayOf(T0 - n * DAY), act: 'veg', cat: 'health', name: '', min: 0, base: 1, fb: 0, sb: 0, exp: 1 }); now = T0; for (let n = 9; n >= 3; n--) add(n); assert.equal(x.streak().s, 0); add(1); assert.equal(x.streak().s, 8); assert.equal(x.streak().tokens, 0); assert.equal(x.streakPct(), 16); add(0); assert.equal(x.streakPct(), 16); for (let n = 10; n < 40; n++) add(n); assert.equal(x.streakPct(), 20); },
  '凌晨 4 點才換日'() { const x = boot(); assert.equal(x.dayOf(new Date(2026, 11, 26, 3, 59)), '2026-12-25'); assert.equal(x.dayOf(new Date(2026, 11, 26, 4, 0)), '2026-12-26'); assert.equal(x.dayOf(new Date(2027, 0, 1, 1, 0)), '2026-12-31'); },
  '活動傾向：天數、日期區間、和前期比較'() {
    const x = boot(), add = (n, act, min) => x.S.logs.push({ id: 'q' + x.S.logs.length, t: T0, day: x.dayOf(T0 - n * DAY), act, cat: 'move', name: act, min, base: 1, fb: 0, sb: 0, exp: 1 });
    add(0, 'run', 30); add(6, 'run', 30); add(3, 'walk', 90); add(7, 'walk', 10); add(8, 'veg', 0);
    let d = x.trendData(); assert.equal(d.n, 7); assert.equal(d.list.map(o => o.id + o.v).join(), 'run2,walk1'); assert.equal(d.cmp, false);
    add(13, 'walk', 5); d = x.trendData(); assert.equal(d.cmp, true); assert.equal(d.list[1].p, 2);
    x.S.trend.unit = 'min'; d = x.trendData(); assert.equal(d.list.map(o => o.id + o.v).join(), 'walk90,run60');
    Object.assign(x.S.trend, { mode: 'range', from: x.dayOf(T0 - 8 * DAY), to: x.dayOf(T0 - 7 * DAY), unit: 'count' }); d = x.trendData(); assert.equal(d.n, 2); assert.equal(d.list.length, 2);
    const s = x.normalise({ logs: [], trend: { mode: 'range', from: '2026-13-40', to: 'x', days: 9999 } }); assert.equal(s.trend.mode, 'days'); assert.equal(s.trend.days, 365);
  },
  '舊紀錄對應到新分類，經驗值不變'() {
    const x = boot(), L = (act, cat, name, exp) => ({ id: act + name, t: T0, day: '2026-12-25', act, cat, name, min: 25, exp });
    const s = x.normalise({ logs: [L('study', 'study', '專注學習：繪畫', 60), L('reading', 'read', '閱讀', 45), L('cook', 'life', '自己下廚', 20)], favs: ['study', 'cook', 'water', 'sleep7'], custom: [{ id: 'c1', name: '練琴', cat: 'life' }] });
    assert.equal(s.logs.map(l => l.act).join(), 'draw,reading,cook'); assert.equal(s.logs.map(l => l.cat).join(), 'study,study,health'); assert.equal(s.logs.reduce((a, l) => a + l.exp, 0), 125);
    assert.equal(s.favs.join(), 'homework,water,sleep6,weight,food'); assert.equal(s.custom[0].cat, 'health');
  },
  '深度學習預設開啟專注模式'() { const x = boot(); for (const a of ['homework', 'draw', 'reading']) assert.equal(x.focusOf(x.actOf(a)), true); assert.equal(x.focusOf(x.actOf('run')), false); x.S.last.reading = { min: 30, focus: false }; assert.equal(x.focusOf(x.actOf('reading')), false); },
  '體重：每格一天或一週、各種期間'() {
    const x = boot(), W = x.S.weight; W['2026-12-25'] = 62; W['2026-12-22'] = 63; W['2026-12-21'] = 64; W['2026-12-19'] = 65; W['2026-06-01'] = 70;
    x.S.trend.days = 7; let d = x.weightData(); assert.equal(d.n, 7); assert.equal(d.raw.length, 4); assert.equal(d.pts.map(p => p.i).join(), '0,2,3,6');
    x.S.wt.unit = 'week'; d = x.weightData(); assert.equal(d.pts.map(p => p.k + p.v).join(), '2026-12-1465,2026-12-2163'); assert.equal(d.n, 2);
    x.S.trend.mode = 'all'; d = x.weightData(); assert.equal(d.from, '2026-06-01'); assert.equal(d.n, 30); assert.equal(d.pts[d.pts.length - 1].i, 29);
    const s = x.normalise({ logs: [], wt: { p: 'range', k: '<b>', unit: 'week' } }); assert.equal(s.wt.k, 'focus'); assert.equal(s.wt.unit, 'week');
  },
  '每日消耗：當天體重、活動量加上當天運動'() {
    const x = boot(), day = x.today(); assert.equal(x.burnOf(day), null); Object.assign(x.S.body, { h: 170, by: 2000, sex: 'm', life: 1.2 }); assert.equal(x.burnOf(day), null);
    x.S.weight['2026-12-20'] = 60; assert.equal(x.burnOf('2026-12-20').total, 1845); assert.equal(x.burnOf(day), null); assert.equal(x.burnOf('2026-12-21'), null); x.S.weight[day] = 60; x.award(x.actOf('run'), { min: 30 }); x.award(x.actOf('homework'), { min: 60 }); assert.equal(x.burnOf(day).total, 2040); assert.equal(x.burnOf('2026-12-24'), null);
    x.S.weight[day] = 70; assert.equal(x.burnOf(day).total, Math.round(1637.5 * 1.2 + 6.5 * 70 * .5)); x.S.body.sex = 'f'; assert.equal(Math.round(x.burnOf(day).bmr), 1472);
    const b = x.normalise({ logs: [], body: { h: 999, by: 1, sex: 'x', life: 9, ex: 30 } }).body; assert.equal([b.h, b.by, b.sex, b.life, b.ex].join(), '0,0,,1.2,30'); x.A.goal(); x.A.gsave(); assert.equal(x.S.body.h, 170);
  },
  '沒喝含糖、沒吃消夜、沒吃點心：含連續加成都在 5～10 分'() {
    const x = boot(), ids = ['nosugar', 'nonight', 'nosnack']; for (const id of ids) { const a = x.actOf(id); assert.equal(a.cat + a.type, 'healthcheck'); assert.equal(x.gainOf(a).exp, 8); }
    for (let i = 1; i < 15; i++) x.S.logs.push({ id: 'd' + i, t: T0 - i * DAY, day: x.dayOf(T0 - i * DAY), act: 'walk', cat: 'move', name: '散步', min: 30, exp: 0 }); assert.equal(x.streakPct(), 20); for (const id of ids) assert.equal(x.gainOf(x.actOf(id)).exp, 10); assert.equal(x.gainOf(x.actOf('sleep6')).base, 20);
  },
  '程式、音樂、寫作已移除，舊紀錄和經驗值保留'() {
    const x = boot(); for (const id of ['code', 'music', 'write']) assert.equal(x.actOf(id), undefined);
    const s = x.normalise({ logs: [{ id: '1', t: T0, day: '2026-12-25', act: 'music', cat: 'study', name: '音樂', min: 25, exp: 60 }], favs: ['music', 'homework'], custom: [] }); assert.equal(s.favs.join().includes('music'), false); x.S = s; assert.equal(x.total(), 60); assert.equal(x.trendData().list[0].name, '音樂'); assert.equal(x.sumData('focus').total, 25);
  },
  '每日消耗：171 公分、20 歲、55.4 公斤'() {
    const x = boot(), d = x.today(); x.S.weight[d] = 55.4; const t = [1.2, 1.375, 1.55].map(life => { Object.assign(x.S.body, { h: 171, by: 2006, sex: 'm', life }); return x.burnOf(d); }); assert.equal(t[1].bmr, 1527.75); assert.equal(t.map(b => b.total).join(), '1833,2101,2368');
  },
  '熱量：手動輸入、當天只給一次經驗值、補記不給、刪光收回'() {
    const x = boot(), day = x.today(), add = (n, k) => { Object.assign(x.ui.sheet, { name: n, kcal: k }); x.A.fadd(); };
    x.A.food({ k: '2026-12-19' }); assert.equal(x.ui.sheet.m, ''); add('沒選餐別', '300'); assert.equal(x.eaten('2026-12-19'), 0); x.A.food({ k: day }); assert.equal(x.ui.sheet.m, 'l'); add('雞腿便當', '850'); add('豆漿', '120'); add('壞', '0'); add('壞', 'abc'); assert.equal(x.eaten(day), 970); assert.equal(x.total(), 10);
    const id = x.S.food[day][0].id; x.A.fedit({ id }); add('雞腿便當', '800'); assert.equal(x.eaten(day), 920); assert.equal(x.S.food[day].length, 2);
    x.A.food({ k: '2026-12-20', m: 'd' }); add('麵', '500'); assert.equal(x.total(), 10); const s = x.normalise(JSON.parse(JSON.stringify(x.S))); assert.equal(s.food[day].length, 2); assert.equal(x.normalise({ logs: [], food: { '2026-12-01': [{ k: -5 }, { k: 3, n: 'a' }], x: [], '2026-12-02': 'z' } }).food['2026-12-01'].length, 1);
    assert(x.normalise({ logs: [], favs: ['water'], water: { days: {} } }).favs.includes('food')); assert(!x.normalise({ logs: [], favs: ['water'], water: { days: {} }, food: {} }).favs.includes('food'));
    x.A.food({ k: day }); for (const f of [...x.S.food[day]]) x.A.fdel({ id: f.id }); assert.equal(x.total(), 0); assert.equal(x.S.food[day], undefined); assert.equal(x.trendData().list.length, 0);
  },
  '趨勢：專注時間加總與前期比較，熱量平均不含今天'() {
    const x = boot(), add = (day, act, cat, min, focus) => x.S.logs.push({ id: 'k' + x.S.logs.length, t: T0, day, act, cat, name: act, min, base: 1, fb: 0, sb: 0, exp: 1, focus });
    add('2026-12-25', 'homework', 'study', 50, true); add('2026-12-21', 'reading', 'study', 30, false); add('2026-12-20', 'run', 'move', 40, false); add('2026-12-18', 'draw', 'study', 25, true); let d = x.sumData('focus'); assert.equal(d.total, 80); assert.equal(d.prev, 25); assert.equal(d.cmp, false); assert.equal(d.used, 2);
    add('2026-12-12', 'draw', 'study', 25, true); d = x.sumData('focus'); assert.equal(d.cmp, true); assert.equal(d.prev, 50); assert.equal(d.pts.length, 7); assert.equal(x.sumData('move').total, 40);
    x.S.wt.unit = 'week'; d = x.sumData('focus'); assert.equal(d.pts.map(p => p.k + ':' + p.v).join(), '2026-12-14:25,2026-12-21:80'); x.S.trend.mode = 'all'; d = x.sumData('focus'); assert.equal(d.from, '2026-12-12'); assert.equal(d.total, 130); assert.equal(d.cmp, false);
    x.S.wt.unit = 'day'; x.S.trend.mode = 'days'; const F = (d, k) => { x.S.food[d] = [{ id: d, n: '', k, t: 0 }]; }; F('2026-12-25', 100); F('2026-12-24', 2000); F('2026-12-23', 1800); F('2026-12-15', 1500); let c = x.kcalData(); assert.equal(c.pts.length, 0); assert.equal(c.avg.v, null);
    Object.assign(x.S.body, { h: 170, by: 2000, sex: 'm', life: 1.2 }); for (const d of ['2026-12-25', '2026-12-24', '2026-12-22', '2026-12-15']) x.S.weight[d] = 60;
    c = x.kcalData(); assert.equal(c.pts.map(p => p.k.slice(8) + ':' + p.v).join(), '24:-155,25:1745'); assert.equal(c.avg.v, -155); assert.equal(c.avg.n, 1); assert.equal(c.old.v, 345); assert.equal(x.deficit('2026-12-22'), null); assert.equal(x.deficit('2026-12-23'), null);
    x.S.wt.unit = 'week'; assert.equal(x.kcalData().pts.map(p => p.v).join(), '-155');
  },
  '依時間預選餐別、赤字比較的說法'() {
    const x = boot(), at = (h, m) => { now = new Date(2026, 11, 25, h, m || 0).getTime(); return x.mealNow(); }; assert.equal([at(7), at(10, 29), at(10, 30), at(14), at(17), at(20, 59), at(21), at(1)].join(''), 'bblsddnn');
    const t = (c, p) => x.defSay(c, p).replace(/<\/?b>/g, ''); assert.equal(t(-42, -156), '平均每天盈餘減少 114 大卡'); assert.equal(t(300, 100), '平均每天赤字增加 200 大卡'); assert.equal(t(42, -156), '平均每天從盈餘 156 變成赤字 42'); assert.equal(t(5, 5), '平均每天相同');
  },
  '補記過去的喝水與活動：不給經驗值、不影響連續天數'() {
    const x = boot(), y = '2026-12-24'; x.award(x.actOf('walk'), { min: 30 }); const e = x.total(); assert.equal(x.streak().s, 1);
    x.A.wday({ k: y }); x.ui.sheet.ml = '1750'; x.A.wsave(); assert.equal(x.waterMl(y), 1750); x.A.undo(); assert.equal(x.S.water.days[y], undefined); x.A.wday({ k: y }); x.ui.sheet.ml = '30000'; x.A.wsave(); assert.equal(x.waterMl(y), 0);
    x.A.late({ k: y }); x.A.lsave(); x.A.lpick({ k: 'run' }); x.ui.sheet.min = 40; x.A.lsave(); const l = x.S.logs[1]; assert.equal([l.day, l.min, l.exp, l.late].join(), y + ',40,0,true'); assert.equal(x.dayOf(l.t), y); assert.equal(x.total(), e); assert.equal(x.streak().s, 1); assert.equal(x.sumData('move').total, 70);
    assert.equal(x.normalise(JSON.parse(JSON.stringify(x.S))).logs[1].late, true); x.A.undo(); assert.equal(x.S.logs.length, 1);
  },
  '刪除餐點與體重可以復原，經驗值一起回來'() {
    const x = boot(), day = x.today(); x.A.food({ k: day, m: 'b' }); Object.assign(x.ui.sheet, { name: '蛋餅', kcal: '350' }); x.A.fadd(); x.saveWeight(day, 60); assert.equal(x.total(), 20);
    x.A.fdel({ id: x.S.food[day][0].id }); assert.equal(x.total(), 10); x.A.undo(); assert.equal(x.total(), 20); assert.equal(x.eaten(day), 350); x.saveWeight(day, null); assert.equal(x.total(), 10); x.A.undo(); assert.equal(x.S.weight[day], 60); assert.equal(x.total(), 20);
  },
  '五餐：分別加總、改餐別、舊資料歸未分類'() {
    const x = boot(), day = x.today(), add = (m, n, k) => { x.A.food({ k: day, m }); Object.assign(x.ui.sheet, { name: n, kcal: k }); x.A.fadd(); }; add('n', '泡麵', '480'); add('b', '蛋餅', '350'); add('b', '豆漿', '120'); x.S.food[day].push({ id: 'old', n: '', k: 100, t: 0 });
    assert.equal(x.mealsOf(day).map(g => g.m + g.k).join(), 'b470,n480,100'); x.A.fedit({ id: 'old' }); x.A.fmeal({ k: 's' }); x.A.fadd(); assert.equal(x.mealsOf(day).map(g => g.m + g.k).join(), 'b470,n480,s100');
    const s = x.normalise({ logs: [], food: { [day]: [{ k: 5, m: 'b' }, { k: 6, m: '<b>' }] } }).food[day]; assert.equal(s.map(f => f.m).join(), 'b,'); assert.equal(x.mealsOf('2026-12-01').length, 0);
  },
  '記帳：計算機'() {
    const x = boot(), c = x.calcExp; assert.equal(c('120+35×2'), 190); assert.equal(c('100−30÷4'), 92.5); assert.equal(c('50+'), 50); assert.equal(c('5÷0'), 0); assert.equal(c(''), 0); assert.equal(c('0.1+0.2'), .3);
    const type = k => [...k].reduce((s, v) => x.pressKey(s, v), ''); assert.equal(type('0120'), '120'); assert.equal(type('1.2.345'), '1.23'); assert.equal(type('+5+−3'), '5−3');
  },
  '記帳：固定收支自動記入，月底會調整，不重複，次數到了會停'() {
    const x = boot(), b = x.S.book, R = o => ({ id: 'r' + b.recur.length, type: 'out', cat: 'rent', amt: 8000, note: '房租', freq: 'month', days: [31], mon: 1, times: 0, done: 0, on: true, next: '2026-10-31', ...o });
    b.recur.push(R()); assert.equal(x.runRecur(), 2); assert.equal(b.tx.map(t => t.day).join(), '2026-10-31,2026-11-30'); assert.equal(x.runRecur(), 0); now = T0 + 6 * DAY; assert.equal(x.runRecur(), 1); assert.equal(b.recur[0].next, '2027-01-31'); assert.equal(x.dueDay('2028-02', 30), '2028-02-29');
    now = T0; b.tx = []; b.recur = [R({ freq: 'week', days: [1, 5], next: '2026-12-14', times: 3 })]; assert.equal(x.runRecur(), 3); assert.equal(b.tx.map(t => t.day).join(), '2026-12-14,2026-12-18,2026-12-21'); assert.equal(b.recur[0].on, false); assert.equal(x.runRecur(), 0);
    assert.equal(x.nextDue(R({ freq: 'year', mon: 2, days: [29] }), '2026-12-25'), '2027-02-28'); assert.equal(x.nextDue(R({ days: [5, 20] }), '2026-12-21'), '2027-01-05');
  },
  '記帳：圓餅報表、同期比較與結餘'() {
    const x = boot(), add = (day, cat, amt, type = 'out') => x.S.book.tx.push({ id: day + cat + amt, type, cat, amt, note: '', day, t: 0 }), st = o => x.bookStats({ type: 'out', p: 'month', m: '2026-12', ...o });
    add('2026-12-01', 'lunch', 100); add('2026-12-25', 'lunch', 50.5); add('2026-12-10', 'traffic', 30); add('2026-11-05', 'lunch', 80); add('2026-11-28', 'dinner', 999); add('2026-12-05', 'pay', 3000, 'in'); add('2025-12-24', 'lunch', 7); add('2025-12-30', 'lunch', 9);
    let s = st(); assert.equal(s.total, 180.5); assert.equal(s.prev, 80); assert.equal(s.cats.map(c => c.id + c.v).join(), 'lunch150.5,traffic30'); assert.equal(s.bars.length, 31); assert.equal(st({ type: 'in' }).total, 3000);
    s = st({ p: 'year' }); assert.equal(s.total, 1259.5); assert.equal(s.prev, 7); assert.equal(s.bars.length, 12); assert.equal(s.bars[10].v, 1079);
    s = st({ p: 'half' }); assert.equal(s.r.from, '2026-07-01'); assert.equal(s.r.to, '2026-12-31'); assert.equal(s.bars.length, 6); assert.equal(s.total, 1259.5);
    s = st({ p: 'range', from: '2026-12-01', to: '2026-12-10' }); assert.equal(s.total, 130); assert.equal(s.prev, 999);
    const n = x.balanceStats({ p: 'month', m: '2026-12' }); assert.equal(n.pts.length, 25); assert.equal(n.net, 2819.5); assert.equal(n.pts[4].net, 3000); assert.equal(n.pts[24].out, 50.5);
  },
  '記帳：點細項帶入自訂金額，沒填金額的記住上次，大分類不帶金額'() {
    const x = boot(), put = (cat, note, exp) => { x.A.badd(); x.A.bcat({ k: cat }); x.ui.sheet.note = note; x.ui.sheet.exp = exp; x.A.bsave(); now += 1000; }, it = () => x.S.book.cats.find(c => c.id === 'traffic').items;
    x.A.badd(); x.A.bcat({ k: 'traffic' }); assert.equal(x.ui.sheet.exp, ''); x.A.bsnew(); x.ui.sheet.name = '捷運去車站'; x.ui.sheet.amt = '40'; x.A.bssave(); assert.equal(x.ui.sheet.k, 'entry'); assert.equal(x.ui.sheet.exp, '40'); assert.equal(x.ui.sheet.note, '捷運去車站'); x.A.bsave(); now += 1000;
    assert.equal(x.S.book.tx[0].amt, 40); put('traffic', '捷運去車站', '55'); assert.equal(it()[3].amt, 40); put('traffic', '公車', '15'); put('traffic', '計程車', '220'); assert.equal(it()[1].amt, 15);
    x.A.badd(); x.A.bcat({ k: 'traffic' }); assert.equal(x.ui.sheet.exp, ''); assert.equal(x.suggest('traffic').map(i => i.note + i.amt).join(), '計程車220'); x.A.bkey({ k: '7' }); x.A.bsub({ n: 3 }); assert.equal(x.ui.sheet.exp, '40'); x.A.bsub({ n: 1 }); assert.equal(x.ui.sheet.exp, '15'); x.A.bsub({ n: 2 }); assert.equal(x.ui.sheet.exp, ''); x.A.btag({ n: 0 }); assert.equal(x.ui.sheet.exp, '220'); x.A.bkey({ k: '7' }); assert.equal(x.ui.sheet.exp, '7');
    x.S.book.set.quick = true; const n = x.S.book.tx.length; x.A.bsub({ n: 3 }); assert.equal(x.S.book.tx.length, n + 1); assert.equal(x.ui.sheet, null);
    for (let i = 0; i < 300; i++) it().push({ name: '細項' + i, amt: i + 1 }); assert.equal(x.normalise(JSON.parse(JSON.stringify(x.S))).book.cats.find(c => c.id === 'traffic').items.length, 304);
  },
  '記帳：智能排序依使用次數，關閉時照自訂順序'() { const x = boot(); for (let i = 0; i < 3; i++) x.S.book.tx.push({ id: 's' + i, type: 'out', cat: i ? 'shop' : 'fun', amt: 1, note: '', day: '2026-12-20', t: i }); assert.equal(x.sortedCats('out')[0].id, 'breakfast'); x.S.book.set.smart = true; assert.equal(x.sortedCats('out').slice(0, 3).map(c => c.id).join(), 'shop,fun,breakfast'); },
  '記帳：外幣換算後以台幣存，改匯率不影響舊帳'() { const x = boot(); x.S.book.fx.JPY = .22; x.A.badd(); x.ui.sheet.exp = '1000'; x.ui.sheet.cur = 'JPY'; x.A.bsave(); const t = x.S.book.tx[0]; assert.equal(t.amt, 220); assert.equal(t.fx.a, 1000); x.S.book.fx.JPY = .3; x.A.btx({ id: t.id }); x.A.bsave(); assert.equal(x.S.book.tx[0].amt, 220); },
  '記帳：刪分類改歸其他、壞資料會整理、備份含帳目'() {
    const x = boot(); x.S.book.tx.push({ id: 'a', type: 'out', cat: 'lunch', amt: 10, note: '', day: '2026-12-01', t: 0 }); x.dropCat('lunch', 'out-other'); assert.equal(x.S.book.tx[0].cat, 'out-other');
    const b = x.normalise(JSON.parse(JSON.stringify(x.S))).book; assert.equal(b.tx.length, 1); assert(!b.cats.some(c => c.id === 'lunch'));
    const y = x.normBook({ cats: [{ id: 'z', name: 'Z', icon: '<x>', items: 'no' }], tx: [{ day: '2026-02-30', amt: 5 }, { day: '2026-02-03', amt: -5 }, { day: '2026-02-03', amt: '12', cat: '不存在', item: '早餐', note: '蛋餅' }], recur: [{ amt: 1, next: 'x' }, { amt: 5, dom: 31, next: '2027-02' }] });
    assert.equal(y.tx.length, 1); assert.equal(y.tx[0].cat, 'out-other'); assert.equal(y.tx[0].note, '早餐 蛋餅'); assert.equal(y.cats[0].icon, 'grid'); assert.equal(y.cats.length, 3); assert.equal(y.recur.length, 1); assert.equal(y.recur[0].next, '2027-02-28');
  },
  '存檔讀不出來時保留原始內容'() { const st = { 'promotionPlan.v1': '{壞掉' }; boot(st); assert.equal(st['promotionPlan.v1.bad'], '{壞掉'); },
  '等級曲線'() { const x = boot(); assert.equal(x.levelOf(59).lv, 1); assert.equal(x.levelOf(60).lv, 2); assert.deepEqual({ ...x.levelOf(140) }, { lv: 3, cur: 0, max: 100 });
    const at = n => { let t = 0; for (let i = 1; i < n; i++) t += Math.min(1000, 60 + 20 * (i - 1)); return t; };
    assert.equal(x.levelOf(at(47)).max, 980); for (const n of [48, 49, 100, 1000]) assert.deepEqual({ ...x.levelOf(at(n)) }, { lv: n, cur: 0, max: 1000 }); assert.equal(x.levelOf(at(100) - 1).lv, 99); },
  '壞掉的備份不會被接受，危險內容會被整理'() { const x = boot(); for (const b of [null, 1, {}, { logs: 'x' }, []]) assert.equal(x.normalise(b), null); const s = x.normalise({ logs: [{ day: 'x', exp: 1, t: 1 }, { day: '2026-12-01', t: 1, exp: -9, cat: '<b>' }], custom: [{ id: 'a', name: 'b', cat: 'zz' }], cup: '"><script>' }); assert.equal(s.logs.length, 1); assert.equal(s.logs[0].exp, 0); assert.equal(s.custom.length, 0); assert.equal(s.cup, 500); }
};
let bad = 0;
for (const [n, f] of Object.entries(tests)) { now = T0; try { f(); console.log('通過  ' + n); } catch (e) { bad++; console.log('失敗  ' + n + '\n' + e.stack.split('\n').slice(0, 6).join('\n')); } }
console.log(bad ? `${bad} 項失敗` : '全部通過'); process.exit(bad ? 1 : 0);
