/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 範例資料產生器
 * 執行 createSampleData03()，建立兩張工作表：
 *   「通知名單」：5 位測試對象（Email 全部是「你自己」的別名，信件都會寄回你的信箱）
 *   「活動」：3 個下週的活動（日曆範例使用）
 *
 * 關於 Email 別名：Gmail 支援「加號別名」，me+test1@gmail.com 的信會寄到 me@gmail.com。
 * 這樣練習寄信時，不會打擾到任何真實的人。
 */

function createSampleData03() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const myEmail = Session.getEffectiveUser().getEmail();
  const [user, domain] = myEmail.split('@');
  const alias = n => `${user}+test${n}@${domain}`; // 產生別名

  // 截止日：7 天後
  const due = new Date();
  due.setDate(due.getDate() + 7);

  const people = [
    ['姓名', 'Email', '金額', '截止日', '寄送狀態'],
    ['王小明', alias(1), 1200, due, ''],
    ['陳小華', alias(2), 800, due, ''],
    ['林小美', alias(3), 1500, due, ''],
    ['張阿傑', alias(4), 600, due, ''],
    ['李雅婷', alias(5), 950, due, ''],
  ];
  writeSheet03('通知名單', people);
  ss.getSheetByName('通知名單').getRange('D2:D6').setNumberFormat('yyyy-mm-dd');

  // 活動：下週一、三、五
  const events = [['活動名稱', '開始', '結束', '地點', '說明', '事件ID']];
  [['新生說明會', 1, 10], ['社團博覽會', 3, 14], ['期末成果展', 5, 9]].forEach(([title, addDays, hour]) => {
    const start = nextMonday();
    start.setDate(start.getDate() + addDays - 1);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // 2 小時後
    events.push([title, start, end, '活動中心 2F', '「Gmail、日曆與雲端硬碟」測試活動', '']);
  });
  writeSheet03('活動', events);
  ss.getSheetByName('活動').getRange('B2:C4').setNumberFormat('yyyy-mm-dd hh:mm');

  console.log('範例資料建立完成，測試信箱：' + alias(1) + ' 等 5 個別名');
}

// 下週一（00:00）
function nextMonday() {
  const d = new Date();
  const day = d.getDay(); // 0=週日, 1=週一 ... 6=週六
  d.setDate(d.getDate() + ((8 - day) % 7 || 7));
  d.setHours(0, 0, 0, 0);
  return d;
}

// 建立（或清空）工作表並寫入資料
function writeSheet03(name, data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (sheet) sheet.clear(); else sheet = ss.insertSheet(name);
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.getRange(1, 1, 1, data[0].length).setFontWeight('bold').setBackground('#cfe2f3');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, data[0].length);
}
