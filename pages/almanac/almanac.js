const app = getApp();
const almanac = require('../../utils/almanac');
const lunar = require('../../utils/lunar');

const SOLAR_TERMS = {
  '1-6': '立春', '2-4': '雨水', '3-6': '惊蛰',
  '4-5': '清明', '4-20': '谷雨', '5-6': '立夏', '5-21': '小满',
  '6-6': '芒种', '6-21': '夏至', '7-7': '小暑', '7-23': '大暑',
  '8-8': '立秋', '8-23': '处暑', '9-8': '白露', '9-23': '秋分',
  '10-8': '寒露', '10-23': '霜降', '11-7': '立冬', '11-22': '小雪',
  '12-7': '大雪', '12-22': '冬至'
};

const SEASONS = {
  spring: { label: '春', months: [2, 3, 4], color: '#e74c3c' },
  summer: { label: '夏', months: [5, 6, 7], color: '#f39c12' },
  autumn: { label: '秋', months: [8, 9, 10], color: '#d4a017' },
  winter: { label: '冬', months: [11, 12, 1], color: '#2980b9' }
};

const JIANCHU_DESC = {
  '建': '万物始生，宜立新事',
  '除': '除旧布新，宜清扫整理',
  '满': '盈满丰盛，宜聚不宜散',
  '平': '平稳中和，宜修缮营建',
  '定': '安定稳固，宜婚嫁签约',
  '执': '执守不变，宜坚持专注',
  '破': '破败消散，宜化解不宜进',
  '危': '危险不安，宜谨慎行事',
  '成': '成功成就，万事皆宜',
  '收': '收敛收藏，宜收纳不宜出',
  '开': '开启通达，宜开业出行',
  '闭': '闭合静守，宜藏不宜动'
};

const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六'];

// 日柱干支计算 (1900-01-01 = 庚子日基准)
const DAY_GANZHI_BASE = {
  // 每月的日柱初始偏移 (year % 4 === 0 ? leap : normal)
  normal: [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334],
  leap: [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335]
};

