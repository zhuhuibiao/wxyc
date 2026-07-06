/**
 * 八字计算模块
 * 基于出生日期计算四柱八字、十神、五行、纳音等
 */
const lunarUtils = require('./lunar');

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const WUXING = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const SHISHEN = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'];
const NAYIN = {
  '甲子': '海中金', '乙丑': '海中金', '丙寅': '炉中火', '丁卯': '炉中火',
  '戊辰': '大林木', '己巳': '大林木', '庚午': '路旁土', '辛未': '路旁土',
  '壬申': '剑锋金', '癸酉': '剑锋金', '甲戌': '山头火', '乙亥': '山头火',
  '丙子': '涧下水', '丁丑': '涧下水', '戊寅': '城头土', '己卯': '城头土',
  '庚辰': '白蜡金', '辛巳': '白蜡金', '壬午': '杨柳木', '癸未': '杨柳木',
  '甲申': '泉中水', '乙酉': '泉中水', '丙戌': '屋上土', '丁亥': '屋上土',
  '戊子': '霹雳火', '己丑': '霹雳火', '庚寅': '松柏木', '辛卯': '松柏木',
  '壬辰': '长流水', '癸巳': '长流水', '甲午': '沙中金', '乙未': '沙中金',
  '丙申': '山下火', '丁酉': '山下火', '戊戌': '平地木', '己亥': '平地木',
  '庚子': '壁上土', '辛丑': '壁上土', '壬寅': '金箔金', '癸卯': '金箔金',
  '甲辰': '覆灯火', '乙巳': '覆灯火', '丙午': '天河水', '丁未': '天河水',
  '戊申': '大驿土', '己酉': '大驿土', '庚戌': '钗钏金', '辛亥': '钗钏金',
  '壬子': '桑柘木', '癸丑': '桑柘木', '甲寅': '大溪水', '乙卯': '大溪水',
  '丙辰': '沙中土', '丁巳': '沙中土', '戊午': '天上火', '己未': '天上火',
  '庚申': '石榴木', '辛酉': '石榴木', '壬戌': '大海水', '癸亥': '大海水'
};

const DIZHI_CANGAN = {
  '子': ['癸'],
  '丑': ['己', '癸', '辛'],
  '寅': ['甲', '丙', '戊'],
  '卯': ['乙'],
  '辰': ['戊', '乙', '癸'],
  '巳': ['丙', '庚', '戊'],
  '午': ['丁', '己'],
  '未': ['己', '丁', '乙'],
  '申': ['庚', '壬', '戊'],
  '酉': ['辛'],
  '戌': ['戊', '辛', '丁'],
  '亥': ['壬', '甲']
};

/**
 * 计算年柱 (立春为界: 立春前仍属上一年)
 */
function calcYearPillar(year, month, day) {
  // 立春(2/4)前年柱按上一年计算
  let adjustedYear = year;
  if (month < 2 || (month === 2 && day < 4)) {
    adjustedYear = year - 1;
  }
  const stem = (adjustedYear - 4) % 10;
  const branch = (adjustedYear - 4) % 12;
  return {
    stem: HEAVENLY_STEMS[stem < 0 ? stem + 10 : stem],
    branch: EARTHLY_BRANCHES[branch < 0 ? branch + 12 : branch],
    stemIdx: stem < 0 ? stem + 10 : stem,
    branchIdx: branch < 0 ? branch + 12 : branch
  };
}

/**
 * 二十四节气近似表 (公历日期, 精度 ±1 天)
 * 映射: 节气 → 月支 (节气的日支从立春起)
 */
const JIEQI_MONTH_BRANCH = [
  { m: 2, d: 4, branch: 2 },   // 立春 → 寅月
  { m: 3, d: 6, branch: 3 },   // 惊蛰 → 卯月
  { m: 4, d: 5, branch: 4 },   // 清明 → 辰月
  { m: 5, d: 6, branch: 5 },   // 立夏 → 巳月
  { m: 6, d: 6, branch: 6 },   // 芒种 → 午月
  { m: 7, d: 7, branch: 7 },   // 小暑 → 未月
  { m: 8, d: 8, branch: 8 },   // 立秋 → 申月
  { m: 9, d: 8, branch: 9 },   // 白露 → 酉月
  { m: 10, d: 8, branch: 10 }, // 寒露 → 戌月
  { m: 11, d: 7, branch: 11 }, // 立冬 → 亥月
  { m: 12, d: 7, branch: 0 },  // 大雪 → 子月
  { m: 1, d: 6, branch: 1 }    // 小寒 → 丑月
];

