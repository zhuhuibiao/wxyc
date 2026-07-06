/**
 * 合盘页 - 每日合盘 + 快速入口 + 历史记录
 */
const storage = require('../../utils/storage');
const bazi = require('../../utils/bazi');
const dailyMatch = require('../../utils/daily-match');
const relationshipQuotes = require('../../utils/relationship-quotes');
const constellation = require('../../utils/constellation');

Page({
  data: {
    // 每日合盘
    hasEnoughProfiles: false,
    dailyResult: null,
    todayDate: '',
    todayStem: '',
    todayBranch: '',
    dailyScore: 0,
    stateEmoji: '',
    stateText: '',
    stateColor: '',
    yiList: [],
    jiList: [],
    dailyQuote: '',
    person1Name: '',
    person1DayStem: '',
    person1Gender: '',
    person2Name: '',
    person2DayStem: '',
    person2Gender: '',

    // 合盘历史
    matchHistory: [],
    showHistory: false,

    // 海报
    showPoster: false,
    posterData: null,
  },

  onLoad() {
    this.loadDailyMatch();
    this.loadHistory();
  },

  onShow() {
    this.loadDailyMatch();
    this.loadHistory();
  },

  /**
   * 加载每日合盘
   */
  loadDailyMatch() {
    const profiles = storage.getProfiles();
    const hasEnough = profiles.length >= 2;

    if (!hasEnough) {
      this.setData({ hasEnoughProfiles: false, dailyResult: null });
      return;
    }

    // 取最近两份档案
    const p1 = profiles[profiles.length - 2];
    const p2 = profiles[profiles.length - 1];

    // 计算八字（用于获取日柱）
    const bazi1 = this.safeCalcBazi(p1);
    const bazi2 = this.safeCalcBazi(p2);

    // 构造传入 daily-match 的数据
    const person1 = {
      ...p1,
      dayMaster: bazi1 ? bazi1.dayMaster : null,
      dayPillar: bazi1 ? bazi1.dayPillar : null,
    };
    const person2 = {
      ...p2,
      dayMaster: bazi2 ? bazi2.dayMaster : null,
      dayPillar: bazi2 ? bazi2.dayPillar : null,
    };

    const result = dailyMatch.calcDailyMatch(person1, person2);
    const today = dailyMatch.getTodayPillar();
    const stateInfo = dailyMatch.getStateInfo(result.state);
    const quote = relationshipQuotes.getQuoteForDate();

    const now = new Date();
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;

    this.setData({
      hasEnoughProfiles: true,
      dailyResult: result,
      todayDate: dateStr,
      todayStem: today.stem,
      todayBranch: today.branch,
      dailyScore: result.score,
      stateEmoji: stateInfo.emoji,
      stateText: stateInfo.desc,
      stateColor: stateInfo.color,
      yiList: result.yi,
      jiList: result.ji,
      dailyQuote: quote,
      person1Name: person1.name,
      person1DayStem: person1.dayMaster ? person1.dayMaster.stem : '?',
      person1Gender: person1.gender,
      person2Name: person2.name,
      person2DayStem: person2.dayMaster ? person2.dayMaster.stem : '?',
      person2Gender: person2.gender,
    });
  },

  safeCalcBazi(profile) {
    try {
      return bazi.calculateBazi(
        profile.birthYear,
        profile.birthMonth,
        profile.birthDay,
        profile.birthHour || 23,
        profile.birthMinute || 0,
        profile.birthType === 'lunar'
      );
    } catch (e) {
      return null;
    }
  },

  /**
   * 加载合盘历史
   */
  loadHistory() {
    const history = wx.getStorageSync('lingxi_match_history') || [];
    const formatted = history.map(item => ({
      ...item,
      avatar1: (item.profile1Name || '?').charAt(0),
      avatar2: (item.profile2Name || '?').charAt(0),
    }));
    this.setData({ matchHistory: formatted });
  },

  /**
   * 进入合盘模式（跳转至「我的」页的 match mode）
   */
  enterMatchMode() {
    wx.setStorageSync('lingxi_enter_match_mode', true);
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  /**
   * 生成分享海报
   */
  onSharePoster() {
    if (!this.data.dailyResult) return;

    const r = this.data.dailyResult;
    const stateInfo = dailyMatch.getStateInfo(r.state);

    this.setData({
      showPoster: true,
      posterData: {
        type: 'daily-match',
        score: r.score,
        state: r.state,
        stateInfo: stateInfo,
        todayStem: this.data.todayStem,
        todayBranch: this.data.todayBranch,
        person1: {
          name: r.person1.name,
          dayStem: r.person1.dayStem,
          gender: r.person1.gender,
        },
        person2: {
          name: r.person2.name,
          dayStem: r.person2.dayStem,
          gender: r.person2.gender,
        },
        yi: r.yi,
        ji: r.ji,
        quote: this.data.dailyQuote,
      },
    });
  },

  /**
   * 查看历史记录详情
   */
  onViewHistory(e) {
    const id = e.currentTarget.dataset.id;
    const history = this.data.matchHistory;
    const item = history.find(h => h.id === id);
    if (item) {
      wx.navigateTo({ url: '/pages/match-detail/match-detail?id=' + id });
    }
  },

  /**
   * 切换历史记录显示
   */
  toggleHistory() {
    this.setData({ showHistory: !this.data.showHistory });
  },

  /**
   * 前往添加档案
   */
  goToInput() {
    wx.switchTab({ url: '/pages/input/input' });
  },

  /**
   * 前往完整分析
   */
  goToProfile() {
    wx.setStorageSync('lingxi_enter_match_mode', true);
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  onShareAppMessage() {
    return {
      title: '星纪运程 — 每日合盘',
      path: '/pages/match/match',
    };
  },
});
