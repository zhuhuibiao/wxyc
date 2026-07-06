/**
 * 深度解读模块
 * 基于八字+星座生成综合命理分析报告
 * 包含50+模板: 日主人格、五行格局、事业财运、感情人际、健康提示、月运指引
 */

// ==================== 日主深度解读 (10天干 × 5维度 = 50) ====================

const DAY_MASTER_READINGS = {
  '甲': {
    title: '参天大树',
    emoji: '🌲',
    traits: ['正直进取', '领导力强', '坚韧不拔'],
    personality: '甲木参天，挺拔正直。你天生具有领导气质和开拓精神，如同参天大树般坚韧不拔。你做事有主见，不轻易动摇，是天生的栋梁之才。但有时过于刚直，缺乏变通，容易在人际中显得固执己见。',
    strength: '决断力强、目标明确、有担当精神',
    weakness: '固执己见、缺乏变通、不擅表达情感',
    career: '适合管理类、自主创业、教育培训行业。你的领导力和决断力在团队中自然凸显，但需要学会倾听他人意见。选择"木"或"火"相关的行业（文化创意、教育培训、能源）更易成就。',
    relationship: '在感情中你扮演保护者的角色，重情重义但不擅长表达细腻情感。你的伴侣需要懂得欣赏你的坚韧特质。与日主为戊土、己土或乙木的人缘分较深。',
    health: '肝胆系统需重点关注，注意调节情绪避免肝气郁结。建议春季养肝，多做伸展运动，保持规律作息。多食绿色蔬菜、枸杞等有益。',
    growth: '你的成长课题是"柔韧"。刚极易折，学会弯腰不是软弱而是智慧。多接触水元素（冥想、游泳、听流水声）能帮你找到刚柔平衡。',
    advice: '抬头看天，低头看路。保持你的正直，但给原则留一点弹性空间。'
  },
  '乙': {
    title: '柔韧藤蔓',
    emoji: '🌿',
    traits: ['适应力强', '智慧灵活', '善于沟通'],
    personality: '乙木柔韧，能屈能伸。你如同藤蔓般灵活，适应力极强，能在各种环境中找到生存之道。你的智慧在于以柔克刚，用巧妙的方式化解难题。但有时过于迁就，容易迷失自我。',
    strength: '沟通能力强、适应力出众、善于变通',
    weakness: '缺乏主见、容易妥协、意志不够坚定',
    career: '适合协调类、咨询顾问、艺术创作、外交公关。你的灵活性和沟通能力是最大优势。"水"或"木"行业（设计、写作、园艺）最能发挥你的天赋。',
    relationship: '你温柔体贴、善解人意，能给予伴侣充分的情感支持。但有时过度迁就，需要学会表达自己的真实需求。与甲木或丁火日主的人容易产生深度共鸣。',
    health: '注意脾胃消化系统，思虑过重容易影响肠胃功能。规律饮食、少食多餐是养生关键。黄色和米色食物对脾胃有益。',
    growth: '你的课题是"独立"。藤蔓终需依附他物，但真正的力量源于自己的根系。学会在柔软中保持原则，在适应中不失自我。',
    advice: '藤可绕树而生，但终需扎根大地。保持你的柔韧，但别忘了长出自己的枝干。'
  },
  '丙': {
    title: '烈日当空',
    emoji: '☀️',
    traits: ['热情开朗', '感染力强', '慷慨大方'],
    personality: '丙火如烈日当空，热情开朗，光芒四射。你天生具有感染力，能照亮身边的人。你的乐观和慷慨是最大的魅力所在。但有时过度燃烧自己，需要学会保存能量。',
    strength: '感染力强、乐观向上、慷慨大方',
    weakness: '急躁冲动、缺乏耐心、容易透支',
    career: '适合销售、演艺传媒、教育培训、创意策划等需要表现力的行业。你天生适合站在聚光灯下。"火"或"木"行业最有利。',
    relationship: '热情大方，主动追求，但热度来得快去得也快。需要学会持续经营感情，将激情转化为长情。与辛金或甲木日主的人互相吸引。',
    health: '心血管和血液循环系统需注意。避免过度劳累、暴饮暴食和长期熬夜。夏季需防暑降温，适当补充水分和红色食物。',
    growth: '你的课题是"持续"。阳光普照大地，但也需要黑夜来蓄力储能。学会在热情中保持节奏，在给予中懂得适时休息。',
    advice: '阳光虽好，过烈则伤。保持你的热情，但也学会为自己留一片阴凉。'
  },
  '丁': {
    title: '灯烛之光',
    emoji: '🕯️',
    traits: ['细腻深邃', '洞察力强', '温润持重'],
    personality: '丁火如灯烛之火，温和而深邃。你心思细腻，有极强的洞察力和同理心，能在黑暗中为他人指引方向。你的智慧是温润而持久的，不张扬却深入人心。',
    strength: '洞察力强、心思缜密、富有同理心',
    weakness: '过于敏感、容易内耗、不擅拒绝',
    career: '适合文化研究、科研学术、心理咨询、文学创作。你的细致和洞察力在这些领域能创造真正的价值。"火"或"土"行业最适合你。',
    relationship: '你深情而专一，善于营造温馨浪漫的氛围。但有时过度敏感，容易多想，需要学会信任与放下。与壬水或乙木日主的人容易建立深厚连接。',
    health: '眼睛和神经系统需重点养护。用眼适度，每45分钟远眺休息。保证充足睡眠，避免长期精神紧张。适当食用红色和黑色食物，对视力和神经有益。',
    growth: '你的课题是"释放"。灯烛燃烧自己照亮他人，但你也需要被照亮和温暖。学会接受别人的关怀，不必事事独自承担。',
    advice: '烛火虽微，却能照亮一室。保持你的温暖，但别忘了为自已留一盏灯。'
  },
  '戊': {
    title: '巍峨山岳',
    emoji: '⛰️',
    traits: ['稳重可靠', '踏实务实', '包容大度'],
    personality: '戊土厚重，稳重可靠。你如同高山大地，给人踏实的安全感。你做事一步一个脚印，是值得信赖的存在。但有时过于保守，缺乏灵活性，容易错失良机。',
    strength: '可靠稳重、执行力强、包容大度',
    weakness: '保守固执、缺乏变通、行动迟缓',
    career: '适合金融投资、建筑工程、地产开发、管理咨询等需要稳定性的行业。你的可靠是最大的职业优势。"土"或"火"行业最有发展前景。',
    relationship: '你忠诚专一，是值得托付终身的伴侣。你不善言辞但用行动表达关爱。与癸水或丙火日主的人关系最为和谐融洽。',
    health: '肠胃和脾脏系统需重点关注。饮食规律节制，避免生冷油腻和暴饮暴食。长夏季节（农历六月）需特别注意消化系统保养。',
    growth: '你的课题是"变通"。山虽稳固，但水能穿石。学会接受变化，在稳定中保持开放心态，你会发现新的可能性。',
    advice: '山不辞土方能成其高。保持你的厚重，但让风在峡谷中自由穿行。'
  },
  '己': {
    title: '肥沃田园',
    emoji: '🌾',
    traits: ['善良包容', '低调务实', '乐于奉献'],
    personality: '己土肥沃，滋养万物。你心地善良，包容力极强，如田园大地般默默滋养周围的人。你低调谦虚，是团队中不可或缺的奉献者。但有时过度付出，忽略了自己的需求。',
    strength: '包容心强、耐心细致、乐于助人',
    weakness: '自我牺牲过度、不够自信、容易被动',
    career: '适合教育、医疗护理、人力资源、公益事业。你的同理心和包容心在这些领域能发挥最大价值。"土"或"火"行业最适合你的发展。',
    relationship: '你温柔包容，善于照顾他人，是典型的付出型伴侣。但要注意不要过度牺牲自我，健康的感情需要双向奔赴。与甲木或庚金日主的人缘分深厚。',
    health: '脾脏和肌肉系统需关注。适量运动增强体质，避免久坐不动。甜食适量有益脾脏，但不可过量。注意保暖，避免腹部受凉。',
    growth: '你的课题是"自我价值"。滋养他人的同时，别忘了滋养自己。你的付出值得被看见和珍视，学会为自己发声。',
    advice: '大地滋养万物，但也需要休耕轮作。保持你的善良，但别忘了给自己留一份养分。'
  },
  '庚': {
    title: '百炼精钢',
    emoji: '⚔️',
    traits: ['果断刚毅', '执行力强', '敢于革新'],
    personality: '庚金锋利，果断刚毅。你如同百炼精钢，决策力强，执行力出色。面对困难从不退缩，是天生的改革者和先锋。但有时过于锋芒毕露，容易伤人伤己。',
    strength: '决断力出色、执行力一流、勇于突破',
    weakness: '过于直接、缺乏耐心、不擅妥协',
    career: '适合法律、金融投资、技术研发、军警安保等行业。你的决断力和执行力在这些领域能大放异彩。"金"或"水"行业最有利。',
    relationship: '你直接坦诚，不喜欢拐弯抹角。在感情中你需要学习更柔和、更有温度的表达方式。与丁火或己土日主的人互补性最强。',
    health: '呼吸系统和皮肤需重点关注。空气质量差时佩戴口罩防护，保持皮肤清洁滋润。秋季注意润肺防燥。白色食物（梨、白萝卜、银耳）有益肺部健康。',
    growth: '你的课题是"包容"。宝剑虽利，但真正的强者懂得何时拔剑、何时入鞘。学会在刚强中加入温度，在原则中融入灵活。',
    advice: '百炼钢化为绕指柔。保持你的锋利，但也为温柔留一席之地。'
  },
  '辛': {
    title: '精美珠宝',
    emoji: '💎',
    traits: ['精致优雅', '追求完美', '审美出众'],
    personality: '辛金精致，细腻优雅。你如同珠宝般珍贵独特，对品质和完美有执着的追求。你审美出众，注重细节，对生活品质有很高的要求。但有时过于挑剔，容易给自己和他人带来压力。',
    strength: '审美品位高、细致认真、追求卓越',
    weakness: '过于挑剔、完美主义、容易焦虑',
    career: '适合珠宝设计、艺术创意、精密仪器、财务审计。你的精细和审美在这些领域无人能及。"金"或"土"行业最适合你的发展。',
    relationship: '你品味高雅，对伴侣有较高的要求。你的爱情观浪漫而审慎，不轻易动心但一旦认定便全心投入。与丙火或戊土日主的人容易产生化学反应。',
    health: '呼吸道和牙齿需重点养护。注意环境湿度，避免干燥环境对呼吸道的刺激。定期口腔检查。白色食物（百合、银耳）和充足饮水有益。',
    growth: '你的课题是"接纳不完美"。世间没有绝对完美的珍宝，你的价值不在于无瑕，而在于独一无二的真实。',
    advice: '钻石的璀璨来自它的每一个切面，而非完美无瑕。保持你的精致，但也欣赏不完美的独特之美。'
  },
  '壬': {
    title: '浩瀚江河',
    emoji: '🌊',
    traits: ['智慧深邃', '胸怀宽广', '善于谋划'],
    personality: '壬水浩瀚，智慧深邃。你如江河大海，胸怀宽广，思维敏捷，善于从全局高度谋划布局。你的智慧和格局让你能看到别人看不到的机会。但有时过于奔放，缺乏持久性和专注力。',
    strength: '格局宏大、思维敏捷、善于创新',
    weakness: '缺乏恒心、容易分心、不够细致',
    career: '适合国际贸易、IT互联网、航运物流、战略咨询。你的全局观和应变能力是巨大优势。"水"或"金"行业最适合。',
    relationship: '你浪漫多情，善于创造惊喜和新鲜感。但需要学会专注与持守，将浪花般的激情沉淀为长流之水。与己土或乙木日主的人能建立稳定关系。',
    health: '肾脏和泌尿系统需关注。注意腰腹保暖，避免过度疲劳和长期熬夜。节制房事，适当补充黑色食物（黑豆、黑芝麻、黑枸杞）。',
    growth: '你的课题是"专注"。江河滔滔不绝，但只有汇聚成主流才能奔向大海。学会在一个方向上深耕细作。',
    advice: '水能载舟亦能覆舟。保持你的奔放与智慧，但给梦想一个确定的航向。'
  },
  '癸': {
    title: '晨间雨露',
    emoji: '💧',
    traits: ['含蓄内敛', '洞察入微', '坚韧恒久'],
    personality: '癸水润物无声，含蓄内敛。你如清晨的雨露，看似柔弱却蕴含着强大的生命力。你心思缜密，洞察力极强，有"于无声处听惊雷"的深层智慧。',
    strength: '洞察力敏锐、思维深遂、韧性极强',
    weakness: '不善表达、过分内敛、容易孤独',
    career: '适合数据分析、研究开发、心理咨询、战略规划。你的深度思考能力在这些领域能创造巨大价值。"水"或"木"行业最有利。',
    relationship: '你含蓄深情，不善言辞但用心经营每一段关系。你的爱如细雨润物无声，需要懂得品味和珍惜的人。与戊土或甲木日主的人心意相通。',
    health: '骨骼和内分泌系统需注意。适量补充钙质和维生素D，保持规律作息。黑色和紫色食物（紫菜、茄子、黑芝麻）有益。',
    growth: '你的课题是"表达"。雨露虽美，但阳光一照就会蒸发。学会将内心的丰富情感表达出来，让世界看到你独特的光芒。',
    advice: '滴水穿石，非一日之功。保持你的沉静与深邃，也偶尔激起涟漪让世界看见。'
  }
};

