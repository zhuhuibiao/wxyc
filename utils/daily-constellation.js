/**
 * 每日星座运势摘要
 * 首页专用轻量模块：计算当日太阳星座 + 运势摘要
 * 无需用户档案，纯日期驱动，同日期同星座结果一致（可缓存）
 */
const { calcConstellation, PERSONALITY, CONSTELLATIONS } = require('./constellation');

const LUCKY_COLORS = ['红色', '橙色', '黄色', '绿色', '蓝色', '紫色', '白色', '金色', '粉色', '银色', '青色', '棕色'];
const LUCKY_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const DAILY_TIPS = {
  '白羊座': [
    '今天行动力爆棚，适合推进那些拖延已久的计划。但冲动是魔鬼，三思而后行。',
    '今天的你像一支离弦的箭——速度是你的优势，精准是你的加分项。大胆出手！',
    '今天适合主动出击，但别忽略了身边人的感受。独狼模式虽然酷， teamwork 更靠谱。',
    '火星能量加持的一天，精力旺盛但容易上火。深呼吸，慢一点，稳一点。',
    '今天贵人运不错，多和人沟通会有意外收获。主动开口，机会不会自己找上门。'
  ],
  '金牛座': [
    '今天的你稳如泰山，适合处理需要耐心和细致的事务。慢工出细活，今天就是证明。',
    '财运不错的一天，正财稳定、偏财有小惊喜。但记住：见好就收。',
    '今天适合享受生活——一顿美食、一首好歌、一次漫步。你值得被好好对待。',
    '今天可能遇到一些变化，但你的稳重和务实会让你从容应对。别被节奏打乱。',
    '今天的你像一棵扎根深厚的大树——风雨不动。适合做长期规划和决策。'
  ],
  '双子座': [
    '今天思维活跃，灵感一个接一个。适合创意工作和头脑风暴，但别贪多嚼不烂。',
    '社交运势不错，今天容易遇到有趣的人和有价值的对话。主动出击！',
    '今天适合学习新东西，你的吸收能力处于高峰。但记住：学而不思则罔。',
    '今天的你像一阵风——自由、快速、不可预测。适合灵活应变的任务，不适合死磕细节。',
    '今天注意沟通方式，你的话可能比平时更有杀伤力。三思而后言。'
  ],
  '巨蟹座': [
    '今天的情感雷达异常灵敏，适合处理人际关系中的微妙问题。用你的共情能力去化解矛盾。',
    '今天适合居家和陪伴家人，温馨的日常时光是你最好的充电方式。',
    '今天的情绪可能有些波动，这是正常的。允许自己有情绪，但别让情绪主导决策。',
    '今天的你像一轮满月——温柔但有力量。适合做需要耐心和关怀的事情。',
    '今天贵人运不错，但贵人可能以"麻烦"的形式出现——别拒绝，这可能是成长的机会。'
  ],
  '狮子座': [
    '今天的你自带聚光灯——自信、大方、有魅力。适合做需要领导力和表现力的事情。',
    '今天适合展示你的才华和能力，但别忘了：真正的领袖是让别人也发光的人。',
    '今天可能遇到一些挑战，但你的勇气和自信会让你从容应对。别怂，上！',
    '今天的你像太阳一样耀眼——温暖、明亮、有感染力。适合做需要激励和鼓舞他人的事情。',
    '今天注意控制脾气，你的自尊心可能让你对一些小事过度反应。深呼吸，放下身段。'
  ],
  '处女座': [
    '今天的你像一台精密的仪器——逻辑清晰、分析到位、细节满分。适合处理需要严谨的事务。',
    '今天适合整理和梳理——工作、生活、思绪。混乱的东西理清楚了，心情也会清爽。',
    '今天的你可能有些挑剔，对自己和别人都是。适度就好，完美是相对的。',
    '今天适合做计划和规划，你的分析能力处于高峰。把大目标拆成小步骤，一个一个攻克。',
    '今天注意不要过度工作，你的身体需要休息。工作再忙，也要给自己留一些放松的时间。'
  ],
  '天秤座': [
    '今天的社交能量爆棚，适合参加聚会和社交活动。你的亲和力和幽默感让你成为焦点。',
    '今天适合处理需要平衡和协调的事情——谈判、调解、合作。你的公正和优雅是最佳武器。',
    '今天的你可能有些犹豫不决，这是追求完美的副作用。相信自己的第一直觉。',
    '今天的你像一阵清风——优雅、从容、令人舒适。适合做需要美感和品味的事情。',
    '今天注意不要过度在意别人的看法，做你自己就好。真正的魅力来自于真实。'
  ],
  '天蝎座': [
    '今天的洞察力异常敏锐，你能看到别人看不到的东西。善用这个能力，但别用它来操控别人。',
    '今天的你可能有些深沉和神秘，这是你的保护色。但偶尔也释放一下真实的情感。',
    '今天适合深度思考和探索——研究、分析、调查。你的专注力是你的超能力。',
    '今天的你像深海一样——表面平静，内里有股强大的暗流。适合处理需要深度和毅力的事情。',
    '今天注意不要过度控制，学会放手也是一种力量。信任别人，也信任自己。'
  ],
  '射手座': [
    '今天的冒险精神爆棚，适合尝试新事物和探索未知领域。勇敢走出去，世界是你的游乐场。',
    '今天的你像一支离弦的箭——目标明确、方向清晰、势不可挡。适合推进那些一直想做但犹豫不决的事情。',
    '今天适合学习和交流，你的好奇心和学习能力处于高峰。但记住：学而不思则罔。',
    '今天的你像一阵自由的风——无拘无束、充满活力。适合做需要创造力和想象力的事情。',
    '今天注意不要过度乐观，现实可能比你想的复杂。保持乐观，但也保持清醒。'
  ],
  '摩羯座': [
    '今天的你像一座山峰——稳重、坚实、不可动摇。适合处理需要耐心和毅力的长期项目。',
    '今天的事业运不错，你的努力和坚持正在被看到和认可。继续加油，成功不远了。',
    '今天的你可能有些严肃和刻板，但这是你的优势。认真的人最靠谱。',
    '今天适合做规划和决策，你的远见和判断力处于高峰。把目光放长远，不要被眼前的小利迷惑。',
    '今天注意不要过度工作，你的身体需要休息。事业再重要，健康才是最大的资本。'
  ],
  '水瓶座': [
    '今天的创新思维爆棚，适合尝试新方法和新思路。你的独特视角往往能发现别人看不到的机会。',
    '今天的你可能有些叛逆和独立，但这是你的魅力所在。做不一样的自己，世界才会为你让路。',
    '今天适合社交和 networking，你的独特魅力和开放思维让你很容易结交到有趣的朋友。',
    '今天的你像一颗彗星——独特、耀眼、不按常理出牌。适合做需要创新和突破的事情。',
    '今天注意不要过度理想化，现实需要脚踏实地。有梦想是好事，但别忘了低头看路。'
  ],
  '双鱼座': [
    '今天的直觉异常敏锐，适合做需要创意和想象力的事情。相信你的第一感觉，它往往是对的。',
    '今天的你可能有些感性和情绪化，但这是你的天赋。用你的共情能力去温暖身边的人。',
    '今天适合独处和创作——写作、绘画、音乐。你的灵感在安静中更容易涌现。',
    '今天的你像一片海——温柔、深邃、充满神秘。适合做需要耐心和细腻的事情。',
    '今天注意不要过度沉浸在幻想中，现实需要面对。有梦想是好事，但别忘了脚踏实地。'
  ]
};

