/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 課堂練習 B 參考程式：批次建立會議到日曆
 * 需要同一個專案中有 00-sample-data.gs（writeSheet03、nextMonday）。
 *
 * 使用方式：
 *   1. 執行 createSampleMeetings 建立「會議」工作表
 *   2. 執行 createMeetings，會議會出現在你的預設日曆
 *   3. 練習完執行 deleteCreatedMeetings 清除
 */

// 測試模式：true 時不邀請任何人。確定要發出邀請時才改成 false
const MEETING_TEST_MODE = true;

// 建立「會議」工作表：下週一、三、五各一場（已存在會清空重建）
// 重建前請先執行 deleteCreatedMeetings，否則活動 ID 會消失，無法用程式刪除
function createSampleMeetings() {
  const day = addDays => {
    const date = nextMonday();
    date.setDate(date.getDate() + addDays);
    return date;
  };
  writeSheet03('會議', [
    ['會議名稱', '日期', '開始時間', '結束時間', '地點', '與會者Email', '說明', '活動ID'],
    ['【測試】部門例會', day(0), '10:00', '11:00', '會議室 A', 'a@example.com', '每週進度', ''],
    ['【測試】專案會議', day(2), '14:00', '15:30', '會議室 B', 'a@example.com, b@example.com', '討論時程', ''],
    ['【測試】月會', day(4), '09:30', '10:30', '線上', 'c@example.com', '本月回顧', ''],
  ]);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('會議');
  sheet.getRange('B2:B4').setNumberFormat('yyyy-mm-dd');
  sheet.getRange('C2:D4').setNumberFormat('hh:mm');
  console.log('已建立「會議」，共 3 場');
}

// 把還沒有活動 ID 的會議建立到日曆
function createMeetings() {
  const sheet = getMeetingSheet();
  const range = sheet.getDataRange();
  const values = range.getValues();
  const texts = range.getDisplayValues(); // 畫面上看到的文字，例如 14:00
  const calendar = CalendarApp.getDefaultCalendar();

  let count = 0;
  for (let i = 1; i < values.length; i++) {
    const [title, date, , , location, guests, description, eventId] = values[i];
    if (title === '' || eventId !== '') continue; // 空白列或已建立過：跳過

    // 日期和時間分開填，這裡把它們合在一起
    const start = joinDateTime(date, texts[i][2]);
    const end = joinDateTime(date, texts[i][3]);
    if (!start || !end || end <= start) {
      console.log(`第 ${i + 1} 列的日期或時間有誤，已跳過`);
      continue;
    }

    const options = { location: location, description: description };
    if (!MEETING_TEST_MODE && guests !== '') {
      options.guests = guests;
      options.sendInvites = true;
    }
    const event = calendar.createEvent(title, start, end, options);

    // 記錄活動 ID：下次不會重複建立，之後也能找到它來刪除
    sheet.getRange(i + 1, 8).setValue(event.getId());
    count += 1;
  }
  console.log(`已建立 ${count} 場會議`);
}

// 依活動 ID 刪除建立過的會議，並清空 ID
function deleteCreatedMeetings() {
  const sheet = getMeetingSheet();
  const values = sheet.getDataRange().getValues();
  const calendar = CalendarApp.getDefaultCalendar();

  let count = 0;
  for (let i = 1; i < values.length; i++) {
    const eventId = values[i][7];
    if (eventId === '') continue;
    try {
      const event = calendar.getEventById(eventId);
      if (event) {
        event.deleteEvent();
        count += 1;
      }
    } catch (err) {
      // 可能已在日曆手動刪除。保留活動 ID，確認日曆後再自己清空儲存格
      console.log(`第 ${i + 1} 列無法刪除：${err.message}`);
      continue;
    }
    sheet.getRange(i + 1, 8).clearContent();
  }
  console.log(`已刪除 ${count} 場會議`);
}

function getMeetingSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('會議');
  if (!sheet) throw new Error('找不到「會議」，請先執行 createSampleMeetings');
  return sheet;
}

// 輸入日期和「14:00」這樣的文字，輸出合併後的時間；格式不對就輸出 null
function joinDateTime(date, timeText) {
  const match = String(timeText).match(/^(\d{1,2}):(\d{2})/);
  if (!(date instanceof Date) || !match) return null;
  const result = new Date(date);
  result.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return result;
}
