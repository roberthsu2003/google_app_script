/**
 * 「LINE 智慧客服」 ｜ 對話紀錄、轉接真人、知識庫改進（「設備報修系統」使用同一個檔案）
 *
 * 「對話紀錄」工作表：時間 | userId | 顯示名稱 | 問題 | 意圖 | AI回答 | 需要真人 | 真人回覆 | 處理狀態
 *
 * 人在迴圈中（Human in the loop）：
 *   收到實際提問 → 推播通知管理員 → 管理員在試算表寫「真人回覆」→ 選單送出給使用者
 */

const LOG_SHEET = '對話紀錄';
const LOG_HEADER = ['時間', 'userId', '顯示名稱', '問題', '意圖', 'AI回答', '需要真人', '真人回覆', '處理狀態'];

/**
 * 寫入一筆對話紀錄，回傳列號。
 */
function logChat(userId, question, result, review = false) {
  const sheet = getLogSheet();
  sheet.appendRow([
    new Date(), userId, getDisplayName(userId), question,
    result.意圖, result.回答, result.需要真人 ? '是' : '', '', review || result.需要真人 ? '待處理' : '',
  ]);
  return sheet.getLastRow();
}

/**
 * 需要真人客服：推播通知管理員。
 * @param {number} row 對話紀錄的列號（可省略）
 */
function requestHuman(userId, question, row) {
  const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
  if (!row) {
    row = logChat(userId, question, { 意圖: '其他', 回答: '（轉接真人）', 需要真人: true });
  }
  if (!admin || userId === 'U_TEST_USER') {
    console.log(`需要真人客服（第 ${row} 列）：${question}` + (admin ? '' : '（尚未設定 ADMIN_USER_ID，不推播）'));
    return;
  }
  try {
    linePush(admin, textMessage(
      `🙋 需要真人客服\n使用者：${getDisplayName(userId) || userId}\n問題：${question}\n\n` +
      `請到試算表「${LOG_SHEET}」第 ${row} 列填寫「真人回覆」，再用選單送出。`
    ));
  } catch (err) {
    console.error('通知管理員失敗：' + err.message);
  }
}

/**
 * 管理員在「對話紀錄」選取一列，把「真人回覆」推播給該使用者。
 */
function sendHumanReply() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSheet();
  if (sheet.getName() !== LOG_SHEET) return ui.alert(`請先到「${LOG_SHEET}」工作表，選取要回覆的那一列。`);

  const rowNo = sheet.getActiveRange().getRow();
  if (rowNo < 2) return ui.alert('請選取資料列（不是標題列）。');
  const row = sheet.getRange(rowNo, 1, 1, LOG_HEADER.length).getValues()[0];
  const userId = row[1], question = row[3], answer = row[7], status = row[8];

  if (!answer) return ui.alert('「真人回覆」欄還是空的，請先填寫。');
  if (status === '已回覆') {
    const again = ui.alert('這一列已經回覆過，確定要再傳一次嗎？', ui.ButtonSet.YES_NO);
    if (again !== ui.Button.YES) return;
  }

  if (userId === 'U_TEST_USER') return ui.alert('這是模擬紀錄，不會送出訊息。');
  try {
    linePush(userId, textMessage(`💬 關於你的問題「${question}」\n\n${answer}\n\n—— 真人客服`));
  } catch (err) {
    return ui.alert('❌ 沒有送出，處理狀態不變：' + err.message);
  }
  sheet.getRange(rowNo, 9).setValue('已回覆');
  saveTurn(userId, question, answer);
  ui.alert('✅ 已傳送給使用者');
}

/**
 * 紀錄與檢討：讓 AI 讀「需要真人」的問題，建議要新增哪些知識庫問答。
 * 結果寫到「知識庫建議」工作表，由管理者確認後再複製到知識庫（人在迴圈中）。
 */
function suggestFaqFromLogs() {
  const rows = getLogSheet().getDataRange().getValues().slice(1)
    .filter(r => r[6] === '是' && !String(r[3]).startsWith('（')); // 排除「（使用者主動要求真人客服）」這類紀錄
  if (rows.length === 0) {
    showLineResult('沒有需要真人的紀錄');
    return;
  }

  const questions = rows.map(r => '- ' + r[3] + (r[7] ? `（真人回覆：${r[7]}）` : '')).join('\n');
  const result = askGeminiJson(
    `以下是 AI 客服答不出來、轉給真人的問題。請整理成建議新增的常見問答，相似問題合併成一則。
有真人回覆的，用真人回覆當答案；沒有的，答案寫「（請管理者填寫）」。

${questions}`,
    {
      type: 'object',
      properties: {
        建議: {
          type: 'array',
          items: {
            type: 'object',
            properties: { 類別: { type: 'string' }, 問題: { type: 'string' }, 答案: { type: 'string' } },
            required: ['類別', '問題', '答案'],
          },
        },
      },
      required: ['建議'],
    }
  );

  const ss = getCourseSpreadsheet();
  const sheet = ss.getSheetByName('知識庫建議') || ss.insertSheet('知識庫建議');
  sheet.clear();
  const data = [['類別', '問題', '答案']].concat(result.建議.map(s => [s.類別, s.問題, s.答案]));
  sheet.getRange(1, 1, data.length, 3).setValues(data);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#fce5cd');
  showLineResult(`已產生 ${result.建議.length} 則建議，請到「知識庫建議」確認後再複製到「知識庫」`);
}

function getDisplayName(userId) {
  const row = getUserSheet().getDataRange().getValues().find(r => r[0] === userId);
  return row ? row[1] : '';
}

function getLogSheet() {
  const ss = getCourseSpreadsheet();
  let sheet = ss.getSheetByName(LOG_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(LOG_SHEET);
    sheet.getRange(1, 1, 1, LOG_HEADER.length).setValues([LOG_HEADER])
      .setFontWeight('bold').setBackground('#d9ead3');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
