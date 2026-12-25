// 活動、經驗值、階級的設定。要調整數值改這裡就好。
'use strict';

const CATS = {
  health: { name: '健康' },
  move:   { name: '運動' },
  study:  { name: '深度學習' }
};

// 難度 1～5：計時活動是「每分鐘經驗值」，打卡活動是「每次經驗值」
const RATE  = [0, 1, 1.5, 2, 2.5, 3];
const CHECK = [0, 10, 15, 20, 30, 40];

const checkExp = a => a.exp || CHECK[a.diff];     // 打卡活動可用 exp 直接指定分數，不照難度

const FOCUS_BONUS = 20;      // 專注模式加成 %
const STREAK_STEP = 2;       // 連續每多一天加成 %
const STREAK_MAX = 20;       // 連續加成上限 %
const DAY_START = 4;         // 每日凌晨 4 點換日
const MIN_MINUTES = 5;       // 計時至少滿幾分鐘才給經驗值
const WATER_UNIT = 500;      // 一瓶 500 ml，每喝滿一瓶給一次經驗值，給到每日目標為止
const WATER_EXP = 5;
const WATER_GOAL = 2000;     // 預設每日目標
// 飲水目標估算：體重 × 30～35 ml（一般／天熱或容易流汗），運動中每 20 分鐘再補 200 ml
// 來源：Heho 健康 2026/06/26（n.yam.com/Article/20260626569549），適用一般健康成人
const WATER_PER_KG = [30, 35], WATER_PER_MIN = 10;

// 每日消耗估算：Mifflin-St Jeor 靜止代謝 × 運動以外的活動量，再加上當天記錄的運動（MET − 1）× 公斤 × 小時
// 公式與活動係數：calculate.qxmd.com 846；各運動的 met 取自 2024 Adult Compendium of Physical Activities（pacompendium.com）
// 騎車取時速 16 公里以下，爬坡取一般步速健行，打球取羽球，跳繩與間歇取慢速跳繩
const LIFE = [[1.2, '多半坐著', '整天坐著讀書、上課，很少走動'], [1.375, '偶爾走動', '會走路通勤、換教室、做家事'], [1.55, '經常走動', '大半天站著或走動，例如實習']];
const MET_DIFF = [0, 2.3, 3.5, 5.3, 7, 8.3];     // 自訂運動沒有對應數值，依難度估

const MEALS = [['b', '早餐'], ['l', '午餐'], ['d', '晚餐'], ['n', '消夜'], ['s', '點心']];

const need = lv => Math.min(1000, 60 + 20 * (lv - 1));   // 本級升下一級所需：每級多 20，LV 48 起固定 1000，等級沒有上限

const RANKS = [[1, '見習'], [5, '正式'], [10, '熟練'], [20, '資深'], [35, '精英'], [50, '王牌'], [70, '傳奇']];

