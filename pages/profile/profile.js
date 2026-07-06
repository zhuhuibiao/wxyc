const storage = require('../../utils/storage');
const { UI_COLORS } = require('../../utils/wuxing');
const constellation = require('../../utils/constellation');
const bazi = require('../../utils/bazi');
const { generateMatchReport } = require('../../utils/match-analysis');

Page({
  data: {
    activeTab: 'profiles',
    tabs: [
      { key: 'profiles', label: '我的档案' },
      { key: 'matchHistory', label: '合盘记录' }
    ],
    profiles: [],
    currentId: null,
    matchHistory: [],
    hasEnoughProfiles: false,
    headerBg: 'linear-gradient(135deg, #c9a96e 0%, #a0783c 50%, #8b6914 100%)',

    // 合盘模式
    matchMode: false,
    selectedIds: [],
    matchResult: null,
    calculating: false
  },

  onShow() {
    this.loadData();

    const enterMatch = wx.getStorageSync('lingxi_enter_match_mode');
    if (enterMatch) {
      wx.removeStorageSync('lingxi_enter_match_mode');
      if (this.data.hasEnoughProfiles && !this.data.matchMode) {
        this.setData({ matchMode: true, selectedIds: [], matchResult: null });
      }
    }
  },

  loadData() {
    const profiles = storage.getProfiles();
    const currentId = storage.getCurrentProfileId();
    const currentProfile = profiles.find(p => p.id === currentId) || profiles[0] || null;
    const matchHistory = (wx.getStorageSync('lingxi_match_history') || []).map(item => ({
      ...item,
      avatar1: (item.profile1Name || '?').charAt(0),
      avatar2: (item.profile2Name || '?').charAt(0)
    }));

    const hasEnough = profiles.length >= 2;

    this.setData({
      profiles,
      currentId,
      currentProfile,
      matchHistory,
      hasEnoughProfiles: hasEnough
    });
  },

  getLocationCity(item) {
    return item && item.location && item.location.city ? item.location.city : '';
  },

  getConstellation(item) {
    if (!item || !item.birthMonth || !item.birthDay) return { name: '', symbol: '' };
    const sun = constellation.calcConstellation(item.birthMonth, item.birthDay);
    return { name: sun.name, symbol: sun.symbol };
  },

  switchTab(e) {
    const key = e.currentTarget.dataset.key;
    if (key === this.data.activeTab) return;
    this.setData({ activeTab: key, matchMode: false, selectedIds: [], matchResult: null });
  },

  onSwitchProfile(e) {
    const id = e.currentTarget.dataset.id;
    if (this.data.matchMode) {
      this.toggleSelect(id);
    } else {
      storage.setCurrentProfileId(id);
      wx.showToast({ title: '已切换档案', icon: 'success' });
      this.setData({ currentId: id });
    }
  },

  toggleSelect(id) {
    const selected = [...this.data.selectedIds];
    const idx = selected.indexOf(id);
    if (idx >= 0) {
      selected.splice(idx, 1);
    } else {
      if (selected.length >= 2) {
        wx.showToast({ title: '最多选择 2 人', icon: 'none' });
        return;
      }
      selected.push(id);
    }
    this.setData({ selectedIds: selected });
  },

  enterMatchMode() {
    this.setData({
      matchMode: true,
      selectedIds: [],
      matchResult: null
    });
  },

  exitMatchMode() {
    this.setData({
      matchMode: false,
      selectedIds: [],
      matchResult: null
    });
  },

  onCalculateMatch() {
    if (this.data.calculating) return;

    const p1 = this.data.profiles.find(p => p.id === this.data.selectedIds[0]);
    const p2 = this.data.profiles.find(p => p.id === this.data.selectedIds[1]);
    if (!p1 || !p2) {
      wx.showToast({ title: '请选择两人', icon: 'none' });
      return;
    }

    this.setData({ calculating: true });

    setTimeout(() => {
      try {
        const bazi1 = bazi.calculateBazi(p1.birthYear, p1.birthMonth, p1.birthDay, p1.birthHour || 23, p1.birthMinute || 0, p1.birthType === 'lunar');
        const bazi2 = bazi.calculateBazi(p2.birthYear, p2.birthMonth, p2.birthDay, p2.birthHour || 23, p2.birthMinute || 0, p2.birthType === 'lunar');

        const c1 = constellation.calcConstellation(bazi1.solarDate.month, bazi1.solarDate.day);
        const c2 = constellation.calcConstellation(bazi2.solarDate.month, bazi2.solarDate.day);
        const match = constellation.calcMatch(c1.name, c2.name);
        const constMatch = {
          name1: c1.name, name2: c2.name,
          symbol1: c1.symbol, symbol2: c2.symbol,
          score: match.score,
          starDisplay: '★'.repeat(Math.floor(match.score / 20)),
          comment: match.comment
        };

        const report = generateMatchReport(bazi1, bazi2, p1, p2, constMatch);

        this.setData({
          matchResult: {
            totalScore: report.totalScore,
            level: report.level,
            summary: report.summary,
            dimensions: report.dimensions,
            constellation: report.constellation,
            profile1: { name: p1.name, bazi: bazi1, constellation: c1 },
            profile2: { name: p2.name, bazi: bazi2, constellation: c2 }
          }
        });

        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        storage.saveMatchHistory({
          profile1Name: p1.name,
          profile2Name: p2.name,
          score: report.totalScore,
          level: report.level,
          date: dateStr,
          summary: report.summary,
          dimensions: report.dimensions,
          constellation: report.constellation,
          profile1: { name: p1.name, bazi: bazi1, constellation: c1 },
          profile2: { name: p2.name, bazi: bazi2, constellation: c2 }
        });

        wx.showToast({ title: '分析完成', icon: 'success' });
      } catch (e) {
        console.error('合盘计算异常', e);
        wx.showToast({ title: '计算异常，请重试', icon: 'none' });
      }

      this.setData({ calculating: false });
    }, 80);
  },

  goToInput() {
    wx.switchTab({ url: '/pages/input/input' });
  },

  toggleDim(e) {
    const key = e.currentTarget.dataset.key;
    const cur = this.data._dimExpanded || {};
    const next = !cur[key];
    this.setData({ ['_dimExpanded.' + key]: next });
  },

  onDeleteProfile(e) {
    if (this.data.matchMode) return;
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '删除后数据无法恢复，确定要删除该档案吗？',
      confirmColor: UI_COLORS.RED,
      success: (res) => {
        if (res.confirm) {
          storage.deleteProfile(id);
          this.loadData();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '星纪运程 — 我的档案',
      path: '/pages/profile/profile'
    };
  }
});
