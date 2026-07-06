/**
 * 百科数据模块
 * 八字、五行、星座、神煞等核心术语的科普数据
 * 数据来源于系统计算引擎，保证与排盘结果一致
 */

// ==================== 天干 ====================
const TIAN_GAN = [
  { name: '甲', yin_yang: '阳', wu_xing: '木', nature: '参天大树，栋梁之材', symbol: '🌳' },
  { name: '乙', yin_yang: '阴', wu_xing: '木', nature: '花草藤蔓，柔韧灵活', symbol: '🌿' },
  { name: '丙', yin_yang: '阳', wu_xing: '火', nature: '太阳之火，光明磊落', symbol: '☀️' },
  { name: '丁', yin_yang: '阴', wu_xing: '火', nature: '灯烛之火，温文内敛', symbol: '🕯️' },
  { name: '戊', yin_yang: '阳', wu_xing: '土', nature: '城墙厚土，厚重安稳', symbol: '🏔️' },
  { name: '己', yin_yang: '阴', wu_xing: '土', nature: '田园之土，滋养万物', symbol: '🌾' },
  { name: '庚', yin_yang: '阳', wu_xing: '金', nature: '刀剑之金，刚毅果断', symbol: '⚔️' },
  { name: '辛', yin_yang: '阴', wu_xing: '金', nature: '珠宝之金，精致温润', symbol: '💎' },
  { name: '壬', yin_yang: '阳', wu_xing: '水', nature: '江河大海，浩瀚奔流', symbol: '🌊' },
  { name: '癸', yin_yang: '阴', wu_xing: '水', nature: '雨露之水，细腻滋润', symbol: '🌧️' }
];

// ==================== 地支 ====================
const DI_ZHI = [
  { name: '子', sheng_xiao: '鼠', hour: '23:00-01:00', wu_xing: '水', yin_yang: '阳', cang_gan: '癸' },
  { name: '丑', sheng_xiao: '牛', hour: '01:00-03:00', wu_xing: '土', yin_yang: '阴', cang_gan: '己、癸、辛' },
  { name: '寅', sheng_xiao: '虎', hour: '03:00-05:00', wu_xing: '木', yin_yang: '阳', cang_gan: '甲、丙、戊' },
  { name: '卯', sheng_xiao: '兔', hour: '05:00-07:00', wu_xing: '木', yin_yang: '阴', cang_gan: '乙' },
  { name: '辰', sheng_xiao: '龙', hour: '07:00-09:00', wu_xing: '土', yin_yang: '阳', cang_gan: '戊、乙、癸' },
  { name: '巳', sheng_xiao: '蛇', hour: '09:00-11:00', wu_xing: '火', yin_yang: '阴', cang_gan: '丙、庚、戊' },
  { name: '午', sheng_xiao: '马', hour: '11:00-13:00', wu_xing: '火', yin_yang: '阳', cang_gan: '丁、己' },
  { name: '未', sheng_xiao: '羊', hour: '13:00-15:00', wu_xing: '土', yin_yang: '阴', cang_gan: '己、丁、乙' },
  { name: '申', sheng_xiao: '猴', hour: '15:00-17:00', wu_xing: '金', yin_yang: '阳', cang_gan: '庚、壬、戊' },
  { name: '酉', sheng_xiao: '鸡', hour: '17:00-19:00', wu_xing: '金', yin_yang: '阴', cang_gan: '辛' },
  { name: '戌', sheng_xiao: '狗', hour: '19:00-21:00', wu_xing: '土', yin_yang: '阳', cang_gan: '戊、辛、丁' },
  { name: '亥', sheng_xiao: '猪', hour: '21:00-23:00', wu_xing: '水', yin_yang: '阴', cang_gan: '壬、甲' }
];

// 地支藏干分解数据（用于 canggan-reveal 组件）
const DI_ZHI_CANG_GAN = DI_ZHI.map((dz, idx) => {
  const cangGanList = dz.cang_gan.split('、');
  const emojiMap = { '子': '🐭', '丑': '🐮', '寅': '🐯', '卯': '🐰', '辰': '🐲', '巳': '🐍', '午': '🐴', '未': '🐑', '申': '🐵', '酉': '🐔', '戌': '🐕', '亥': '🐷' };
  const tgMap = { '甲': '阳', '乙': '阴', '丙': '阳', '丁': '阴', '戊': '阳', '己': '阴', '庚': '阳', '辛': '阴', '壬': '阳', '癸': '阴' };
  return {
    name: dz.name,
    emoji: emojiMap[dz.name] || '📌',
    wuxing: dz.wu_xing,
    yin_yang: dz.yin_yang,
    hour: dz.hour,
    hidden: cangGanList.map(gan => ({
      gan: gan,
      yin_yang: tgMap[gan] || '',
      shiShen: '', // Will be calculated by component based on dayMaster
      shiShenClass: ''
    })),
    desc: `${dz.sheng_xiao}时，地支${dz.name}中隐藏的天干`
  };
});

// 六十甲子
const GAN_ZHI_PAIRS = [
  '甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉',
  '甲戌', '乙亥', '丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未',
  '甲申', '乙酉', '丙戌', '丁亥', '戊子', '己丑', '庚寅', '辛卯', '壬辰', '癸巳',
  '甲午', '乙未', '丙申', '丁酉', '戊戌', '己亥', '庚子', '辛丑', '壬寅', '癸卯',
  '甲辰', '乙巳', '丙午', '丁未', '戊申', '己酉', '庚戌', '辛亥', '壬子', '癸丑',
  '甲寅', '乙卯', '丙辰', '丁巳', '戊午', '己未', '庚申', '辛酉', '壬戌', '癸亥'
];

// ==================== 五行 ====================
const WU_XING_DATA = [
  { name: '木', emoji: '🌿', color: '#27ae60', season: '春', direction: '东', taste: '酸', organ: '肝、胆',
    generate: '水 → 木', overcomes: '木 → 土', describes: '生长、舒展、向上，如树木破土而出', class: 'tag-wood' },
  { name: '火', emoji: '☀️', color: '#e74c3c', season: '夏', direction: '南', taste: '苦', organ: '心、小肠',
    generate: '木 → 火', overcomes: '火 → 金', describes: '温暖、光明、升腾，如阳光普照大地', class: 'tag-fire' },
  { name: '土', emoji: '⛰️', color: '#d4a017', season: '长夏', direction: '中', taste: '甜', organ: '脾、胃',
    generate: '火 → 土', overcomes: '土 → 水', describes: '承载、化育、稳定，如大地孕育万物', class: 'tag-earth' },
  { name: '金', emoji: '✨', color: '#f39c12', season: '秋', direction: '西', taste: '辛', organ: '肺、大肠',
    generate: '土 → 金', overcomes: '金克火', describes: '收敛、肃杀、变革，如秋叶归根、金属淬炼', class: 'tag-metal' },
  { name: '水', emoji: '💧', color: '#2980b9', season: '冬', direction: '北', taste: '咸', organ: '肾、膀胱',
    generate: '金 → 水', overcomes: '水 → 火', describes: '滋润、下行、隐藏，如雨露润泽万物', class: 'tag-water' }
];