// type：water 補水／weight 體重／food 熱量／timer 計時／check 打卡
const ACTS = [
  { id: 'water', cat: 'health', type: 'water', name: '喝水', diff: 1, icon: 'drop', note: '每喝滿 500 ml 獲得一次經驗值，到每日目標為止，超過的水量照樣累計。請分次喝，一小時內不要超過 1 公升。' },
  { id: 'weight', cat: 'health', type: 'weight', name: '早晨體重', diff: 1, icon: 'scale', note: '起床上完廁所、吃早餐前量，每天的數字比較好比較。' },
  { id: 'food', cat: 'health', type: 'food', name: '飲食熱量', diff: 1, icon: 'food', note: '' },
  { id: 'sleep6', cat: 'health', type: 'check', name: '昨晚睡滿 6 小時', diff: 3, icon: 'clock', note: '起床後打卡。' },
  { id: 'bed1', cat: 'health', type: 'check', name: '昨晚 1 點前就寢', diff: 3, icon: 'moon', note: '起床後打卡。' },
  { id: 'veg', cat: 'health', type: 'check', name: '吃足蔬菜水果', diff: 2, icon: 'leaf', note: '大約三份蔬菜、兩份水果。' },
  { id: 'nosugar', cat: 'health', type: 'check', name: '沒喝含糖飲料', diff: 1, exp: 8, icon: 'cup', note: '一天快結束時再打卡。' },
  { id: 'nonight', cat: 'health', type: 'check', name: '沒吃消夜', diff: 1, exp: 8, icon: 'nobowl', note: '睡前再打卡，凌晨 4 點前都算今天。' },
  { id: 'nosnack', cat: 'health', type: 'check', name: '沒吃點心', diff: 1, exp: 8, icon: 'nocake', note: '一天快結束時再打卡。' },

  { id: 'walk', met: 3.5, cat: 'move', type: 'timer', name: '散步', diff: 1, min: 30, icon: 'walk', note: '' },
  { id: 'stretch', met: 2.3, cat: 'move', type: 'timer', name: '伸展、瑜伽', diff: 1, min: 15, icon: 'stretch', note: '' },
  { id: 'bike', met: 4, cat: 'move', type: 'timer', name: '騎腳踏車', diff: 2, min: 30, icon: 'bike', note: '' },
  { id: 'climb', met: 5.3, cat: 'move', type: 'timer', name: '爬坡、登山', diff: 3, min: 30, icon: 'climb', note: '' },
  { id: 'ball', met: 5.5, cat: 'move', type: 'timer', name: '打球', diff: 3, min: 60, icon: 'ball', note: '籃球、羽球、排球、桌球都算。' },
  { id: 'gym', met: 3.5, cat: 'move', type: 'timer', name: '重量訓練', diff: 4, min: 45, icon: 'gym', note: '' },
  { id: 'run', met: 7.5, cat: 'move', type: 'timer', name: '跑步', diff: 4, min: 30, icon: 'run', note: '' },
  { id: 'swim', met: 5.8, cat: 'move', type: 'timer', name: '游泳', diff: 4, min: 30, icon: 'swim', note: '' },
  { id: 'hiit', met: 8.3, cat: 'move', type: 'timer', name: '跳繩、間歇訓練', diff: 5, min: 15, icon: 'bolt', note: '' },

  // lock：固定開啟專注模式，切到其他畫面就歸零。閱讀預設開啟，但看電子書時可以關掉
  { id: 'homework', cat: 'study', type: 'timer', name: '課業', diff: 3, min: 25, icon: 'pencil', lock: true, note: '' },
  { id: 'draw', cat: 'study', type: 'timer', name: '繪圖', diff: 3, min: 25, icon: 'brush', lock: true, note: '' },
  { id: 'reading', cat: 'study', type: 'timer', name: '閱讀', diff: 2, min: 30, icon: 'book', note: '用這支手機看電子書時，請先關閉專注模式。' },
  { id: 'lang', cat: 'study', type: 'timer', name: '語言', diff: 3, min: 25, icon: 'talk', lock: true, note: '' },
  { id: 'learn', cat: 'study', type: 'timer', name: '其他學習', diff: 3, min: 25, icon: 'target', lock: true, note: '' }
];
// 舊版資料對應：「專注學習：課業」這類紀錄與已移除的分類
const OLD_TOPIC = { 課業: 'homework', 繪畫: 'draw', 語言: 'lang', 程式: 'learn', 音樂: 'learn', 寫作: 'learn', 其他: 'learn' };
const OLD_CAT = { read: 'study', life: 'health' };
const DEFAULT_FAVS = ['water', 'weight', 'food', 'sleep6', 'walk', 'homework', 'reading'];


