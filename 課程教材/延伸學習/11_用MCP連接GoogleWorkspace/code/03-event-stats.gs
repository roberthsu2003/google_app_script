/**
 * 單元 11 ｜ 課後練習 C5 參考程式：把 C3 的活動統計寫成程式
 * 需要 02-draft-reminders.gs 的 readSheet11 與 dateKey11。
 *
 * 會在「單元11 MCP 練習」試算表建立「活動統計_程式」工作表，
 * 方便和 AI 代理人寫入的「活動統計」並排比較。
 */
function buildEventStats11() {
  const active = readSheet11('報名').filter(r => r['狀態'] === '已報名');
  const rows = readSheet11('活動').map(e => {
    const count = active.filter(r => r['活動編號'] === e['編號']).length;
    const quota = Number(e['名額']);
    const rate = quota > 0 ? Math.round(count / quota * 1000) / 10 : 0;
    return [e['名稱'], dateKey11(e['日期']), quota, count, rate];
  });
  const data = [['活動名稱', '日期', '名額', '已報名', '報名率（%）']].concat(rows);

  const id = PropertiesService.getScriptProperties()
    .getProperty('PRACTICE_SPREADSHEET_ID');
  const ss = SpreadsheetApp.openById(id);
  const sheet = ss.getSheetByName('活動統計_程式') || ss.insertSheet('活動統計_程式');
  sheet.clear();
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  rows.forEach(r => console.log(`${r[0]}：${r[3]}／${r[2]}，${r[4]}%`));
}
