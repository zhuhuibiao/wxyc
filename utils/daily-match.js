/**
 * 每日合盘模块
 * 基于今日干支与两人日主天干的关系，计算当日缘分指数与关系状态
 */
const bazi = require('./bazi');

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

const HEAVENLY_MERGE = { '甲': '己', '乙': '庚', '丙': '辛', '丁': '壬', '戊': '癸', '己': '甲', '庚': '乙', '辛': '丙', '壬': '丁', '癸': '戊' };
const EARTHLY_CONFLICT = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' };
const EARTHLY_SIX_HARMONY = { '子': '丑', '丑': '子', '寅': '亥', '亥': '寅', '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰', '巳': '申', '申': '巳', '午': '未', '未': '午' };
const EARTHLY_SIX_HARM = { '子': '未', '未': '子', '丑': '午', '午': '丑', '寅': '巳', '巳': '寅', '卯': '辰', '辰': '卯', '申': '亥', '亥': '申', '酉': '戌', '戌': '酉' };

const YIN_YANG_STEM = [0, 1, 0, 1, 0, 1, 0, 1, 0, 1]; // 甲阳乙阴...

// 宜忌推荐
const YI_JI = {
  '甜蜜': { yi: ['约会', '送小礼物', '说甜言蜜语', '一起吃饭'], ji: ['冷战', '翻旧账', '提敏感话题'] },
  '和谐': { yi: ['深度沟通', '一起规划未来', '互相赞美'], ji: ['争执', '较真', '翻旧账'] },
  '平淡': { yi: ['各自忙碌', '安静陪伴', '散步'], ji: ['强求互动', '过度敏感', '试探'] },
  '紧张': { yi: ['冷静处理', '暂缓敏感话题', '给彼此空间'], ji: ['争吵', '翻旧账', '冷战'] },
  '桃花': { yi: ['制造惊喜', '主动联系', '表达心意'], ji: ['犹豫不决', '若即若离'] },
  '磨合': { yi: ['坦诚沟通', '倾听对方', '换位思考'], ji: ['指责', '逃避', '冷战'] },
  '消耗': { yi: ['减少互动', '专注自己', '避免敏感话题'], ji: ['强求回应', '过度解读', '纠缠'] },
};

/**
 * 获取今日干支
 */