const ICONS = {
  drop: '<path d="M12 3l5.4 8.2a6.5 6.5 0 1 1-10.8 0z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2.5"/>',
  moon: '<path d="M19.5 14.5A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 9.7 10.5z"/>',
  leaf: '<path d="M5 19C3.500 10 10 4 20 4c.5 10-5.500 16.500-15 15zM5 19l9-9"/>',
  nobowl: '<path d="M4 11h16a8 8 0 0 1-16 0zM9.500 8c0-2 1.500-2 1.500-4M14 8c0-2 1.500-2 1.500-4M4 21L20 5"/>',
  nocake: '<path d="M6.500 12.500h11L16 20.500H8zM6.500 12.500a3 3 0 0 1 1-5.800 4.500 4.500 0 0 1 9 0 3 3 0 0 1 1 5.800M4 21L20 5"/>',
  cup: '<path d="M6 8h12M7 8l1.200 12h7.600L17 8M12.500 8L14 3h3M4 21L20 5"/>',
  scale: '<path d="M3.500 4h17v16h-17zM7.500 11.500a4.500 4.500 0 0 1 9 0zM12 11.500l1.800-2.800"/>',
  walk: '<circle cx="13" cy="4" r="1.800"/><path d="M12.500 8L11 14l3.500 3 .8 4.500M11 14l-1.200 3.500L7 21.500M12.500 8L8.500 10.500 8 13.500M12.500 8l2 3.500 3 1"/>',
  run: '<circle cx="15.500" cy="4" r="1.800"/><path d="M13.500 8L10 13l4 3-1.500 5.500M10 13l-2 3.500H4M13.500 8L9 7 6 10M13.500 8l2.500 3.500 3.500-.5"/>',
  climb: '<path d="M2.500 20L10 8l3.500 5.500L16 11l5.500 9zM10 8V3l4 1.700L10 6.500"/>',
  bike: '<circle cx="5.800" cy="16" r="3.800"/><circle cx="18.200" cy="16" r="3.800"/><path d="M5.800 16L9.500 9h6l2.700 7M9.500 9l3 7H5.800M12.500 16l3-7-.8-3h2.500M8 7h3"/>',
  ball: '<circle cx="12" cy="12" r="8.800"/><path d="M3.200 12h17.600M12 3.200v17.600M5.800 5.800c3.600 3.600 3.600 8.800 0 12.400M18.200 5.800c-3.600 3.600-3.600 8.800 0 12.400"/>',
  gym: '<path d="M3 9.500v5M6.500 6v12M17.500 6v12M21 9.500v5M6.500 12h11"/>',
  swim: '<circle cx="18" cy="9" r="2"/><path d="M5 14l5.500-6 5 5.500M2.500 17.500q2.400-2 4.750 0t4.750 0 4.750 0 4.750 0M2.500 21q2.400-2 4.750 0t4.750 0 4.750 0 4.750 0"/>',
  stretch: '<circle cx="12" cy="4" r="1.800"/><path d="M12 8v6M4 9.500l8-1.500 8 1.500M12 14l-7 5h14z"/>',
  bolt: '<path d="M13.500 2.500L5 14h6l-1 7.500L19 9.500h-6z"/>',
  target: '<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="2.200"/><path d="M12 1.500V7M12 17v5.500M1.500 12H7M17 12h5.500"/>',
  book: '<path d="M12 6C9 4 6 4 2.500 5v14c3.500-1 6.500-1 9.500 1 3-2 6-2 9.500-1V5C18 4 15 4 12 6zM12 6v14"/>',
  pencil: '<path d="M4 20l1.200-5L16.500 3.700l3.800 3.800L9 18.800zM14 6.200l3.800 3.800M5.200 15L9 18.800"/>',
  brush: '<path d="M20.500 3.500L10 13l2 2zM9.200 13.800c-3 0-2.700 4.200-6.200 5.700 4.500 1.700 8.700 0 8.200-3.700z"/>',
  code: '<path d="M8 6.500L2.500 12 8 17.500M16 6.500l5.500 5.500-5.500 5.500M13.800 4l-3.600 16"/>',
  music: '<path d="M9 17.500V5l11-2v12.500M9 9l11-2"/><circle cx="6.300" cy="17.500" r="2.700"/><circle cx="17.300" cy="15.500" r="2.700"/>',
  diary: '<path d="M6 3h13v18H6zM10 3v18M13 8h3M13 12h3M3.500 7.500H8M3.500 12H8M3.500 16.500H8"/>',
  talk: '<path d="M3.500 4.500h17v12H12l-5 4.500v-4.500H3.500zM8 9h8M8 12.500h5"/>',
  hex: '<path d="M12 2.500l8.200 4.750v9.500L12 21.500l-8.200-4.750v-9.500zM12 8v8M8 12h8"/>',
  play: '<path d="M7 4.500v15L19.500 12z" fill="currentColor"/>',
  check: '<path d="M4 12.500l5.500 5.500L20.500 6.500" stroke-width="2.600"/>',
  star: '<path d="M12 3l2.700 6 6.300.6-4.800 4.300 1.500 6.400L12 17l-5.700 3.300 1.500-6.400L3 9.600 9.300 9z"/>',
  lock: '<path d="M5 10.500h14V21H5zM8 10.500V7a4 4 0 0 1 8 0v3.500"/>',
  trash: '<path d="M4 6.500h16M9 6.500V3.500h6v3M6 6.500L7 21h10l1-14.500M10 10.500v6.500M14 10.500v6.500"/>',
  close: '<path d="M5 5l14 14M19 5L5 19"/>',
  left: '<path d="M15 4.500L7.500 12l7.500 7.500"/>',
  right: '<path d="M9 4.500l7.500 7.500L9 19.500"/>',
  down: '<path d="M4.500 9l7.500 7.500L19.500 9"/>',
  cal: '<path d="M3.500 5.500h17v15h-17zM3.500 10h17M8 3v5M16 3v5"/>',
  card: '<path d="M3 4.500h18v15H3zM13.500 9H18M13.500 12.500H18M13.500 16H16"/><circle cx="8.200" cy="10" r="2"/><path d="M5.500 16c0-3 5.500-3 5.500 0"/>'
};