const { WUXING_ATTRS, WUXING_ELEMENTS } = require('./wuxing');

// ==================== 五行生克 ====================

const SHENG_CYCLE = { '金': '水', '水': '木', '木': '火', '火': '土', '土': '金' };
const KE_CYCLE = { '金': '木', '木': '土', '土': '水', '水': '火', '火': '金' };

const WUXING_INTERPRETATIONS = {
  '过旺': {
    '金': '金气过盛，过于刚硬，容易在人际中显得尖锐。建议多接触火元素（红色、南方），以火炼金，让锋芒有所收敛。',
    '木': '木气过旺，容易固执己见、不服输。建议多接触金元素（白色、西方），以金伐木，增加决断力和条理性。',
    '水': '水势泛滥，思绪过多容易内耗。建议多接触土元素（黄色、中央），以土制水，增加稳定和落地能力。',
    '火': '火势过烈，容易急躁冲动、消耗过度。建议多接触水元素（黑色、北方），以水制火，让热情更有持续性。',
    '土': '土气过重，容易保守固执、行动迟缓。建议多接触木元素（绿色、东方），以木疏土，增加灵活性和行动力。'
  },
  '偏弱': {
    '金': '金气不足，决策时容易犹豫。建议多穿戴白色、金色衣物，朝西方发展有利，多接触金属物件增强气场。',
    '木': '木气偏弱，行动力不足。建议多接触绿色植物，朝东方发展有利，春季多进行户外活动补充木能量。',
    '水': '水气不足，灵感容易枯竭。建议多穿戴黑色、蓝色，朝北方发展有利，靠近水源（江河湖海）补充能量。',
    '火': '火气偏弱，缺乏热情和动力。建议多穿戴红色、紫色，朝南方发展有利，多晒太阳和接触温暖的环境。',
    '土': '土气不足，缺乏稳定感。建议多穿戴黄色、棕色，多在本地发展，接触大自然补充土能量。'
  },
  '平衡': {
    '金': '金气适中，刚柔并济。继续保持现状，注意季节交替时的平衡调节。秋季可适当增强。',
    '木': '木气调和，生机勃勃。继续保持规律作息，春季适当增强运动，保持阴阳平衡。',
    '水': '水气平顺，智慧通达。继续保持灵活性，冬季注意保暖，避免过度消耗肾气。',
    '火': '火气得中，热情适度。继续保持积极心态，夏季注意防暑，避免过度透支体力。',
    '土': '土气中和，稳重得体。继续保持规律生活，长夏季节注意饮食调节，养护脾胃。'
  }
};

