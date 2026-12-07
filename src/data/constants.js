export const CATEGORY_META = {
  FOOD: {
    label: '餐飲美食',
    icon: '🍜',
    badgeBg: 'bg-[#FFD166]',
    cardBg: 'bg-[#FFF8E7]',
  },
  TRANSPORT: {
    label: '交通出行',
    icon: '🚆',
    badgeBg: 'bg-[#8ECAE6]',
    cardBg: 'bg-[#EFF9FF]',
  },
  STUDY: {
    label: '學習進修',
    icon: '📚',
    badgeBg: 'bg-[#CDB4DB]',
    cardBg: 'bg-[#F8F2FC]',
  },
  FUN: {
    label: '休閒娛樂',
    icon: '🥤',
    badgeBg: 'bg-[#FFAFCC]',
    cardBg: 'bg-[#FFF0F6]',
  },
  OTHER: {
    label: '日常雜項',
    icon: '📦',
    badgeBg: 'bg-[#B7E4C7]',
    cardBg: 'bg-[#F0FBF4]',
  },
};

export const PET_DEFINITIONS = {
  BLACK_CAT: {
    id: 'BLACK_CAT',
    name: 'JINX 魔性黑貓',
    icon: '🐈‍',
    desc: '雙手張開討抱抱的呆萌黑貓！最喜歡黏著主人。',
    trait: '記帳 20% 機率獲得雙倍金幣',
    bg: 'bg-[#EFE6FF]',
    accent: 'bg-[#C9A0FF]',
  },
  CAT: {
    id: 'CAT',
    name: 'MOMO 三花貓',
    icon: '🐱',
    desc: '愛撒嬌的元氣三花貓！最喜歡在按鈕上打盹。',
    trait: '雙倍金幣獎勵機率 +15%',
    bg: 'bg-[#FFE5EC]',
    accent: 'bg-[#FF8FAB]',
  },
  DOG: {
    id: 'DOG',
    name: 'POKI 柴犬',
    icon: '🐕',
    desc: '忠誠活潑的微笑柴柴！最喜歡在螢幕到處奔跑。',
    trait: '餵食經驗值加成 +20%',
    bg: 'bg-[#FFF1D0]',
    accent: 'bg-[#FFB703]',
  },
  FROG: {
    id: 'FROG',
    name: 'KERO 大眼蛙',
    icon: '🐸',
    desc: '軟萌彈跳的可愛青蛙！喜歡在不同卡片間跳躍。',
    trait: '閱讀理財小撇步回饋 +5 金幣',
    bg: 'bg-[#E2FADB]',
    accent: 'bg-[#80ED99]',
  },
};

export const RANKS = [
  {
    level: 1,
    name: '🌱 青銅新手',
    minXp: 0,
    desc: '剛踏入理財世界，正在學習基礎記帳與 5% 儲蓄法。',
    i18n: {
      'zh-CN': {
        name: '🌱 青铜新手',
        desc: '刚踏入理财世界，正在学习基础记账与 5% 储蓄法。',
      },
      en: {
        name: '🌱 Bronze Rookie',
        desc: 'Just starting out—learning basic tracking and the 5% save habit.',
      },
    },
  },
  {
    level: 2,
    name: '🥈 白銀理財生',
    minXp: 40,
    desc: '掌握基本預算分配，開始有了穩定的儲蓄意識。',
    i18n: {
      'zh-CN': {
        name: '🥈 白银理财生',
        desc: '掌握基本预算分配，开始有了稳定的储蓄意识。',
      },
      en: {
        name: '🥈 Silver Saver',
        desc: 'Building budget habits and saving consistently.',
      },
    },
  },
  {
    level: 3,
    name: '🪙 黃金智者',
    minXp: 90,
    desc: '懂得控制衝動消費，善用複利與自動化理財工具。',
    i18n: {
      'zh-CN': {
        name: '🪙 黄金智者',
        desc: '懂得控制冲动消费，善用复利与自动化理财工具。',
      },
      en: {
        name: '🪙 Gold Sage',
        desc: 'Curbing impulse buys and using compounding and smart tools.',
      },
    },
  },
  {
    level: 4,
    name: '💎 鉑金大師',
    minXp: 150,
    desc: '精通資產配置與風險管理，理財觀念卓越！',
    i18n: {
      'zh-CN': {
        name: '💎 铂金大师',
        desc: '精通资产配置与风险管理，理财观念卓越！',
      },
      en: {
        name: '💎 Platinum Master',
        desc: 'Strong asset allocation and risk awareness.',
      },
    },
  },
  {
    level: 5,
    name: '👑 鑽石財閥',
    minXp: 220,
    desc: '財務自由的頂峰！達到理財大師的至高境界。',
    i18n: {
      'zh-CN': {
        name: '👑 钻石财阀',
        desc: '财务自由的巅峰！达到理财大师的至高境界。',
      },
      en: {
        name: '👑 Diamond Tycoon',
        desc: 'Top-tier money mastery and financial discipline.',
      },
    },
  },
];

