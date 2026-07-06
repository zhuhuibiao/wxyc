/**
 * 农历工具模块
 * 覆盖范围: 1950-2050（内部含 1900-2100 数据支持边界计算）
 *
 * 算法来源: 传统 LUNAR_INFO hex 数据 + 偏移量计算
 * 基准日期: 1900年1月31日 = 农历1900年正月初一
 */

// ============ LUNAR_INFO hex 数据 (1900-2100) ============
// 每个 hex 值编码了该农历年份的闰月信息和每月大小
const LUNAR_INFO = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2, // 1900-1909
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977, // 1910-1919
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970, // 1920-1929
  0x06566, 0x0d4a0, 0x0ea50, 0x16a95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950, // 1930-1939
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557, // 1940-1949
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0, // 1950-1959
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0, // 1960-1969
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6, // 1970-1979
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570, // 1980-1989
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0, // 1990-1999
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5, // 2000-2009
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930, // 2010-2019
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530, // 2020-2029
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45, // 2030-2039
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0, // 2040-2049
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0, // 2050-2059
  0x092e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4, // 2060-2069
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0, // 2070-2079
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160, // 2080-2089
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a4d0, 0x0d150, 0x0f252, // 2090-2099
  0x0d520                                                              // 2100
];

const START_YEAR = 1900;
const END_YEAR = 2100;
// 基准: 1900年1月31日 = 农历1900年正月初一
const BASE_TIME = Date.UTC(1900, 0, 31);

// ============ 常量 ============
const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ANIMALS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
const LUNAR_MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const LUNAR_DAY_NAMES = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];

const SHICHEN = [
  { name: '子时', hour: 23, min: 0 },
  { name: '丑时', hour: 1, min: 0 },
  { name: '寅时', hour: 3, min: 0 },
  { name: '卯时', hour: 5, min: 0 },
  { name: '辰时', hour: 7, min: 0 },
  { name: '巳时', hour: 9, min: 0 },
  { name: '午时', hour: 11, min: 0 },
  { name: '未时', hour: 13, min: 0 },
  { name: '申时', hour: 15, min: 0 },
  { name: '酉时', hour: 17, min: 0 },
  { name: '戌时', hour: 19, min: 0 },
  { name: '亥时', hour: 21, min: 0 }
];

// ============ 内部工具函数 ============

/** 解析农历年份信息 */
function parseLunarYear(year) {
  const info = LUNAR_INFO[year - START_YEAR];
  if (info === undefined) return null;

  const leapMonth = info & 0xf;
  const monthDays = [];

  for (let i = 0; i < 12; i++) {
    // 检查第 (15-i) 位 (从高位到低位对应1-12月)
    const isBig = (info >>> (15 - i)) & 1;
    monthDays.push(isBig ? 30 : 29);
  }

  let yearDays = monthDays.reduce((a, b) => a + b, 0);

  if (leapMonth > 0) {
    // 闰月大小在第16位
    const leapDays = (info & 0x10000) ? 30 : 29;
    // 在正常月数组中插入闰月: 索引 leapMonth (0-based = leapMonth)
    // monthDays[leapMonth-1] 是正常月, 闰月插在后面
    monthDays.splice(leapMonth, 0, leapDays);
    yearDays += leapDays;
  }

  return { leapMonth, monthDays, yearDays };
}

/** 公历转农历 */
function solarToLunar(year, month, day) {
  if (year < 1950 || year > 2050) return null;

  const targetTime = Date.UTC(year, month - 1, day);
  let offset = Math.floor((targetTime - BASE_TIME) / 86400000);

  let lunarYear, lunarMonth, lunarDay, isLeap = false;

  for (let y = START_YEAR; y <= END_YEAR; y++) {
    const info = parseLunarYear(y);
    if (!info) continue;

    if (offset < info.yearDays) {
      lunarYear = y;
      const leap = info.leapMonth;
      const totalMonths = 12 + (leap > 0 ? 1 : 0);

      for (let m = 0; m < totalMonths; m++) {
        const daysInMonth = info.monthDays[m];
        if (offset < daysInMonth) {
          lunarDay = offset + 1;

          // 判断月份和是否闰月
          if (leap > 0 && m === leap) {
            // 闰月
            isLeap = true;
            lunarMonth = leap;
          } else if (leap > 0 && m > leap) {
            // 闰月之后的月份
            lunarMonth = m;
            isLeap = false;
          } else {
            // 闰月之前的月份
            lunarMonth = m + 1;
            isLeap = false;
          }

          break;
        }
        offset -= daysInMonth;
      }
      break;
    }
    offset -= info.yearDays;
  }

  if (!lunarYear) return null;

  const stemIdx = (lunarYear - 4) % 10;
  const branchIdx = (lunarYear - 4) % 12;

  return {
    year: lunarYear,
    month: lunarMonth,
    day: lunarDay,
    isLeap,
    monthName: (isLeap ? '闰' : '') + LUNAR_MONTHS[lunarMonth - 1] + '月',
    dayName: LUNAR_DAY_NAMES[lunarDay - 1] || getLunarDayName(lunarDay),
    yearStem: HEAVENLY_STEMS[stemIdx < 0 ? stemIdx + 10 : stemIdx],
    yearBranch: EARTHLY_BRANCHES[branchIdx < 0 ? branchIdx + 12 : branchIdx],
    animal: ANIMALS[branchIdx < 0 ? branchIdx + 12 : branchIdx]
  };
}

