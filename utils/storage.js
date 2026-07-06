/**
 * 本地存储管理模块
 * 所有数据仅存于 wx.Storage
 */

const STORAGE_KEYS = {
  PROFILES: 'lingxi_profiles',
  CURRENT_ID: 'lingxi_current_id',
  DAILY_FORTUNE: 'lingxi_daily_fortune',
  MATCH_HISTORY: 'lingxi_match_history'
};

const MAX_PROFILES = 10; // 档案数量上限

/**
 * 生成唯一 ID
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * 获取所有档案
 */
function getProfiles() {
  return wx.getStorageSync(STORAGE_KEYS.PROFILES) || [];
}

/**
 * 保存所有档案
 */
function saveProfiles(profiles) {
  wx.setStorageSync(STORAGE_KEYS.PROFILES, profiles);
}

/**
 * 获取当前档案 ID
 */
function getCurrentProfileId() {
  return wx.getStorageSync(STORAGE_KEYS.CURRENT_ID) || null;
}

/**
 * 设置当前档案
 */
function setCurrentProfileId(id) {
  wx.setStorageSync(STORAGE_KEYS.CURRENT_ID, id);
}

/**
 * 添加档案
 */
function addProfile(profile) {
  const profiles = getProfiles();
  if (profiles.length >= MAX_PROFILES) {
    return { error: 'LIMIT_EXCEEDED', message: `最多保存 ${MAX_PROFILES} 份档案` };
  }
  const id = generateId();
  const now = Date.now();
  const newProfile = {
    id,
    name: profile.name || '未命名',
    gender: profile.gender || 'male',
    birthType: profile.birthType || 'solar',
    birthYear: profile.birthYear,
    birthMonth: profile.birthMonth,
    birthDay: profile.birthDay,
    birthHour: profile.birthHour,
    birthMinute: profile.birthMinute,
    location: profile.location || { province: '北京', city: '北京', district: '东城区' },
    createdAt: now,
    updatedAt: now
  };
  profiles.push(newProfile);
  saveProfiles(profiles);
  return newProfile;
}

/**
 * 更新档案
 */
function updateProfile(id, updates) {
  const profiles = getProfiles();
  const idx = profiles.findIndex(p => p.id === id);
  if (idx < 0) return null;
  profiles[idx] = { ...profiles[idx], ...updates, updatedAt: Date.now() };
  saveProfiles(profiles);
  return profiles[idx];
}

/**
 * 删除档案
 */
function deleteProfile(id) {
  let profiles = getProfiles();
  profiles = profiles.filter(p => p.id !== id);
  saveProfiles(profiles);
  const currentId = getCurrentProfileId();
  if (currentId === id) {
    setCurrentProfileId(profiles.length > 0 ? profiles[0].id : null);
  }
}

/**
 * 获取当前档案
 */
function getCurrentProfile() {
  const profiles = getProfiles();
  const currentId = getCurrentProfileId();
  return profiles.find(p => p.id === currentId) || profiles[0] || null;
}

/**
 * 保存合盘历史（完整结果数据）
 * @param {object} matchData - 完整匹配结果 { id?, profile1Name, profile2Name, score, level, date, summary, dimensions, constellation, profile1, profile2 }
 */
function saveMatchHistory(matchData) {
  const history = wx.getStorageSync(STORAGE_KEYS.MATCH_HISTORY) || [];
  matchData.id = matchData.id || generateId();
  matchData.createdAt = matchData.createdAt || Date.now();
  history.unshift(matchData);
  if (history.length > 20) history.length = 20; // 最多保留20条
  wx.setStorageSync(STORAGE_KEYS.MATCH_HISTORY, history);
  return matchData;
}

/**
 * 获取数据使用说明
 */
function getPrivacyInfo() {
  return {
    title: '隐私与数据说明',
    content: '所有档案数据仅保存在您的设备本地（wx.Storage），不会上传至任何服务器。删除小程序后数据将无法恢复。我们不会以任何形式收集或使用您的个人信息。'
  };
}

module.exports = {
  STORAGE_KEYS,
  getProfiles,
  saveProfiles,
  getCurrentProfileId,
  setCurrentProfileId,
  addProfile,
  updateProfile,
  deleteProfile,
  getCurrentProfile,
  saveMatchHistory,
  getPrivacyInfo
};