const DAILY_MOODS = [
  '😊 愉悦', '😌 平静', '🤔 深思', '😎 自信', '🥰 温暖',
  '💪 坚定', '🌟 充满希望', '🍀 幸运', '🎯 专注', '✨ 灵动'
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function pick(arr, seed) {
  return arr[seed % arr.length];
}

/**
 * 生成每日星座运势摘要
 * @param {Date} date - 日期
 * @returns {object|null} 星座运势摘要
 */
function getDailyConstellationSummary(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = date.getDay();

  const sunSign = calcConstellation(month, day);
  if (!sunSign) {
    // 降级：使用固定星座作为兜底
    return buildFallbackSummary(date);
  }

  const seed = hash(`${sunSign.name}${year}${month}${day}`);
  const weekdaySeed = hash(`${sunSign.name}${year}${month}${day}${weekday}`);

  const tips = DAILY_TIPS[sunSign.name] || DAILY_TIPS['白羊座'];

  return {
    sign: sunSign.name,
    symbol: sunSign.symbol,
    element: sunSign.element,
    mood: pick(DAILY_MOODS, weekdaySeed),
    luckStars: '★'.repeat((seed % 5) + 1) + '☆'.repeat(5 - (seed % 5) - 1),
    luckyColor: pick(LUCKY_COLORS, seed + 10),
    luckyNumber: pick(LUCKY_NUMBERS, seed + 20),
    tip: pick(tips, seed + 30),
    personality: PERSONALITY[sunSign.name] || ''
  };
}

/**
 * 降级兜底：当 calcConstellation 返回 null 时使用
 */
function buildFallbackSummary(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = date.getDay();
  const seed = hash(`fallback${year}${month}${day}${weekday}`);
  return {
    sign: CONSTELLATIONS[seed % 12].name,
    symbol: CONSTELLATIONS[seed % 12].symbol,
    element: CONSTELLATIONS[seed % 12].element,
    mood: pick(DAILY_MOODS, seed + 50),
    luckStars: '★'.repeat((seed % 5) + 1) + '☆'.repeat(5 - (seed % 5) - 1),
    luckyColor: pick(LUCKY_COLORS, seed + 10),
    luckyNumber: pick(LUCKY_NUMBERS, seed + 20),
    tip: pick(DAILY_TIPS['白羊座'], seed + 30),
    personality: ''
  };
}

/**
 * 获取今日太阳星座（简化版，无摘要）
 * @param {Date} date
 * @returns {string} 星座名称
 */
function getTodaySunSign(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const sunSign = calcConstellation(month, day);
  return sunSign ? sunSign.name : '';
}

module.exports = {
  getDailyConstellationSummary,
  getTodaySunSign,
  DAILY_TIPS,
  LUCKY_COLORS,
  LUCKY_NUMBERS
};
