/**
 * 八字合盘分析引擎
 * 六大维度：日主天性、五行十神、四柱宫位、神煞互动、大运起伏、健康气数
 */
const bazi = require('./bazi');

// ========== 常量 ==========

/* 天干五合 */
const HEAVENLY_MERGE = { '甲': '己', '乙': '庚', '丙': '辛', '丁': '壬', '戊': '癸', '己': '甲', '庚': '乙', '辛': '丙', '壬': '丁', '癸': '戊' };
const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const YANG_STEMS = [0, 2, 4, 6, 8]; // 甲丙戊庚壬索引

/* 地支关系 */
const EARTHLY_CONFLICT = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' };
const EARTHLY_SIX_HARMONY = { '子': '丑', '丑': '子', '寅': '亥', '亥': '寅', '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰', '巳': '申', '申': '巳', '午': '未', '未': '午' };
const EARTHLY_SIX_HARM = { '子': '未', '未': '子', '丑': '午', '午': '丑', '寅': '巳', '巳': '寅', '卯': '辰', '辰': '卯', '申': '亥', '亥': '申', '酉': '戌', '戌': '酉' };
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const TRIPLE_HARMONY_TRIADS = [
  ['申', '子', '辰'], ['寅', '午', '戌'], ['巳', '酉', '丑'], ['亥', '卯', '未']
];

/* 三刑：寅巳申三刑、丑未戌三刑、子卯刑、自刑 */
const THREE_PUNISHMENTS = [
  { name: '寅巳申三刑', branches: ['寅', '巳', '申'] },
  { name: '丑未戌三刑', branches: ['丑', '未', '戌'] },
  { name: '子卯相刑', branches: ['子', '卯'] }
];

/* 神煞表（年支起） */
const SHENSHA = {
  hongluan: { '子': '卯', '丑': '寅', '寅': '丑', '卯': '子', '辰': '亥', '巳': '戌', '午': '酉', '未': '申', '申': '未', '酉': '午', '戌': '巳', '亥': '辰' },
  tianxi: { '子': '酉', '丑': '申', '寅': '未', '卯': '午', '辰': '巳', '巳': '辰', '午': '卯', '未': '寅', '申': '丑', '酉': '子', '戌': '亥', '亥': '戌' },
  peachBlossom: { '寅': '卯', '午': '卯', '戌': '卯', '巳': '午', '酉': '午', '丑': '午', '申': '酉', '子': '酉', '辰': '酉', '亥': '子', '卯': '子', '未': '子' },
  yima: { '寅': '申', '午': '申', '戌': '申', '巳': '亥', '酉': '亥', '丑': '亥', '申': '寅', '子': '寅', '辰': '寅', '亥': '巳', '卯': '巳', '未': '巳' },
  huagai: { '寅': '戌', '午': '戌', '戌': '戌', '巳': '丑', '酉': '丑', '丑': '丑', '申': '辰', '子': '辰', '辰': '辰', '亥': '未', '卯': '未', '未': '未' },
  guchen: { '亥': '寅', '子': '寅', '丑': '寅', '寅': '巳', '卯': '巳', '辰': '巳', '巳': '申', '午': '申', '未': '申', '申': '亥', '酉': '亥', '戌': '亥' },
  gusu: { '亥': '戌', '子': '戌', '丑': '戌', '寅': '丑', '卯': '丑', '辰': '丑', '巳': '辰', '午': '辰', '未': '辰', '申': '未', '酉': '未', '戌': '未' }
};

/* 阴差阳错日 */
const YINCHA_YANGCUO_DAYS = ['丙子', '丙午', '丁丑', '丁未', '戊寅', '戊申', '辛卯', '辛酉', '壬辰', '壬戌', '癸巳', '癸亥'];

/* 纳音五行对应 */
const NAYIN_ELEMENT = {
  '金': ['海中金', '剑锋金', '白蜡金', '沙中金', '金箔金', '钗钏金'],
  '木': ['大林木', '杨柳木', '松柏木', '平地木', '桑柘木', '石榴木'],
  '水': ['涧下水', '泉中水', '长流水', '天河水', '大溪水', '大海水'],
  '火': ['炉中火', '山头火', '霹雳火', '山下火', '覆灯火', '天上火'],
  '土': ['路旁土', '城头土', '屋上土', '壁上土', '大驿土', '沙中土']
};
function getNaYinElement(naYin) {
  for (const [elem, list] of Object.entries(NAYIN_ELEMENT)) {
    if (list.includes(naYin)) return elem;
  }
  return '土';
}

/* 维度权重 */
const DIM_WEIGHTS = {
  dayMaster: 0.15,
  wuxingShishen: 0.25,
  pillars: 0.25,
  shensha: 0.15,
  dayun: 0.10,
  health: 0.10
};

/* 维度定义 */
const DIMENSIONS = [
  { key: 'dayMaster', title: '日主与天性', icon: '☯️' },
  { key: 'wuxingShishen', title: '五行与十神', icon: '⚖️' },
  { key: 'pillars', title: '四柱宫位', icon: '🏛️' },
  { key: 'shensha', title: '神煞互动', icon: '✨' },
  { key: 'dayun', title: '大运起伏', icon: '🌊' },
  { key: 'health', title: '健康与气数', icon: '💊' }
];