// 纳音五行
const NAYIN_DATA = {
  '金': { items: ['海中金', '剑锋金', '白蜡金', '沙中金', '金箔金', '钗钏金'], desc: '金在纳音中代表不同形态的金属，从矿藏到成品' },
  '木': { items: ['大林木', '杨柳木', '松柏木', '平地木', '桑柘木', '石榴木'], desc: '木在纳音中代表不同形态的树木，从森林到花卉' },
  '水': { items: ['涧下水', '泉中水', '长流水', '天河水', '大溪水', '大海水'], desc: '水在纳音中代表不同形态的水流，从小溪到大洋' },
  '火': { items: ['炉中火', '山头火', '霹雳火', '山下火', '覆灯火', '天上火'], desc: '火在纳音中代表不同形态的火，从炉火到天火' },
  '土': { items: ['路旁土', '城头土', '屋上土', '壁上土', '大驿土', '沙中土'], desc: '土在纳音中代表不同形态的土，从路基到城墙' }
};

// 60 甲子完整数据（天干地支 + 纳音）
const NAYIN_60_JIAZI = [
  { ganzhi: '甲子', wuxing: '金', nayinName: '海中金', index: 0 },
  { ganzhi: '乙丑', wuxing: '金', nayinName: '海中金', index: 1 },
  { ganzhi: '丙寅', wuxing: '火', nayinName: '炉中火', index: 2 },
  { ganzhi: '丁卯', wuxing: '火', nayinName: '炉中火', index: 3 },
  { ganzhi: '戊辰', wuxing: '木', nayinName: '大林木', index: 4 },
  { ganzhi: '己巳', wuxing: '木', nayinName: '大林木', index: 5 },
  { ganzhi: '庚午', wuxing: '土', nayinName: '路旁土', index: 6 },
  { ganzhi: '辛未', wuxing: '土', nayinName: '路旁土', index: 7 },
  { ganzhi: '壬申', wuxing: '金', nayinName: '剑锋金', index: 8 },
  { ganzhi: '癸酉', wuxing: '金', nayinName: '剑锋金', index: 9 },
  { ganzhi: '甲戌', wuxing: '火', nayinName: '山头火', index: 10 },
  { ganzhi: '乙亥', wuxing: '火', nayinName: '山头火', index: 11 },
  { ganzhi: '丙子', wuxing: '水', nayinName: '涧下水', index: 12 },
  { ganzhi: '丁丑', wuxing: '水', nayinName: '涧下水', index: 13 },
  { ganzhi: '戊寅', wuxing: '土', nayinName: '城头土', index: 14 },
  { ganzhi: '己卯', wuxing: '土', nayinName: '城头土', index: 15 },
  { ganzhi: '庚辰', wuxing: '木', nayinName: '白蜡金', index: 16 },
  { ganzhi: '辛巳', wuxing: '金', nayinName: '白蜡金', index: 17 },
  { ganzhi: '壬午', wuxing: '木', nayinName: '杨柳木', index: 18 },
  { ganzhi: '癸未', wuxing: '木', nayinName: '杨柳木', index: 19 },
  { ganzhi: '甲申', wuxing: '水', nayinName: '泉中水', index: 20 },
  { ganzhi: '乙酉', wuxing: '水', nayinName: '泉中水', index: 21 },
  { ganzhi: '丙戌', wuxing: '土', nayinName: '屋上土', index: 22 },
  { ganzhi: '丁亥', wuxing: '土', nayinName: '屋上土', index: 23 },
  { ganzhi: '戊子', wuxing: '火', nayinName: '霹雳火', index: 24 },
  { ganzhi: '己丑', wuxing: '火', nayinName: '霹雳火', index: 25 },
  { ganzhi: '庚寅', wuxing: '木', nayinName: '松柏木', index: 26 },
  { ganzhi: '辛卯', wuxing: '木', nayinName: '松柏木', index: 27 },
  { ganzhi: '壬辰', wuxing: '水', nayinName: '长流水', index: 28 },
  { ganzhi: '癸巳', wuxing: '水', nayinName: '长流水', index: 29 },
  { ganzhi: '甲午', wuxing: '火', nayinName: '山下火', index: 30 },
  { ganzhi: '乙未', wuxing: '火', nayinName: '山下火', index: 31 },
  { ganzhi: '丙申', wuxing: '土', nayinName: '大驿土', index: 32 },
  { ganzhi: '丁酉', wuxing: '土', nayinName: '大驿土', index: 33 },
  { ganzhi: '戊戌', wuxing: '木', nayinName: '平地木', index: 34 },
  { ganzhi: '己亥', wuxing: '木', nayinName: '平地木', index: 35 },
  { ganzhi: '庚子', wuxing: '土', nayinName: '壁上土', index: 36 },
  { ganzhi: '辛丑', wuxing: '土', nayinName: '壁上土', index: 37 },
  { ganzhi: '壬寅', wuxing: '金', nayinName: '金箔金', index: 38 },
  { ganzhi: '癸卯', wuxing: '金', nayinName: '金箔金', index: 39 },
  { ganzhi: '甲辰', wuxing: '火', nayinName: '覆灯火', index: 40 },
  { ganzhi: '乙巳', wuxing: '火', nayinName: '覆灯火', index: 41 },
  { ganzhi: '丙午', wuxing: '水', nayinName: '天河水', index: 42 },
  { ganzhi: '丁未', wuxing: '水', nayinName: '天河水', index: 43 },
  { ganzhi: '戊申', wuxing: '土', nayinName: '沙中土', index: 44 },
  { ganzhi: '己酉', wuxing: '土', nayinName: '沙中土', index: 45 },
  { ganzhi: '庚戌', wuxing: '金', nayinName: '钗钏金', index: 46 },
  { ganzhi: '辛亥', wuxing: '金', nayinName: '钗钏金', index: 47 },
  { ganzhi: '壬子', wuxing: '木', nayinName: '桑柘木', index: 48 },
  { ganzhi: '癸丑', wuxing: '木', nayinName: '桑柘木', index: 49 },
  { ganzhi: '甲寅', wuxing: '火', nayinName: '山头火', index: 50 },
  { ganzhi: '乙卯', wuxing: '火', nayinName: '山头火', index: 51 },
  { ganzhi: '丙辰', wuxing: '土', nayinName: '沙中土', index: 52 },
  { ganzhi: '丁巳', wuxing: '土', nayinName: '沙中土', index: 53 },
  { ganzhi: '戊午', wuxing: '金', nayinName: '天上火', index: 54 },
  { ganzhi: '己未', wuxing: '金', nayinName: '天上火', index: 55 },
  { ganzhi: '庚申', wuxing: '木', nayinName: '石榴木', index: 56 },
  { ganzhi: '辛酉', wuxing: '木', nayinName: '石榴木', index: 57 },
  { ganzhi: '壬戌', wuxing: '水', nayinName: '大海水', index: 58 },
  { ganzhi: '癸亥', wuxing: '水', nayinName: '大海水', index: 59 }
];

