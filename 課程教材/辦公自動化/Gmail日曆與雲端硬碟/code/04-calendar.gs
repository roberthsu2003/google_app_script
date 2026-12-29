/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 範例 4：Google 日曆
 * 需要先執行 createSampleData03() 建立「活動」工作表。
 *
 * 活動會建立在你的「預設日曆」。練習完可以執行 deleteSheetEvents() 一次刪除。
 */

// 4-1：把「活動」工作表的活動建立到日曆（已建立過的不會重複建立）
function createEventsFromSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('活動');
  const values = sheet.getDataRange().getValues();
  const calendar = CalendarApp.getDefaultCalendar();

  let count = 0;
  values.slice(1).forEach((row, i) => {
    const [title, start, end, location, description, eventId] = row; // 解構：一次取出每一欄
    if (eventId !== '') return;          // 已有事件 ID，表示建立過了，跳過
    if (!(start instanceof Date)) return; // 開始時間不是日期，跳過

    const event = calendar.createEvent(title, start, end, {
      location: location,
      description: description,
    });
    // 把事件 ID 寫回 F 欄，之後可以用來修改或刪除這個活動
    sheet.getRange(i + 2, 6).setValue(event.getId());
    count++;
  });
  console.log(`已建立 ${count} 個日曆活動`);
}

// 4-2：列出未來 14 天的活動
function listUpcomingEvents() {
  const now = new Date();
  const later = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const events = CalendarApp.getDefaultCalendar().getEvents(now, later);

  console.log(`未來 14 天共有 ${events.length} 個活動：`);
  events.forEach(e => {
    const time = Utilities.formatDate(e.getStartTime(), Session.getScriptTimeZone(), 'MM/dd HH:mm');
    console.log(`${time}  ${e.getTitle()}  @${e.getLocation()}`);
  });
}

// 4-3：建立全天活動（例如繳費截止日）
function demoAllDayEvent() {
  const due = new Date();
  due.setDate(due.getDate() + 7);
  CalendarApp.getDefaultCalendar().createAllDayEvent('【測試】繳費截止日', due);
  console.log('已建立全天活動');
}

// 4-4：清除 —— 刪除「活動」工作表中建立過的活動
function deleteSheetEvents() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('活動');
  const values = sheet.getDataRange().getValues();
  const calendar = CalendarApp.getDefaultCalendar();

  values.slice(1).forEach((row, i) => {
    const eventId = row[5];
    if (eventId === '') return;
    try {
      const event = calendar.getEventById(eventId);
      if (event) event.deleteEvent();
    } catch (err) {
      // 可能已在日曆手動刪除。保留事件 ID，確認日曆後再自己清空儲存格
      console.log(`第 ${i + 2} 列無法刪除：${err.message}`);
      return;
    }
    sheet.getRange(i + 2, 6).clearContent();
  });
  console.log('刪除完成');
}
