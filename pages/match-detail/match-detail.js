const storage = require('../../utils/storage');

Page({
  data: {
    matchId: null,
    matchData: null,
    loading: true,
    loadError: false,
    _dimExpanded: {},
  },

  onLoad(options) {
    if (options && options.id) {
      this.loadMatchDetail(options.id);
    } else {
      this.setData({ loading: false, loadError: true });
    }
  },

  loadMatchDetail(id) {
    const history = wx.getStorageSync('lingxi_match_history') || [];
    const matchData = history.find(h => h.id === id);

    if (!matchData) {
      this.setData({ loading: false, loadError: true });
      wx.showToast({ title: '记录不存在', icon: 'none' });
      return;
    }

    // 初始化折叠状态
    const dimExpanded = {};
    if (matchData.dimensions && matchData.dimensions.length) {
      matchData.dimensions.forEach(d => { dimExpanded[d.key] = false; });
    }

    this.setData({
      matchId: id,
      matchData,
      loading: false,
      loadError: false,
      _dimExpanded: dimExpanded,
    });
  },

  toggleDim(e) {
    const key = e.currentTarget.dataset.key;
    const cur = this.data._dimExpanded || {};
    this.setData({ ['_dimExpanded.' + key]: !cur[key] });
  },

  goBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.switchTab({ url: '/pages/match/match' });
    }
  },

  getLevelColor() {
    const score = this.data.matchData?.score || 0;
    if (score >= 70) return '#27ae60';
    if (score >= 45) return '#c9a96e';
    return '#c0392b';
  },

  onShareAppMessage() {
    const md = this.data.matchData;
    return {
      title: `${md?.profile1Name || ''} 与 ${md?.profile2Name || ''} 的合盘报告 — 缘分指数 ${md?.score || 0}`,
      path: '/pages/match-detail/match-detail?id=' + this.data.matchId,
    };
  },
});