export const FINANCIAL_TIPS = [
  {
    id: 1,
    title: '50 / 30 / 20 預算分配法',
    tag: '基礎入門',
    icon: '💡',
    desc: '將收入劃分：50% 必要開支、30% 想要消費，以及 20% 強制儲蓄作為緊急預備金！',
    rewardXp: 25,
    i18n: {
      'zh-CN': {
        title: '50 / 30 / 20 预算分配法',
        tag: '基础入门',
        desc: '将收入划分：50% 必要开支、30% 想要消费，以及 20% 强制储蓄作为紧急预备金！',
      },
      en: {
        title: '50 / 30 / 20 Budget Rule',
        tag: 'Basics',
        desc: 'Split income into 50% needs, 30% wants, and 20% savings & emergency fund.',
      },
    },
  },
  {
    id: 2,
    title: '5% 微自動儲蓄法',
    tag: '無痛存錢',
    icon: '🪙',
    desc: '每次消費時自動將 5% 存入儲蓄戶口，無感積少成多，輕鬆養成儲蓄習慣！',
    rewardXp: 25,
    i18n: {
      'zh-CN': {
        title: '5% 微自动储蓄法',
        tag: '无痛存钱',
        desc: '每次消费时自动将 5% 存入储蓄户口，无感积少成多，轻松养成储蓄习惯！',
      },
      en: {
        title: '5% Auto Micro-Save',
        tag: 'Effortless Save',
        desc: 'Set aside 5% automatically on every spend so small amounts grow painlessly.',
      },
    },
  },
  {
    id: 3,
    title: '24 小時購物冷靜期',
    tag: '克制衝動',
    icon: '⏳',
    desc: '想買非必需品？先等 24 小時。大部分衝動購物慾望到了第二天就會消失！',
    rewardXp: 30,
    i18n: {
      'zh-CN': {
        title: '24 小时购物冷静期',
        tag: '克制冲动',
        desc: '想买非必需品？先等 24 小时。大部分冲动购物欲望到了第二天就会消失！',
      },
      en: {
        title: '24-Hour Cool-Off Rule',
        tag: 'Mindful Spend',
        desc: 'Wait 24 hours before buying non-essentials—most impulse urges fade.',
      },
    },
  },
  {
    id: 4,
    title: '複利魔法與長期投資',
    tag: '財富滾雪球',
    icon: '📈',
    desc: '從今天起每週省下小錢投資，長時間累積下來的複利效果能讓微小積蓄變成龐大財富。',
    rewardXp: 40,
    i18n: {
      'zh-CN': {
        title: '复利魔法与长期投资',
        tag: '财富滚雪球',
        desc: '从今天起每周省下小钱投资，长时间累积下来的复利效果能让微小积蓄变成庞大财富。',
      },
      en: {
        title: 'Compound Interest & Investing',
        tag: 'Long-Term',
        desc: 'Small weekly savings invested over time compound into meaningful growth.',
      },
    },
  },
  {
    id: 5,
    title: '緊急預備金規劃',
    tag: '安心防護罩',
    icon: '🛡️',
    desc: '準備至少 3 到 6 個月生活費的緊急預備金，以應付突發狀況，避免打亂財務計畫。',
    rewardXp: 45,
    i18n: {
      'zh-CN': {
        title: '紧急预备金规划',
        tag: '安心防护罩',
        desc: '准备至少 3 到 6 个月生活费的紧急预备金，以应付突发状况，避免打乱财务计划。',
      },
      en: {
        title: 'Emergency Fund Buffer',
        tag: 'Safety Net',
        desc: 'Keep 3–6 months of living expenses aside for unexpected surprises.',
      },
    },
  },
];

