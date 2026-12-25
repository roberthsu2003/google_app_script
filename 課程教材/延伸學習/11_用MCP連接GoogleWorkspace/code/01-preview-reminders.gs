/**
 * 單元 11 ｜ 計算有效報名數（只用假資料）
 * 放在獨立的 unit11 專案。不讀試算表、不建立草稿、不寄信。
 */
function previewReminders11() {
  // 輸入：兩筆假資料
  const rows = [
    { 姓名: '測試甲', 狀態: '已報名' },
    { 姓名: '測試乙', 狀態: '已取消' },
  ];
  // 處理：只留下狀態是「已報名」的人
  const valid = rows.filter(r => r['狀態'] === '已報名');
  // 輸出：印在執行記錄
  console.log(`有效報名數：${valid.length}`);
  return valid.length;
}
