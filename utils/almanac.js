/**
 * 黄历工具模块
 * 基于农历日期 + 干支计算每日宜忌、冲煞、建除十二星
 */

// 建除十二星 (月周期)
const JIANCHU = ['建', '除', '满', '平', '定', '执', '破', '危', '成', '收', '开', '闭'];

const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ANIMALS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

// 地支六冲映射
const CONFLICT_MAP = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' };
const CONFLICT_ANIMAL_MAP = { '鼠': '马', '马': '鼠', '牛': '羊', '羊': '牛', '虎': '猴', '猴': '虎', '兔': '鸡', '鸡': '兔', '龙': '狗', '狗': '龙', '蛇': '猪', '猪': '蛇' };

// 建除十二星对应的宜忌模板
const YI_MAP = {
  '建': ['祭祀', '祈福', '求嗣', '入学', '出行', '开光'],
  '除': ['除服', '疗病', '出行', '拆卸', '扫舍', '沐浴'],
  '满': ['祭祀', '祈福', '开光', '嫁娶', '进人口', '栽种'],
  '平': ['祭祀', '修墳', '嫁娶', '纳采', '出行', '入宅'],
  '定': ['祭祀', '祈福', '嫁娶', '纳采', '入宅', '开市'],
  '执': ['祭祀', '祈福', '嫁娶', '开光', '出行', '开市'],
  '破': ['祭祀', '沐浴', '除服', '破屋', '求医', '治病'],
  '危': ['祭祀', '祈福', '嫁娶', '出行', '交易', '开市'],
  '成': ['祭祀', '祈福', '嫁娶', '开市', '入宅', '出行'],
  '收': ['祭祀', '祈福', '嫁娶', '纳财', '捕捉', '开市'],
  '开': ['祭祀', '祈福', '嫁娶', '开市', '交易', '出行'],
  '闭': ['祭祀', '祈福', '筑堤', '埋藏', '补垣', '塞穴']
};

const JI_MAP = {
  '建': ['动土', '开仓', '破土', '安葬'],
  '除': ['嫁娶', '开市', '入宅', '安床'],
  '满': ['动土', '破土', '安葬', '开池'],
  '平': ['开池', '作灶', '破土', '安葬'],
  '定': ['搬家', '出行', '开市', '入宅'],
  '执': ['搬家', '出行', '入宅', '开市'],
  '破': ['嫁娶', '出行', '入宅', '开市', '动土', '开仓'],
  '危': ['动土', '开仓', '破土', '安葬'],
  '成': ['诉讼', '破土', '安葬', '词讼'],
  '收': ['搬家', '出行', '祭祀', '祈福'],
  '开': ['动土', '破土', '安葬', '开池'],
  '闭': ['开市', '出行', '嫁娶', '开光', '安门']
};

// 月建表: 正月寅, 二月卯...
const MONTH_JIAN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1];

/**
 * 获取建除十二星
 */
function getJianchu(lunarMonth, dayBranchIdx) {
  const jianStart = MONTH_JIAN[(lunarMonth - 1) % 12];
  const offset = (dayBranchIdx - jianStart + 12) % 12;
  return JIANCHU[offset];
}

/**
 * 获取冲煞信息
 */
function getConflict(dayBranchIdx) {
  const branch = EARTHLY_BRANCHES[dayBranchIdx];
  const conflictBranch = CONFLICT_MAP[branch];
  const conflictAnimalIdx = EARTHLY_BRANCHES.indexOf(conflictBranch);
  const animal = ANIMALS[conflictAnimalIdx];
  return {
    branch: conflictBranch,
    animal,
    desc: `冲${animal}(${conflictBranch})`
  };
}

const EVENT_TYPES = {
  '嫁娶': { title: '结婚嫁娶', good: ['定', '执', '成', '开', '满'], bad: ['除', '破', '闭'] },
  '搬家': { title: '搬家入宅', good: ['定', '成', '开', '平'], bad: ['破', '收', '闭'] },
  '开业': { title: '开业开市', good: ['定', '成', '开', '满'], bad: ['破', '除', '闭'] },
  '出行': { title: '出门远行', good: ['定', '成', '开', '建'], bad: ['破', '收', '闭'] },
  '祭祀': { title: '祭祀祈福', good: ['建', '满', '定', '成'], bad: ['破', '收'] }
};

/**
 * 生成单日黄历
 */
function generateDay(lunarMonth, lunarDay, dayBranchIdx, lunarYear) {
  const jianchu = getJianchu(lunarMonth, dayBranchIdx);
  const conflict = getConflict(dayBranchIdx);
  const yi = YI_MAP[jianchu] || ['祭祀', '祈福'];
  const ji = JI_MAP[jianchu] || ['动土', '破土'];
  const animal = ANIMALS[(lunarYear - 4) % 12];

  return {
    jianchu,
    jianchuName: jianchu,
    yi,
    ji,
    conflict: conflict.desc,
    animal,
    dateDesc: `${lunarMonth}月${lunarDay}日`
  };
}

const lunar = require('./lunar');

module.exports = {
  generateDay,
  getJianchu,
  getConflict,
  EVENT_TYPES,
  JIANCHU
};