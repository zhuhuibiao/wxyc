Component({
  properties: {
    pillars: { type: Array, value: [] },
    dayMaster: { type: Object, value: {} },
    animal: { type: String, value: '' },
    naYin: { type: Array, value: [] }
  },
  data: {
    animalEmoji: '',
    wuxingEmojiMap: { '金': '✨', '木': '🌿', '水': '💧', '火': '☀️', '土': '⛰️' },
    animalEmojiMap: {
      '鼠': '🐭', '牛': '🐮', '虎': '🐯', '兔': '🐰', '龙': '🐲', '蛇': '🐍',
      '马': '🐴', '羊': '🐑', '猴': '🐵', '鸡': '🐔', '狗': '🐶', '猪': '🐷'
    }
  },
  observers: {
    'animal': function(animal) {
      const map = {
        '鼠': '🐭', '牛': '🐮', '虎': '🐯', '兔': '🐰', '龙': '🐲', '蛇': '🐍',
        '马': '🐴', '羊': '🐑', '猴': '🐵', '鸡': '🐔', '狗': '🐶', '猪': '🐷'
      };
      this.setData({ animalEmoji: map[animal] || '' });
    }
  },
  methods: {}
});