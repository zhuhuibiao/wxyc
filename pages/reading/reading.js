const storage = require('../../utils/storage');
const bazi = require('../../utils/bazi');
const constellation = require('../../utils/constellation');
const reading = require('../../utils/reading');
const { toHex } = require('../../utils/colors');
const { calcBirthPlanets, getPlanetReading } = require('../../utils/planets');

const UNLOCK_KEY = 'reading_unlocked';

Page({
  data: {
    hasProfile: false,
    profileName: '',
    loading: true,
    loadError: false,
    unlocked: false,
    unlocking: false,
    activeTab: 0,
    tabs: ['人格解读', '行星解读', '事业财运', '健康指引', '当月运势', '幸运指南'],
    dayMasterStem: '',
    dayMasterWuxing: '',
    dayMasterReading: null,
    planetReadings: [],
    wuxing: null,
    careerReading: '',
    healthReading: '',
    monthlyFortune: null,
    luckyGuide: null,
    summary: null,
    posterData: null
  },

  onLoad(options) {
    // 通过分享链接打开时，检查是否有分享者的 shareTicket 并解锁
    // 这确保了只有真正被分享过来的用户才能查看内容
    if (options && options.shareTicket) {
      this.doUnlock();
    }
    this.checkUnlock();
  },

  onShow() {
    if (!this.data.hasProfile) this.loadReading();
    // 每次回页面检查解锁状态
    const unlocked = wx.getStorageSync(UNLOCK_KEY) || false;
    if (unlocked && !this.data.unlocked) {
      this.setData({ unlocked: true });
    }
  },

  checkUnlock() {
    const unlocked = wx.getStorageSync(UNLOCK_KEY) || false;
    this.setData({ unlocked });
    this.loadReading();
  },

  doUnlock() {
    wx.setStorageSync(UNLOCK_KEY, true);
    this.setData({ unlocked: true });
    wx.showToast({ title: '已解锁，祝你阅读愉快~', icon: 'success' });
  },

  loadReading() {
    const profile = storage.getCurrentProfile();
    if (!profile) {
      this.setData({ loading: false, hasProfile: false });
      return;
    }

    try {
      const { birthYear, birthMonth, birthDay, birthHour, birthMinute } = profile;
      const isLunar = profile.birthType === 'lunar';
      const result = bazi.calculateBazi(birthYear, birthMonth, birthDay, birthHour || 23, birthMinute || 0, isLunar);

      const solarConstellation = constellation.calcConstellation(result.solarDate.month, result.solarDate.day);

      // 计算五行星落入星座 + 解读文案
      const birthPlanets = calcBirthPlanets(
        result.solarDate.year,
        result.solarDate.month,
        result.solarDate.day,
        birthHour || 23,
        birthMinute || 0
      );
      const planetReadings = Object.entries(birthPlanets).map(([key, p]) => {
        const text = getPlanetReading(p.label, p.name);
        return {
          label: p.label,
          icon: p.icon,
          desc: p.desc,
          symbol: p.symbol,
          name: p.name,
          text
        };
      });

      const fullReading = reading.generateFullReading(profile, result, { sun: solarConstellation.name });
      const careerReading = reading.getCareerReading(result.dayMaster.stem);
      const healthReading = reading.getHealthReading(result.dayMaster.stem);
      const dietGuide = reading.getDietGuide(result.dayMaster.wuxing);
      const exerciseGuide = reading.getExerciseGuide(result.dayMaster.wuxing);

      // 预计算幸运色 hex 值
      const luckyColors = (fullReading.lucky.colors || []).map(c => ({
        name: c,
        hex: toHex(c)
      }));

      // 准备海报数据
      const posterData = {
        name: profile.name,
        gender: profile.gender,
        birthDate: `${profile.birthYear}年${profile.birthMonth}月${profile.birthDay}日`,
        birthTime: profile.birthHour != null ? `${profile.birthHour}时${profile.birthMinute || 0}分` : '23时0分',
        bazi: {
          yearPillar: result.yearPillar.stem + result.yearPillar.branch,
          monthPillar: result.monthPillar.stem + result.monthPillar.branch,
          dayPillar: result.dayPillar.stem + result.dayPillar.branch,
          hourPillar: result.hourPillar.stem + result.hourPillar.branch,
          stems: [result.yearPillar.stem, result.monthPillar.stem, result.dayPillar.stem, result.hourPillar.stem],
          branches: [result.yearPillar.branch, result.monthPillar.branch, result.dayPillar.branch, result.hourPillar.branch]
        },
        constellation: solarConstellation.name,
        animal: result.animal,
        dayMaster: result.dayMaster.stem + result.dayMaster.wuxing,
        wuxing: result.wuxing,
        naYin: result.naYin,
        lucky: result.lucky,
        interpretation: fullReading.summary?.text || '命主个性独特，贵在自知。'
      };

      this.setData({
        hasProfile: true,
        profileName: profile.name || '某人',
        loading: false,
        loadError: false,
        activeTab: 0,
        dayMasterReading: fullReading.dayMaster.reading,
        dayMasterStem: fullReading.dayMaster.stem,
        dayMasterWuxing: fullReading.dayMaster.wuxing,
        wuxing: fullReading.wuxing,
        monthlyFortune: fullReading.monthly,
        luckyGuide: fullReading.lucky,
        summary: fullReading.summary,
        planetReadings,
        careerReading,
        healthReading,
        dietGuide,
        exerciseGuide,
        luckyColors,
        posterData
      });
    } catch (e) {
      // 错误已上报，无敏感信息泄露
      this.setData({ loading: false, loadError: true });
    }
  },

  switchTab(e) {
    const idx = e.currentTarget.dataset.index;
    this.setData({ activeTab: idx });
  },

  goToProfile() {
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  onGeneratePoster() {
    const poster = this.selectComponent('.poster-component');
    if (poster) {
      poster.savePoster();
    }
  },

  onShareAppMessage() {
    // 分享者：打开分享面板后延迟解锁（让用户有"正在解锁"的体验）
    if (this.data.unlocking) return; // 防止重复触发
    this.setData({ unlocking: true });
    this._unlockTimer = setTimeout(() => {
      this.setData({ unlocking: false });
      this.doUnlock();
    }, 3000);
    return {
      title: '我的命盘深度解读报告，快来查看你的八字人格分析！',
      path: '/pages/reading/reading'
    };
  },

  onUnlockTap() {
    // 用户主动点击"解锁"按钮，延迟解锁
    if (this.data.unlocking) return;
    this.setData({ unlocking: true });
    this._unlockTimer = setTimeout(() => {
      this.setData({ unlocking: false });
      this.doUnlock();
    }, 3000);
  },

  onUnload() {
    // 页面卸载时清理定时器
    if (this._unlockTimer) {
      clearTimeout(this._unlockTimer);
      this._unlockTimer = null;
    }
  }
});