function getTodayPillar() {
  const now = new Date();
  const dayPillar = bazi.calcDayPillar(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return {
    stem: dayPillar.stem,
    branch: dayPillar.branch,
    stemIdx: dayPillar.stemIdx,
    branchIdx: dayPillar.branchIdx,
  };
}

/**
 * 计算今日天干关系（基于双方日主天干 vs 今日天干）
 */
function getDailyRelation(person1, person2, today) {
  const s1 = person1.dayMaster ? person1.dayMaster.stem : person1.dayStem;
  const s2 = person2.dayMaster ? person2.dayMaster.stem : person2.dayStem;
  const ts = today.stem;

  const relation = { score: 50, signals: [], state: '平淡', yi: [], ji: [] };

  // 今日天干 vs A日主
  const aMerge = HEAVENLY_MERGE[s1] === ts;
  const aConflict = EARTHLY_CONFLICT[s1] === ts;
  const aSixHarmony = EARTHLY_SIX_HARMONY[s1] === ts;
  const aSixHarm = EARTHLY_SIX_HARM[s1] === ts;

  // 今日天干 vs B日主
  const bMerge = HEAVENLY_MERGE[s2] === ts;
  const bConflict = EARTHLY_CONFLICT[s2] === ts;
  const bSixHarmony = EARTHLY_SIX_HARMONY[s2] === ts;
  const bSixHarm = EARTHLY_SIX_HARM[s2] === ts;

  // 双方日主互合
  const bothMerge = aMerge && bMerge;
  // 一人合一人冲
  const oneMergeOneConflict = (aMerge && bConflict) || (bMerge && aConflict);
  // 双方日主互冲
  const bothConflict = aConflict && bConflict;

  // 计分
  if (bothMerge) {
    relation.score += 35;
    relation.signals.push('双方日主今日均与天干相合');
  } else if (aMerge && bMerge) {
    relation.score += 30;
    relation.signals.push('今日天干同时合两人日主');
  } else if (oneMergeOneConflict) {
    relation.score += 10;
    relation.signals.push('今日天干与一方相合、与另一方相冲');
  } else if (bothConflict) {
    relation.score -= 20;
    relation.signals.push('今日天干同时冲两人日主');
  } else if (aMerge || bMerge) {
    relation.score += 15;
    relation.signals.push(`今日天干与${aMerge ? 'A' : 'B'}日主相合`);
  } else if (aConflict || bConflict) {
    relation.score -= 10;
    relation.signals.push(`今日天干与${aConflict ? 'A' : 'B'}日主相冲`);
  }

  // 阴阳协调加分
  const aYinYang = YIN_YANG_STEM[HEAVENLY_STEMS.indexOf(s1)];
  const bYinYang = YIN_YANG_STEM[HEAVENLY_STEMS.indexOf(s2)];
  const todayYinYang = YIN_YANG_STEM[HEAVENLY_STEMS.indexOf(ts)];
  if (aYinYang !== bYinYang && todayYinYang !== aYinYang) {
    relation.score += 5;
  }

  relation.score = Math.max(0, Math.min(100, relation.score));

  // 确定关系状态
  if (bothMerge || (aMerge && bSixHarmony) || (bMerge && aSixHarmony)) {
    relation.state = '甜蜜';
  } else if (relation.score >= 75) {
    relation.state = '和谐';
  } else if (relation.score >= 60) {
    relation.state = '平淡';
  } else if (relation.score >= 45) {
    relation.state = '桃花';
  } else if (relation.score >= 30) {
    relation.state = '磨合';
  } else {
    relation.state = '消耗';
  }

  const yj = YI_JI[relation.state] || YI_JI['平淡'];
  relation.yi = yj.yi;
  relation.ji = yj.ji;

  return relation;
}

/**
 * 获取关系状态 emoji 和颜色
 */
function getStateInfo(state) {
  const map = {
    '甜蜜': { emoji: '🍬', color: '#e74c3c', desc: '今日甜蜜指数爆表' },
    '和谐': { emoji: '🤝', color: '#27ae60', desc: '今日气场和谐，适合沟通' },
    '平淡': { emoji: '☁️', color: '#b5a892', desc: '今日平淡如水，安静陪伴就好' },
    '桃花': { emoji: '🌸', color: '#e67e22', desc: '今日桃花涌动，适合表达心意' },
    '磨合': { emoji: '⚡', color: '#f39c12', desc: '今日容易有摩擦，注意沟通方式' },
    '紧张': { emoji: '🌧️', color: '#2980b9', desc: '今日气场紧张，谨慎行事' },
    '消耗': { emoji: '🌑', color: '#8e44ad', desc: '今日能量较低，少互动多休息' },
  };
  return map[state] || map['平淡'];
}

/**
 * 计算两人今日合盘结果
 * @param {object} person1 - 档案 A（含 dayMaster.stem 或 dayStem）
 * @param {object} person2 - 档案 B（含 dayMaster.stem 或 dayStem）
 * @returns {object} 合盘结果
 */
function calcDailyMatch(person1, person2) {
  const today = getTodayPillar();
  const relation = getDailyRelation(person1, person2, today);
  const stateInfo = getStateInfo(relation.state);

  // 日支关系（地支六合/六冲/六害）
  const b1 = person1.dayPillar ? person1.dayPillar.branch : null;
  const b2 = person2.dayPillar ? person2.dayPillar.branch : null;
  let branchRelation = null;
  if (b1 && b2) {
    if (EARTHLY_CONFLICT[b1] === b2) branchRelation = '六冲';
    else if (EARTHLY_SIX_HARMONY[b1] === b2) branchRelation = '六合';
    else if (EARTHLY_SIX_HARM[b1] === b2) branchRelation = '六害';
  }

  // 五行相性
  const w1 = person1.dayMaster ? bazi.getWuxing(HEAVENLY_STEMS.indexOf(person1.dayMaster.stem)) : null;
  const w2 = person2.dayMaster ? bazi.getWuxing(HEAVENLY_STEMS.indexOf(person2.dayMaster.stem)) : null;
  const wuxingSheng = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' };
  let wuxingNote = '';
  if (w1 && w2 && wuxingSheng[w1] === w2) {
    wuxingNote = `${w1}生${w2}，今日能量互补`;
  } else if (w1 && w2 && w1 === w2) {
    wuxingNote = `同为${w1}，今日同频共振`;
  }

  return {
    today,
    score: relation.score,
    state: relation.state,
    stateInfo,
    signals: relation.signals,
    yi: relation.yi,
    ji: relation.ji,
    branchRelation,
    wuxingNote,
    person1: {
      name: person1.name || '某人',
      dayStem: person1.dayMaster ? person1.dayMaster.stem : (person1.dayStem || '?'),
      gender: person1.gender,
    },
    person2: {
      name: person2.name || '某人',
      dayStem: person2.dayMaster ? person2.dayMaster.stem : (person2.dayStem || '?'),
      gender: person2.gender,
    },
  };
}

module.exports = {
  getTodayPillar,
  calcDailyMatch,
  getStateInfo,
  getDailyRelation,
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
};
