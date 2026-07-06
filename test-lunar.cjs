// 验证农历转换正确性（使用 utils/lunar.js）
const lunar = require('./utils/lunar');

const KNOWN_SPRING_FESTIVALS = [
  [1950, 2, 17], [1960, 1, 28], [1970, 2, 6],  [1980, 2, 16],
  [1990, 1, 27], [2000, 2, 5],  [2010, 2, 14], [2020, 1, 25],
  [2021, 2, 12], [2022, 2, 1],  [2023, 1, 22], [2024, 2, 10],
  [2025, 1, 29], [2026, 2, 17]
];

// ============ 测试 ============
let pass = 0, fail = 0;

console.log('=== 1. solarToLunar 春节验证 ===');
for (const [sy, sm, sd] of KNOWN_SPRING_FESTIVALS) {
  const r = lunar.solarToLunar(sy, sm, sd);
  const ok = r && r.month === 1 && r.day === 1;
  console.log(`  ${sy}-${sm}-${sd} -> ${r ? '农历' + r.year + '/' + r.month + '/' + r.day + (r.isLeap ? '闰' : '') : 'null'} ${ok ? '✓' : '✗ (预期 正月初一)'}`);
  if (ok) pass++; else fail++;
}

console.log('\n=== 2. lunarToSolar 春节反推 ===');
const springYears = [1950, 1980, 2000, 2020, 2025, 2026];
const expectedSolar = {
  1950: [1950, 2, 17], 1980: [1980, 2, 16], 2000: [2000, 2, 5],
  2020: [2020, 1, 25], 2025: [2025, 1, 29], 2026: [2026, 2, 17]
};
for (const ly of springYears) {
  const r = lunar.lunarToSolar(ly, 1, 1, false);
  const exp = expectedSolar[ly];
  const ok = r && r.year === exp[0] && r.month === exp[1] && r.day === exp[2];
  console.log(`  农历${ly}/1/1 -> ${r ? r.year + '/' + r.month + '/' + r.day : 'null'} ${ok ? '✓' : '✗ (预期 ' + exp.join('/') + ')'}`);
  if (ok) pass++; else fail++;
}

console.log('\n=== 3. 双向一致性 ===');
const testDates = [
  [1950, 6, 1], [1960, 12, 25], [1970, 5, 15], [1980, 8, 1],
  [1990, 3, 10], [2000, 7, 20], [2010, 11, 5], [2020, 1, 25],
  [2024, 6, 15], [2025, 12, 31], [2030, 4, 10], [2045, 9, 20]
];
for (const [y, m, d] of testDates) {
  const lunarDate = lunar.solarToLunar(y, m, d);
  if (lunarDate) {
    const back = lunar.lunarToSolar(lunarDate.year, lunarDate.month, lunarDate.day, lunarDate.isLeap || false);
    const ok = back && back.year === y && back.month === m && back.day === d;
    console.log(`  ${y}/${m}/${d} <-> 农${lunarDate.year}/${lunarDate.month}/${lunarDate.day}${lunarDate.isLeap ? '闰' : ''} <-> ${back ? back.year + '/' + back.month + '/' + back.day : 'null'} ${ok ? '✓' : '✗'}`);
    if (ok) pass++; else fail++;
  }
}

console.log(`\n=== 结果: ${pass} pass, ${fail} fail ===`);
if (fail === 0) console.log('全部通过！农历转换算法修复成功。');