/**
 * 获取节气月支 (基于节气划分, 倒序查找最近的已过节气)
 */
function getJieqiMonthBranch(year, month, day) {
  for (let i = JIEQI_MONTH_BRANCH.length - 1; i >= 0; i--) {
    const jq = JIEQI_MONTH_BRANCH[i];
    // 小寒(1/6, 丑月) 是上一年十二月的节气, 只用于1月和2月初(立春前)
    if (jq.m === 1 && month > 2) continue;
    if (jq.m === 1 && month === 2 && day >= 4) continue; // 过了立春不再用小寒
    if (month > jq.m || (month === jq.m && day >= jq.d)) {
      return jq.branch;
    }
  }
  // 1/1~1/5 (小寒前): 仍属上一年子月
  return 0;
}

/**
 * 计算月柱 (基于年干和节气月支)
 */
function calcMonthPillar(yearStemIdx, year, month, day) {
  const monthBranchIdx = getJieqiMonthBranch(year, month, day);

  // 年上起月法: 甲己之年丙作首, 乙庚之岁戊为头, 丙辛之年寻庚上, 丁壬壬寅顺水流, 戊癸何方法, 甲寅之上好追求
  const stemTable = [2, 4, 6, 8, 0];
  const monthOffset = (monthBranchIdx - 2 + 12) % 12; // 寅=0偏移
  const monthStemIdx = (stemTable[yearStemIdx % 5] + monthOffset) % 10;

  return {
    stem: HEAVENLY_STEMS[monthStemIdx],
    branch: EARTHLY_BRANCHES[monthBranchIdx],
    stemIdx: monthStemIdx,
    branchIdx: monthBranchIdx
  };
}

/**
 * 计算日柱 (基于日期)
 */
function calcDayPillar(year, month, day) {
  // 蔡勒公式计算日干支
  // 基准: 1900-01-01 = 甲戌日 (天干甲 index 0, 地支戌 index 10)
  const base = new Date(1900, 0, 1);
  const target = new Date(year, month - 1, day);
  const offset = Math.floor((target - base) / 86400000);

  const stemIdx = offset % 10;
  const branchIdx = ((offset + 10) % 12 + 12) % 12;

  return {
    stem: HEAVENLY_STEMS[stemIdx < 0 ? stemIdx + 10 : stemIdx],
    branch: EARTHLY_BRANCHES[branchIdx < 0 ? branchIdx + 12 : branchIdx],
    stemIdx: stemIdx < 0 ? stemIdx + 10 : stemIdx,
    branchIdx: branchIdx < 0 ? branchIdx + 12 : branchIdx
  };
}

/**
 * 计算时柱 (基于日干和时辰)
 */
function calcHourPillar(dayStemIdx, hourBranchIdx) {
  // 日上起时法: 甲己还加甲...
  const stemTable = [0, 2, 4, 6, 8];
  const hourStemIdx = (stemTable[dayStemIdx % 5] + hourBranchIdx) % 10;

  return {
    stem: HEAVENLY_STEMS[hourStemIdx],
    branch: EARTHLY_BRANCHES[hourBranchIdx],
    stemIdx: hourStemIdx,
    branchIdx: hourBranchIdx
  };
}

/**
 * 获取十神 (基于日干)
 */
function getShiShen(dayStemIdx, otherStemIdx) {
  const diff = (otherStemIdx - dayStemIdx + 10) % 10;
  // 阴阳同: 0=比肩, 2=食神, 4=偏财, 6=七杀, 8=偏印
  // 阴阳异: 1=劫财, 3=伤官, 5=正财, 7=正官, 9=正印
  if (diff % 2 === 0) {
    const map = { 0: 0, 2: 2, 4: 4, 6: 6, 8: 8 };
    return SHISHEN[map[diff] ?? 0];
  } else {
    const map = { 1: 1, 3: 3, 5: 5, 7: 7, 9: 9 };
    return SHISHEN[map[diff] ?? 1];
  }
}

/**
 * 获取五行属性
 */
function getWuxing(stemIdx) {
  return WUXING[stemIdx];
}

/**
 * 获取纳音
 */
function getNaYin(stem, branch) {
  return NAYIN[stem + branch] || '未知';
}

/**
 * 获取地支藏干
 */
function getCangGan(branch) {
  return DIZHI_CANGAN[branch] || [];
}

/**
 * 分析五行统计
 */
function analyzeWuxing(pillars) {
  const count = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
  const allStems = pillars.map(p => p.stemIdx);
  const allBranches = pillars.map(p => p.branch);

  allStems.forEach(idx => { count[WUXING[idx]]++; });
  allBranches.forEach(br => {
    getCangGan(br).forEach(cg => {
      const idx = HEAVENLY_STEMS.indexOf(cg);
      if (idx >= 0) count[WUXING[idx]]++;
    });
  });

  return count;
}

