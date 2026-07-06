/**
 * 海报主题系统
 * 定义多种海报风格主题，每种主题包含独立的配色、边框、背景纹理方案
 */

const THEMES = {
  classical: {
    id: 'classical',
    name: '古典',
    icon: '📜',
    desc: '古书卷轴风格，典雅大气',
    colors: {
      bg: '#f7f2e8',
      bgSecondary: '#fdf9f0',
      border: '#d4b885',
      borderInner: '#c4a875',
      text: '#5c3d2e',
      textSecondary: '#8b6f47',
      textMuted: '#b8a080',
      accent: '#a0783c',
      accentDeep: '#7a5a2e',
      accentBg: '#f0e6d0',
      red: '#c44a3a',
      divider: '#d4c09e',
      seal: '#c44a3a',
      tag: {
        good: { bg: '#e8f5e9', text: '#2e7d32', border: '#a5d6a7' },
        warn: { bg: '#fff3e0', text: '#e65100', border: '#ffcc80' },
        neutral: { bg: '#f5f5f5', text: '#757575', border: '#e0e0e0' }
      }
    },
    borderWidth: 2,
    borderInnerOffset: 4,
    cornerSize: 20,
    bgPattern: 'dot',
    cloudStyle: 'wave'
  },

  neoChinese: {
    id: 'neoChinese',
    name: '新中式',
    icon: '🏮',
    desc: '新中式风格，红金配色',
    colors: {
      bg: '#fff8f0',
      bgSecondary: '#fff2e6',
      border: '#c9302c',
      borderInner: '#a82820',
      text: '#3a1a10',
      textSecondary: '#6b3a28',
      textMuted: '#9a7060',
      accent: '#c9302c',
      accentDeep: '#8b1a10',
      accentBg: '#ffe8e0',
      red: '#c9302c',
      divider: '#e0c8b8',
      seal: '#c9302c',
      tag: {
        good: { bg: '#e8f5e9', text: '#2e7d32', border: '#a5d6a7' },
        warn: { bg: '#fff3e0', text: '#e65100', border: '#ffcc80' },
        neutral: { bg: '#faf0e6', text: '#757575', border: '#e8d8c8' }
      }
    },
    borderWidth: 3,
    borderInnerOffset: 6,
    cornerSize: 24,
    bgPattern: 'lattice',
    cloudStyle: 'cloud'
  },

  lightLuxury: {
    id: 'lightLuxury',
    name: '轻奢',
    icon: '✨',
    desc: '轻奢风格，金灰配色',
    colors: {
      bg: '#faf8f5',
      bgSecondary: '#f5f2ee',
      border: '#c0a878',
      borderInner: '#a89060',
      text: '#2a2a2a',
      textSecondary: '#6a6a6a',
      textMuted: '#9a9a9a',
      accent: '#b89860',
      accentDeep: '#8a7040',
      accentBg: '#f0ebe0',
      red: '#c04040',
      divider: '#e8e0d0',
      seal: '#b89860',
      tag: {
        good: { bg: '#e8f5e9', text: '#2e7d32', border: '#a5d6a7' },
        warn: { bg: '#fff3e0', text: '#e65100', border: '#ffcc80' },
        neutral: { bg: '#f5f5f5', text: '#757575', border: '#e0e0e0' }
      }
    },
    borderWidth: 1.5,
    borderInnerOffset: 3,
    cornerSize: 16,
    bgPattern: 'grid',
    cloudStyle: 'minimal'
  },

  minimal: {
    id: 'minimal',
    name: '简约',
    icon: '📋',
    desc: '简约风格，黑白灰配色',
    colors: {
      bg: '#ffffff',
      bgSecondary: '#f8f8f8',
      border: '#333333',
      borderInner: '#666666',
      text: '#1a1a1a',
      textSecondary: '#555555',
      textMuted: '#999999',
      accent: '#333333',
      accentDeep: '#1a1a1a',
      accentBg: '#f0f0f0',
      red: '#d32f2f',
      divider: '#e0e0e0',
      seal: '#d32f2f',
      tag: {
        good: { bg: '#e8f5e9', text: '#2e7d32', border: '#a5d6a7' },
        warn: { bg: '#fff3e0', text: '#e65100', border: '#ffcc80' },
        neutral: { bg: '#f5f5f5', text: '#757575', border: '#e0e0e0' }
      }
    },
    borderWidth: 1,
    borderInnerOffset: 2,
    cornerSize: 0,
    bgPattern: 'none',
    cloudStyle: 'none'
  }
};

/**
 * 获取主题列表（用于 UI 选择器）
 */
function getThemeList() {
  return Object.values(THEMES).map(t => ({
    id: t.id,
    name: t.name,
    icon: t.icon,
    desc: t.desc,
    colors: t.colors
  }));
}

/**
 * 根据 ID 获取主题
 */
function getTheme(id) {
  return THEMES[id] || THEMES.classical;
}

/**
 * 获取默认主题 ID
 */
function getDefaultThemeId() {
  return 'classical';
}

/**
 * 获取所有主题 ID 列表
 */
function getAllThemeIds() {
  return Object.keys(THEMES);
}

module.exports = {
  THEMES,
  getThemeList,
  getTheme,
  getDefaultThemeId,
  getAllThemeIds
};
