/**
 * 「觸發器與表單」 ｜ 練習題 C 參考答案
 * 需要同一專案中有 code/ 的所有檔案。
 */

// C1：在「待辦事項」A 欄輸入新事項時，B 欄自動填入「未開始」
//     把 03-simple-triggers.gs 的 onEdit 改成下面這樣（整個專案只能有一個 onEdit）：
function onEdit_C1(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== '待辦事項' || e.range.getRow() === 1) return;
  const col = e.range.getColumn();

  // ★ 新增：A 欄輸入事項，且 B 欄還是空的 → 填入「未開始」
  if (col === 1 && e.value && e.range.offset(0, 1).getValue() === '') {
    e.range.offset(0, 1).setValue('未開始');
    e.range.offset(0, 2).setValue(new Date());
    return;
  }

  // 原本的功能：B 欄狀態改變 → 寫入更新時間、完成變綠色
  if (col === 2) {
    e.range.offset(0, 1).setValue(new Date());
    sheet.getRange(e.range.getRow(), 1, 1, 3).setBackground(e.value === '完成' ? '#d9ead3' : null);
  }
}

// C2：每週一早上 9 點寄送「過去 7 天」的報名週報
function weeklyReport() {
  const sheet = getRegSheet();
  const cols = getColumnMap(sheet);
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const rows = sheet.getDataRange().getValues().slice(1).filter(r => r[0] instanceof Date && r[0] >= since);

  const bySession = {};
  rows.forEach(r => {
    const s = r[cols['場次'] - 1];
    bySession[s] = (bySession[s] || 0) + 1;
  });
  const lines = Object.keys(bySession).map(s => `<li>${s}：${bySession[s]} 人</li>`).join('');

  MailApp.sendEmail({
    to: getOrganizerEmail(),
    subject: `【報名週報】過去 7 天新增 ${rows.length} 筆`,
    htmlBody: `<h3>過去 7 天新增 ${rows.length} 筆</h3><ul>${lines}</ul>`,
  });
}

function setupWeeklyTrigger() {
  removeTriggersFor(['weeklyReport']);
  ScriptApp.newTrigger('weeklyReport').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(9).create();
}

// C3（挑戰）：取消報名，並自動把同場次第一位候補改為正取
function cancelRegistration() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('取消報名', '請輸入報名編號（例如 A0002）', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const message = cancelById(res.getResponseText().trim());
  ui.alert(message);
}

// 把取消邏輯獨立成函式，方便測試（不需要對話框）
function cancelById(regId) {
  const sheet = getRegSheet();
  const cols = getColumnMap(sheet);
  const values = sheet.getDataRange().getValues();
  const get = (r, name) => r[cols[name] - 1];

  const index = values.findIndex(r => get(r, '報名編號') === regId);
  if (index === -1) return '找不到報名編號 ' + regId;
  const target = values[index];
  if (get(target, '狀態') === '已取消') return regId + ' 已經取消過了';

  const wasAccepted = get(target, '狀態') === '正取';
  sheet.getRange(index + 1, cols['狀態']).setValue('已取消');

  // 原本是正取，才需要遞補
  if (wasAccepted) {
    const session = get(target, '場次');
    const nextIndex = values.findIndex((r, i) => i > 0 && get(r, '場次') === session && get(r, '狀態') === '候補');
    if (nextIndex !== -1) {
      const next = values[nextIndex];
      sheet.getRange(nextIndex + 1, cols['狀態']).setValue('正取');
      sheet.getRange(nextIndex + 1, cols['通知時間']).setValue(new Date());
      const record = {};
      values[0].forEach((name, i) => record[name] = next[i]);
      sendMail(record['Email'], '【遞補通知】{{姓名}} 您好，您已遞補為正取',
        '<p>{{姓名}} 您好，「{{場次}}」有名額釋出，您已由候補遞補為<b>正取</b>。報名編號：{{報名編號}}</p>', record);
      updateSessionChoices(sheet);
      return `${regId} 已取消，${get(next, '報名編號')} ${get(next, '姓名')} 遞補為正取`;
    }
  }
  updateSessionChoices(sheet);
  return regId + ' 已取消';
}

// C4：活動前一天寄提醒信給所有正取者
function sendEventReminders() {
  const sheet = getRegSheet();
  const cols = getColumnMap(sheet);
  const rows = sheet.getDataRange().getValues().slice(1).filter(r => r[cols['狀態'] - 1] === '正取');
  rows.forEach(r => {
    const record = {};
    Object.keys(cols).forEach(name => record[name] = r[cols[name] - 1]);
    sendMail(record['Email'], '【明天見】{{姓名}} 您好，活動提醒',
      '<p>{{姓名}} 您好，提醒您明天參加「{{場次}}」，報名編號 {{報名編號}}。</p>', record);
  });
  console.log(`已寄出 ${rows.length} 封提醒信`);
}

// 在指定的時間執行一次（例如活動前一天早上 9 點）
function setupReminderTrigger() {
  removeTriggersFor(['sendEventReminders']);
  // 指定時間必須在未來。這裡設定為「明天早上 9 點」，實際使用時改成活動前一天
  const when = new Date();
  when.setDate(when.getDate() + 1);
  when.setHours(9, 0, 0, 0);
  ScriptApp.newTrigger('sendEventReminders').timeBased()
    .at(when)
    .create();
}

// C5：用程式在表單新增「飲食需求」題目
function addMealQuestion() {
  const form = FormApp.openById(PropertiesService.getScriptProperties().getProperty('FORM_ID'));
  form.addMultipleChoiceItem()
    .setTitle('飲食需求')
    .setChoiceValues(['葷食', '素食', '不用餐'])
    .setRequired(true);
  console.log('已新增「飲食需求」題目，試算表會自動新增對應的欄位');
}

// C5：統計飲食需求（只算正取）
function countMeals() {
  const sheet = getRegSheet();
  const cols = getColumnMap(sheet);
  if (!cols['飲食需求']) return console.log('還沒有「飲食需求」欄位');
  const counts = {};
  sheet.getDataRange().getValues().slice(1)
    .filter(r => r[cols['狀態'] - 1] === '正取')
    .forEach(r => {
      const meal = r[cols['飲食需求'] - 1] || '未填';
      counts[meal] = (counts[meal] || 0) + 1;
    });
  console.log(counts);
  return counts;
}