/**
 * 计算十神列表
 */
function calcShiShenList(dayStemIdx, pillars) {
  return pillars.map((p, i) => {
    const label = ['年柱', '月柱', '日柱', '时柱'][i];
    return {
      label,
      stemShiShen: i !== 2 ? getShiShen(dayStemIdx, p.stemIdx) : '日主',
      branchCangGan: getCangGan(p.branch).map(cg => {
        const idx = HEAVENLY_STEMS.indexOf(cg);
        return { gan: cg, shiShen: getShiShen(dayStemIdx, idx) };
      })
    };
  });
}

/**
 * 农历转公历（自动检测闰月）
 * 如果目标月有闰月且普通月 + 闰月都需要考虑，优先尝试普通月
 */
function lunarToSolarAuto(lunarYear, lunarMonth, lunarDay) {
  // 先尝试普通月
  let solar = lunarUtils.lunarToSolar(lunarYear, lunarMonth, lunarDay, false);
  if (solar) return solar;

  // 普通月转换失败，检查是否该月有闰月 — 尝试闰月
  const leapMonth = lunarUtils.getLeapMonth(lunarYear);
  if (leapMonth === lunarMonth) {
    solar = lunarUtils.lunarToSolar(lunarYear, lunarMonth, lunarDay, true);
    if (solar) return solar;
  }

  return null;
}

/**
 * 完整八字排盘
 */
function calculateBazi(year, month, day, hour, minute, isLunar) {
  // 农历转公历（自动检测闰月）
  let solarYear = year, solarMonth = month, solarDay = day;
  if (isLunar) {
    const solar = lunarToSolarAuto(year, month, day);
    if (solar) {
      solarYear = solar.year;
      solarMonth = solar.month;
      solarDay = solar.day;
    }
  }

  // 年柱
  const yearPillar = calcYearPillar(solarYear, solarMonth, solarDay);

  // 月柱 (节气校正: 基于二十四节气)
  const monthPillar = calcMonthPillar(yearPillar.stemIdx, solarYear, solarMonth, solarDay);

  // 日柱
  const dayPillar = calcDayPillar(solarYear, solarMonth, solarDay);

  // 时柱
  const hourBranchIdx = lunarUtils.getShichenBranchIndex(hour, minute);
  const hourPillar = calcHourPillar(dayPillar.stemIdx, hourBranchIdx);

  const pillars = [yearPillar, monthPillar, dayPillar, hourPillar];

  // 五行统计
  const wuxing = analyzeWuxing(pillars);

  // 日主
  const dayMaster = {
    stem: dayPillar.stem,
    wuxing: getWuxing(dayPillar.stemIdx),
    shiShen: '日主'
  };

  // 十神
  const shiShenList = calcShiShenList(dayPillar.stemIdx, pillars);

  // 纳音
  const naYin = pillars.map(p => getNaYin(p.stem, p.branch));

  // 生肖
  const animal = lunarUtils.getAnimal(year);

  // 地支藏干
  const cangGan = pillars.map(p => ({
    branch: p.branch,
    hidden: getCangGan(p.branch)
  }));

  // 幸运颜色/数字 (基于五行喜忌)
  const maxWuxing = Object.entries(wuxing).sort((a, b) => b[1] - a[1])[0][0];
  const wuxingColors = { '金': ['白', '金'], '木': ['绿', '青'], '水': ['黑', '蓝'], '火': ['红', '紫'], '土': ['黄', '棕'] };
  const wuxingNumbers = { '金': [4, 9], '木': [3, 8], '水': [1, 6], '火': [2, 7], '土': [5, 10] };
  const shengWuxing = { '金': '土', '木': '水', '水': '金', '火': '木', '土': '火' };
  const shengWuxingName = shengWuxing[maxWuxing];

  return {
    pillars,
    dayMaster,
    wuxing,
    naYin,
    animal,
    shiShenList,
    cangGan,
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    // 公历日期（用于星座计算等需要公历日期的场景）
    solarDate: { year: solarYear, month: solarMonth, day: solarDay },
    lucky: {
      colors: wuxingColors[shengWuxingName] || wuxingColors[maxWuxing],
      numbers: wuxingNumbers[shengWuxingName] || wuxingNumbers[maxWuxing]
    }
  };
}

module.exports = {
  calculateBazi,
  getWuxing,
  getShiShen,
  getNaYin,
  getCangGan,
  analyzeWuxing
};