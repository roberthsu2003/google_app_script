/**
 * 「LINE 訂便當」 ｜ 課堂練習 B 參考程式：LINE 查分機
 * 放在 lunch/gas/gs，需要本單元的 01-line.gs。
 *
 * 使用方式：createSampleContacts08 → testExtension08（只印出、不送出）
 * 要在 LINE 使用時，在 04-bot-commands.gs 的 handleTextMessage() 最前面加入一行：
 *     if (handleExtension08(text, event.replyToken)) return;
 */

const EXTENSION_MAX = 5; // 一次最多回覆幾筆

// 建立「通訊錄」與 8 筆虛構資料（已存在會清空重建）
function createSampleContacts08() {
  const rows = [
    ['姓名', '部門', '職稱', '分機'],
    ['測試甲', '業務部', '經理', 101],
    ['測試乙', '業務部', '專員', 102],
    ['測試丙', '業務部', '專員', 103],
    ['測試丁', '業務部', '專員', 104],
    ['測試戊', '業務部', '助理', 105],
    ['測試己', '業務部', '助理', 106],
    ['測試庚', '行政部', '經理', 201],
    ['測試辛', '行政部', '專員', 202],
  ];
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName('通訊錄');
  if (sheet) sheet.clear(); else sheet = ss.insertSheet('通訊錄');
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  showLineResult('已建立「通訊錄」，共 8 筆');
}

/**
 * 處理「分機 關鍵字」。
 * @returns {boolean} true 表示已經回覆；false 表示不是這個指令，交給原本的流程
 */
function handleExtension08(text, replyToken) {
  if (!/^分機(\s|$)/.test(text)) return false;
  const keyword = text.replace(/^分機\s*/, '');
  if (!keyword) {
    lineReply(replyToken, textMessage('請在「分機」後面加上姓名或部門，例如：分機 測試甲'));
    return true;
  }

  const sheet = getCourseSpreadsheet().getSheetByName('通訊錄');
  if (!sheet) throw new Error('找不到「通訊錄」，請先執行 createSampleContacts08');
  const found = sheet.getDataRange().getValues().slice(1)
    .filter(([name, dept]) => name !== '' && (String(name).includes(keyword) || String(dept).includes(keyword)));

  if (found.length === 0) {
    lineReply(replyToken, textMessage('找不到，請確認名字是否正確'));
    return true;
  }
  const lines = found.slice(0, EXTENSION_MAX)
    .map(([name, dept, title, ext]) => `${name}（${dept}／${title}）分機 ${ext}`);
  if (found.length > EXTENSION_MAX) {
    lines.push(`共 ${found.length} 筆，只顯示前 ${EXTENSION_MAX} 筆，請輸入更完整的名字`);
  }
  lineReply(replyToken, textMessage(lines.join('\n')));
  return true;
}

// 模擬測試：1 筆、多筆、超過 5 筆、查無、沒有關鍵字
function testExtension08() {
  ['分機 測試甲', '分機 行政部', '分機 業務部', '分機 不存在', '分機'].forEach(text => {
    console.log('傳送：' + text);
    handleExtension08(text, 'TEST');
  });
}
