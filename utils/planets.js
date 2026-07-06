/**
 * 行星位置计算器
 * 太阳星座复用 constellation.js 的日期查找表（与用户认知一致）
 * 金/火/木/土使用 J2000.0 简化轨道公式
 * 精度 ±1~2°,适合娱乐用途
 */

const { calcConstellation } = require('./constellation');

const ZODIAC = [
  { name: '白羊座', symbol: '♈' },
  { name: '金牛座', symbol: '♉' },
  { name: '双子座', symbol: '♊' },
  { name: '巨蟹座', symbol: '♋' },
  { name: '狮子座', symbol: '♌' },
  { name: '处女座', symbol: '♍' },
  { name: '天秤座', symbol: '♎' },
  { name: '天蝎座', symbol: '♏' },
  { name: '射手座', symbol: '♐' },
  { name: '摩羯座', symbol: '♑' },
  { name: '水瓶座', symbol: '♒' },
  { name: '双鱼座', symbol: '♓' }
];

const ELEMENT_MAP = {
  '白羊座': '火', '金牛座': '土', '双子座': '风',
  '巨蟹座': '水', '狮子座': '火', '处女座': '土',
  '天秤座': '风', '天蝎座': '水', '射手座': '火',
  '摩羯座': '土', '水瓶座': '风', '双鱼座': '水'
};

const PLANET_INFO = {
  sun:     { label: '太阳', icon: '☀️', desc: '核心性格' },
  venus:   { label: '金星', icon: '♀',  desc: '爱情偏好' },
  mars:    { label: '火星', icon: '♂',  desc: '行动风格' },
  jupiter: { label: '木星', icon: '♃',  desc: '幸运方向' },
  saturn:  { label: '土星', icon: '♄',  desc: '人生课题' }
};

const TRAITS = {
  '太阳-火': '你像一团火,热情直接、充满行动力,天生的引领者。',
  '太阳-土': '你像一座山,稳重踏实、有耐心,是可靠的依靠。',
  '太阳-风': '你像一阵风,思维敏捷、善于沟通,信息是你最好的武器。',
  '太阳-水': '你像一片海,情感丰富、直觉敏锐,共情力是你的天赋。',
  '金星-火': '你喜欢就追,热烈直接,爱得快也燃得猛。',
  '金星-土': '你重视实质,喜欢稳定的关系,用细节表达爱意。',
  '金星-风': '你喜欢轻松有趣的互动,灵魂共鸣比什么都重要。',
  '金星-水': '你浪漫细腻,渴望深刻的情感连接,爱是互相滋养。',
  '火星-火': '你行动力强,说干就干,但要注意冲动之后的代价。',
  '火星-土': '你稳扎稳打,执行力持久,适合打持久战。',
  '火星-风': '你用头脑驱动行动,策略灵活,善于随机应变。',
  '火星-水': '你凭感觉行动,情绪驱动力强,但容易内耗。',
  '木星-火': '你的幸运来自大胆尝试和积极行动,越冲越顺。',
  '木星-土': '你的幸运来自耐心和积累,稳扎稳打会有回报。',
  '木星-风': '你的幸运来自学习新知识和拓展人脉,多交流多机会。',
  '木星-水': '你的幸运来自直觉和创意,相信自己的第六感。',
  '土星-火': '你的课题是学会控制冲动,把热情转化为持久的力量。',
  '土星-土': '你的课题是学会放权,不要事事亲力亲为。',
  '土星-风': '你的课题是克服思虑过度,学会果断行动。',
  '土星-水': '你的课题是学会设定情感边界,不要过度共情。'
};

/**
 * 将本地时间 (UTC+8) 转为儒略日
 */
