const storage = require('../../utils/storage');
const bazi = require('../../utils/bazi');
const constellation = require('../../utils/constellation');
const dailyFortune = require('../../utils/daily-fortune');
const { calcBirthPlanets } = require('../../utils/planets');
const { solarToLunar, getShichen } = require('../../utils/lunar');

Page({
  data: {
    loading: true,
    hasProfile: false,

    // 用户信息头
    userInfo: {
      name: '',
      birthDateSolar: '',
      birthDateLunar: '',
      birthTime: '',
      birthPlace: '',
      animal: ''
    },

    // tab 切换
    activeTab: 'daily',
    tabs: [
      { key: 'daily',   label: '日运' },
      { key: 'weekly',  label: '周运' },
      { key: 'monthly', label: '月运' },
      { key: 'yearly',  label: '年运' }
    ],
    periodLabel: '',

    // 星座
    constellationName: '',
    constellationSymbol: '',

    // 运势数据
    dateStr: '',
    mood: '',
    luckStars: '',
    luckyColor: '',
    luckyNumber: '',
    overallTip: '',
    dimensions: [],
    showDetails: false
  },

  // 缓存在实例而非 data 中
  _planets: null,

  onShow() {
    this.loadFortune();
  },

  loadFortune() {
    const profile = storage.getCurrentProfile();
    if (!profile) {
      this.setData({ loading: false, hasProfile: false });
      return;
    }

    try {
      const { birthYear, birthMonth, birthDay, birthHour, birthMinute } = profile;
      const isLunar = profile.birthType === 'lunar';
      const result = bazi.calculateBazi(
        birthYear, birthMonth, birthDay,
        birthHour || 23, birthMinute || 0, isLunar
      );

      const { year: sy, month: sm, day: sd } = result.solarDate;
      const sun = constellation.calcConstellation(sm, sd);

      // 农历
      const lunarInfo = solarToLunar(sy, sm, sd);
      const lunarDateStr = lunarInfo
        ? `${lunarInfo.monthName}${lunarInfo.dayName}`
        : '';

      // 时辰
      const shichenName = (birthHour !== undefined && birthHour !== null)
        ? getShichen(birthHour, birthMinute || 0)
        : '未设置';

      // 出生地
      const loc = profile.location || {};
      const birthPlace = [loc.province || '', loc.city || '', loc.district || ''].filter(Boolean).join('') || '未设置';

      // 用户信息
      this.setData({
        userInfo: {
          name: profile.name || '未命名',
          birthDateSolar: `${sy}年${sm}月${sd}日`,
          birthDateLunar: lunarDateStr,
          birthTime: birthHour !== undefined && birthHour !== null
            ? `${shichenName} (${String(birthHour).padStart(2, '0')}:${String(birthMinute || 0).padStart(2, '0')})`
            : '未设置',
          birthPlace,
          animal: result.animal
        },
        constellationName: sun.name,
        constellationSymbol: sun.symbol,
        hasProfile: true
      });

      // 计算行星（缓存在实例属性供 tab 切换时复用）
      this._planets = calcBirthPlanets(sy, sm, sd, birthHour || 23, birthMinute || 0);

      // 生成日运势（默认 tab）
      this.generateFortuneForTab('daily');
    } catch (e) {
      this.setData({ loading: false });
    }
  },

  generateFortuneForTab(period) {
    const now = new Date();
    let dateStr, periodLabel;

    switch (period) {
      case 'daily':
        dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        periodLabel = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
        break;
      case 'weekly': {
        const dayOfWeek = now.getDay() || 7; // 周日=7
        const weekNum = Math.ceil(((now - new Date(now.getFullYear(), 0, 1)) / 86400000 + (new Date(now.getFullYear(), 0, 1).getDay() || 7) - 1) / 7);
        dateStr = `${now.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
        periodLabel = `第 ${weekNum} 周`;
        break;
      }
      case 'monthly':
        dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        periodLabel = `${now.getFullYear()}年${now.getMonth() + 1}月`;
        break;
      case 'yearly':
        dateStr = String(now.getFullYear());
        periodLabel = `${now.getFullYear()}年`;
        break;
    }

    const report = dailyFortune.generateFortune(
      this.data.constellationName,
      dateStr,
      period,
      this._planets
    );

    this.setData({
      loading: false,
      activeTab: period,
      periodLabel,
      dateStr,
      mood: report.mood,
      luckStars: report.luckStars,
      luckyColor: report.luckyColor,
      luckyNumber: report.luckyNumber,
      overallTip: report.overallTip,
      dimensions: report.dimensions
    });
  },

  switchTab(e) {
    const period = e.currentTarget.dataset.period;
    if (period === this.data.activeTab) return;
    this.generateFortuneForTab(period);
  },

  toggleDetails() {
    this.setData({ showDetails: !this.data.showDetails });
  },

  goToInput() {
    wx.switchTab({ url: '/pages/input/input' });
  },

  onShareAppMessage() {
    const periodLabels = { daily: '今日', weekly: '本周', monthly: '本月', yearly: '今年' };
    const label = periodLabels[this.data.activeTab] || '今日';
    return {
      title: `${this.data.constellationName}${label}星座分析 — ${this.data.mood}`,
      path: '/pages/daily-fortune/daily-fortune'
    };
  }
});
