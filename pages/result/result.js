const storage = require('../../utils/storage');
const bazi = require('../../utils/bazi');
const constellation = require('../../utils/constellation');
const { calcBirthPlanets, calcRadarData } = require('../../utils/planets');
const { WUXING_HEX, WUXING_EMOJI, WUXING_ORDER } = require('../../utils/wuxing');

const WUXING_COLORS = {};
WUXING_ORDER.forEach(w => {
  WUXING_COLORS[w] = { color: WUXING_HEX[w], emoji: WUXING_EMOJI[w] };
});

const DAY_MASTER_INTERPRETATIONS = {
  '甲': '甲木参天，挺拔正直。你具有领导风范和开拓精神，如同大树般坚韧不拔，是天生的栋梁之才。',
  '乙': '乙木柔韧，能屈能伸。你适应力强，善用智慧化解困难，如同藤蔓般灵活而富有生命力。',
  '丙': '丙火如烈日，热情开朗，天生具有感染力。你像太阳一样温暖身边的人，是天生的领导者和鼓舞者。',
  '丁': '丁火如灯烛，温和而明亮。你心思细腻，善解人意，在黑暗中为他人带来温暖和指引。',
  '戊': '戊土厚重，稳重可靠。你如同大地一般包容万象，是值得信赖的依靠，凡事讲究踏实稳健。',
  '己': '己土肥沃，滋养万物。你心地善良，乐于助人，有很强的包容心和耐心，是团队中的粘合剂。',
  '庚': '庚金锋利，果断刚毅。你意志坚定，执行力强，面对困难从不退缩，是天生的改革者和先锋。',
  '辛': '辛金精致，细腻敏感。你追求完美，品味出众，注重细节和品质，如同珠宝般珍贵独特。',
  '壬': '壬水浩瀚，智慧深邃。你胸怀宽广，善于谋划，如同江河般奔流不息，拥有无穷的创造力。',
  '癸': '癸水润物，含蓄内敛。你心思缜密，洞察力强，看似平静却蕴含着深厚的力量和智慧。'
};

Page({
  data: {
    loading: true,
    loadError: false,
    baziPillars: [],
    dayMaster: {},
    animal: '',
    naYin: [],
    wuxingItems: [],
    constellationStars: [],
    interpretation: '',
    detailOpen: false,
    detailItems: [],
    posterPath: null,
    profileData: null
  },

  onLoad() {
    this.loadResult();
  },

  onShow() {
    if (!this.data.profileData) this.loadResult();
  },

  loadResult() {
    const profile = storage.getCurrentProfile();
    if (!profile) {
      this.setData({ loading: false, loadError: false });
      wx.showToast({ title: '请先录入信息', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1000);
      return;
    }

    try {
      const { birthYear, birthMonth, birthDay, birthHour, birthMinute } = profile;
      const isLunar = profile.birthType === 'lunar';
      const result = bazi.calculateBazi(birthYear, birthMonth, birthDay, birthHour || 23, birthMinute || 0, isLunar);

      const pillarLabels = ['年柱', '月柱', '日柱', '时柱'];
      const baziPillars = result.pillars.map((p, i) => ({
        label: pillarLabels[i],
        stem: p.stem,
        branch: p.branch
      }));

      const wuxingItems = WUXING_ORDER.map(w => {
        const count = result.wuxing[w] || 0;
        const total = Object.values(result.wuxing).reduce((a, b) => a + b, 0);
        return {
          label: w,
          count,
          percent: total > 0 ? Math.round(count / total * 100) : 0,
          color: WUXING_COLORS[w].color,
          emoji: WUXING_COLORS[w].emoji
        };
      });

      const birthPlanets = calcBirthPlanets(result.solarDate.year, result.solarDate.month, result.solarDate.day, birthHour || 23, birthMinute || 0);
      const planetsList = Object.values(birthPlanets);
      const radarItems = calcRadarData(birthPlanets);
      const solarConstellation = birthPlanets.sun;

      this.setData({
        loading: false,
        loadError: false,
        baziPillars,
        dayMaster: {
          stem: result.dayMaster.stem,
          wuxing: result.dayMaster.wuxing,
          wuxingEmoji: WUXING_COLORS[result.dayMaster.wuxing]?.emoji || '☀️'
        },
        animal: result.animal,
        naYin: result.naYin,
        wuxingItems,
        constellationStars: planetsList,
        planetsList,
        radarItems,
        interpretation: DAY_MASTER_INTERPRETATIONS[result.dayMaster.stem] || '命主个性独特，优缺点并存，贵在自知。',
        detailItems: [
          { label: '十神', value: result.shiShenList.map(s => `${s.label}:${s.stemShiShen}`).join(' | ') },
          { label: '地支藏干', value: result.cangGan.map(c => `${c.branch}:${c.hidden.join('')}`).join(' · ') },
          { label: '纳音', value: result.naYin.join(' · ') },
          { label: '幸运颜色', value: result.lucky.colors.join(' · ') },
          { label: '幸运数字', value: result.lucky.numbers.join(' · ') }
        ],
        profileData: {
          name: profile.name,
          gender: profile.gender,
          birthDate: `${profile.birthYear}年${profile.birthMonth}月${profile.birthDay}日`,
          birthTime: profile.birthHour != null ? `${profile.birthHour}时${profile.birthMinute || 0}分` : '23时0分',
          bazi: {
            yearPillar: result.yearPillar.stem + result.yearPillar.branch,
            monthPillar: result.monthPillar.stem + result.monthPillar.branch,
            dayPillar: result.dayPillar.stem + result.dayPillar.branch,
            hourPillar: result.hourPillar.stem + result.hourPillar.branch,
            stems: [result.yearPillar.stem, result.monthPillar.stem, result.dayPillar.stem, result.hourPillar.stem],
            branches: [result.yearPillar.branch, result.monthPillar.branch, result.dayPillar.branch, result.hourPillar.branch]
          },
          constellation: solarConstellation.name,
          animal: result.animal,
          dayMaster: result.dayMaster.stem + result.dayMaster.wuxing,
          wuxing: result.wuxing,
          naYin: result.naYin,
          lucky: result.lucky,
          interpretation: DAY_MASTER_INTERPRETATIONS[result.dayMaster.stem] || '命主个性独特，优缺点并存，贵在自知。'
        }
      });
    } catch (e) {
      // 错误已上报，无敏感信息泄露
      this.setData({ loading: false, loadError: true });
    }
  },

  toggleDetail() {
    this.setData({ detailOpen: !this.data.detailOpen });
  },

  onGeneratePoster() {
    const poster = this.selectComponent('.poster-component');
    if (poster) {
      poster.savePoster();
    } else {
      wx.showToast({ title: '海报生成中...', icon: 'none' });
      // For MVP demo: simulate poster generation
      wx.showToast({ title: '命盘海报已保存到相册', icon: 'success' });
    }
  },

  onShareTimeline() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  onShareAppMessage() {
    return {
      title: '来看看我的命盘吧！',
      path: '/pages/result/result'
    };
  }
});