// ==================== 十神 ====================
const SHI_SHEN = [
  { name: '比肩', nature: '同性', relation: '与日主相同', meaning: '代表自我、兄弟、同辈、竞争', example: '甲见甲、乙见乙' },
  { name: '劫财', nature: '异性', relation: '与日主同五行异阴阳', meaning: '代表兄弟、朋友、争夺、合作', example: '甲见乙、丙见丁' },
  { name: '食神', nature: '同性', relation: '我生者，同性', meaning: '代表才华、享受、口福、创作', example: '甲见丙、丙见戊' },
  { name: '伤官', nature: '异性', relation: '我生者，异性', meaning: '代表才华外露、叛逆、创新、表达', example: '甲见丁、丙见己' },
  { name: '偏财', nature: '同性', relation: '我克者，同性', meaning: '代表意外之财、父亲、慷慨、商业', example: '甲见戊、丙见庚' },
  { name: '正财', nature: '异性', relation: '我克者，异性', meaning: '代表稳定收入、妻子、节俭、务实', example: '甲见己、丙见辛' },
  { name: '七杀', nature: '同性', relation: '克我者，同性', meaning: '代表压力、权威、冒险、魄力', example: '甲见庚、丙见壬' },
  { name: '正官', nature: '异性', relation: '克我者，异性', meaning: '代表规则、责任、地位、正直', example: '甲见辛、丙见癸' },
  { name: '偏印', nature: '同性', relation: '生我者，同性', meaning: '代表偏门学识、孤独、敏锐、直觉', example: '壬见甲、甲见丙' },
  { name: '正印', nature: '异性', relation: '生我者，异性', meaning: '代表学业、母亲、庇护、正统', example: '壬见癸、甲见乙' }
];

// ==================== 天干五合 ====================
const TIAN_GAN_MERGE = [
  { pair: '甲己合土', desc: '中正之合，主诚信包容' },
  { pair: '乙庚合金', desc: '仁义之合，主果断刚毅' },
  { pair: '丙辛合水', desc: '威制之合，主魅力威严' },
  { pair: '丁壬合木', desc: '淫慝之合，主感情丰富' },
  { pair: '戊癸合火', desc: '无情之合，主现实务实' }
];

// ==================== 地支关系 ====================
const DI_ZHI_CONFLICT = [
  { pair: '子午冲', desc: '南北对峙，水火不容' },
  { pair: '丑未冲', desc: '土土相克，根基动摇' },
  { pair: '寅申冲', desc: '木金相战，动静相扰' },
  { pair: '卯酉冲', desc: '金木相克，刚柔相争' },
  { pair: '辰戌冲', desc: '土土相激，库门开启' },
  { pair: '巳亥冲', desc: '水火相战，进退两难' }
];

const DI_ZHI_HE = [
  { pair: '子丑合', desc: '六合，土之合，主和谐合作' },
  { pair: '寅亥合', desc: '六合，木之合，主生机活力' },
  { pair: '卯戌合', desc: '六合，火之合，主热情光明' },
  { pair: '辰酉合', desc: '六合，金之合，主精致收敛' },
  { pair: '巳申合', desc: '六合，水之合，主智慧流动' },
  { pair: '午未合', desc: '六合，土之合，主稳重厚实' }
];

const DI_ZHI_XING = [
  { name: '寅巳申三刑', desc: '无恩之刑，主恩将仇报、是非多' },
  { name: '丑未戌三刑', desc: '恃势之刑，主仗势欺人、争斗' },
  { name: '子卯相刑', desc: '无礼之刑，主不知感恩、失礼' },
  { name: '辰辰自刑', desc: '自刑，主自我纠结、内耗' },
  { name: '午午自刑', desc: '自刑，主情绪失控、急躁' },
  { name: '酉酉自刑', desc: '自刑，主过于挑剔、自苦' },
  { name: '亥亥自刑', desc: '自刑，主思虑过重、优柔' }
];

// ==================== 星座 ====================
const CONSTELLATION_DATA = [
  { name: '白羊座', symbol: '♈', date_range: '3/21 - 4/19', element: '火', elementClass: 'tag-fire', quality: '开创', ruling: '火星',
    personality: '热情勇敢，充满活力，天生的冒险家和领导者。白羊人行动力强，想到就做，有开拓精神。',
    pros: '勇敢、自信、直接', cons: '冲动、缺乏耐心、容易急躁' },
  { name: '金牛座', symbol: '♉', date_range: '4/20 - 5/20', element: '土', elementClass: 'tag-earth', quality: '固定', ruling: '金星',
    personality: '踏实稳重，注重物质享受，忠诚而富有耐心。金牛人追求安全感，做事有条不紊。',
    pros: '可靠、耐心、务实', cons: '固执、抗拒改变、过于保守' },
  { name: '双子座', symbol: '♊', date_range: '5/21 - 6/21', element: '风', elementClass: 'tag-air', quality: '变动', ruling: '水星',
    personality: '机智灵活，善于沟通，好奇心旺盛的学习者。双子人思维活跃，适应力强。',
    pros: '聪明、善谈、多才多艺', cons: '善变、缺乏专注、表面化' },
  { name: '巨蟹座', symbol: '♋', date_range: '6/22 - 7/22', element: '水', elementClass: 'tag-water', quality: '基本', ruling: '月亮',
    personality: '温柔体贴，家庭至上，情感丰富且具保护欲。蟹座人重视归属感，敏感细腻。',
    pros: '体贴、忠诚、想象力丰富', cons: '情绪化、过度敏感、依赖' },
  { name: '狮子座', symbol: '♌', date_range: '7/23 - 8/22', element: '火', elementClass: 'tag-fire', quality: '固定', ruling: '太阳',
    personality: '自信大方，天生领袖，热情慷慨且富有创造力。狮座人渴望被认可，有王者风范。',
    pros: '慷慨、乐观、有领导力', cons: '傲慢、固执、爱面子' },
  { name: '处女座', symbol: '♍', date_range: '8/23 - 9/22', element: '土', elementClass: 'tag-earth', quality: '变动', ruling: '水星',
    personality: '细致完美，理性务实，追求卓越的分析者。处女人注重细节，有极强的分析能力。',
    pros: '细心、可靠、逻辑清晰', cons: '挑剔、过度分析、完美主义' },
  { name: '天秤座', symbol: '♎', date_range: '9/23 - 10/22', element: '风', elementClass: 'tag-air', quality: '基本', ruling: '金星',
    personality: '优雅公正，社交达人，追求和谐与美感。天秤人善于平衡，有审美天赋。',
    pros: '优雅、公正、善于交际', cons: '优柔寡断、逃避冲突、讨好型' },
  { name: '天蝎座', symbol: '♏', date_range: '10/24 - 11/21', element: '水', elementClass: 'tag-water', quality: '固定', ruling: '冥王星',
    personality: '深沉敏锐，意志坚定，充满神秘魅力的探索者。天蝎人洞察力强，感情深沉。',
    pros: '果断、有魅力、意志坚定', cons: '多疑、控制欲强、记仇' },
  { name: '射手座', symbol: '♐', date_range: '11/23 - 12/20', element: '火', elementClass: 'tag-fire', quality: '变动', ruling: '木星',
    personality: '乐观自由，热爱冒险，永不停歇的探索家。射手人追求自由，有哲学思维。',
    pros: '乐观、豁达、求知欲强', cons: '不负责任、过于直率、好高骛远' },
  { name: '摩羯座', symbol: '♑', date_range: '12/22 - 1/18', element: '土', elementClass: 'tag-earth', quality: '基本', ruling: '土星',
    personality: '稳重务实，坚韧不拔，具有强烈的责任感和事业心。摩羯人目标明确，一步一个脚印。',
    pros: '自律、负责、坚韧', cons: '冷漠、工作狂、过于现实' },
  { name: '水瓶座', symbol: '♒', date_range: '1/20 - 2/17', element: '风', elementClass: 'tag-air', quality: '固定', ruling: '天王星',
    personality: '独立创新，思维开放，追求自由与独特的生活方式。水瓶人思想前卫，重视友情。',
    pros: '独立、创新、人道主义', cons: '叛逆、疏离、过于理想化' },
  { name: '双鱼座', symbol: '♓', date_range: '2/19 - 3/19', element: '水', elementClass: 'tag-water', quality: '变动', ruling: '海王星',
    personality: '敏感浪漫，富有同情心，艺术天赋与想象力丰富。双鱼人直觉敏锐，富有同理心。',
    pros: '富有同情心、直觉强、艺术天赋', cons: '逃避现实、缺乏边界感、过度牺牲' }
];

