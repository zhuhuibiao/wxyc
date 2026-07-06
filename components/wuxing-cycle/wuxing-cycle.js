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
    displayItems: [],
    overviewItems: [],
    overviewKegItems: [],
    showDetail: false,
    detail: {}
  },
  observers: {
    'items, dayMaster': function() {
      this.buildDisplay();
    }
  },
  lifetimes: {
    ready() {
      this.buildDisplay();
    }
  },
  methods: {
    buildDisplay() {
      const items = this.data.items || [];
      const dayMaster = this.data.dayMaster || '';
      if (items.length < 5) return;

      const genMap = {};  // element -> what it generates
      const keMap = {};   // element -> what it overcomes
      const generatedBy = {}; // element -> what generates it
      const overcomeBy = {};  // element -> what overcomes it

      for (const item of items) {
        const name = item.name;
        // generate: "A → B" format like "木 → 火"
        if (item.generate && item.generate.includes('→')) {
          const parts = item.generate.split('→').map(s => s.trim());
          if (parts.length === 2) {
            genMap[parts[0]] = parts[1];
            generatedBy[parts[1]] = parts[0];
          }
        }
        // overcomes: "A → B" format like "木 → 土"
        if (item.overcomes && item.overcomes.includes('→')) {
          const parts = item.overcomes.split('→').map(s => s.trim());
          if (parts.length === 2) {
            keMap[parts[0]] = parts[1];
            overcomeBy[parts[1]] = parts[0];
          }
        }
      }

      const displayItems = items.map(item => ({
        ...item,
        highlight: dayMaster === item.name,
        generate: genMap[item.name] ? `生 → ${genMap[item.name]}` : '',
        overcome: keMap[item.name] ? `克 → ${keMap[item.name]}` : '',
        generatedBy: generatedBy[item.name] ? `${generatedBy[item.name]} → 生` : '',
        overcomeBy: overcomeBy[item.name] ? `${overcomeBy[item.name]} → 克` : ''
      }));

      // Build overview: 相生 (5 items)
      const overviewItems = [];
      const overviewKegItems = [];
      const n = items.length;
      for (let i = 0; i < n; i++) {
        const from = items[i];
        const to = items[(i + 1) % n];
        if (genMap[from.name] === to.name) {
          overviewItems.push({ key: `gen-${i}`, from: from.name, to: to.name });
        }
      }
      for (let i = 0; i < n; i++) {
        const from = items[i];
        const to = items[(i + 2) % n];
        if (keMap[from.name] === to.name) {
          overviewKegItems.push({ key: `ke-${i}`, from: from.name, to: to.name });
        }
      }

      this.setData({
        displayItems,
        overviewItems,
        overviewKegItems
      });
    },

    onTapItem(e) {
      const idx = e.currentTarget.dataset.index;
      const items = this.data.displayItems;
      if (!items[idx]) return;
      this.setData({
        showDetail: true,
        detail: items[idx]
      });
    },

    closeDetail() {
      this.setData({ showDetail: false, detail: {} });
    }
  }
});