// ========== 工具函数 ==========

function isYangStem(stemIdx) { return YANG_STEMS.includes(stemIdx); }

function getStemIdx(s) { return HEAVENLY_STEMS.indexOf(s); }
function getBranchIdx(b) { return EARTHLY_BRANCHES.indexOf(b); }

/** 获取地支对应的地支六害关系名 */
function getHarmName(b1, b2) {
  if (EARTHLY_SIX_HARM[b1] === b2) return `${b1}${b2}相害`;
  return null;
}

/** 获取三刑关系 */
function getPunishmentName(pillarBranches1, pillarBranches2) {
  const allBranches = [...pillarBranches1, ...pillarBranches2];
  for (const p of THREE_PUNISHMENTS) {
    const matched = p.branches.filter(b => allBranches.includes(b));
    if (matched.length >= 2) {
      // 寅巳申三刑需要至少出现两个不同
      const unique = [...new Set(matched)];
      if (unique.length >= 2) return p.name;
    }
  }
  return null;
}

/** 检查是否形成三合局 */
function checkTripleHarmony(bs1, bs2) {
  const allB = [...new Set([...bs1, ...bs2])];
  for (const triad of TRIPLE_HARMONY_TRIADS) {
    const matched = triad.filter(b => allB.includes(b));
    if (matched.length >= 2) return matched.join('');
  }
  return null;
}

/** 评分映射：数字→颜色 */
function getScoreColor(s) {
  return s >= 80 ? '#52c41a' : s >= 60 ? '#faad14' : '#f5222d';
}

function getScoreLabel(s) {
  return s >= 80 ? '上佳' : s >= 60 ? '良好' : s >= 40 ? '一般' : '欠佳';
}

// ========== 维度一：日主与天性 ==========

function analyzeDayMaster(bazi1, bazi2) {
  const dm1 = bazi1.dayMaster, dm2 = bazi2.dayMaster;
  const naYin1 = bazi1.naYin[0], naYin2 = bazi2.naYin[0];
  const elem1 = getNaYinElement(naYin1), elem2 = getNaYinElement(naYin2);
  const idx1 = getStemIdx(dm1.stem), idx2 = getStemIdx(dm2.stem);

  // 天干五合
  const hasMerge = HEAVENLY_MERGE[dm1.stem] === dm2.stem;
  // 合化五行: 甲己合土, 乙庚合金, 丙辛合水, 丁壬合木, 戊癸合火
  const mergeElements = { '甲': '土', '己': '土', '乙': '金', '庚': '金', '丙': '水', '辛': '水', '丁': '木', '壬': '木', '戊': '火', '癸': '火' };
  const mergeElement = hasMerge ? (mergeElements[dm1.stem] || '') : null;
  const mergeName = hasMerge ? `${dm1.stem}${dm2.stem}合${mergeElement}` : null;

  // 阴阳协调
  const yang1 = isYangStem(idx1), yang2 = isYangStem(idx2);
  const yinYangHarmony = yang1 !== yang2;

  // 纳音相生
  const naYinSheng = bazi.getWuxing(idx1) === elem2 || bazi.getWuxing(idx2) === elem1;

  // 计分
  let score = 50;
  if (hasMerge) score += 35;
  if (yinYangHarmony) score += 8;
  if (naYinSheng) score += 7;
  score = Math.max(0, Math.min(100, score));

  // 构建详情
  const mergeText = hasMerge
    ? `${dm1.stem}${dm2.stem}为天干五合，合化${mergeElement}，这是天然的吸引力，两人一见如故，气场高度契合。${mergeElement === '土' ? '中正之合，稳重可靠。' : mergeElement === '金' ? '仁义之合，刚柔并济。' : mergeElement === '水' ? '智慧之合，灵活变通。' : mergeElement === '木' ? '生发之合，共同成长。' : '热烈之合，激情四射。'}`
    : '天干无五合关系，吸引力更多来自后天相处而非先天气场。';

  const yinYangText = yinYangHarmony
    ? `日主一阴一阳（${dm1.stem}为${yang1 ? '阳' : '阴'}，${dm2.stem}为${yang2 ? '阳' : '阴'}），阴阳调和，刚柔相济，久处不厌。`
    : `日主同为${yang1 ? '阳' : '阴'}性，气场相似但容易硬碰硬，需要多一些柔韧和包容。`;

  const naYinText = naYinSheng
    ? `纳音相生（${naYin1}${elem1} → ${naYin2}${elem2}），先天根基和谐。`
    : `纳音${elem1 === elem2 ? '相同，气质相近' : '无生助关系，需后天磨合'}。`;

  const conclusion = hasMerge
    ? `天干五合「${mergeName}」，阴阳${yinYangHarmony ? '协调' : '略偏'}，先天缘分深厚`
    : `日主${dm1.stem}与${dm2.stem}，${yinYangHarmony ? '阴阳互补' : '同频共振'}，需更多相处培养默契`;

  return {
    key: 'dayMaster',
    score,
    scoreColor: getScoreColor(score),
    scoreLabel: getScoreLabel(score),
    conclusion,
    details: `${mergeText}\n${yinYangText}\n${naYinText}`,
    items: [
      { label: '天干', value: hasMerge ? `${mergeName}` : `${dm1.stem} vs ${dm2.stem} 无合`, color: hasMerge ? 'good' : 'neutral' },
      { label: '阴阳', value: yinYangHarmony ? `${dm1.stem}(${yang1 ? '阳' : '阴'}) + ${dm2.stem}(${yang2 ? '阳' : '阴'}) 协调` : '同为偏性，注意柔韧', color: yinYangHarmony ? 'good' : 'warn' },
      { label: '纳音', value: `${naYin1}(${elem1}) vs ${naYin2}(${elem2})`, color: naYinSheng ? 'good' : 'neutral' }
    ]
  };
}

