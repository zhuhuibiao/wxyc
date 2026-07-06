/**
 * 天干地支对应图 - 五行分组布局
 * 按五行分 5 组，每组内天干地支上下并列，简洁清晰
 */
Component({
  properties: {
    tgData: { type: Array, value: [] },
    dzData: { type: Array, value: [] },
    size: { type: Number, value: 750 }
  },
  data: {
    showDetail: false,
    detail: {},
    wuxingGroups: []
  },
  lifetimes: {
    ready() {
      this.buildGroups();
    }
  },
  observers: {
    'tgData, dzData': function() {
      this.buildGroups();
    }
  },
  methods: {
    buildGroups() {
      const tg = this.data.tgData || [];
      const dz = this.data.dzData || [];
      if (tg.length === 0 || dz.length === 0) return;

      const groupDef = [
        { name: '木', color: '#27ae60', class: 'wuxing-wood' },
        { name: '火', color: '#e74c3c', class: 'wuxing-fire' },
        { name: '土', color: '#d4a017', class: 'wuxing-earth' },
        { name: '金', color: '#f39c12', class: 'wuxing-metal' },
        { name: '水', color: '#2980b9', class: 'wuxing-water' }
      ];

      const groups = groupDef.map(g => ({
        name: g.name,
        color: g.color,
        stems: tg.filter(t => t.wu_xing === g.name).map((t, i) => ({ ...t, _idx: i })),
        branches: dz.filter(d => d.wu_xing === g.name).map((d, i) => ({ ...d, _idx: i }))
      }));

      this.setData({ wuxingGroups: groups });
    },

    onTapItem(e) {
      const type = e.currentTarget.dataset.type;
      const groupIdx = e.currentTarget.dataset.groupIndex;
      const itemIdx = e.currentTarget.dataset.itemIndex;
      const group = this.data.wuxingGroups[groupIdx];
      if (!group) return;

      let item;
      if (type === 'tg') {
        item = group.stems[itemIdx];
        this.setData({
          showDetail: true,
          detail: { name: item.name, yin_yang: item.yin_yang, wuxing: item.wu_xing, nature: item.nature }
        });
      } else {
        item = group.branches[itemIdx];
        this.setData({
          showDetail: true,
          detail: {
            name: item.name, yin_yang: item.yin_yang, wuxing: item.wu_xing,
            sheng_xiao: item.sheng_xiao, hour: item.hour, cang_gan: item.cang_gan
          }
        });
      }
    },

    closeDetail() {
      this.setData({ showDetail: false, detail: {} });
    }
  }
});