// 四要素分类
const ELEMENT_GROUPS = [
  { element: '火', sign: '🔥', signs: ['白羊座', '狮子座', '射手座'], trait: '行动与热情', trait_desc: '充满生命力与行动力，热情直接，是天生的行动派' },
  { element: '土', sign: '🌍', signs: ['金牛座', '处女座', '摩羯座'], trait: '稳定与务实', trait_desc: '脚踏实地，注重实际，是可靠的执行者' },
  { element: '风', sign: '💨', signs: ['双子座', '天秤座', '水瓶座'], trait: '思维与社交', trait_desc: '思维敏捷，善于沟通，是出色的交流者' },
  { element: '水', sign: '💧', signs: ['巨蟹座', '天蝎座', '双鱼座'], trait: '情感与直觉', trait_desc: '情感丰富，直觉敏锐，是敏锐的感受者' }
];

// ==================== 行星 ====================
const PLANET_KNOWLEDGE = [
  { name: '太阳', symbol: '☀️', field: '占星', meaning: '核心性格与生命力', detail: '太阳代表一个人的本质自我、意志力和生命力。在 natal chart 中太阳落入的星座和宫位，描述了一个人最核心的特质和人生方向。',
    chinese_note: '在八字中，太阳没有直接对应，但日主（日柱天干）可类比为八字中的"自我"核心' },
  { name: '金星', symbol: '♀', field: '占星', meaning: '爱情、审美与价值观', detail: '金星掌管爱情偏好、审美取向、金钱观和人际和谐。金星落入的星座描述了一个人如何表达爱、欣赏美、处理金钱。',
    chinese_note: '在八字中，正财/偏财可部分对应金星的"价值"面向，正官/七杀可对应金星的关系面向' },
  { name: '火星', symbol: '♂', field: '占星', meaning: '行动力、欲望与勇气', detail: '火星代表行动方式、竞争意识、性驱力和勇气。火星落入的星座描述了一个人如何争取想要的东西、如何应对冲突。',
    chinese_note: '在八字中，七杀/劫财可部分对应火星的"攻击性"和"竞争"面向' },
  { name: '木星', symbol: '♃', field: '占星', meaning: '幸运、扩张与信仰', detail: '木星是占星学中的大吉星，代表幸运、成长、信仰和哲学。木星落入的星座描述了什么领域容易获得好运和扩展。',
    chinese_note: '在八字中，正印/偏印可对应木星的"庇护"和"扩张"面向' },
  { name: '土星', symbol: '♄', field: '占星', meaning: '责任、限制与成就', detail: '土星是占星学中的"严师"，代表责任、限制、结构和人生课题。土星落入的星座描述了一个人需要克服困难、建立结构的领域。',
    chinese_note: '在八字中，正官可对应土星的"责任"面向，七杀可对应土星的"压力"面向' }
];

// ==================== 神煞 ====================
const SHEN_SHA = [
  { name: '红鸾', symbol: '💗', type: '桃花', meaning: '红鸾星动，主婚嫁喜庆', detail: '红鸾是命理学中的桃花神煞之一，代表婚姻缘分和喜庆之事。流年遇红鸾，常有恋爱或结婚之象。查法：以年支或日支查其余地支。',
    example: '子年出生或日柱地支为子，红鸾在卯' },
  { name: '天喜', symbol: '🎊', type: '桃花', meaning: '天喜临门，主欢欣吉庆', detail: '天喜与红鸾相对，红鸾主恋爱，天喜主婚嫁。两星同见，婚嫁之事更旺。',
    example: '子年出生或日柱地支为子，天喜在酉' },
  { name: '桃花', symbol: '🌸', type: '桃花', meaning: '桃花旺盛，主魅力人缘', detail: '桃花是命理中最常见的神煞之一，代表个人魅力、异性缘和人缘。桃花分"墙内桃花"（配偶宫见桃花，主夫妻恩爱）和"墙外桃花"（年月见桃花，主社交魅力）。',
    example: '寅午戌见卯、巳酉丑见午、申子辰见酉、亥卯未见子' },
  { name: '驿马', symbol: '🐴', type: '变动', meaning: '驿马星动，主远行变动', detail: '驿马主出行、搬迁、工作变动。驿马年常有出差、搬家、换工作或旅行的机会。',
    example: '寅午戌见申、巳酉丑见亥、申子辰见寅、亥卯未见巳' },
  { name: '华盖', symbol: '🏯', type: '才华', meaning: '华盖星耀，主才华孤高', detail: '华盖是才华神煞，代表艺术天赋、哲学思维和精神追求。华盖重的人通常聪明但孤独，喜欢独处和思考。',
    example: '寅午戌见戌、巳酉丑见丑、申子辰见辰、亥卯未见未' },
  { name: '孤辰', symbol: '🌙', type: '孤独', meaning: '孤辰入命，主孤独清高', detail: '孤辰主孤独、内向、不喜社交。孤辰与寡宿常 paired 出现，合称"孤独煞"。',
    example: '亥子丑年生人见寅、寅卯辰年生人见巳、巳午未年生人见申、申酉戌年生人见亥' },
  { name: '寡宿', symbol: '🌑', type: '孤独', meaning: '寡宿临身，主寡淡疏离', detail: '寡宿主感情冷淡、不善表达。与孤辰不同，寡宿更偏向于感情层面的疏离。',
    example: '亥子丑年生人见丑、寅卯辰年生人见辰、巳午未年生人见未、申酉戌年生人见戌' },
  { name: '阴差阳错', symbol: '⚡', type: '婚姻', meaning: '阴差阳错日，主感情波折', detail: '阴差阳错日是十个特定的日柱，古书认为此日出生的人感情路多波折，婚姻容易有阻碍。现代解读为这些人感情丰富但需要更多努力经营关系。',
    example: '丙子、丙午、丁丑、丁未、戊寅、戊申、辛卯、辛酉、壬辰、壬戌、癸巳、癸亥' }
];