export const SHOP_ITEMS = [
  {
    id: 'toy_ball',
    category: '玩具',
    name: '彩虹彈彈球',
    icon: '⚽',
    price: 30,
    desc: '召喚亮彩彈彈球，讓寵物追著滿螢幕跑！',
    i18n: {
      'zh-CN': {
        category: '玩具',
        name: '彩虹弹弹球',
        desc: '召唤亮彩弹弹球，让宠物追着满屏幕跑！',
      },
      en: {
        category: 'Toy',
        name: 'Rainbow Bouncy Ball',
        desc: 'A bright ball for your pet to chase around!',
      },
    },
  },
  {
    id: 'toy_duck',
    category: '玩具',
    name: '黃色橡皮鴨',
    icon: '🦆',
    price: 45,
    desc: '嘎嘎叫的可愛橡皮鴨，大幅提升快樂度！',
    i18n: {
      'zh-CN': {
        category: '玩具',
        name: '黄色橡皮鸭',
        desc: '嘎嘎叫的可爱橡皮鸭，大幅提升快乐度！',
      },
      en: {
        category: 'Toy',
        name: 'Squeaky Rubber Duck',
        desc: 'A cheerful duck that boosts happiness!',
      },
    },
  },
  {
    id: 'toy_arcade',
    category: '玩具',
    name: '迷你掌上機',
    icon: '🕹️',
    price: 80,
    desc: '陪寵物一起玩懷舊可愛小遊戲！',
    i18n: {
      'zh-CN': {
        category: '玩具',
        name: '迷你掌上机',
        desc: '陪宠物一起玩怀旧可爱小游戏！',
      },
      en: {
        category: 'Toy',
        name: 'Mini Handheld Console',
        desc: 'Play retro mini-games with your pet!',
      },
    },
  },
  {
    id: 'hat_party',
    category: '裝扮',
    name: '派對三角帽',
    icon: '🎉',
    price: 50,
    desc: '熱鬧歡慶的彩色派對帽。',
    i18n: {
      'zh-CN': {
        category: '装扮',
        name: '派对三角帽',
        desc: '热闹欢庆的彩色派对帽。',
      },
      en: {
        category: 'Outfit',
        name: 'Party Cone Hat',
        desc: 'A festive party hat for celebrations.',
      },
    },
  },
  {
    id: 'hat_glasses',
    category: '裝扮',
    name: '酷炫黑墨鏡',
    icon: '🕶️',
    price: 75,
    desc: '戴上瞬間變身街頭潮流酷寵！',
    i18n: {
      'zh-CN': {
        category: '装扮',
        name: '酷炫黑墨镜',
        desc: '戴上瞬间变身街头潮流酷宠！',
      },
      en: {
        category: 'Outfit',
        name: 'Cool Shades',
        desc: 'Instant street-style cool for your pet!',
      },
    },
  },
  {
    id: 'hat_crown',
    category: '裝扮',
    name: '國王黃金皇冠',
    icon: '👑',
    price: 150,
    desc: '尊貴象徵！皇家專屬閃亮配飾。',
    i18n: {
      'zh-CN': {
        category: '装扮',
        name: '国王黄金皇冠',
        desc: '尊贵象征！皇家专属闪亮配饰。',
      },
      en: {
        category: 'Outfit',
        name: 'Royal Golden Crown',
        desc: 'A shiny royal crown for top savers.',
      },
    },
  },
  {
    id: 'food_onigiri',
    category: '美食',
    name: '海苔飯糰',
    icon: '🍙',
    price: 15,
    foodAdd: 1,
    desc: '補充 1 個美味海苔飯糰！',
    i18n: {
      'zh-CN': {
        category: '美食',
        name: '海苔饭团',
        desc: '补充 1 个美味海苔饭团！',
      },
      en: {
        category: 'Food',
        name: 'Nori Onigiri',
        desc: 'Adds 1 tasty rice ball snack!',
      },
    },
  },
  {
    id: 'food_pizza',
    category: '美食',
    name: '起司披薩盒',
    icon: '🍕',
    price: 40,
    foodAdd: 3,
    desc: '一次補充 3 份香濃披薩！',
    i18n: {
      'zh-CN': {
        category: '美食',
        name: '起司披萨盒',
        desc: '一次补充 3 份香浓披萨！',
      },
      en: {
        category: 'Food',
        name: 'Cheesy Pizza Box',
        desc: 'Adds 3 cheesy pizza slices!',
      },
    },
  },
  {
    id: 'food_cake',
    category: '美食',
    name: '草莓鮮奶油蛋糕',
    icon: '🍰',
    price: 60,
    foodAdd: 5,
    desc: '豪華甜點，一次補充 5 份美食！',
    i18n: {
      'zh-CN': {
        category: '美食',
        name: '草莓鲜奶油蛋糕',
        desc: '豪华甜点，一次补充 5 份美食！',
      },
      en: {
        category: 'Food',
        name: 'Strawberry Cream Cake',
        desc: 'Adds 5 sweet cake treats!',
      },
    },
  },
];

export function localizeItem(item, language = 'zh-HK') {
  if (!item?.i18n?.[language]) return item;
  return { ...item, ...item.i18n[language] };
}