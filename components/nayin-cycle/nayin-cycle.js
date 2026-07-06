Component({
  properties: {
    items: {
      type: Array,
      value: []
    },
    dayMaster: {
      type: String,
      value: ''
    }
  },
  data: {
    showDetail: false,
    detail: {},
    columns: ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'],
    colWuxing: ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'],
    wuxingGroups: [
      { label: '木', wuxing: '木', color: '#27ae60' },
      { label: '火', wuxing: '火', color: '#e74c3c' },
      { label: '土', wuxing: '土', color: '#d4a017' },
      { label: '金', wuxing: '金', color: '#f39c12' },
      { label: '水', wuxing: '水', color: '#2980b9' }
    ],
    rows: []
  },
  observers: {
    'items': function() {
      this.buildGrid();
    }
  },
  methods: {
    buildGrid() {
      const items = this.data.items || [];
      if (items.length === 0) {
        this.setData({ rows: [] });
        return;
      }

      const stems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
      const cols = stems.map(s => items.filter(i => i.ganzhi && i.ganzhi[0] === s));

      const maxRows = 6;
      const rows = [];
      for (let r = 0; r < maxRows; r++) {
        const row = [];
        for (let c = 0; c < 10; c++) {
          row.push(cols[c][r] || null);
        }
        rows.push(row);
      }

      this.setData({ rows });
    },

    onCellTap(e) {
      const index = e.currentTarget.dataset.index;
      if (index === undefined || index === null || index < 0) return;
      const items = this.data.items || [];
      const item = items[index];
      if (!item) return;

      const wuxingDescs = {
        '金': '金在纳音中代表不同形态的金属，从矿藏到成品',
        '木': '木在纳音中代表不同形态的树木，从森林到花卉',
        '水': '水在纳音中代表不同形态的水流，从小溪到大洋',
        '火': '火在纳音中代表不同形态的火，从炉火到天火',
        '土': '土在纳音中代表不同形态的土，从路基到城墙'
      };

      this.setData({
        showDetail: true,
        detail: {
          ganzhi: item.ganzhi || '',
          wuxing: item.wuxing || '',
          nayinName: item.nayinName || '',
          nayinDesc: wuxingDescs[item.wuxing] || '',
          index: item.index !== undefined ? item.index : index
        }
      });
    },

    closeDetail() {
      this.setData({ showDetail: false, detail: {} });
    }
  }
});