function analyzeWuxingBalance(wuxingMap) {
  const total = Object.values(wuxingMap).reduce((a, b) => a + b, 0) || 1;
  const entries = Object.entries(wuxingMap).sort((a, b) => b[1] - a[1]);
  const maxVal = entries[0][1];
  const minVal = entries[entries.length - 1][1];
  const avg = total / 5;
  const dominant = entries.filter(e => e[1] >= maxVal && e[1] > avg).map(e => e[0]);
  const weak = entries.filter(e => e[1] === minVal && e[1] < avg).map(e => e[0]);
  const missing = entries.filter(e => e[1] === 0).map(e => e[0]);

  const recommendedElement = weak.length > 0
    ? SHENG_CYCLE[weak[0]]
    : (missing.length > 0 ? missing[0] : null);

  let status = '平衡';
  let description = '';
  let advice = '';

  if (maxVal - minVal >= 3) {
    const strongEl = dominant[0];
    const weakEl = weak[0] || entries[entries.length - 1][0];
    status = strongEl + '偏旺';
    description = `你的命局中【${strongEl}】元素最为旺盛，【${entries[entries.length - 1][0]}】元素偏弱。`;
    advice = `建议增强${SHENG_CYCLE[weakEl] || recommendedElement}元素来平衡气场。`;

    if (missing.length > 0) {
      description += `值得注意的是，你的命局中完全没有【${missing.join('】、【')}】元素。`;
      advice += `可在生活中适当补充${missing.map(m => WUXING_ATTRS[m].emoji + m).join('、')}元素。`;
    }
  } else {
    description = '你的五行分布相对均衡，气场和谐，这是难得的福分。';
    advice = '继续保持当前的生活节奏，注意季节交替时的调节即可。';
  }

  return {
    items: entries.map(([el, count]) => ({ element: el, count, percent: Math.round(count / total * 100), ...WUXING_ATTRS[el] })),
    dominant: dominant[0] || '无',
    weak: weak[0] || '无',
    missing,
    status,
    description,
    advice,
    recommended: {
      element: recommendedElement,
      color: recommendedElement ? WUXING_ATTRS[recommendedElement]?.color : null,
      direction: recommendedElement ? WUXING_ATTRS[recommendedElement]?.direction : null,
      interpretation: status === '平衡'
        ? WUXING_INTERPRETATIONS['平衡'][entries[0][0]]
        : (maxVal - minVal >= 3
          ? WUXING_INTERPRETATIONS['过旺'][dominant[0]] + ' ' + WUXING_INTERPRETATIONS['偏弱'][entries[entries.length - 1][0]]
          : WUXING_INTERPRETATIONS['平衡'][entries[0][0]])
    }
  };
}