// ========== 维度二：五行与十神 ==========

function analyzeWuxingShishen(bazi1, bazi2) {
  const wx1 = bazi1.wuxing, wx2 = bazi2.wuxing;
  const dmIdx1 = getStemIdx(bazi1.dayMaster.stem);
  const dmIdx2 = getStemIdx(bazi2.dayMaster.stem);

  const elements = ['金', '木', '水', '火', '土'];

  // 五行互补分析
  let complementCount = 0;
  const complementDetails = [];
  for (const e of elements) {
    if (wx1[e] <= 1 && wx2[e] >= 3) {
      complementCount++;
      complementDetails.push(`你缺${e}，对方旺${e}，正好互补`);
    }
    if (wx2[e] <= 1 && wx1[e] >= 3) {
      complementCount++;
      complementDetails.push(`对方缺${e}，你旺${e}，正好互补`);
    }
  }

  // 十神互配（跨人十神）
  // A的每个天干在B的日主下是什么十神
  function crossShishen(pillarStems, targetDayStemIdx) {
    return pillarStems.map((stem, i) => {
      const idx = getStemIdx(stem);
      const ss = bazi.getShiShen(targetDayStemIdx, idx);
      return { stem, shishen: ss };
    });
  }

  const pillars1 = [bazi1.yearPillar, bazi1.monthPillar, bazi1.dayPillar, bazi1.hourPillar];
  const pillars2 = [bazi2.yearPillar, bazi2.monthPillar, bazi2.dayPillar, bazi2.hourPillar];
  const stems1 = pillars1.map(p => p.stem);
  const stems2 = pillars2.map(p => p.stem);

  const cross1to2 = crossShishen(stems1, dmIdx2); // A对B的影响
  const cross2to1 = crossShishen(stems2, dmIdx1); // B对A的影响

  // 检测官配印：A的官杀 → B的印
  const guanPeiYin = (
    (cross1to2.some(x => ['正官', '七杀'].includes(x.shishen)) && cross2to1.some(x => ['正印', '偏印'].includes(x.shishen))) ||
    (cross2to1.some(x => ['正官', '七杀'].includes(x.shishen)) && cross1to2.some(x => ['正印', '偏印'].includes(x.shishen)))
  );
  // 检测食配杀：A的食伤制B的七杀
  const shiPeiSha = (
    (cross1to2.some(x => ['食神', '伤官'].includes(x.shishen)) && cross2to1.some(x => ['七杀'].includes(x.shishen))) ||
    (cross2to1.some(x => ['食神', '伤官'].includes(x.shishen)) && cross1to2.some(x => ['七杀'].includes(x.shishen)))
  );
  // 财生官
  const caiShengGuan = (
    (cross1to2.some(x => ['正财', '偏财'].includes(x.shishen)) && cross2to1.some(x => ['正官'].includes(x.shishen))) ||
    (cross2to1.some(x => ['正财', '偏财'].includes(x.shishen)) && cross1to2.some(x => ['正官'].includes(x.shishen)))
  );

  // 计分
  let score = 45;
  score += complementCount * 10;
  if (guanPeiYin) score += 12;
  if (shiPeiSha) score += 10;
  if (caiShengGuan) score += 8;
  score = Math.max(0, Math.min(100, score));

  const goodPatterns = [];
  if (guanPeiYin) goodPatterns.push('官配印·一人约束一人化解，配合默契');
  if (shiPeiSha) goodPatterns.push('食配杀·一人冲锋一人善后，天作之合');
  if (caiShengGuan) goodPatterns.push('财生官·一人创造一人管理，互补共赢');

  // 构建详情
  let details = '【五行互补】\n';
  if (complementCount > 0) {
    details += complementDetails.join('\n');
  } else {
    details += '双方五行分布较为接近，互补性不算突出，但也无明显冲突。';
  }

  details += '\n\n【十神互配】\n';
  details += `你带给对方的主要十神：${cross2to1.filter((_, i) => i !== 2).map(x => `${x.stem}(${x.shishen})`).join('、')}\n`;
  details += `对方带给你的主要十神：${cross1to2.filter((_, i) => i !== 2).map(x => `${x.stem}(${x.shishen})`).join('、')}\n`;
  if (goodPatterns.length > 0) {
    details += `\n✨ ${goodPatterns.join('\n✨ ')}`;
  } else {
    details += '\n十神互动无明显特殊格局，属于普通的相互支持模式。';
  }

  const conclusion = goodPatterns.length > 0
    ? `五行互补${complementCount > 0 ? ` ${complementCount}项` : '一般'}，十神呈「${goodPatterns[0].split('·')[0]}」格局`
    : `五行${complementCount > 0 ? `${complementCount}项互补` : '分布相近'}，十神关系平淡`;

  return {
    key: 'wuxingShishen',
    score,
    scoreColor: getScoreColor(score),
    scoreLabel: getScoreLabel(score),
    conclusion,
    details,
    items: [
      { label: '五行互补', value: complementCount > 0 ? `${complementCount}项互补` : '互补不明显', color: complementCount > 0 ? 'good' : 'neutral' },
      { label: '十神格局', value: goodPatterns.length > 0 ? goodPatterns.length + '项有利格局' : '普通格局', color: goodPatterns.length > 0 ? 'good' : 'neutral' },
      { label: '官配印', value: guanPeiYin ? '✓ 一人管一人化' : '—', color: guanPeiYin ? 'good' : 'neutral' },
      { label: '食配杀', value: shiPeiSha ? '✓ 一人冲一人稳' : '—', color: shiPeiSha ? 'good' : 'neutral' }
    ]
  };
}

