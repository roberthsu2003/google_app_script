/**
 * 「觸發器與表單」 ｜ 課堂練習 B 參考程式：每週一自動寄出待辦提醒
 * 需要同一個專案中有 01-helpers.gs 與 06-setup-triggers.gs。
 *
 * 使用方式：先執行 createSampleTodos 與 weeklyTodoReminder 測試，
 * 信件內容正確後，再執行 setupTodoTrigger 安裝每週排程。
 */

// 測試模式：true 時全部寄給自己。確定要寄給負責人時才改成 false
const TODO_TEST_MODE = true;

// 建立「待辦」工作表與 8 筆範例（已存在會清空重建）
function createSampleTodos() {
  const day = days => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return date;
  };
  const rows = [
    ['項目', '負責人', '負責人Email', '截止日', '狀態'],
    ['更新報價單', '測試甲', 'a@example.com', day(-3), '未開始'],
    ['準備會議資料', '測試甲', 'a@example.com', day(0), '進行中'],
    ['規劃教育訓練', '測試甲', 'a@example.com', day(7), '未開始'],
    ['回覆客戶問題', '測試乙', 'b@example.com', day(-1), '進行中'],
    ['整理合約', '測試乙', 'b@example.com', day(-2), '完成'],
    ['訂購文具', '測試乙', 'b@example.com', day(0), '完成'],
    ['盤點設備', '測試丙', 'c@example.com', day(8), '未開始'],
    ['撰寫季報', '測試丙', 'c@example.com', day(14), '未開始'],
  ];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('待辦');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('待辦');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange('D2:D9').setNumberFormat('yyyy-mm-dd');
  showResult('已建立「待辦」，共 8 筆');
}

// 找出逾期或本週到期的項目，每位負責人寄一封
function weeklyTodoReminder() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('待辦');
  if (!sheet) throw new Error('找不到「待辦」，請先執行 createSampleTodos');

  // 1. 算出今天零點與下週一零點。截止日早於下週一，就是本週到期或已逾期
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + ((8 - today.getDay()) % 7 || 7));

  // 2. 篩選後依信箱分組：{ 'a@example.com': { name, items: [...] } }
  const groups = {};
  sheet.getDataRange().getValues().slice(1).forEach(row => {
    const [title, name, email, due, status] = row;
    if (status === '完成' || !(due instanceof Date) || due >= nextWeek) return;
    if (!groups[email]) groups[email] = { name: name, items: [] };
    groups[email].items.push({ title: title, due: due, overdue: due < today });
  });

  // 3. 每位負責人寄一封。沒有待辦的人不在 groups 中，所以不會收到信
  const me = Session.getEffectiveUser().getEmail();
  Object.keys(groups).forEach(email => {
    const { name, items } = groups[email];
    const list = items.map(item => {
      const text = `${item.title}（${formatDate(item.due, 'yyyy-MM-dd')}）`;
      return item.overdue
        ? `<li style="color:#d93025;">${text} 已逾期</li>`
        : `<li>${text}</li>`;
    }).join('');
    MailApp.sendEmail({
      to: TODO_TEST_MODE ? me : email,
      subject: `${TODO_TEST_MODE ? '【測試】' : ''}${name} 的本週待辦：${items.length} 項`,
      htmlBody: `<p>${name} 您好，以下項目需要處理：</p><ul>${list}</ul>`,
    });
    console.log(`${name}：${items.length} 項`);
  });
  console.log(`共寄出 ${Object.keys(groups).length} 封`);
}

// 安裝每週一早上 8 點的觸發器（先移除舊的，重複執行也只有一個）
function setupTodoTrigger() {
  removeTriggersFor(['weeklyTodoReminder']);
  ScriptApp.newTrigger('weeklyTodoReminder')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(8)
    .create();
  listTriggers();
}