// ==================== 事业 & 财运 ====================

const CAREER_READINGS = {
  '甲': '你天生具有开创精神和领导才能，适合从事管理、教育、文化创意等领域。创业或担任团队负责人能让你充分发挥天赋。你的财运来自稳健的投资和长期的积累，不宜投机取巧。中年后事业运势上升明显。',
  '乙': '你的灵活性和沟通能力是职场利器，适合咨询、公关、设计、写作等需要智慧的工作。你的财运来自人脉和信息的整合，善于发现别人忽略的机会。建议建立稳定的专业口碑，财运会随之而来。',
  '丙': '你的热情和感染力适合销售、演艺、传媒、教育培训等行业。你是天生的表现者，越是在公众面前越能发挥潜力。财运波动较大，宜建立稳定的理财习惯，避免冲动消费。',
  '丁': '你的细致和洞察力适合科研、文化、心理咨询、手工艺等领域。你的财富靠专业深度积累，越是深耕一个领域，价值越高。建议将兴趣与职业结合，这样才能持久。',
  '戊': '你的稳重和可靠是职场金字招牌，适合金融、地产、建筑、管理等需要信任感的行业。你的财运稳定且持续增长，适合长期投资和价值投资。不宜频繁跳槽或转换赛道。',
  '己': '你的耐心和包容心适合教育、医疗、公益、人力资源等领域。你是团队中不可或缺的稳定力量。财运平顺，宜通过副业或兴趣变现增加收入来源。',
  '庚': '你的决断力和执行力适合法律、金融、技术、军警等行业。你是天生的改革者，在需要突破和创新的岗位上最为耀眼。财运旺盛但大进大出，需建立科学的资产配置。',
  '辛': '你的精细和审美适合珠宝、设计、精密仪器、财务等方面。你的价值在于品质和精准，越是要求精细的工作越能发挥你的特长。财运来自专业技能和口碑积累。',
  '壬': '你的大局观和应变能力适合贸易、互联网、航运、战略咨询等需要宏观视野的行业。你的财运来自信息的敏锐把握和跨界整合能力。适合多元化投资，但切忌贪多。',
  '癸': '你的深度思考能力适合研究、数据分析、战略规划、心理咨询等领域。你的价值在于别人看不到的深度。财运稳健，适合通过知识付费、咨询服务等变现。'
};

// ==================== 健康提示 ====================