/** 农历转公历 */
function lunarToSolar(lunarYear, lunarMonth, lunarDay, isLeapMonth) {
  if (lunarYear < START_YEAR || lunarYear > END_YEAR) return null;
  if (lunarMonth < 1 || lunarMonth > 12) return null;

  const info = parseLunarYear(lunarYear);
  if (!info) return null;

  if (isLeapMonth && info.leapMonth !== lunarMonth) return null;

  let offset = 0;

  // 累加 1900 到目标年前一年的天数
  for (let y = START_YEAR; y < lunarYear; y++) {
    const yInfo = parseLunarYear(y);
    if (yInfo) offset += yInfo.yearDays;
  }

  // 累加本年内前面的月份
  const leap = info.leapMonth;

  // monthDays 数组中闰月插入了 leap 位置，月份 >= leap 时数组多了一个索引
  // 因此求和上限需要包含闰月
  const limit = (leap > 0 && lunarMonth >= leap) ? lunarMonth : lunarMonth - 1;

  for (let m = 0; m < limit; m++) {
    offset += info.monthDays[m];
  }

  // 如果是闰月请求，还需要加上同月的正常月
  if (isLeapMonth && leap === lunarMonth) {
    offset += info.monthDays[lunarMonth - 1]; // 正常月
  }

  // 加上日偏移
  offset += (lunarDay - 1);

  const resultTime = BASE_TIME + offset * 86400000;
  const d = new Date(resultTime);

  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate()
  };
}

// ============ Getter 函数 ============

function getLunarYearInfo(year) {
  if (year < START_YEAR || year > END_YEAR) return 0;
  return LUNAR_INFO[year - START_YEAR];
}

function getLeapMonth(year) {
  const info = getLunarYearInfo(year);
  return info & 0xf;
}

function getLunarMonthDays(year, month, isLeap) {
  const info = parseLunarYear(year);
  if (!info) return 0;

  if (isLeap) {
    // 闰月天数
    if (info.leapMonth === month) {
      return info.monthDays[month] || 29; // 闰月在正常月之后
    }
    return 0; // 该月没有闰月
  }

  // 正常月天数
  return info.monthDays[month - 1] || 0;
}

function getYearStemBranch(year) {
  const stemIdx = (year - 4) % 10;
  const branchIdx = (year - 4) % 12;
  return {
    stem: HEAVENLY_STEMS[stemIdx < 0 ? stemIdx + 10 : stemIdx],
    branch: EARTHLY_BRANCHES[branchIdx < 0 ? branchIdx + 12 : branchIdx]
  };
}

function getAnimal(year) {
  return ANIMALS[(year - 4) % 12];
}

function getLunarDayName(day) {
  if (day >= 1 && day <= 30) return LUNAR_DAY_NAMES[day - 1];
  const prefix = ['初', '十', '廿', '卅'];
  const nums = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (day <= 10) return prefix[0] + nums[day - 1];
  if (day < 20) return prefix[1] + nums[day - 11];
  if (day === 20) return '二十';
  if (day < 30) return prefix[2] + nums[day - 21];
  return '三十';
}

function getShichen(hour, minute) {
  const totalMin = hour * 60 + minute;
  for (const sc of SHICHEN) {
    const startMin = sc.hour * 60 + sc.min;
    const endMin = startMin + 120;
    if (totalMin >= startMin && totalMin < endMin) return sc.name;
  }
  return SHICHEN[0].name;
}

function getShichenBranchIndex(hour, minute) {
  const name = getShichen(hour, minute);
  return EARTHLY_BRANCHES.indexOf(name.replace('时', ''));
}

module.exports = {
  HEAVENLY_STEMS,
  EARTHLY_BRANCHES,
  SHICHEN,
  LUNAR_MONTHS,
  solarToLunar,
  lunarToSolar,
  getYearStemBranch,
  getAnimal,
  getShichen,
  getShichenBranchIndex,
  getLeapMonth,
  getLunarMonthDays,
  getLunarYearInfo
};
