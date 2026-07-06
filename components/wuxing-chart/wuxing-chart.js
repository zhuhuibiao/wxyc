const { WUXING_HEX } = require('../../utils/wuxing');

Component({
  properties: {
    items: {
      type: Array,
      value: [
        { label: '火', count: 0, percent: 0, color: WUXING_HEX['火'] },
        { label: '木', count: 0, percent: 0, color: WUXING_HEX['木'] },
        { label: '水', count: 0, percent: 0, color: WUXING_HEX['水'] },
        { label: '土', count: 0, percent: 0, color: WUXING_HEX['土'] },
        { label: '金', count: 0, percent: 0, color: WUXING_HEX['金'] }
      ]
    }
  },
  data: {},
  methods: {}
});