// ========== 维度三：四柱宫位 ==========

function analyzePillars(bazi1, bazi2) {
  const pillarKeys = ['yearPillar', 'monthPillar', 'dayPillar', 'hourPillar'];
  const pillarNames = ['年柱·根基家世', '月柱·性格事业', '日柱·婚姻核心', '时柱·晚年子嗣'];
  const pillarWeights = [0.15, 0.25, 0.40, 0.20];
  const pillarShort = ['年柱', '月柱', '日柱', '时柱'];

  const pillarAnalysis = pillarKeys.map((key, i) => {
    const p1 = bazi1[key], p2 = bazi2[key];
    const s1 = p1.stem, s2 = p2.stem;
    const b1 = p1.branch, b2 = p2.branch;

    const hasMerge = HEAVENLY_MERGE[s1] === s2;
    const hasConflict = EARTHLY_CONFLICT[b1] === b2;
    const hasSixHarmony = EARTHLY_SIX_HARMONY[b1] === b2;
    const hasHarm = EARTHLY_SIX_HARM[b1] === b2;

    let relation = '平', relationClass = 'neutral';
    let pillarScore = 50;
    let pillarDetail = '';

    if (hasMerge) {
      relation = '天合'; relationClass = 'good';
      pillarScore = 90;
      pillarDetail = `天干${s1}${s2}合，两${pillarShort[i]}相合`;
    } else if (hasSixHarmony) {
      relation = '六合'; relationClass = 'good';
      pillarScore = 80;
      pillarDetail = `地支${b1}${b2}六合，${pillarShort[i]}相合`;
    } else if (hasHarm) {
      relation = '相害'; relationClass = 'warn';
      pillarScore = 35;
      pillarDetail = `地支${b1}${b2}六害，${pillarShort[i]}带有无形摩擦`;
    } else if (hasConflict) {
      relation = '相冲'; relationClass = 'warn';
      pillarScore = 30;
      pillarDetail = `地支${b1}${b2}相冲，${pillarShort[i]}对立`;
    }

    // 三合检测
    const tripleSet = new Set();
    for (const triad of TRIPLE_HARMONY_TRIADS) {
      if (triad.includes(b1) && triad.includes(b2)) {
        relation = hasConflict ? '冲中带合' : hasHarm ? '害中带合' : '三合';
        relationClass = hasConflict || hasHarm ? 'mixed' : 'good';
        pillarScore = hasConflict ? 60 : hasHarm ? 65 : 85;
        pillarDetail = `${pillarShort[i]}${b1}${b2}成三合局`;
        tripleSet.add(triad.join(''));
      }
    }

    return {
      name: pillarNames[i],
      short: pillarShort[i],
      stem1: s1, stem2: s2, branch1: b1, branch2: b2,
      relation, relationClass, pillarScore, weight: pillarWeights[i],
      detail: pillarDetail || `${pillarShort[i]}无特殊冲合关系`
    };
  });

  const totalScore = Math.round(pillarAnalysis.reduce((s, p) => s + p.pillarScore * p.weight, 0));

  // 生成解读
  const day = pillarAnalysis[2];
  let details = '【各柱分析】\n';
  pillarAnalysis.forEach(p => {
    details += `${p.name}：${p.stem1}${p.branch1} vs ${p.stem2}${p.branch2} → ${p.detail}\n`;
  });

  details += '\n【重点解读】\n';
  details += `日柱（婚姻宫）${day.relationClass === 'good' ? '相合，感情基础扎实，婚姻稳定。' : day.relationClass === 'warn' ? '有冲/害关系，需要用心经营，多沟通包容。' : '无特殊冲合，平淡中见真情。'}`;
  if (pillarAnalysis[0].relationClass === 'warn') details += '\n年柱相冲，双方家庭背景或价值观差异较大，需要更多磨合。';
  if (pillarAnalysis[1].relationClass === 'good') details += '\n月柱相合，性格和生活节奏合拍，日常相处愉快。';
  if (pillarAnalysis[3].relationClass === 'good') details += '\n时柱相合，晚年和谐，对子女教育理念一致。';

  // 结论
  const goodCount = pillarAnalysis.filter(p => p.relationClass === 'good' || p.relationClass === 'mixed').length;
  const badCount = pillarAnalysis.filter(p => p.relationClass === 'warn').length;
  const conclusion = badCount >= 2
    ? `多柱存在冲害（${badCount}柱），需更多包容和理解`
    : goodCount >= 3
      ? `${goodCount}柱相合，四宫和谐，缘分深厚`
      : `部分宫位相合（${goodCount}柱），整体关系稳定`;

  return {
    key: 'pillars',
    score: totalScore,
    scoreColor: getScoreColor(totalScore),
    scoreLabel: getScoreLabel(totalScore),
    conclusion,
    details,
    items: pillarAnalysis.map(p => ({
      label: p.short,
      value: `${p.stem1}${p.branch1} ${p.relation === '平' ? '—' : p.relation} ${p.stem2}${p.branch2}`,
      color: p.relationClass === 'good' ? 'good' : p.relationClass === 'warn' ? 'warn' : p.relationClass === 'mixed' ? 'good' : 'neutral'
    }))
  };
}

