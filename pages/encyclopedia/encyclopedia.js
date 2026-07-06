/**
 * 百科页
 * 八字术语、五行十神、星座、神煞纳音科普
 */
const encyclopedia = require('../../utils/encyclopedia');

Page({
  onLoad() {
    const { periods, liuNianList } = encyclopedia.generateDaYunSampleData();
    this.setData({
      daYunPeriods: periods,
      daYunLiuNianList: liuNianList
    });
  },

  data: {
    activeTab: 0,
    tabClassList: ['active', '', '', '', ''],
    tgYangClass: 'tag-yang',
    tgYinClass: 'tag-yin',
    ssYangClass: 'tag-yang',
    ssYinClass: 'tag-yin',
    tabs: [
      { key: 'tgdz', name: '天干地支', icon: '☯' },
      { key: 'wxss', name: '五行十神', icon: '⚖️' },
      { key: 'xz', name: '星座', icon: '✦' },
      { key: 'ssny', name: '神煞纳音', icon: '🔮' },
      { key: 'mljc', name: '命理基础', icon: '📖' }
    ],

    tgData: encyclopedia.TIAN_GAN,
    dzData: encyclopedia.DI_ZHI,
    gaiziData: encyclopedia.GAN_ZHI_PAIRS,

    wxData: encyclopedia.WU_XING_DATA,
    ssData: encyclopedia.SHI_SHEN,
    nayinData: encyclopedia.NAYIN_DATA,

    elementData: encyclopedia.ELEMENT_GROUPS,
    zodiacData: encyclopedia.CONSTELLATION_DATA,
    planetData: encyclopedia.PLANET_KNOWLEDGE,

    sshaData: encyclopedia.SHEN_SHA,
    chongData: encyclopedia.DI_ZHI_CONFLICT,
    heData: encyclopedia.DI_ZHI_HE,
    xingData: encyclopedia.DI_ZHI_XING,
    jcdData: encyclopedia.JIAN_CHU_DATA,

    shiShenRelationData: encyclopedia.SHI_SHEN_RELATION,
    shiShenCycleData: encyclopedia.SHI_SHEN_CYCLE,
    nayin60Data: encyclopedia.NAYIN_60_JIAZI,
    cangganData: encyclopedia.DI_ZHI_CANG_GAN,
    dayMasterIdx: -1,
    riZhuData: encyclopedia.RI_ZHU_WANG_SHUAI,
    daYunData: encyclopedia.DA_YUN_LIU_NIAN,
    // 大运时间轴示例数据（1990年男命科普展示）
    daYunPeriods: [],
    daYunCurrentAge: 36,
    daYunLiuNianList: [],
    wuXingImbalanceData: encyclopedia.WU_XING_IMBALANCE,
    baZiGaiNianData: encyclopedia.BA_ZI_GAI_NIAN,
    mergeResultData: encyclopedia.TIAN_GAN_MERGE_RESULT
  },

  switchTab(e) {
    const index = e.currentTarget.dataset.index;
    const tabClassList = this.data.tabClassList.map((cls, i) => i === index ? 'active' : '');
    this.setData({ activeTab: index, tabClassList: tabClassList });
  },

  getNayinColor(key) {
    const colorMap = {
      '金': '#f39c12',
      '木': '#27ae60',
      '水': '#2980b9',
      '火': '#e74c3c',
      '土': '#d4a017'
    };
    return colorMap[key] || '#8b7e6a';
  }
});