const HEALTH_READINGS = {
  '甲': '肝胆系统和筋骨需重点养护。春季是调养的关键时期，建议多吃绿色蔬菜、枸杞、菠菜等。保持情绪舒畅，避免长期压抑愤怒。适度进行拉伸运动和户外活动。',
  '乙': '脾胃消化系统需重点关注。思虑过重容易影响消化功能，建议规律饮食，少食多餐。多吃黄色食物（小米、南瓜）健脾养胃。避免暴饮暴食和过度节食。',
  '丙': '心血管和血液循环系统需注意。避免过度劳累、暴饮暴食和长期熬夜。夏季防暑降温，多补充水分。适量运动如慢跑、游泳有益心脏健康。',
  '丁': '眼睛和神经系统需重点养护。用眼适度，每45分钟远眺休息。保证充足睡眠，避免长期精神紧张。适当食用红色和黑色食物，对视力和神经有益。',
  '戊': '肠胃和脾脏系统需特别注意。饮食规律节制，避免生冷油腻和暴饮暴食。长夏季节（7-8月）需特别关注消化系统。适量运动促进肠胃蠕动。',
  '己': '脾脏和肌肉系统需关注。适量进行力量训练增强体质，避免久坐不动。甜食适量有益但不可过量。注意保暖，避免腹部受凉。',
  '庚': '呼吸系统和皮肤需重点保护。空气质量差时佩戴口罩防护，保持皮肤清洁滋润。秋季注意润肺防燥。白色食物（梨、白萝卜、银耳）有益肺部健康。',
  '辛': '呼吸道和牙齿需重点养护。注意环境湿度，避免干燥环境对呼吸道的刺激。定期口腔检查。白色食物（百合、银耳）和充足饮水有益。',
  '壬': '肾脏和泌尿系统需关注。注意腰腹保暖，避免过度疲劳和长期熬夜。节制房事，适当补充黑色食物（黑豆、黑芝麻、黑枸杞）。',
  '癸': '骨骼和内分泌系统需注意。适量补充钙质和维生素D，多晒太阳。保持规律作息避免内分泌失调。黑色和紫色食物（紫菜、茄子、黑芝麻）有益。'
};

// ==================== 五行饮食建议（按元素） ====================

const DIET_GUIDES = {
  '金': {
    foods: '白色食物为主：梨、白萝卜、银耳、百合、莲藕、山药、白果、杏仁。秋季是养肺黄金期，多吃润肺生津食物。',
    avoid: '辛辣过度、油炸烧烤类食物，避免过量饮酒伤肺。',
    habits: '三餐定时定量，细嚼慢咽。饭后散步15分钟助消化。早餐宜温，晚餐宜少。'
  },
  '木': {
    foods: '绿色食物为主：菠菜、芹菜、西兰花、绿豆、猕猴桃、青苹果。春季是养肝黄金期，多吃芽菜和绿叶蔬菜。',
    avoid: '油腻厚味、腌制食品、过度饮酒。避免暴饮暴食增加肝脏负担。',
    habits: '早餐不可省，午餐七分饱，晚餐清淡。两餐之间可加少量坚果补充能量。'
  },
  '水': {
    foods: '黑色食物为主：黑豆、黑芝麻、黑枸杞、黑米、海带、紫菜、桑葚。冬季是养肾黄金期，适合温补。',
    avoid: '过咸食物、生冷寒凉食物，避免过度饮用冰饮伤害肾阳。',
    habits: '睡前2小时不进食，晨起一杯温水。多喝温热的汤羹类食物，少食干硬。'
  },
  '火': {
    foods: '红色食物为主：红枣、枸杞、红豆、番茄、山楂、草莓。夏季是养心黄金期，注意清热解暑。',
    avoid: '过烫食物、辛辣刺激、高盐高脂。避免过量咖啡因和浓茶。',
    habits: '饮食清淡为主，多补充水分。夏季可适当增加苦味食物（苦瓜、莲子）清心火。'
  },
  '土': {
    foods: '黄色食物为主：小米、南瓜、玉米、黄豆、红薯、土豆、胡萝卜。长夏季节（7-8月）是养脾黄金期。',
    avoid: '生冷食物、冰镇饮料、过于甜腻的糕点。避免边吃边工作，影响消化。',
    habits: '规律三餐，不暴饮暴食。每餐七分饱，饭后休息30分钟。温热食物对脾胃最友好。'
  }
};

// ==================== 五行运动建议（按元素） ====================

const EXERCISE_GUIDES = {
  '金': {
    type: '有氧呼吸类运动为主。推荐慢跑、健走、骑行、游泳、太极拳。运动时注意呼吸节奏，深吸慢呼养护肺经。',
    frequency: '每周3-5次，每次30-45分钟。清晨或傍晚运动最佳，避开正午高温。',
    avoid: '避免过度剧烈导致大汗淋漓伤肺气。雾霾天和空气质量差时减少户外运动。',
    tips: '运动后做深呼吸练习5分钟，对肺经养护事半功倍。'
  },
  '木': {
    type: '拉伸舒展类运动为主。推荐瑜伽、普拉提、八段锦、太极、舞蹈。侧重四肢和躯干的伸展，疏通肝经。',
    frequency: '每周4-5次，每次30-60分钟。清晨日出时运动最佳，顺应木气生发。',
    avoid: '避免长时间不运动导致的筋骨僵硬。运动前充分热身，防止拉伤。',
    tips: '运动后做10分钟拉伸放松，帮助肝气顺畅流通。'
  },
  '水': {
    type: '柔和平缓类运动为主。推荐游泳、瑜伽、太极、八段锦、散步。水中运动最为适宜，水能补益肾气。',
    frequency: '每周3-4次，每次30-50分钟。傍晚或晚上运动为宜，不宜过早。',
    avoid: '避免过度剧烈运动和长时间高强度训练，易耗伤肾精。运动后注意保暖，尤其腰腹。',
    tips: '每天睡前做5分钟踮脚运动，对肾经有很好的养护效果。'
  },
  '火': {
    type: '节奏明快类运动为主。推荐跑步、游泳、羽毛球、舞蹈、健身操。适度出汗有助于心火宣泄，保持心情愉悦。',
    frequency: '每周3-5次，每次30-45分钟。运动强度以微汗为宜，不宜大汗淋漓。',
    avoid: '避免在高温烈日下剧烈运动。运动后不要立即大量饮冰水，小口慢饮温水。',
    tips: '运动后做5分钟静坐冥想，帮助心火归位，平复心绪。'
  },
  '土': {
    type: '力量耐力类运动为主。推荐力量训练、爬山、徒步、骑行、瑜伽。适度力量练习增强脾胃运化功能，促进新陈代谢。',
    frequency: '每周3-4次，每次40-60分钟。上午9-11点（脾经当令）运动效果最佳。',
    avoid: '避免久坐不动影响消化功能。饭后1小时内不宜剧烈运动，可散步助消化。',
    tips: '运动前后做腹部按摩3分钟，顺时针揉腹，促进胃肠蠕动。'
  }
};