// ========== 维度四：神煞互动 ==========

function analyzeShensha(bazi1, bazi2) {
  const yearB1 = bazi1.yearPillar.branch, yearB2 = bazi2.yearPillar.branch;
  const dayB1 = bazi1.dayPillar.branch, dayB2 = bazi2.dayPillar.branch;
  const allBranches1 = [yearB1, bazi1.monthPillar.branch, dayB1, bazi1.hourPillar.branch];
  const allBranches2 = [yearB2, bazi2.monthPillar.branch, dayB2, bazi2.hourPillar.branch];

  const shenshaList = [];

  // 红鸾/天喜互入
  const hl1 = SHENSHA.hongluan[yearB1]; // A年支的红鸾地支
  const hl2 = SHENSHA.hongluan[yearB2];
  const tx1 = SHENSHA.tianxi[yearB1];
  const tx2 = SHENSHA.tianxi[yearB2];

  let shenshaScore = 50;

  if (allBranches2.includes(hl1) && allBranches2.includes(dayB1)) {
    shenshaList.push({ name: '红鸾入配偶宫', type: 'good', desc: '你的红鸾落入对方配偶宫，有强烈的夫妻缘分' });
    shenshaScore += 15;
  } else if (allBranches2.includes(hl1)) {
    shenshaList.push({ name: '红鸾照拂', type: 'good', desc: '你的红鸾星在对方命局中显现，缘分不错' });
    shenshaScore += 8;
  }
  if (allBranches1.includes(hl2) && allBranches1.includes(dayB2)) {
    shenshaList.push({ name: '红鸾入配偶宫', type: 'good', desc: '对方的红鸾落入你的配偶宫，有强烈的夫妻缘分' });
    shenshaScore += 15;
  } else if (allBranches1.includes(hl2)) {
    shenshaList.push({ name: '红鸾照拂', type: 'good', desc: '对方的红鸾星在你的命局中显现，缘分不错' });
    shenshaScore += 8;
  }

  if (allBranches2.includes(tx1)) {
    shenshaList.push({ name: '天喜临门', type: 'good', desc: '天喜星照拂，喜事可期' });
    shenshaScore += 10;
  }
  if (allBranches1.includes(tx2)) {
    shenshaList.push({ name: '天喜临门', type: 'good', desc: '天喜星照拂，喜事可期' });
    shenshaScore += 10;
  }

  // 桃花
  const pb1 = SHENSHA.peachBlossom[yearB1];
  const pb2 = SHENSHA.peachBlossom[yearB2];
  if (allBranches2.includes(pb1) && allBranches2.includes(dayB2)) {
    shenshaList.push({ name: '桃花的吸引力', type: 'mixed', desc: '你的桃花星落入对方配偶宫，吸引力强但需防范外界干扰' });
    shenshaScore += 5;
  }
  if (allBranches1.includes(pb2) && allBranches1.includes(dayB1)) {
    shenshaList.push({ name: '桃花的吸引力', type: 'mixed', desc: '对方的桃花星在你的配偶宫，激情与诱惑并存' });
    shenshaScore += 5;
  }

  // 孤辰寡宿自检
  const gc1 = SHENSHA.guchen[yearB1], gs1 = SHENSHA.gusu[yearB1];
  const gc2 = SHENSHA.guchen[yearB2], gs2 = SHENSHA.gusu[yearB2];
  if (allBranches1.includes(gc1)) {
    shenshaList.push({ name: '孤辰', type: 'warn', desc: `你的命带孤辰（${gc1}），内心有孤独感` });
    shenshaScore -= 8;
  }
  if (allBranches1.includes(gs1)) {
    shenshaList.push({ name: '寡宿', type: 'warn', desc: `你的命带寡宿（${gs1}），感情中需要更多安全感` });
    shenshaScore -= 8;
  }
  if (allBranches2.includes(gc2)) {
    shenshaList.push({ name: '孤辰', type: 'warn', desc: `对方命带孤辰（${gc2}），内心有孤独感` });
    shenshaScore -= 8;
  }
  if (allBranches2.includes(gs2)) {
    shenshaList.push({ name: '寡宿', type: 'warn', desc: `对方命带寡宿（${gs2}），感情中需要更多安全感` });
    shenshaScore -= 8;
  }

  // 阴差阳错日
  const dayStemBranch1 = bazi1.dayPillar.stem + bazi1.dayPillar.branch;
  const dayStemBranch2 = bazi2.dayPillar.stem + bazi2.dayPillar.branch;
  if (YINCHA_YANGCUO_DAYS.includes(dayStemBranch1)) {
    shenshaList.push({ name: '阴差阳错日', type: 'warn', desc: `你的日柱（${dayStemBranch1}）为阴差阳错日，感情易有波折` });
    shenshaScore -= 12;
  }
  if (YINCHA_YANGCUO_DAYS.includes(dayStemBranch2)) {
    shenshaList.push({ name: '阴差阳错日', type: 'warn', desc: `对方的日柱（${dayStemBranch2}）为阴差阳错日，感情易有波折` });
    shenshaScore -= 12;
  }

  // 华盖共鸣
  const hg1 = SHENSHA.huagai[yearB1], hg2 = SHENSHA.huagai[yearB2];
  if (allBranches1.includes(hg2) || allBranches2.includes(hg1)) {
    shenshaList.push({ name: '华盖共鸣', type: 'good', desc: '华盖星相互感应，有深层次的精神灵魂共鸣' });
    shenshaScore += 10;
  }

  // 驿马同行
  const ym1 = SHENSHA.yima[yearB1], ym2 = SHENSHA.yima[yearB2];
  if (ym1 === ym2) {
    shenshaList.push({ name: '驿马同步', type: 'good', desc: '驿马星一致，适合共同闯荡、旅行或异地发展' });
    shenshaScore += 8;
  }

  shenshaScore = Math.max(0, Math.min(100, shenshaScore));

  const goodCount = shenshaList.filter(s => s.type === 'good').length;
  const warnCount = shenshaList.filter(s => s.type === 'warn').length;
  const conclusion = shenshaScore >= 70
    ? `多吉星照拂（${goodCount}处），缘分有神煞护佑`
    : warnCount > goodCount
      ? `凶煞偏多（${warnCount}处），感情需要更多努力`
      : `神煞吉凶参半，有缘但需用心经营`;

  return {
    key: 'shensha',
    score: shenshaScore,
    scoreColor: getScoreColor(shenshaScore),
    scoreLabel: getScoreLabel(shenshaScore),
    conclusion,
    details: shenshaList.map(s => `【${s.name}】${s.desc}`).join('\n'),
    items: shenshaList.slice(0, 5).map(s => ({
      label: s.name,
      value: s.desc.slice(0, 16) + '…',
      color: s.type
    }))
  };
}