// ==================== 四柱 ====================
const PAI_ZHU = [
  { name: '年柱', position: '出生年份', meaning: '祖上、根基、大环境', detail: '年柱代表一个人出生的时代背景和家族环境。年柱天干为主，地支为辅，反映祖业、童年环境和早期成长条件。',
    life_stage: '0-16岁', weight: '环境因素' },
  { name: '月柱', position: '出生月份', meaning: '父母、兄弟、事业格局', detail: '月柱是八字中最重要的一柱之一，代表原生家庭、兄弟姐妹和事业方向。月令（月支）决定日主的旺衰，是判断格局的关键。',
    life_stage: '17-32岁', weight: '事业因素' },
  { name: '日柱', position: '出生日', meaning: '日主（自我）、配偶宫', detail: '日柱的天干就是"日主"，代表命主本人。日柱的地支是"配偶宫"，反映婚姻和亲密关系。日柱是八字的核心，所有十神关系都围绕日主展开。',
    life_stage: '33-48岁', weight: '自我因素' },
  { name: '时柱', position: '出生时辰', meaning: '子女、晚年、最终成就', detail: '时柱代表子女缘、晚年生活和最终成就。时柱也反映一个人的深层性格和隐藏特质，是八字分析中容易被忽略但很重要的一柱。',
    life_stage: '49岁以后', weight: '归宿因素' }
];

// ==================== 建除十二星 ====================
const JIAN_CHU_DATA = [
  { name: '建', meaning: '起始、建立', yi: ['祭祀', '祈福', '出行', '开光'], ji: ['动土', '开仓', '安葬'], desc: '万事起始之日，适合开启新事物，不宜破土动工' },
  { name: '除', meaning: '去除、扫除', yi: ['除服', '疗病', '拆卸', '沐浴'], ji: ['嫁娶', '开市', '入宅'], desc: '去除旧物之曰，适合大扫除、治病、清理，不宜喜庆之事' },
  { name: '满', meaning: '圆满、丰盈', yi: ['祭祀', '祈福', '嫁娶', '栽种'], ji: ['动土', '破土', '开池'], desc: '圆满充实之日，适合喜庆、种植，不宜破土破墙' },
  { name: '平', meaning: '平稳、均衡', yi: ['祭祀', '嫁娶', '纳采', '入宅'], ji: ['开池', '作灶', '破土'], desc: '平稳适中之日，诸事皆宜，无大吉也无大忌' },
  { name: '定', meaning: '安定、稳定', yi: ['祭祀', '祈福', '嫁娶', '入宅'], ji: ['搬家', '出行', '开市'], desc: '安定稳固之日，适合婚嫁入宅，不宜动荡之事' },
  { name: '执', meaning: '执行、掌管', yi: ['祭祀', '祈福', '开光', '开市'], ji: ['搬家', '出行', '入宅'], desc: '执行决策之日，适合开市开业，不宜搬家出行' },
  { name: '破', meaning: '破坏、破裂', yi: ['祭祀', '沐浴', '除服', '破屋'], ji: ['嫁娶', '出行', '入宅', '开市'], desc: '破败离散之日，适合破旧立新，一切喜庆皆不宜' },
  { name: '危', meaning: '危险、高危', yi: ['祭祀', '祈福', '出行', '交易'], ji: ['动土', '开仓', '安葬'], desc: '高危谨慎之日，需小心行事，宜祈福禳灾' },
  { name: '成', meaning: '成功、成就', yi: ['祭祀', '祈福', '嫁娶', '开市'], ji: ['诉讼', '破土', '安葬'], desc: '成功圆满之日，诸事皆宜，最吉之日' },
  { name: '收', meaning: '收获、收藏', yi: ['祭祀', '祈福', '纳财', '捕捉'], ji: ['搬家', '出行', '祭祀', '开市'], desc: '收获储藏之日，适合纳财收租，不宜远行' },
  { name: '开', meaning: '开启、开放', yi: ['祭祀', '祈福', '嫁娶', '开市'], ji: ['动土', '破土', '安葬', '开池'], desc: '开启通达之日，适合开市开业，不宜动土破土' },
  { name: '闭', meaning: '关闭、闭塞', yi: ['祭祀', '祈福', '筑堤', '埋藏'], ji: ['开市', '出行', '嫁娶', '开光'], desc: '闭合收敛之日，适合储藏收藏，一切开启皆不宜' }
];