// ==================== 月运指引 ====================

const SEASON_THEMES = {
  spring: function(dayStem) {
    const woodStems = ['甲', '乙'];
    const fireStems = ['丙', '丁'];
    const earthStems = ['戊', '己'];
    const isWood = woodStems.includes(dayStem);
    const isFire = fireStems.includes(dayStem);
    const isEarth = earthStems.includes(dayStem);
    if (isWood) return { luck: '★★★★★', title: '春风得意', detail: '春季木旺，正值你当令之时。本月运势强劲，事业上有突破性进展，很多前期铺垫的事情会看到成果。贵人运旺盛，宜主动出击，大胆推进计划。感情上也有不错的发展机遇。', focus: '大胆推进、抓住机遇、注意不要过于自负' };
    if (isFire) return { luck: '★★★★☆', title: '生机勃发', detail: '春季木旺生火，你的能量在本季得到强力支持。创意和灵感源源不断，适合开启新项目、学习新技能。人际关系活跃，但注意不要过于高调招来是非。', focus: '学习充电、开启新项目、保持低调' };
    if (isEarth) return { luck: '★★★☆☆', title: '稳中求进', detail: '春季木旺克土，本季你需要付出更多努力。工作中可能遇到一些阻力，但这些都是成长的阶梯。建议保持耐心，踏实做好手头的事，不宜冒进。', focus: '稳扎稳打、提高效率、注意健康' };
    return { luck: '★★★★☆', title: '万物更新', detail: '春季生机盎然，你的整体运势呈上升趋势。适合做新规划、拓展人脉。工作中可能会遇到新的合作机会，建议积极把握。财务上宜守不宜攻。', focus: '开拓人脉、规划未来、谨慎理财' };
  },
  summer: function(dayStem) {
    const fireStems = ['丙', '丁'];
    const earthStems = ['戊', '己'];
    const metalStems = ['庚', '辛'];
    const isFire = fireStems.includes(dayStem);
    const isEarth = earthStems.includes(dayStem);
    const isMetal = metalStems.includes(dayStem);
    if (isFire) return { luck: '★★★★★', title: '如日中天', detail: '夏季火旺，是你大放异彩的时刻。事业运势达到年度高峰，才华被众人看见，有望获得晋升或重要机会。感情运火热，单身者有机会遇到心动人选。', focus: '展现才华、把握晋升、注意防暑' };
    if (isEarth) return { luck: '★★★★☆', title: '厚积薄发', detail: '夏季火旺生土，本季你的运势稳步上升。之前积累的努力开始看到回报，特别是在财务和事业发展方面。适合推进重要项目和投资决策。', focus: '收割成果、推进项目、注意休息' };
    if (isMetal) return { luck: '★★★☆☆', title: '火炼真金', detail: '夏季火旺克金，本季你可能感到压力和挑战较多。但这些挑战是让你成长的熔炉。保持冷静，专注提升自己，秋季运势将有极大反转。', focus: '提升能力、保持耐心、注意健康' };
    return { luck: '★★★☆☆', title: '从容应对', detail: '夏季炎热，运势平中有升。工作上需要比别人付出更多努力才能看到成果。建议合理规划时间和精力，避免在高温天气过度消耗。多补充水分。', focus: '合理规划、珍惜精力、避免冲动' };
  },
  autumn: function(dayStem) {
    const metalStems = ['庚', '辛'];
    const waterStems = ['壬', '癸'];
    const woodStems = ['甲', '乙'];
    const isMetal = metalStems.includes(dayStem);
    const isWater = waterStems.includes(dayStem);
    const isWood = woodStems.includes(dayStem);
    if (isMetal) return { luck: '★★★★★', title: '秋收万颗', detail: '秋季金旺，你正处于全年运势最好的季节。事业上收获丰硕，之前的努力到了结果的时候。财运极佳，适合做财务规划和投资决策。感情上也容易有圆满发展。', focus: '收获成果、财务规划、享受当下' };
    if (isWater) return { luck: '★★★★☆', title: '金水相生', detail: '秋季金旺生水，本季你灵感迸发，创造力达到高峰。适合从事创作、研究、策划等脑力工作。人际关系和谐，容易遇到志同道合的朋友和合作伙伴。', focus: '发挥创造力、拓展合作、注意养生' };
    if (isWood) return { luck: '★★★☆☆', title: '静待春来', detail: '秋季金旺克木，本季你需要低调蓄力。工作上可能感到阻力，这是自然规律。建议把精力放在学习和内省上，为来年春天做好准备。', focus: '学习储备、低调蓄力、调整心态' };
    return { luck: '★★★★☆', title: '天高气爽', detail: '秋高气爽，你的整体运势稳中有升。工作中的进展虽不算突飞猛进，但每一步都走得很扎实。适合整理过去半年的得失，为年底做规划。', focus: '总结经验、规划未来、维护关系' };
  },
  winter: function(dayStem) {
    const waterStems = ['壬', '癸'];
    const woodStems = ['甲', '乙'];
    const fireStems = ['丙', '丁'];
    const isWater = waterStems.includes(dayStem);
    const isWood = woodStems.includes(dayStem);
    const isFire = fireStems.includes(dayStem);
    if (isWater) return { luck: '★★★★★', title: '如鱼得水', detail: '冬季水旺，是你的主场季节。事业上如鱼得水，特别是在沟通、谈判、外交等领域表现突出。直觉敏锐，适合做重要决策。财运亨通，宜把握机会。', focus: '发挥优势、把握机遇、注意保暖' };
    if (isWood) return { luck: '★★★★☆', title: '蓄势待发', detail: '冬季水旺生木，本季你虽然外表平静，但内在能量在不断积蓄。适合做规划、学习和内省。感情上适合深度沟通，修复或加深关系。', focus: '深度思考、学习充电、内省成长' };
    if (isFire) return { luck: '★★☆☆☆', title: '韬光养晦', detail: '冬季水旺克火，本季你会感到明显的压力和消耗。工作中可能会遇到挑战，但这些都是暂时的。建议减少不必要的社交，把能量留给自己。', focus: '保存能量、减少消耗、等待时机' };
    return { luck: '★★★☆☆', title: '冬藏待春', detail: '冬季水旺，万物蛰伏。你的运势相对平淡，但平淡中蕴藏着机会。适合做年终总结和新一年的规划。不宜做大的变动，稳守待机方为上策。', focus: '总结规划、稳守待机、保养身体' };
  }
};

