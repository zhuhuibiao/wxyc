const planets = require('../../utils/planets');

Component({
  properties: {
    planets: {
      type: Array,
      value: []
    }
  },
  computed: {
    readings() {
      if (!this.data.planets || this.data.planets.length === 0) return [];
      const result = [];
      for (const p of this.data.planets) {
        const key = ['sun','venus','mars','jupiter','saturn'].find(k => planets.PLANET_INFO[k]?.label === p.label);
        if (key) {
          const text = planets.getPlanetReading(key, p.name);
          if (text) {
            result.push({
              icon: p.icon,
              label: p.label,
              constellation: p.name,
              text
            });
          }
        }
      }
      return result;
    }
  },
  observers: {
    'planets': function(val) {
      if (!val || val.length === 0) {
        this.setData({ readings: [] });
        return;
      }
      const result = [];
      for (const p of val) {
        const key = ['sun','venus','mars','jupiter','saturn'].find(k => planets.PLANET_INFO[k]?.label === p.label);
        if (key) {
          const text = planets.getPlanetReading(key, p.name);
          if (text) {
            result.push({
              icon: p.icon,
              label: p.label,
              constellation: p.name,
              text
            });
          }
        }
      }
      this.setData({ readings: result });
    }
  },
  data: {
    readings: []
  }
});