// ==================== 日主旺衰判断 ====================
const RI_ZHU_WANG_SHUAI = [
  {
    stem: '甲', wuxing: '木', yin_yang: '阳',
    wang: '生于寅、卯月（春季），木气当令，日主最旺',
    shuai: '生于申、酉月（秋季），金旺克木，日主最弱',
    rules: '月令生扶 > 地支有根（寅卯）> 天干有比劫（甲乙）= 旺；反之月令克泄、地支无根、天干无生扶 = 弱'
  },
  {
    stem: '乙', wuxing: '木', yin_yang: '阴',
    wang: '生于寅、卯月（春季），木气当令，日主最旺',
    shuai: '生于申、酉月（秋季），金旺克木，日主最弱',
    rules: '规则同甲木，但乙木为花草之木，即使月令得助，力量也弱于甲木'
  },
  {
    stem: '丙', wuxing: '火', yin_yang: '阳',
    wang: '生于巳、午月（夏季），火气当令，日主最旺',
    shuai: '生于亥、子月（冬季），水旺克火，日主最弱',
    rules: '月令生扶 > 地支有根（巳午）> 天干有比劫（丙丁）= 旺；反之为弱'
  },
  {
    stem: '丁', wuxing: '火', yin_yang: '阴',
    wang: '生于巳、午月（夏季），火气当令，日主最旺',
    shuai: '生于亥、子月（冬季），水旺克火，日主最弱',
    rules: '规则同丙火，但丁火为灯烛之火，力量弱于丙火，需要更多生扶'
  },
  {
    stem: '戊', wuxing: '土', yin_yang: '阳',
    wang: '生于辰、戌、丑、未月（四季月），土气当令，日主最旺',
    shuai: '生于亥、子月（冬季），水旺耗土，日主最弱',
    rules: '月令生扶 > 地支有根（辰戌丑未）> 天干有比劫（戊己）= 旺；反之为弱'
  },
  {
    stem: '己', wuxing: '土', yin_yang: '阴',
    wang: '生于辰、戌、丑、未月（四季月），土气当令，日主最旺',
    shuai: '生于亥、子月（冬季），水旺耗土，日主最弱',
    rules: '规则同戊土，但己土为田园之土，力量弱于戊土'
  },
  {
    stem: '庚', wuxing: '金', yin_yang: '阳',
    wang: '生于申、酉月（秋季），金气当令，日主最旺',
    shuai: '生于亥、子月（冬季），水旺泄金，日主最弱',
    rules: '月令生扶 > 地支有根（申酉）> 天干有比劫（庚辛）= 旺；反之为弱'
  },
  {
    stem: '辛', wuxing: '金', yin_yang: '阴',
    wang: '生于辰、戌、丑、未月（四季月），土生金，日主较旺',
    shuai: '生于亥、子月（冬季），水旺泄金，日主最弱',
    rules: '规则同庚金，但辛金为珠玉之金，即使月令得生，力量也弱于庚金'
  },
  {
    stem: '壬', wuxing: '水', yin_yang: '阳',
    wang: '生于亥、子月（冬季），水气当令，日主最旺',
    shuai: '生于辰、戌、丑、未月（四季月），土旺克水，日主最弱',
    rules: '月令生扶 > 地支有根（亥子）> 天干有比劫（壬癸）= 旺；反之为弱'
  },
  {
    stem: '癸', wuxing: '水', yin_yang: '阴',
    wang: '生于亥、子月（冬季），水气当令，日主最旺',
    shuai: '生于辰、戌、丑、未月（四季月），土旺克水，日主最弱',
    rules: '规则同壬水，但癸水为雨露之水，力量弱于壬水，更需要生扶'
  }
];

// ==================== 十神关系图 ====================
const SHI_SHEN_RELATION = [
  {
    category: '同我',
    icon: '👥',
    desc: '与日主相同五行，代表自我、兄弟、同辈、竞争',
    items: [
      { name: '比肩', relation: '同性相同', detail: '代表自我、兄弟、同辈、竞争。比肩多的人独立自信，但也容易固执己见、缺乏合作精神。' },
      { name: '劫财', relation: '异性相同', detail: '代表兄弟、朋友、争夺、合作。劫财多的人善于社交，但要注意财务纠纷和感情竞争。' }
    ]
  },
  {
    category: '我生',
    icon: '🌱',
    desc: '日主所生，代表输出、才华、表达、创造',
    items: [
      { name: '食神', relation: '同性所生', detail: '代表才华、享受、口福、创作。食神透出的人通常性格温和，有艺术天赋，生活安逸。' },
      { name: '伤官', relation: '异性所生', detail: '代表才华外露、叛逆、创新、表达。伤官旺的人聪明但有反叛精神，需要注意口舌是非。' }
    ]
  },
  {
    category: '我克',
    icon: '💰',
    desc: '日主所克，代表财富、掌控、物质',
    items: [
      { name: '偏财', relation: '同性所克', detail: '代表意外之财、父亲、慷慨、商业头脑。偏财旺的人善于理财，但花钱也大方。' },
      { name: '正财', relation: '异性所克', detail: '代表稳定收入、妻子、节俭、务实。正财旺的人理财谨慎，重视稳定保障。' }
    ]
  },
  {
    category: '克我',
    icon: '⚡',
    desc: '克日主者，代表压力、权威、规则、约束',
    items: [
      { name: '七杀', relation: '同性所克', detail: '代表压力、权威、冒险、魄力。七杀旺的人有魄力和行动力，但压力大、性格刚烈。' },
      { name: '正官', relation: '异性所克', detail: '代表规则、责任、地位、正直。正官旺的人守规矩、有责任感，适合体制内发展。' }
    ]
  },
  {
    category: '生我',
    icon: '📖',
    desc: '生日主者，代表庇护、学习、母亲、贵人',
    items: [
      { name: '偏印', relation: '同性所生', detail: '代表偏门学识、孤独、敏锐、直觉。偏印旺的人思维独特，有研究天赋，但性格孤僻。' },
      { name: '正印', relation: '异性所生', detail: '代表学业、母亲、庇护、正统。正印旺的人好学上进，有贵人相助，性格温和。' }
    ]
  }
];

// 十神流转关系（用于可视化展示）
const SHI_SHEN_CYCLE = [
  { from: '偏印/正印（生我）', to: '日主', arrow: '→', meaning: '生我者，给予庇护和营养' },
  { from: '日主', to: '食神/伤官（我生）', arrow: '→', meaning: '我生者，输出才华和创造力' },
  { from: '食神/伤官', to: '偏财/正财（我生所生）', arrow: '→', meaning: '我生者所生，才华转化为财富' },
  { from: '偏财/正财', to: '七杀/正官（我克）', arrow: '→', meaning: '我克者，掌控和约束力量' },
  { from: '七杀/正官', to: '偏印/正印（克我）', arrow: '→', meaning: '克我者，压力和规范转化为学识' },
  { from: '偏印/正印', to: '比肩/劫财（同我）', arrow: '→', meaning: '生我者助我，增强自我力量' },
  { from: '比肩/劫财', to: '食神/伤官（同我所生）', arrow: '→', meaning: '同我者所生，团队协作产出' }
];

