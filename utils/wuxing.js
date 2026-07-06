/**
 * 五行常量中心化定义
 * 单点维护，多处引用。与 styles/tokens.wxss 中的五行色值保持同步。
 */

// 基础色值（与 tokens.wxss light 模式同步）
const WUXING_HEX = {
  '火': '#e74c3c',
  '木': '#27ae60',
  '水': '#2980b9',
  '土': '#d4a017',
  '金': '#f39c12'
};

const WUXING_ELEMENTS = ['金', '木', '水', '火', '土'];

const WUXING_ORDER = ['火', '木', '水', '土', '金'];

const WUXING_EMOJI = {
  '火': '☀️',
  '木': '🌿',
  '水': '💧',
  '土': '⛰️',
  '金': '✨'
};

const WUXING_ATTRS = {
  '金': { color: WUXING_HEX['金'], emoji: WUXING_EMOJI['金'], season: '秋', direction: '西', taste: '辛' },
  '木': { color: WUXING_HEX['木'], emoji: WUXING_EMOJI['木'], season: '春', direction: '东', taste: '酸' },
  '水': { color: WUXING_HEX['水'], emoji: WUXING_EMOJI['水'], season: '冬', direction: '北', taste: '咸' },
  '火': { color: WUXING_HEX['火'], emoji: WUXING_EMOJI['火'], season: '夏', direction: '南', taste: '苦' },
  '土': { color: WUXING_HEX['土'], emoji: WUXING_EMOJI['土'], season: '长夏', direction: '中', taste: '甜' }
};

// JS 可引用的 UI 色值（与 tokens.wxss light 模式同步）
// wx.showModal 等原生 API 无法使用 CSS 变量，通过此常量桥接
const UI_COLORS = {
  RED: '#c0392b',
  ACCENT: '#c9a96e',
  ACCENT_DEEP: '#a0783c',
  TEXT: '#3d3226',
  TEXT_MUTED: '#b5a892',
  TEXT_SECONDARY: '#8b7e6a',
  CARD_BG: '#fffdf7',
  BG: '#f5f0e8',
  BORDER: '#e5dccf'
};

module.exports = {
  WUXING_HEX,
  WUXING_ELEMENTS,
  WUXING_ORDER,
  WUXING_EMOJI,
  WUXING_ATTRS,
  UI_COLORS
};