// ========== 维度五：大运起伏 ==========

function analyzeDayun(bazi1, bazi2, profile1, profile2) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const age1 = currentYear - profile1.birthYear;
  const age2 = currentYear - profile2.birthYear;

  function calcCurrentDayun(baziProfile, age, gender) {
    const yearStemIdx = baziProfile.yearPillar.stemIdx;
    const monthStemIdx = baziProfile.monthPillar.stemIdx;
    const monthBranchIdx = baziProfile.monthPillar.branchIdx;

    // 阳男阴女顺排，阴男阳女逆排
    const isYang = isYangStem(yearStemIdx);
    const forward = (isYang && gender === 'male') || (!isYang && gender === 'female');

    // 起运年龄（简化：统一用3岁起运）
    const startAge = 3;
    // 当前大运索引
    const dayunIdx = Math.max(0, Math.floor((age - startAge) / 10));
    // 大运干支
    const offset = forward ? dayunIdx : -dayunIdx;
    const stemIdx = ((monthStemIdx + offset) % 10 + 10) % 10;
    const branchIdx = ((monthBranchIdx + offset) % 12 + 12) % 12;
    const stem = HEAVENLY_STEMS[stemIdx];
    const branch = EARTHLY_BRANCHES[branchIdx];
    const startAgeOfThisDayun = startAge + dayunIdx * 10;
    const endAgeOfThisDayun = startAgeOfThisDayun + 9;

    return { stem, branch, stemIdx, branchIdx, dayunIdx, startAge: startAgeOfThisDayun, endAge: endAgeOfThisDayun, forward };
  }

  const dayun1 = calcCurrentDayun(bazi1, age1, profile1.gender || 'male');
  const dayun2 = calcCurrentDayun(bazi2, age2, profile2.gender || 'male');

  // 大运互动检测
  let score = 55;
  const dayunDetails = [];

  // 大运干支相生
  const stemWuXing1 = bazi.getWuxing(dayun1.stemIdx);
  const stemWuXing2 = bazi.getWuxing(dayun2.stemIdx);
  const shengRelation = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' };
  if (shengRelation[stemWuXing1] === stemWuXing2 || shengRelation[stemWuXing2] === stemWuXing1) {
    dayunDetails.push({ name: '大运相生', type: 'good', desc: '当前大运五行相生，运势互相促进' });
    score += 15;
  }

  // 大运五合
  if (HEAVENLY_MERGE[dayun1.stem] === dayun2.stem) {
    dayunDetails.push({ name: '大运天合', type: 'good', desc: '大运天干五合，步调一致，同频共振' });
    score += 12;
  }

  // 大运地支六合
  if (EARTHLY_SIX_HARMONY[dayun1.branch] === dayun2.branch) {
    dayunDetails.push({ name: '大运六合', type: 'good', desc: '大运地支六合，生活节奏同步' });
    score += 10;
  }

  // 大运同步
  if (dayun1.dayunIdx === dayun2.dayunIdx) {
    dayunDetails.push({ name: '运程同步', type: 'good', desc: '当前处于同一大运阶段，人生节奏相近' });
    score += 10;
  } else if (Math.abs(dayun1.dayunIdx - dayun2.dayunIdx) <= 1) {
    dayunDetails.push({ name: '运程相近', type: 'good', desc: '大运阶段接近，节奏差异不大' });
    score += 5;
  }

  // 大运相冲
  if (EARTHLY_CONFLICT[dayun1.branch] === dayun2.branch) {
    dayunDetails.push({ name: '大运相冲', type: 'warn', desc: '大运地支相冲，近期生活步调可能不一致' });
    score -= 10;
  }

  score = Math.max(0, Math.min(100, score));

  const direction1 = dayun1.forward ? '顺排' : '逆排';
  const direction2 = dayun2.forward ? '顺排' : '逆排';

  return {
    key: 'dayun',
    score,
    scoreColor: getScoreColor(score),
    scoreLabel: getScoreLabel(score),
    conclusion: score >= 70
      ? '大运节奏同步，运势互相促进'
      : score >= 50
        ? '大运节奏基本协调'
        : '大运存在差异，需注意沟通节奏',
    details: [
      `${profile1.name}：当前大运「${dayun1.stem}${dayun1.branch}」（${dayun1.startAge}-${dayun1.endAge}岁），${dayun1.forward ? '顺排大运' : '逆排大运'}`,
      `${profile2.name}：当前大运「${dayun2.stem}${dayun2.branch}」（${dayun2.startAge}-${dayun2.endAge}岁），${dayun2.forward ? '顺排大运' : '逆排大运'}`,
      '',
      ...dayunDetails.map(d => `【${d.name}】${d.desc}`)
    ].join('\n'),
    items: [
      { label: `${profile1.name}大运`, value: `「${dayun1.stem}${dayun1.branch}」`, color: dayun1.forward ? 'good' : 'neutral' },
      { label: `${profile2.name}大运`, value: `「${dayun2.stem}${dayun2.branch}」`, color: dayun2.forward ? 'good' : 'neutral' },
      ...dayunDetails.slice(0, 3).map(d => ({ label: d.name, value: d.desc, color: d.type }))
    ]
  };
}

