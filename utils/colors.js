const COLOR_NAME_HEX = {
  '白': '#f5f5f5', '金': '#d4a017', '银': '#c0c0c0',
  '绿': '#27ae60', '青': '#3498db', '翠': '#2ecc71',
  '黑': '#2c3e50', '蓝': '#2980b9', '灰': '#95a5a6',
  '红': '#e74c3c', '紫': '#8e44ad', '橙': '#e67e22',
  '黄': '#f1c40f', '棕': '#8e6b4a', '米': '#f5deb3'
};

function toHex(name) {
  return COLOR_NAME_HEX[name] || '#999';
}

module.exports = { COLOR_NAME_HEX, toHex };