const MONTHLY_TEMPLATES = {
  '正月': { season: 'spring', name: '寅月', desc: '新春伊始，万象更新' },
  '二月': { season: 'spring', name: '卯月', desc: '仲春时节，草木萌发' },
  '三月': { season: 'spring', name: '辰月', desc: '暮春之际，土气渐旺' },
  '四月': { season: 'summer', name: '巳月', desc: '孟夏之初，火气渐升' },
  '五月': { season: 'summer', name: '午月', desc: '仲夏炎炎，火势最旺' },
  '六月': { season: 'summer', name: '未月', desc: '季夏之末，土气主事' },
  '七月': { season: 'autumn', name: '申月', desc: '孟秋始凉，金气初现' },
  '八月': { season: 'autumn', name: '酉月', desc: '仲秋月圆，金气最盛' },
  '九月': { season: 'autumn', name: '戌月', desc: '暮秋霜降，土金交替' },
  '十月': { season: 'winter', name: '亥月', desc: '孟冬水起，寒气初临' },
  '冬月': { season: 'winter', name: '子月', desc: '仲冬严寒，水势最旺' },
  '腊月': { season: 'winter', name: '丑月', desc: '季冬岁末，土水交接' }
};

function getMonthlyFortune(dayStem, lunarMonth) {
  const monthNames = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  const monthName = monthNames[(lunarMonth - 1) % 12] || '正月';
  const monthInfo = MONTHLY_TEMPLATES[monthName];
  if (!monthInfo) return { luck: '★★★☆☆', title: '平顺', detail: '本月运势平稳，宜静不宜动。', focus: '平心静气' };
  const seasonFn = SEASON_THEMES[monthInfo.season];
  if (!seasonFn) return { luck: '★★★☆☆', title: '平顺', detail: '本月运势平稳，宜静不宜动。', focus: '平心静气' };
  const fortune = seasonFn(dayStem);
  return {
    ...fortune,
    monthName,
    monthDesc: monthInfo.desc,
    branch: monthInfo.name
  };
}

// ==================== 幸运指南 ====================

const LUCKY_GUIDE = {
  '金': {
    colors: ['白', '金', '银'],
    numbers: [4, 9],
    directions: ['西', '西北'],
    days: ['庚日', '辛日'],
    gem: ['钻石', '白玉', '金银'],
    advice: '你的幸运色是白色和金色，幸运方向是西方。在家或办公室的西方放置金属饰品有助于提升财运。庚日和辛日是你的幸运日，重要事宜安排在这两天为宜。'
  },
  '木': {
    colors: ['绿', '青', '翠'],
    numbers: [3, 8],
    directions: ['东', '东南'],
    days: ['甲日', '乙日'],
    gem: ['翡翠', '绿松石', '橄榄石'],
    advice: '绿色是你的幸运色，东方是你的幸运方向。在办公桌东侧摆放绿色植物能增强事业运。甲日和乙日是行动的最佳时机。多去公园、山林等自然环境中散步有助于恢复能量。'
  },
  '水': {
    colors: ['黑', '蓝', '灰'],
    numbers: [1, 6],
    directions: ['北'],
    days: ['壬日', '癸日'],
    gem: ['黑曜石', '蓝宝石', '海蓝宝'],
    advice: '黑色和蓝色是你的幸运色，北方是你的幸运方向。在家中北方放置水景或鱼缸有助于提升财运。壬日和癸日适合思考和做重要决策。靠近江河湖海的地方会让你感到特别舒适。'
  },
  '火': {
    colors: ['红', '紫', '橙'],
    numbers: [2, 7],
    directions: ['南'],
    days: ['丙日', '丁日'],
    gem: ['红玛瑙', '紫水晶', '石榴石'],
    advice: '红色和紫色是你的幸运色，南方是你的幸运方向。在南方位置放置台灯或暖色灯光有助于提升能量和气场。丙日和丁日是你大展拳脚的好日子。多晒太阳补充能量。'
  },
  '土': {
    colors: ['黄', '棕', '米'],
    numbers: [5, 10],
    directions: ['中', '西南', '东北'],
    days: ['戊日', '己日'],
    gem: ['黄水晶', '琥珀', '玛瑙'],
    advice: '黄色和棕色是你的幸运色，本地或中央方位对你有利。在家中中央位置放置陶瓷器皿有助于稳定气场。戊日和己日适合做长期规划和投资决策。接触大自然和土地能让你感到踏实。'
  }
};

