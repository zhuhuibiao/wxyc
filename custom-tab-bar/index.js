Component({
  data: {
    selected: 0,
    list: [
      { pagePath: 'pages/index/index', text: '首页', icon: '🏠' },
      { pagePath: 'pages/input/input', text: '排盘', icon: '🎯' },
      { pagePath: 'pages/encyclopedia/encyclopedia', text: '百科', icon: '📖' },
      { pagePath: 'pages/profile/profile', text: '我的', icon: '👤' }
    ],
    safeAreaBottom: 0
  },

  lifetimes: {
    attached() {
      // 获取底部安全区域高度（全面屏适配）
      try {
        const sysInfo = wx.getWindowInfo();
        const bottom = sysInfo.screenHeight - sysInfo.safeArea.bottom;
        this.setData({ safeAreaBottom: bottom > 0 ? bottom : 0 });
      } catch (e) {
        console.warn('[TabBar] Safe area calculation failed:', e);
        this.setData({ safeAreaBottom: 0 });
      }

      // 获取当前页面，高亮对应 tab
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      if (currentPage) {
        const idx = this.data.list.findIndex(
          item => item.pagePath === currentPage.route
        );
        if (idx >= 0) this.setData({ selected: idx });
      }
    }
  },

  methods: {
    switchTab(e) {
      const idx = e.currentTarget.dataset.index;
      const item = this.data.list[idx];
      wx.switchTab({ url: '/' + item.pagePath });
    }
  }
});