/**
 * 「試算表自動化」 ｜ 課堂練習 C 參考程式：計算工作天數
 * 需要同一個專案中有 00-sample-data.gs（writeSampleSheet）。
 *
 * 使用方式：
 *   1. 執行 createHolidaySheet，建立「假日」和「工期」兩張工作表
 *   2. 在「工期」C2 輸入 =工作天數(A2, B2, '假日'!A2:A20)
 *
 * 假日要當成第三個參數傳進來。如果在函式裡自己讀取「假日」工作表，
 * 之後新增假日時，試算表不會重新計算。
 */

/**
 * 計算兩個日期之間（含頭尾）的工作天數，扣除週末與假日。
 * @param {Date} startDate 開始日期
 * @param {Date} endDate 結束日期
 * @param {Date[][]} holidays 假日範圍，例如 '假日'!A2:A20（可省略）
 * @return 工作天數
 * @customfunction
 */
function 工作天數(startDate, endDate, holidays) {
  if (!startDate || !endDate) return '';
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (start > end) return '日期順序錯誤';

  // 1. 把假日整理成文字清單，空白格略過。只選一格時不是陣列，先包起來
  const cells = Array.isArray(holidays) ? holidays : [[holidays]];
  const holidayKeys = cells
    .map(row => row[0])
    .filter(day => day)
    .map(day => getDayKey(new Date(day)));

  // 2. 從開始日期一天一天往後檢查
  let count = 0;
  const day = new Date(start);
  while (day <= end) {
    const weekday = day.getDay(); // 0 是星期日，6 是星期六
    const isWeekend = weekday === 0 || weekday === 6;
    const isHoliday = holidayKeys.indexOf(getDayKey(day)) !== -1;
    if (!isWeekend && !isHoliday) count += 1;
    day.setDate(day.getDate() + 1); // 換到下一天
  }
  return count;
}

// 日期轉成「年-月-日」文字，方便比較是不是同一天
function getDayKey(date) {
  return date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
}

// 建立「假日」與「工期」兩張練習工作表（已存在會清空重建）
function createHolidaySheet() {
  // 找出下一個星期一，之後的日期都從它推算
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() + (8 - monday.getDay()) % 7);
  if (monday <= new Date()) monday.setDate(monday.getDate() + 7);

  const after = days => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + days);
    return date;
  };

  // 示範假日：第一週星期三、第一週星期六、第二週星期二
  writeSampleSheet('假日', [
    ['日期', '名稱'],
    [after(2), '示範假日甲'],
    [after(5), '示範假日乙（星期六）'],
    [after(8), '示範假日丙'],
  ]);
  // 工期：第一週星期一到第二週星期五
  writeSampleSheet('工期', [
    ['開始日期', '結束日期', '工作天數'],
    [after(0), after(11), ''],
  ]);
  console.log('已建立「假日」與「工期」');
}