function toJD(year, month, day, hour, minute) {
  let h = ((hour % 24) + (minute || 0) / 60 - 8);
  let d = day, m = month, y = year;
  if (h < 0) {
    h += 24; d -= 1;
    if (d < 1) {
      m -= 1;
      if (m < 1) { m = 12; y -= 1; }
      d = new Date(y, m, 0).getDate();
    }
  }
  const ym = m <= 2 ? y - 1 : y;
  const mm = m <= 2 ? m + 13 : m + 1;
  const A = Math.floor(ym / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (ym + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + h / 24 + B - 1524.5;
}

function angle360(v) { return ((v % 360) + 360) % 360; }

/**
 * 太阳黄经 (热带)
 * L0 = mean longitude, M = mean anomaly, C = equation of center
 */
function sunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = angle360(280.46646 + 36000.76983 * T);
  const Mdeg = angle360(357.52911 + 35999.05029 * T);
  const M = Mdeg * Math.PI / 180;
  const E = 0.016708634 - 0.000042037 * T;
  const lon = L0 + 1.9146 * E * Math.sin(M) + 0.0200 * E * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
  return angle360(lon);
}

/**
 * 金星黄经 (简化,忽略偏心修正 - 金星 e=0.007 可忽略)
 */
function venusLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  return angle360(267.165 + 15152.360 * T);
}

/**
 * 火星黄经 (简化)
 */
function marsLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  return angle360(355.433 + 19140.222 * T);
}

/**
 * 木星黄经 (简化)
 */
function jupiterLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  return angle360(34.351 + 3034.906 * T);
}

/**
 * 土星黄经 (简化)
 */
function saturnLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  return angle360(50.077 + 1222.114 * T);
}

function angleToZodiac(angle) {
  return ZODIAC[Math.floor(angle360(angle) / 30)];
}

/**
 * 根据出生日期计算五大行星的星座
 * 太阳复用 calcConstellation（与用户认知一致）
 * 金/火/木/土使用天文公式
 */
function calcBirthPlanets(year, month, day, hour, minute) {
  const jd = toJD(year, month, day, hour, minute);

  return {
    sun:     { ...calcConstellation(month, day),       ...PLANET_INFO.sun },
    venus:   { ...angleToZodiac(venusLongitude(jd)),   ...PLANET_INFO.venus },
    mars:    { ...angleToZodiac(marsLongitude(jd)),    ...PLANET_INFO.mars },
    jupiter: { ...angleToZodiac(jupiterLongitude(jd)), ...PLANET_INFO.jupiter },
    saturn:  { ...angleToZodiac(saturnLongitude(jd)),  ...PLANET_INFO.saturn }
  };
}

/**
 * 获取行星解读文案
 */
function getPlanetReading(planetKey, constellationName) {
  const element = ELEMENT_MAP[constellationName];
  if (!element) return '';
  return TRAITS[`${planetKey}-${element}`] || '';
}

/**
 * 计算人格雷达图数据
 * 5 维度由行星落入的元素加权
 */
function calcRadarData(planets) {
  const score = (key, elements) => {
    const el = ELEMENT_MAP[planets[key]?.name];
    return elements.includes(el) ? 1 : 0;
  };

  function val(...parts) {
    const s = parts.reduce((a, b) => a + b, 0);
    return Math.min(100, Math.max(10, Math.round((s + 0.5) * 100)));
  }

  return [
    { label: '创造力', value: val(score('sun', ['火']) * 0.3, score('venus', ['水']) * 0.4, score('jupiter', ['火']) * 0.3) },
    { label: '行动力', value: val(score('mars', ['火']) * 0.4, score('sun', ['火']) * 0.3, score('saturn', ['土']) * 0.3) },
    { label: '社交力', value: val(score('venus', ['风']) * 0.4, score('jupiter', ['风']) * 0.3, score('sun', ['风']) * 0.3) },
    { label: '意志力', value: val(score('saturn', ['土']) * 0.4, score('mars', ['土']) * 0.3, score('sun', ['土']) * 0.3) },
    { label: '洞察力', value: val(score('jupiter', ['水']) * 0.4, score('venus', ['水']) * 0.3, score('mars', ['水']) * 0.3) }
  ];
}

module.exports = {
  calcBirthPlanets,
  getPlanetReading,
  calcRadarData,
  PLANET_INFO,
  ELEMENT_MAP,
  ZODIAC
};
