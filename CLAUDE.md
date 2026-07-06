# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**星纪运程** — a WeChat mini-program combining Chinese BaZi (八字) astrology with Western constellation (星座) culture. Pure frontend, all data stored locally on the user's device. No backend, no cloud functions, no database.

## Tech Stack

- **Framework**: WeChat Mini Program (原生开发, not Taro or uni-app)
- **Language**: Plain JavaScript (`.js`), WXML + WXSS for UI
- **BaZi calc**: Hand-rolled algorithms in `utils/bazi.js` (四柱八字, 十神, 纳音, 五行, 地支藏干)
- **Constellation**: Hand-rolled date lookup tables in `utils/constellation.js`
- **Planetary calc**: Simplified Keplerian orbit formulas in `utils/planets.js` (Sun/Venus/Mars/Jupiter/Saturn)
- **Almanac**: 建除十二星 + 宜忌 template in `utils/almanac.js`
- **Poster generation**: Canvas 2D API with theme system in `utils/poster-themes.js`
- **Storage**: `wx.Storage` / `localStorage` only (no server)

## Architecture

```
├── app.js                    # App singleton, global daily fortune init
├── app.json                  # Pages + tabBar (4 tabs: 首页/排盘/合盘/我的)
├── app.wxss                  # Global styles
├── custom-tab-bar/           # Custom tabBar (JSON + JS + WXML + WXSS)
├── pages/
│   ├── index/                # Home: daily card + tool shortcuts
│   ├── input/                # Birth info form (step 1: date/gender, step 2: location)
│   ├── result/               # Bazi chart result (collapsible cards)
│   ├── match/                # Compatibility reading (2 profiles, 6-dimension analysis)
│   ├── almanac/              # Almanac lookup (V2.0)
│   ├── daily-fortune/        # Daily fortune page
│   ├── profile/              # Profile management (CRUD)
│   └── reading/              # Reading detail
├── components/
│   ├── bazi-card/            # 八字四柱 display card
│   ├── star-card/            # Constellation chart card
│   ├── wuxing-chart/         # Five-element distribution chart
│   ├── radar-chart/          # Personality radar chart (planets)
│   ├── share-poster/         # Canvas poster generator
│   ├── skeleton/             # Loading skeleton
│   └── error-state/          # Error fallback
├── utils/
│   ├── bazi.js               # 四柱八字 calculation engine
│   ├── lunar.js              # Solar↔Lunar conversion (1900-2100 data)
│   ├── constellation.js      # Sun sign + match scoring
│   ├── planets.js            # Planetary positions + radar data
│   ├── almanac.js            # 建除十二星 + 宜忌
│   ├── match-analysis.js     # 6-dimension compatibility engine
│   ├── wuxing.js             # Five-element helpers
│   ├── storage.js            # wx.Storage CRUD for profiles
│   ├── poster-themes.js      # 4 poster theme definitions
│   ├── daily-fortune.js      # Daily fortune generator
│   ├── daily-constellation.js # Daily constellation reading
│   ├── reading.js            # Reading content
│   └── colors.js             # Color utilities
└── styles/
    ├── tokens.wxss           # Design tokens
    └── typography.wxss       # Typography styles
```

## Key Constraints

- **纯前端**: No cloud functions, no server, no database — all computation on client
- **Local storage only**: Profile data lives in `wx.Storage`, never uploaded
- **Compliance**: Footer disclaimer on every page; never use words like 算命/改运/抽签/占卜
- **Date range**: Calendar covers 1950-2050 (internal data supports 1900-2100)
- **Input flow**: Step 1 (date/time/gender, required) → Step 2 (birth location, optional, defaults to Beijing)
- **Result display**: Collapsible cards, default view shows 四柱 + 日主 + 星座 + one-line reading

## Development Workflow

- **Dev tools**: Must use WeChat DevTools (微信开发者工具) — no `npm run dev`
- **App ID**: `wx40df88080d4af062` (in `project.config.json`)
- **Library version**: 3.3.4
- **ES6 enabled**: Yes, `nodeModules: false` (no npm dependencies)
- **No test framework**: This is a WeChat mini-program with no built-in test runner
- **Lint/Format**: None configured — code is hand-maintained JavaScript
- **Build**: Done through WeChat DevTools "编译" button (no CLI build command)

## Data Flow

1. User enters birth info on `input/` → saved to `storage.addProfile()` → ID set as current
2. `result/` reads current profile → calls `bazi.calculateBazi()` → renders four pillars + constellation
3. `match/` reads two profiles → runs `match-analysis.generateMatchReport()` (6 dimensions: 日主天性, 五行十神, 四柱宫位, 神煞互动, 大运起伏, 健康气数) → displays results
4. `share-poster/` component draws Canvas 2D image from result data using theme colors

## Code Conventions

- All files use `require()` / `module.exports` (CommonJS, not ES modules)
- No class components — only functional Page/App with `setData()`
- Utility modules export plain functions, no classes
- Constants live at the top of utility files (arrays, maps, lookup tables)
- No external dependencies (no `npm install`, `node_modules` is empty)
