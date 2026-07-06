const app = getApp();

Page({
  data: {
    dailyMonth: '',
    dailyDay: '',
    dailyYear: '',
    dailyWeekday: '',
    dailyLunarYear: '',
    dailyLunarMonthDay: '',
    dailyJianchu: '',
    dailyYi: '',
    dailyJi: '',
    dailyConflict: ''
  },

  onLoad() {
    this.loadDailyData();
  },

  onShow() {
    this.loadDailyData();
  },

  loadDailyData() {
    const now = new Date();
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const month = now.getMonth() + 1;
    const day = now.getDate();

    app.initDailyData();
    const fortune = app.globalData.dailyFortune;
    if (fortune) {
      this.setData({
        dailyMonth: String(month).padStart(2, '0'),
        dailyDay: String(day).padStart(2, '0'),
        dailyYear: String(now.getFullYear()),
        dailyWeekday: `周${weekDays[now.getDay()]}`,
        dailyLunarYear: fortune.lunarYearStr || '',
        dailyLunarMonthDay: fortune.lunarStr || '',
        dailyJianchu: fortune.jianchu || '',
        dailyYi: (fortune.yi || []).join(' · '),
        dailyJi: (fortune.ji || []).join(' · '),
        dailyConflict: fortune.conflict || ''
      });
    }
  },

  goToInput() {
    wx.switchTab({ url: '/pages/input/input' });
  },

  goToResult() {
    wx.navigateTo({ url: '/pages/result/result' });
  },

  goToMatch() {
    wx.setStorageSync('lingxi_enter_match_mode', true);
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  goToAlmanac() {
    wx.navigateTo({ url: '/pages/almanac/almanac' });
  },

  goToDailyFortune() {
    wx.navigateTo({ url: '/pages/daily-fortune/daily-fortune' });
  },

  goToReading() {
    wx.navigateTo({ url: '/pages/reading/reading' });
  },

  onShareAppMessage() {
    return {
      title: '星纪运程 — 星座分析 · 八字排盘',
      path: '/pages/index/index'
    };
  },
});