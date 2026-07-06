# 星纪运程

一款融合传统命理与星座文化的轻娱乐微信小程序，纯前端架构，所有数据存储在用户本地。

<div align="center">
  <img src="https://img.shields.io/badge/微信小程序-v3.3.4-blue" alt="WeChat Mini Program">
  <img src="https://img.shields.io/badge/架构-纯前端-green" alt="Pure Frontend">
  <img src="https://img.shields.io/badge/数据-本地存储-yellow" alt="Local Storage">
</div>

## 功能概览

| 模块 | 说明 |
|------|------|
| 🔮 **八字排盘** | 四柱八字、十神、五行旺衰、纳音、地支藏干 |
| ✨ **星座解读** | 太阳/月亮/上升星座、12宫位简表 |
| 📊 **合盘配对** | 六大维度分析、加权评分、星座配对指数 |
| 📅 **每日运势** | 6维度运势分析、每日宜忌建议 |
| 🏮 **黄历查询** | 每日宜忌、冲煞、建除十二星 |
| 📖 **百科** | 八字与星座相关知识科普 |
| 👤 **档案管理** | 多份本地档案，支持切换与删除 |
| 🖼️ **分享海报** | Canvas 2D 古风命盘/合盘/运势海报 |

## 项目结构

```
├── app.js                    # 应用入口，每日运势初始化
├── app.json                  # 页面路由 + tabBar 配置
├── app.wxss                  # 全局样式
├── components/               # 可复用组件
│   ├── bazi-card/            # 八字四柱展示卡片
│   ├── star-card/            # 星座图表卡片
│   ├── wuxing-chart/         # 五行分布图
│   ├── radar-chart/          # 行星雷达图
│   ├── share-poster/         # 海报 Canvas 生成
│   ├── skeleton/             # 加载骨架屏
│   └── error-state/          # 错误兜底
├── pages/                    # 页面
│   ├── index/                # 首页（今日黄历 + 工具入口）
│   ├── input/                # 出生信息录入
│   ├── result/               # 排盘结果展示
│   ├── match/                # 合盘配对分析
│   ├── match-detail/         # 合盘详情
│   ├── almanac/              # 黄历查询
│   ├── daily-fortune/        # 每日运势
│   ├── reading/              # 深度解读
│   ├── profile/              # 档案管理
│   └── encyclopedia/         # 百科知识
├── utils/                    # 核心算法与工具
│   ├── bazi.js               # 四柱八字计算引擎
│   ├── lunar.js              # 公农历转换（1900-2100）
│   ├── constellation.js      # 星座查询与配对
│   ├── planets.js            # 行星位置与雷达数据
│   ├── almanac.js            # 建除十二星 + 宜忌
│   ├── match-analysis.js     # 合盘六维度分析引擎
│   ├── wuxing.js             # 五行工具函数
│   ├── storage.js            # 本地存储 CRUD
│   ├── poster-themes.js      # 海报主题系统
│   └── daily-fortune.js      # 每日运势生成
├── styles/                   # 设计令牌与排版
│   ├── tokens.wxss           # 色彩/间距/字体令牌
│   └── typography.wxss       # 排版样式
└── custom-tab-bar/           # 自定义 tabBar
```

## 技术栈

- **框架**: 微信小程序原生开发
- **语言**: JavaScript + WXML + WXSS
- **计算**: 手搓八字/星座/行星算法（无第三方依赖）
- **存储**: `wx.Storage` / `localStorage`（纯本地）
- **海报**: Canvas 2D API + 主题系统
- **日历**: 1900-2100 年公农历数据表

## 快速开始

### 环境要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 项目 AppID: `wx40df88080d4af062`

### 步骤

1. 下载本项目源码
2. 使用微信开发者工具打开项目目录
3. 点击「编译」即可运行

## 架构特点

- **纯前端**: 无云函数、无后台服务、无数据库，所有计算在客户端完成
- **隐私安全**: 所有数据仅存储在用户本地，不上传任何个人信息
- **合规设计**: 底部常驻免责声明，避免"算命""改运""占卜"等敏感词
- **无依赖**: 零 npm 依赖，纯原生开发

## 合盘六大维度

合盘配对从以下维度进行深度分析：

| 维度 | 权重 | 内容 |
|------|------|------|
| 日主与天性 | 15% | 天干五合、阴阳协调、纳音相生 |
| 五行与十神 | 25% | 五行互补、十神互配 |
| 四柱宫位 | 25% | 年/月/日/时逐柱分析、婚姻宫解读 |
| 神煞互动 | 15% | 红鸾/天喜/桃花/驿马/华盖等7种神煞 |
| 大运起伏 | 10% | 当前大运干支相生/相冲检测 |
| 健康与气数 | 10% | 五行偏枯检测、刑冲破害检测 |

## 免责声明

本小程序仅供娱乐参考，切勿轻信。命理学说属于传统文化范畴，不构成任何专业建议。请珍视现实生活，理性看待。

---

*版本: V2.0 | 最后更新: 2026年7月*
