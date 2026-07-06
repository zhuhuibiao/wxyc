Component({
  properties: {
    categories: {
      type: Array,
      value: []
    },
    dayMaster: {
      type: String,
      value: ''
    },
    cycleData: {
      type: Array,
      value: []
    }
  },
  data: {
    preparedCategories: [],
    showDetail: false,
    detail: {}
  },
  observers: {
    'categories': function() {
      this.prepareCategories();
    }
  },
  lifetimes: {
    ready() {
      this.prepareCategories();
    }
  },
  methods: {
    prepareCategories() {
      const categories = this.properties.categories || [];
      if (categories.length === 0) return;

      const prepared = categories.map((cat) => ({
        ...cat,
        items: (cat.items || []).map((item, j) => ({ ...item, _idx: j }))
      }));

      this.setData({ preparedCategories: prepared });
    },

    onTapCategory(e) {
      const catIdx = e.currentTarget.dataset.index;
      const categories = this.data.preparedCategories;
      if (!categories[catIdx]) return;
      const cat = categories[catIdx];
      const firstItem = cat.items && cat.items[0] ? cat.items[0] : {};
      this.setData({
        showDetail: true,
        detail: {
          name: cat.category,
          category: cat.desc,
          icon: cat.icon
        }
      });
    },

    onTapItem(e) {
      const catIdx = e.currentTarget.dataset.catIndex;
      const godIdx = e.currentTarget.dataset.godIndex;
      const categories = this.data.preparedCategories;
      if (!categories[catIdx] || !categories[catIdx].items[godIdx]) return;

      const god = categories[catIdx].items[godIdx];
      const cat = categories[catIdx];
      this.setData({
        showDetail: true,
        detail: {
          name: god.name,
          category: cat.category,
          relation: god.relation,
          detail: god.detail
        }
      });
    },

    closeDetail() {
      this.setData({ showDetail: false, detail: {} });
    }
  }
});
