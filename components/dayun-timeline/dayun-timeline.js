Component({
  properties: {
    periods: {
      type: Array,
      value: []
    },
    currentAge: {
      type: Number,
      value: 0
    },
    liuNianList: {
      type: Array,
      value: []
    }
  },
  data: {
    showDetail: false,
    detail: {},
    // 用于渲染的增强数据（含 active 标记），与 property 分离避免观察者死循环
    _displayPeriods: []
  },
  lifetimes: {
    attached() {
      this.syncPeriods();
    },
    ready() {
      this.syncPeriods();
    }
  },
  observers: {
    'periods': function() {
      this.syncPeriods();
    },
    'currentAge': function() {
      this.syncPeriods();
    }
  },
  methods: {
    syncPeriods() {
      const periods = this.properties.periods || [];
      if (!periods || periods.length === 0) {
        this.setData({ _displayPeriods: [] });
        return;
      }

      const age = this.properties.currentAge || 0;
      const displayPeriods = periods.map(p => ({
        ...p,
        active: age >= p.startAge && age < p.endAge
      }));

      this.setData({ _displayPeriods: displayPeriods });
    },

    onTapPeriod(e) {
      const index = e.currentTarget.dataset.index;
      const periods = this.data._displayPeriods;
      const period = periods[index];
      if (!period) return;

      this.setData({
        showDetail: true,
        detail: {
          stem: period.stem,
          branch: period.branch,
          stemWuxing: period.stemWuxing,
          branchWuxing: period.branchWuxing,
          startAge: period.startAge,
          endAge: period.endAge,
          interpretation: period.interpretation
        }
      });
    },

    closeDetail() {
      this.setData({ showDetail: false, detail: {} });
    }
  }
});
