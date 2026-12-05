/**
 * 單元 08 ｜ 使用者名單：記錄加入好友的人，才能主動推播給他們
 *
 * 「使用者」工作表：userId | 顯示名稱 | 加入時間 | 狀態 | 訂閱 | 最後互動
 */

const USER_SHEET = '使用者';
const USER_HEADER = ['userId', '顯示名稱', '加入時間', '狀態', '訂閱', '最後互動'];

/**
 * 新增或更新使用者。
 * @param {string} userId
 * @param {Object} fields 要更新的欄位，例如 { 訂閱: '是' }
 */
function upsertUser(userId, fields) {
  if (!userId) return;
  const sheet = getUserSheet();
  const values = sheet.getDataRange().getValues();
  const index = values.findIndex(r => r[0] === userId);
  const now = new Date();

  if (index === -1) {
    // 新使用者：取得 LINE 顯示名稱
    const profile = userId === 'U_TEST_USER' ? { displayName: '測試使用者' } : lineGetProfile(userId);
    const row = { userId: userId, 顯示名稱: profile.displayName, 加入時間: now, 狀態: '好友', 訂閱: '', 最後互動: now };
    Object.assign(row, fields);
    sheet.appendRow(USER_HEADER.map(h => row[h]));
    return;
  }

  const rowNo = index + 1;
  const updates = Object.assign({ 最後互動: now }, fields);
  Object.keys(updates).forEach(field => {
    const col = USER_HEADER.indexOf(field);
    if (col !== -1) sheet.getRange(rowNo, col + 1).setValue(updates[field]);
  });
}

// 取得所有訂閱中的使用者
function getSubscribers() {
  return getUserSheet().getDataRange().getValues().slice(1)
    .filter(r => r[4] === '是' && r[3] === '好友' && r[0] !== 'U_TEST_USER')
    .map(r => ({ userId: r[0], 顯示名稱: r[1] }));
}

function getUserSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(USER_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(USER_SHEET);
    sheet.getRange(1, 1, 1, USER_HEADER.length).setValues([USER_HEADER])
      .setFontWeight('bold').setBackground('#d9ead3');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
