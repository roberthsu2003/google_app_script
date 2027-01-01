/**
 * 「LINE 訂便當」 ｜ 課堂練習 C 參考程式：每天早上推播今日行程
 * 放在 lunch/gas/gs，需要本單元的 01-line.gs。
 *
 * 使用方式：createSampleTodo08 → previewBriefing08（不推播）
 *           → morningBriefing08（會真的推播）→ setupMorningTrigger08
 */

// 建立「待辦」與 4 筆虛構資料，日期依今天推算（已存在會清空重建）
function createSampleTodo08() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const rows = [
    ['事項', '截止日', '狀態'],
    ['交出差報告', today, ''],
    ['回覆測試客戶的報價', today, '進行中'],
    ['訂便當', today, '完成'],
    ['準備週會簡報', tomorrow, ''],
  ];
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName('待辦');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('待辦');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  showLineResult('已建立「待辦」，共 4 筆');
}

// 組成某一天的訊息。週六、週日回傳空字串
function buildBriefing08(date) {
  if (date.getDay() === 0 || date.getDay() === 6) return '';
  const zone = Session.getScriptTimeZone();
  const dayText = d => Utilities.formatDate(d, zone, 'yyyy-MM-dd');

  const events = CalendarApp.getDefaultCalendar().getEventsForDay(date).map(e => {
    const time = e.isAllDayEvent() ? '全天' : Utilities.formatDate(e.getStartTime(), zone, 'HH:mm');
    const place = e.getLocation() ? `（${e.getLocation()}）` : '';
    return `・${time} ${e.getTitle()}${place}`;
  });

  const sheet = getCourseSpreadsheet().getSheetByName('待辦');
  const todos = (sheet ? sheet.getDataRange().getValues().slice(1) : [])
    .filter(([, due, status]) => due instanceof Date && dayText(due) === dayText(date) && status !== '完成')
    .map(([title]) => '・' + title);

  if (events.length === 0 && todos.length === 0) return '今天沒有排定的行程 🎉';
  return [
    `早安！${dayText(date)} 的行程`,
    '', '📅 會議', ...(events.length ? events : ['・沒有會議']),
    '', '✅ 今天到期', ...(todos.length ? todos : ['・沒有待辦']),
  ].join('\n');
}

// 預覽今天與接下來的週六，只印出、不推播
function previewBriefing08() {
  const today = new Date();
  const saturday = new Date(today);
  saturday.setDate(today.getDate() + (6 - today.getDay()));
  console.log('今天：\n' + (buildBriefing08(today) || '（週末，不推播）'));
  console.log('週六：\n' + (buildBriefing08(saturday) || '（週末，不推播）'));
}

// 推播給自己（由觸發器每天執行）
function morningBriefing08() {
  const text = buildBriefing08(new Date());
  if (!text) return console.log('週末不推播');
  const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
  if (!admin) throw new Error('請先設定指令碼屬性 ADMIN_USER_ID');
  linePush(admin, textMessage(text));
  console.log('已推播今日行程');
}

// 先移除舊的再安裝，避免每天收到兩次
function setupMorningTrigger08() {
  removeMorningTrigger08();
  ScriptApp.newTrigger('morningBriefing08').timeBased().everyDays(1).atHour(8).create();
  console.log('已安裝：每天早上 8 點到 9 點之間執行');
}

function removeMorningTrigger08() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'morningBriefing08')
    .forEach(t => ScriptApp.deleteTrigger(t));
}