// ========== 维度六：健康与气数 ==========

function analyzeHealth(bazi1, bazi2) {
  const wx1 = bazi1.wuxing, wx2 = bazi2.wuxing;
  const combined = {};
  const elements = ['金', '木', '水', '火', '土'];
  let total = 0;
  for (const e of elements) {
    combined[e] = (wx1[e] || 0) + (wx2[e] || 0);
    total += combined[e];
  }

  // 五行偏枯检测
  let imbalanceScore = 0;
  const imbalanceNotes = [];
  for (const e of elements) {
    const ratio = total > 0 ? combined[e] / total : 0;
    if (ratio >= 0.40) {
      imbalanceScore += 15;
      imbalanceNotes.push(`${e}元素过旺（${Math.round(ratio * 100)}%），体质偏向${e}`);
    } else if (ratio <= 0.08) {
      imbalanceScore += 10;
      imbalanceNotes.push(`${e}元素过弱（${Math.round(ratio * 100)}%），注意${e}相关健康`);
    }
  }

  // 刑冲破害检测
  const harmNotes = [];
  const allBranches1 = [bazi1.yearPillar.branch, bazi1.monthPillar.branch, bazi1.dayPillar.branch, bazi1.hourPillar.branch];
  const allBranches2 = [bazi2.yearPillar.branch, bazi2.monthPillar.branch, bazi2.dayPillar.branch, bazi2.hourPillar.branch];

  // 六害
  for (const b1 of allBranches1) {
    for (const b2 of allBranches2) {
      const harm = getHarmName(b1, b2);
      if (harm && !harmNotes.includes(harm)) harmNotes.push(harm);
    }
  }

  // 三刑
  const punish = getPunishmentName(allBranches1, allBranches2);
  if (punish) harmNotes.push(punish);

  // 六冲
  for (const b1 of allBranches1) {
    for (const b2 of allBranches2) {
      if (EARTHLY_CONFLICT[b1] === b2) {
        harmNotes.push(`${b1}${b2}相冲`);
      }
    }
  }

  // 计分
  let score = 60;
  score -= imbalanceScore;
  score -= harmNotes.length * 5;
  score = Math.max(0, Math.min(100, score));

  const elementSummary = elements.map(e => `${e}${combined[e]}`).join(' ');

  let details = `【五行合并】${elementSummary}\n`;
  if (imbalanceNotes.length > 0) {
    details += `\n【五行偏枯】\n${imbalanceNotes.join('\n')}`;
  } else {
    details += '\n【五行偏枯】双方五行合并后较为均衡，体质互补。';
  }
  if (harmNotes.length > 0) {
    details += `\n\n【刑冲破害】\n${harmNotes.join('\n')}`;
    if (harmNotes.some(h => h.includes('丑午') || h.includes('子未'))) {
      details += '\n⚠️ 存在丑午害或子未害，感情虽深但容易相互折磨，需要学会保持距离和界限。';
    }
  } else {
    details += '\n\n【刑冲破害】无严重刑冲破害，气场平和。';
  }

  const conclusion = score >= 70
    ? '五行均衡，气数和谐'
    : score >= 50
      ? '体质略有差异，相互补充即可'
      : '五行偏颇明显，需注意健康协调';

  return {
    key: 'health',
    score,
    scoreColor: getScoreColor(score),
    scoreLabel: getScoreLabel(score),
    conclusion,
    details,
    items: [
      { label: '五行合并', value: elementSummary, color: 'neutral' },
      { label: '偏枯程度', value: imbalanceNotes.length > 0 ? `${imbalanceNotes.length}项偏枯` : '均衡', color: imbalanceNotes.length === 0 ? 'good' : 'warn' },
      { label: '刑冲破害', value: harmNotes.length > 0 ? `${harmNotes.length}处` : '无', color: harmNotes.length === 0 ? 'good' : harmNotes.length <= 2 ? 'neutral' : 'warn' }
    ]
  };
}