// ==================== 大运流年 ====================
const DA_YUN_LIU_NIAN = [
  {
    title: '什么是大运？',
    icon: '🔄',
    content: '大运是人生每十年的运势周期，共排10步大运（从起运年龄到91岁）。大运决定了一个人每个阶段的整体运势走向，是八字预测的核心工具之一。',
    detail: '大运的起运年龄根据个人出生年份和性别计算，通常为2-10岁起运。每步大运管10年，前5年天干为主（天干管上半段），后5年地支为主（地支管下半段）。大运天干地支的组合，与八字原局发生生克作用，决定了这十年的吉凶趋势。'
  },
  {
    title: '大运怎么排？',
    icon: '📐',
    content: '大运的排法遵循"阳男阴女顺排，阴男阳女逆排"的规则，从月柱开始顺推或逆推。',
    detail: '阳年（甲、丙、戊、庚、壬年）出生的男命和阴年（乙、丁、己、辛、癸年）出生的女命：顺排，从月柱开始往后推（如月柱丙寅，下一步大运为丁卯、戊辰……）。阴年男命和阳年女命：逆排，从月柱开始往前推（如月柱丙寅，上一步大运为乙丑、甲子……）。每步大运的天干地支按天干顺序和地支顺序依次排列。'
  },
  {
    title: '什么是流年？',
    icon: '📅',
    content: '流年就是每年的天干地支，60年一个甲子轮回。流年代表当年的具体运势，是大运基础上的细化。',
    detail: '每年一个天干地支组合（如2024年为甲辰年）。流年天干管上半年的吉凶，流年地支管下半年的吉凶。流年与八字原局、与大运发生生克作用，共同决定当年的具体运势。当流年天干地支与八字原局发生冲合刑害时，往往会有明显的运势变化。'
  },
  {
    title: '大运和流年怎么看？',
    icon: '👁️',
    content: '看运势遵循"大运为主，流年为辅"的原则，两者结合判断。',
    detail: '第一步：先看大运方向。大运决定10年的大趋势（好运/差运）。第二步：再看流年吉凶。在大运的大方向下，流年的吉凶是锦上添花或雪上加霜。第三步：看流年与八字原局的互动。流年与年柱、月柱、日柱、时柱的作用关系，决定具体事件（如流年冲日柱，可能有变动）。第四步：综合判断。大运+流年+原局三者结合，才能准确判断当年吉凶。'
  }
];

// ==================== 五行缺失/过旺解读 ====================
const WU_XING_IMBALANCE = [
  {
    element: '金', emoji: '✨', color: '#f39c12',
    lack: '八字中金元素不足（金 ≤ 1个）：性格可能优柔寡义、缺乏决断力、执行力不强。建议多接触金属饰品、白色/金色衣物，佩戴白金或银饰增强金气。',
    excess: '八字中金元素过旺（金 ≥ 4个）：性格可能过于刚硬、固执、容易伤人伤己。建议多接触木质环境（绿色植物）、穿着绿色系衣物，培养柔和心态。'
  },
  {
    element: '木', emoji: '🌿', color: '#27ae60',
    lack: '八字中木元素不足（木 ≤ 1个）：性格可能缺乏上进心、容易半途而废、身体上注意肝胆健康。建议多接触绿色植物、穿着绿色系衣物，培养坚持的习惯。',
    excess: '八字中木元素过旺（木 ≥ 4个）：性格可能过于固执、缺乏灵活性、容易钻牛角尖。建议多接触金属物品、穿着白色系衣物，学会变通和放下。'
  },
  {
    element: '水', emoji: '💧', color: '#2980b9',
    lack: '八字中水元素不足（水 ≤ 1个）：性格可能缺乏智慧、记忆力差、做事缺乏灵活性。建议多接触水环境（游泳、湖边）、穿着黑色/蓝色衣物，培养学习和思考的习惯。',
    excess: '八字中水元素过旺（水 ≥ 4个）：性格可能过于多变、缺乏定力、情绪波动大。建议多接触火元素（阳光、红色）、穿着红色系衣物，培养专注和稳定的习惯。'
  },
  {
    element: '火', emoji: '☀️', color: '#e74c3c',
    lack: '八字中火元素不足（火 ≤ 1个）：性格可能缺乏热情、内向孤僻、行动力不足。建议多晒太阳、穿着红色/紫色衣物、接触阳光充足的环境，培养积极乐观的心态。',
    excess: '八字中火元素过旺（火 ≥ 4个）：性格可能急躁、容易冲动、脾气暴躁。建议多接触水元素（游泳、黑色衣物）、培养冷静思考的习惯，学会控制情绪。'
  },
  {
    element: '土', emoji: '⛰️', color: '#d4a017',
    lack: '八字中土元素不足（土 ≤ 1个）：性格可能缺乏诚信、言而无信、根基不稳。建议多接触大地（爬山、园艺）、穿着黄色/棕色衣物，培养踏实稳重的品格。',
    excess: '八字中土元素过旺（土 ≥ 4个）：性格可能过于固执、不知变通、思维僵化。建议多接触木元素（绿色植物）、穿着绿色系衣物，学会灵活变通。'
  }
];

// ==================== 八字基础概念 ====================
const BA_ZI_GAI_NIAN = [
  { name: '日主', icon: '🌟', meaning: '日柱的天干，代表命主本人', detail: '日主是八字分析的核心出发点。所有十神关系、五行生克都围绕日主展开。日主的强弱决定了八字格局的基本走向。' },
  { name: '年柱', icon: '🏠', meaning: '出生年份对应的天干地支', detail: '年柱代表祖上、根基、大环境和童年。年柱天干为主，地支为辅，反映家族背景和早期成长条件。' },
  { name: '月柱', icon: '🌙', meaning: '出生月份对应的天干地支', detail: '月柱代表父母、兄弟姐妹和事业格局。月令（月支）决定日主的旺衰，是判断格局的关键依据。' },
  { name: '日柱', icon: '👤', meaning: '出生日对应的天干地支', detail: '日柱的天干是日主（自我），地支是配偶宫。日柱是八字的核心，反映命主本人的核心特质和婚姻状况。' },
  { name: '时柱', icon: '⏰', meaning: '出生时辰对应的天干地支', detail: '时柱代表子女缘、晚年生活和最终成就。也反映深层性格和隐藏特质。' },
  { name: '用神', icon: '🔑', meaning: '八字中最关键的五行，用来平衡命局', detail: '用神是八字中最需要的五行元素。如果日主偏弱，用神通常是生扶日主的五行；如果日主偏旺，用神通常是克泄日主的五行。找到用神，就找到了调理八字的关键。' },
  { name: '格局', icon: '🏛️', meaning: '根据月令和其他条件确定的命局类型', detail: '常见的格局有：正官格（适合体制内）、七杀格（有魄力和冒险精神）、食神格（有艺术天赋）、伤官格（创新叛逆）、正印格（好学上进）、偏印格（思维独特）等。格局决定了一个人的基本发展方向。' },
  { name: '冲', icon: '⚔️', meaning: '地支六冲：子午、丑未、寅申、卯酉、辰戌、巳亥', detail: '冲代表对立、冲突、变动。八字中有冲，往往意味着人生有较大的变动和波折。冲也代表"冲动"，可能带来机遇也可能带来破坏。' },
  { name: '合', icon: '🤝', meaning: '天干五合 + 地支六合：子丑合、寅亥合、卯戌合、辰酉合、巳申合、午未合', detail: '合代表和谐、合作、结合。八字中有合，往往意味着人际关系好、容易得到帮助。合也能化解冲的负面影响。' },
  { name: '刑', icon: '⛓️', meaning: '三刑：寅巳申、丑未戌；自刑：辰辰、午午、酉酉、亥亥', detail: '刑代表折磨、伤害、不顺。八字中有刑，往往意味着内心纠结、人际关系紧张或健康方面的问题。' },
  { name: '害', icon: '💔', meaning: '六害：子未害、丑午害、寅巳害、卯辰害、申亥害、酉戌害', detail: '害代表损害、不合、暗害。八字中有害，往往意味着人际关系中的暗中阻碍或健康方面的问题。' }
];

