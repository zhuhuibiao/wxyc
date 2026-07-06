Component({
  properties: {
    // Array of items: [{ name, emoji, wuxing, yin_yang, hour, hidden: [{gan, shiShen}], desc }]
    items: {
      type: Array,
      value: []
    },
    // Day master stem index for shi-shen calculation
    dayMasterIdx: {
      type: Number,
      value: -1
    }
  },
  data: {
    expanded: []
  },
  lifetimes: {
    ready() {
      const count = (this.data.items || []).length;
      this.setData({ expanded: new Array(count).fill(false) });
    }
  },
  observers: {
    'items': function(val) {
      if (val) {
        this.setData({ expanded: new Array(val.length).fill(false) });
      }
    }
  },
  methods: {
    toggleItem(e) {
      const index = e.currentTarget.dataset.index;
      const expanded = [...this.data.expanded];
      expanded[index] = !expanded[index];
      this.setData({ expanded });
    }
  }
});