function getDayGanZhi(year, month, day) {
  // 从 1900-01-01 (庚子日) 开始计算偏移
  let totalDays = 0;
  for (let y = 1900; y < year; y++) {
    totalDays += (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 366 : 365;
  }
  const isLeap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const table = isLeap ? DAY_GANZHI_BASE.leap : DAY_GANZHI_BASE.normal;
  totalDays += table[month - 1] + (day - 1);
  // 1900-01-01 是庚子日 (gan=6, zhi=0)
  const baseGan = 6, baseZhi = 0;
  const ganIdx = (totalDays + baseGan) % 10;
  const zhiIdx = (totalDays + baseZhi) % 12;
  return {
    gan: lunar.HEAVENLY_STEMS[ganIdx],
    zhi: lunar.EARTHLY_BRANCHES[zhiIdx],
    str: lunar.HEAVENLY_STEMS[ganIdx] + lunar.EARTHLY_BRANCHES[zhiIdx]
  };
}

function getSeason(month) {
  for (const [, s] of Object.entries(SEASONS)) {
    if (s.months.includes(month)) return s;
  }
  return SEASONS.winter;
}

function getSolarTerm(month, day) {
  return SOLAR_TERMS[`${month}-${day}`] || '';
}

function formatDateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekDates(targetDate) {
  const dates = [];
  const day = targetDate.getDay();
  for (let i = -3; i <= 3; i++) {
    const d = new Date(targetDate);
    d.setDate(targetDate.getDate() + i - day);
    dates.push(d);
  }
  return dates;
}

Page({
  _todayStr: '',

  data: {
    currentMonth: 0,
    currentDay: 0,
    currentYear: 0,
    weekName: '',
    currentLunar: '',
    pickerDate: '',
    jianchu: '',
    jianchuDesc: '',
    yi: [],
    ji: [],
    yiSummary: '',
    jiSummary: '',
    conflict: '',
    animal: '',
    dayGanZhi: '',
    showYi: false,
    showJi: false,
    showEvents: false,
    events: [],
    weekDates: [],
    season: '',
    seasonColor: '',
    solarTerm: '',
    isToday: false
  },

  onLoad() {
    this.initToday();
  },

  onShow() {
    if (!this.data.currentYear) this.initToday();
  },

  initToday() {
    const now = new Date();
    this._todayStr = formatDateKey(now);
    this.loadDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  },

  loadDate(year, month, day) {
    const todayStr = this._todayStr;
    const targetDate = new Date(year, month - 1, day);
    const dateKey = formatDateKey(targetDate);
    const isToday = dateKey === todayStr;
    const weekName = `周${WEEK_DAYS[targetDate.getDay()]}`;

    const lunarResult = lunar.solarToLunar(year, month, day);
    if (!lunarResult) {
      wx.showToast({ title: '日期超出范围', icon: 'none' });
      return;
    }

    const lunarStr = `${lunarResult.year}年${lunarResult.monthName}${lunarResult.dayName}`;
    const dayGZ = getDayGanZhi(year, month, day);

    const baseDate = new Date(1900, 0, 1);
    const offset = Math.floor((targetDate - baseDate) / 86400000);
    const dayBranchIdx = ((offset + 10) % 12 + 12) % 12;

    const dayInfo = almanac.generateDay(lunarResult.month, lunarResult.day, dayBranchIdx, lunarResult.year);

    const events = Object.entries(almanac.EVENT_TYPES).map(([key, val]) => ({
      key,
      title: val.title,
      goodToday: val.good.includes(dayInfo.jianchu) && !val.bad.includes(dayInfo.jianchu)
    }));

    const season = getSeason(month);
    const solarTerm = getSolarTerm(month, day);

    const weekDates = getWeekDates(targetDate).map(d => ({
      date: d.getDate(),
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      weekday: WEEK_DAYS[d.getDay()],
      key: formatDateKey(d),
      isToday: formatDateKey(d) === todayStr,
      isCurrent: formatDateKey(d) === dateKey
    }));

    this.setData({
      currentMonth: month,
      currentDay: day,
      currentYear: year,
      weekName,
      currentLunar: lunarStr,
      pickerDate: dateKey,
      jianchu: dayInfo.jianchuName,
      jianchuDesc: JIANCHU_DESC[dayInfo.jianchuName] || '',
      yi: dayInfo.yi,
      ji: dayInfo.ji,
      yiSummary: dayInfo.yi.slice(0, 3).join(' · '),
      jiSummary: dayInfo.ji.slice(0, 3).join(' · '),
      conflict: dayInfo.conflict,
      animal: dayInfo.animal,
      dayGanZhi: dayGZ.str,
      events,
      showYi: false,
      showJi: false,
      showEvents: false,
      weekDates,
      season: season.label,
      seasonColor: season.color,
      solarTerm,
      isToday
    });
  },

  onPrevDay() {
    const { currentYear, currentMonth, currentDay } = this.data;
    const prev = new Date(currentYear, currentMonth - 1, currentDay - 1);
    this.loadDate(prev.getFullYear(), prev.getMonth() + 1, prev.getDate());
  },

  onNextDay() {
    const { currentYear, currentMonth, currentDay } = this.data;
    const next = new Date(currentYear, currentMonth - 1, currentDay + 1);
    this.loadDate(next.getFullYear(), next.getMonth() + 1, next.getDate());
  },

  onWeekTap(e) {
    const { year, month, date } = e.currentTarget.dataset;
    if (year !== undefined) this.loadDate(year, month, date);
  },

  onGoToday() {
    const now = new Date();
    wx.showToast({ title: '已回到今天', icon: 'success', duration: 1000 });
    this.loadDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
  },

  onPrevMonth() {
    const { currentYear, currentMonth, currentDay } = this.data;
    const d = new Date(currentYear, currentMonth - 2, 1);
    const targetDay = Math.min(currentDay, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate());
    this.loadDate(d.getFullYear(), d.getMonth() + 1, targetDay);
  },

  onNextMonth() {
    const { currentYear, currentMonth, currentDay } = this.data;
    const d = new Date(currentYear, currentMonth - 1, 1);
    const targetDay = Math.min(currentDay, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate());
    this.loadDate(d.getFullYear(), d.getMonth() + 1, targetDay);
  },

  onDatePickerChange(e) {
    const val = e.detail.value;
    if (!val) return;
    const parts = val.split('-');
    this.loadDate(parseInt(parts[0]), parseInt(parts[1]), parseInt(parts[2]));
  },

  toggleYi() {
    this.setData({ showYi: !this.data.showYi });
  },

  toggleJi() {
    this.setData({ showJi: !this.data.showJi });
  },

  toggleEvents() {
    this.setData({ showEvents: !this.data.showEvents });
  },

  // 滑动手势
  touchStartX: 0,
  onTouchStart(e) {
    this.touchStartX = e.touches[0].clientX;
  },
  onTouchEnd(e) {
    const endX = e.changedTouches[0].clientX;
    const diff = endX - this.touchStartX;
    if (Math.abs(diff) > 60) {
      if (diff > 0) this.onPrevDay();
      else this.onNextDay();
    }
  },

  onShareAppMessage() {
    const { currentYear, currentMonth, currentDay } = this.data;
    return {
      title: `${currentYear}/${currentMonth}/${currentDay} 黄历宜忌`,
      path: '/pages/almanac/almanac'
    };
  }
});