// ==================== 天干五合结果 ====================
const TIAN_GAN_MERGE_RESULT = [
  {
    pair: '甲己合', result: '化土', icon: '🏔️',
    meaning: '中正之合，主诚信包容',
    detail: '甲木（阳木）与己土（阴土）相合，化为己土。甲己合的人性格中正平和，讲信用、重承诺。在命局中，甲己合能化解甲木的刚硬和己土的固执，使性格更加圆融。若合化成功，命主为人诚信、包容，有领导才能。'
  },
  {
    pair: '乙庚合', result: '化金', icon: '⚔️',
    meaning: '仁义之合，主果断刚毅',
    detail: '乙木（阴木）与庚金（阳金）相合，化为庚金。乙庚合的人重情重义，做事果断。在命局中，乙庚合能化解乙木的柔弱和庚金的刚烈，使性格更加刚柔并济。若合化成功，命主为人讲义气、有魄力，适合从事需要决断的工作。'
  },
  {
    pair: '丙辛合', result: '化水', icon: '🌊',
    meaning: '威制之合，主魅力威严',
    detail: '丙火（阳火）与辛金（阴金）相合，化为壬水。丙辛合的人魅力出众，有威严和感召力。在命局中，丙辛合能化解丙火的暴躁和辛金的锐利，使性格更加温润而有力量。若合化成功，命主人缘好、有魅力，适合社交和管理工作。'
  },
  {
    pair: '丁壬合', result: '化木', icon: '🌳',
    meaning: '淫慝之合，主感情丰富',
    detail: '丁火（阴火）与壬水（阳水）相合，化为甲木。丁壬合的人感情丰富，容易动情。在命局中，丁壬合能化解丁火的内敛和壬水的奔放，使性格更加感性而富有魅力。若合化成功，命主感情细腻、艺术天赋高，但要注意感情纠葛。'
  },
  {
    pair: '戊癸合', result: '化火', icon: '☀️',
    meaning: '无情之合，主现实务实',
    detail: '戊土（阳土）与癸水（阴水）相合，化为丙火。戊癸合的人现实务实，注重实际利益。在命局中，戊癸合能化解戊土的厚重和癸水的流动，使性格更加务实而有活力。若合化成功，命主做事踏实、有行动力，适合创业和实干型工作。'
  }
];

// ==================== 大运流年示例数据 ====================
// 以1990年（庚午年）阳年男命为例，顺排大运
// 此数据用于百科页科普展示，非真实个人命理

const DA_YUN_STEM_WUXING = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
  '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
};

const DA_YUN_BRANCH_WUXING = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
  '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

const DA_YUN_INTERPRETATIONS = [
  '此阶段正值青少年时期，大运天干为乙木，地支为亥水，水生木旺。此十年学业为主，思维活跃，适合积累知识和培养兴趣。',
  '此阶段正值青年时期，大运天干为丙火，地支为子水，水火既济。此十年初入社会，事业起步，需要把握方向，稳健发展。',
  '此阶段正值壮年时期，大运天干为丁火，地支为丑土，火土相生。此十年事业渐入佳境，贵人运强，适合拓展人脉和事业发展。',
  '此阶段正值中年时期，大运天干为戊土，地支为寅木，木克土。此十年事业面临转折，需要稳中求进，注意健康和生活平衡。',
  '此阶段正值中年盛期，大运天干为己土，地支为卯木，木克土。此十年财运旺盛，但需注意投资风险，宜守不宜攻。',
  '此阶段正值壮年后期，大运天干为庚金，地支为辰土，土生金。此十年事业稳固，积累深厚，适合培养接班人，为退休做准备。',
  '此阶段正值中年晚期，大运天干为辛金，地支为巳火，火克金。此十年需注意身体保养，运势平稳中带有波动，宜低调行事。',
  '此阶段正值晚年时期，大运天干为壬水，地支为午火，水火相济。此十年心态平和，享受天伦之乐，可适当参与社会活动。',
  '此阶段正值晚年时期，大运天干为癸水，地支为未土，土克水。此十年宜修身养性，保持良好心态，注意肾脏和泌尿系统健康。',
  '此阶段正值晚年，大运天干为甲木，地支为申金，金克木。此十年宜静养，回顾人生，享受宁静晚年生活。'
];

function generateDaYunSampleData() {
  const stems = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const branches = ['丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌'];
  const periods = [];
  const startAge = 3;

  for (let i = 0; i < 10; i++) {
    periods.push({
      startAge: startAge + i * 10,
      endAge: startAge + i * 10 + 9,
      stem: stems[i],
      branch: branches[i],
      stemWuxing: DA_YUN_STEM_WUXING[stems[i]],
      branchWuxing: DA_YUN_BRANCH_WUXING[branches[i]],
      interpretation: DA_YUN_INTERPRETATIONS[i]
    });
  }

  // 流年数据：近10年
  const liuNianStems = ['丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '甲', '乙'];
  const liuNianBranches = ['午', '未', '申', '酉', '戌', '亥', '子', '丑', '寅', '卯'];
  const liuNianYears = [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];

  const liuNianList = liuNianYears.map((year, i) => ({
    year: year,
    stem: liuNianStems[i],
    branch: liuNianBranches[i],
    current: year === 2026
  }));

  return { periods, liuNianList };
}

module.exports = {
  // 天干地支
  TIAN_GAN,
  DI_ZHI,
  DI_ZHI_CANG_GAN,
  GAN_ZHI_PAIRS,
  // 五行
  WU_XING_DATA,
  NAYIN_DATA,
  NAYIN_60_JIAZI,
  // 十神
  SHI_SHEN,
  SHI_SHEN_RELATION,
  SHI_SHEN_CYCLE,
  // 干支关系
  TIAN_GAN_MERGE,
  TIAN_GAN_MERGE_RESULT,
  DI_ZHI_CONFLICT,
  DI_ZHI_HE,
  DI_ZHI_XING,
  // 日主旺衰
  RI_ZHU_WANG_SHUAI,
  // 大运流年
  DA_YUN_LIU_NIAN,
  generateDaYunSampleData,
  // 五行缺失/过旺
  WU_XING_IMBALANCE,
  // 八字基础概念
  BA_ZI_GAI_NIAN,
  // 星座
  CONSTELLATION_DATA,
  ELEMENT_GROUPS,
  // 行星
  PLANET_KNOWLEDGE,
  // 四柱
  PAI_ZHU,
  // 建除
  JIAN_CHU_DATA,
  // 神煞
  SHEN_SHA
};