// ========== 主入口 ==========

/**
 * 生成完整合盘分析报告
 * @param {object} bazi1 - Person A 的八字结果
 * @param {object} bazi2 - Person B 的八字结果
 * @param {object} profile1 - Person A 的档案
 * @param {object} profile2 - Person B 的档案
 * @param {object} [constellationMatch] - 星座配对结果（可选）
 */
function generateMatchReport(bazi1, bazi2, profile1, profile2, constellationMatch) {
  const raw = [
    analyzeDayMaster(bazi1, bazi2),
    analyzeWuxingShishen(bazi1, bazi2),
    analyzePillars(bazi1, bazi2),
    analyzeShensha(bazi1, bazi2),
    analyzeDayun(bazi1, bazi2, profile1, profile2),
    analyzeHealth(bazi1, bazi2)
  ];
  // 初始化折叠状态 + 合并维度元数据（icon, title）
  const dimMeta = {};
  DIMENSIONS.forEach(d => { dimMeta[d.key] = { icon: d.icon, title: d.title }; });
  const dims = raw.map(d => ({ ...dimMeta[d.key] || {}, ...d, expanded: false }));

  // 加权总分
  let totalScore = 0;
  dims.forEach(d => {
    totalScore += d.score * DIM_WEIGHTS[d.key];
  });
  totalScore = Math.round(Math.max(0, Math.min(100, totalScore)));

  // 等级
  const level = totalScore >= 85 ? '天作之合'
    : totalScore >= 70 ? '非常匹配'
    : totalScore >= 55 ? '缘分不错'
    : totalScore >= 40 ? '一般般'
    : '需要注意';

  // 综合解读
  const goodDims = dims.filter(d => d.score >= 70);
  const badDims = dims.filter(d => d.score < 45);
  let summary = '';
  if (goodDims.length >= 4) {
    summary = '多个维度表现优异，你们在先天缘分、性格契合和生活节奏上都非常匹配，是难得的好姻缘。';
  } else if (goodDims.length >= 2) {
    summary = '关键维度契合度高，整体关系基础良好，值得用心经营。';
  } else if (badDims.length >= 3) {
    summary = '多个维度存在挑战，需要双方更多的理解、包容和共同努力。';
  } else {
    summary = '整体关系平稳，有缘分也有挑战，用心经营可以走得很远。';
  }

  return {
    totalScore,
    level,
    summary,
    dimensions: dims,
    constellation: constellationMatch || null
  };
}

module.exports = {
  generateMatchReport,
  DIMENSIONS,
  DIM_WEIGHTS
};
