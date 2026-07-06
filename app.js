const storage = require('./utils/storage.js');
const lunar = require('./utils/lunar.js');
const almanac = require('./utils/almanac.js');

App({
  onLaunch() {
    this.initDailyData();
  },

  globalData: {
    currentProfileId: null,
    dailyFortune: null
  },

  initDailyData() {
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const cached = wx.getStorageSync(storage.STORAGE_KEYS.DAILY_FORTUNE);
    if (cached && cached.date === dateStr && cached.lunarYearStr) {
      this.globalData.dailyFortune = cached;
      return;
    }
    const fortune = this.generateDailyFortune(today);
    fortune.date = dateStr;
    wx.setStorageSync(storage.STORAGE_KEYS.DAILY_FORTUNE, fortune);
    this.globalData.dailyFortune = fortune;
  },

  generateDailyFortune(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    // 转农历
    const lunarResult = lunar.solarToLunar(year, month, day);
    // 暴露给首页使用
    this._lunarResult = lunarResult || {};
    if (!lunarResult) {
      return this.fallbackFortune();
    }

    // 计算日柱地支（用于建除十二星和冲煞）
    const baseDate = new Date(1900, 0, 1);
    const targetDate = new Date(year, month - 1, day);
    const offset = Math.floor((targetDate - baseDate) / 86400000);
    const dayBranchIdx = ((offset + 10) % 12 + 12) % 12;

    // 生成黄历日数据
    const dayInfo = almanac.generateDay(
      lunarResult.month,
      lunarResult.day,
      dayBranchIdx,
      lunarResult.year
    );

    // 事项择日
    const events = Object.entries(almanac.EVENT_TYPES).map(([key, val]) => {
      const good = val.good.includes(dayInfo.jianchu);
      const bad = val.bad.includes(dayInfo.jianchu);
      return {
        key,
        title: val.title,
        goodToday: good && !bad
      };
    });

    return {
      jianchu: dayInfo.jianchu,
      yi: dayInfo.yi,
      ji: dayInfo.ji,
      conflict: dayInfo.conflict,
      animal: dayInfo.animal,
      lunarStr: `${lunarResult.monthName}${lunarResult.dayName}`,
      lunarYearStr: `${lunarResult.yearStem}${lunarResult.yearBranch}${lunarResult.animal}年`,
      lunarMonthName: lunarResult.monthName,
      lunarDayName: lunarResult.dayName,
      events
    };
  },

  fallbackFortune() {
    return {
      jianchu: '-',
      yi: ['祭祀', '祈福'],
      ji: ['动土', '破土'],
      conflict: '-',
      animal: '',
      lunarStr: '-',
      events: []
    };
  }
});