// ==================== 星座性格融合 ====================

const CONSTELLATION_OVERLAY = {
  '摩羯座': { trait: '稳重务实', match: '与土元素日主(戊己)特别契合', opposing: '与火元素日主(丙丁)需要磨合' },
  '水瓶座': { trait: '独立创新', match: '与水元素日主(壬癸)思维共鸣', opposing: '与土元素日主(戊己)节奏不同' },
  '双鱼座': { trait: '敏感浪漫', match: '与水木元素日主(甲乙壬癸)相得益彰', opposing: '与金元素日主(庚辛)需要理解' },
  '白羊座': { trait: '热情勇敢', match: '与火木元素日主(甲乙丙丁)一拍即合', opposing: '与土金元素日主(戊己庚辛)需磨合' },
  '金牛座': { trait: '踏实稳重', match: '与土金元素日主(戊己庚辛)很合拍', opposing: '与火元素日主(丙丁)节奏不同' },
  '双子座': { trait: '机智灵活', match: '与水风元素日主(壬癸甲乙)互动愉快', opposing: '与土元素日主(戊己)需要耐心' },
  '狮子座': { trait: '自信大方', match: '与火木元素日主(甲乙丙丁)互相欣赏', opposing: '与水元素日主(壬癸)需要被理解' },
  '处女座': { trait: '细致完美', match: '与土金元素日主(戊己庚辛)志同道合', opposing: '与火元素日主(丙丁)标准不同' },
  '天秤座': { trait: '优雅公正', match: '与金水元素日主(庚辛壬癸)气质相投', opposing: '与土元素日主(戊己)需要加速' },
  '天蝎座': { trait: '深沉敏锐', match: '与水火元素日主(壬癸丙丁)深度吸引', opposing: '与风元素日主需要彼此信任' },
  '射手座': { trait: '乐观自由', match: '与火木元素日主(甲乙丙丁)一起冒险', opposing: '与土元素日主(戊己)节奏慢半拍' },
  '巨蟹座': { trait: '细腻顾家', match: '与水元素日主(壬癸)情感共鸣', opposing: '与火元素日主(丙丁)需要被理解' }
};

// ==================== 综合报告生成 ====================

function generateFullReading(profile, baziResult, constellationResult) {
  const dayStem = baziResult.dayMaster.stem;
  const dayReading = DAY_MASTER_READINGS[dayStem];
  const wuxingAnalysis = analyzeWuxingBalance(baziResult.wuxing);
  const now = new Date();
  const lunarMonth = now.getMonth() + 1;
  const monthlyFortune = getMonthlyFortune(dayStem, lunarMonth);

  const recommendedEl = wuxingAnalysis.recommended.element || baziResult.dayMaster.wuxing;
  const lucky = LUCKY_GUIDE[recommendedEl] || LUCKY_GUIDE[baziResult.dayMaster.wuxing];

  let constellationOverlay = null;
  if (constellationResult && constellationResult.sun) {
    constellationOverlay = CONSTELLATION_OVERLAY[constellationResult.sun];
  }

  const wuxingScore = Math.min(100, Math.round(
    wuxingAnalysis.items.reduce((sum, item) => {
      const diff = Math.abs(item.percent - 20);
      return sum + Math.max(0, 100 - diff * 3);
    }, 0) / 5
  ));

  return {
    dayMaster: {
      stem: dayStem,
      wuxing: baziResult.dayMaster.wuxing,
      reading: dayReading || null
    },
    wuxing: wuxingAnalysis,
    monthly: monthlyFortune,
    lucky: {
      ...lucky,
      recommendedElement: recommendedEl
    },
    constellation: constellationOverlay,
    summary: {
      score: wuxingScore,
      tags: dayReading ? dayReading.traits : []
    }
  };
}

function getPersonalityReading(baziResult) {
  const dayStem = baziResult.dayMaster.stem;
  return DAY_MASTER_READINGS[dayStem] || null;
}

function getCareerReading(dayStem) {
  return CAREER_READINGS[dayStem] || '根据你的八字组合，建议选择与自身五行相合的行业方向。';
}

function getHealthReading(dayStem) {
  return HEALTH_READINGS[dayStem] || '保持良好的作息习惯，定期体检，关注身体发出的信号。';
}

function getDietGuide(element) {
  return DIET_GUIDES[element] || DIET_GUIDES['土'];
}

function getExerciseGuide(element) {
  return EXERCISE_GUIDES[element] || EXERCISE_GUIDES['土'];
}

module.exports = {
  generateFullReading,
  getPersonalityReading,
  getCareerReading,
  getHealthReading,
  getDietGuide,
  getExerciseGuide,
  getMonthlyFortune,
  analyzeWuxingBalance,
  DAY_MASTER_READINGS,
  WUXING_ATTRS,
  WUXING_ELEMENTS
};
