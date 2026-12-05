/**
 * 單元 09 ｜ 知識庫：AI 回答問題時依據的資料
 *
 * AI 不知道「你的」活動和規定。我們把兩種資料一起放進提示詞：
 *   1. 「知識庫」工作表：常見問答（管理者可以隨時修改，機器人立即使用新資料）
 *   2. 「活動」工作表：單元 05 的活動資料（日期、地點、剩餘名額）
 */

const KB_SHEET = '知識庫';

const SAMPLE_KB = [
  ['類別', '問題', '答案'],
  ['報名', '怎麼報名活動？', '在 LINE 傳「活動」查看活動卡片，或到活動網站報名。報名成功會收到確認信。'],
  ['報名', '可以取消報名嗎？', '活動前 3 天可以取消，請傳「真人客服」並告知活動編號與姓名。'],
  ['報名', '額滿了還能報名嗎？', '額滿的活動可以登記候補，有人取消時依登記順序通知。'],
  ['費用', '活動要收費嗎？', '工作坊與講座都免費；年度成果發表會免費入場。'],
  ['費用', '可以開收據嗎？', '活動免費，因此不開立收據。'],
  ['準備', '實體課程要帶什麼？', '請自備筆電與充電器，並事先登入自己的 Google 帳號。'],
  ['準備', '線上課程要準備什麼？', '請準備可以上網的電腦、耳機麥克風；連結會在活動前一天寄到報名信箱。'],
  ['準備', '需要會寫程式嗎？', '不需要。課程使用 AI 協助產生程式，只需要基本的電腦操作能力。'],
  ['地點', '台北教室A在哪裡？', '台北市中正區範例路 100 號 5 樓，捷運範例站 2 號出口步行 3 分鐘。'],
  ['地點', '台中教室B在哪裡？', '台中市西區範例街 50 號 3 樓，附近有收費停車場。'],
  ['其他', '有提供停車位嗎？', '各教室都沒有專屬停車位，建議搭乘大眾運輸。'],
  ['其他', '上課會錄影嗎？', '線上課程會錄影，課後 3 天內提供報名者觀看；實體課程不錄影。'],
  ['聯絡', '客服時間是什麼時候？', '真人客服服務時間為週一至週五 10:00–18:00，AI 小幫手 24 小時都在。'],
];

// 建立知識庫範例資料（已存在時不覆蓋）
function setup09() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(KB_SHEET)) {
    SpreadsheetApp.getUi().alert('「知識庫」工作表已存在，沒有覆蓋。');
    return;
  }
  const sheet = ss.insertSheet(KB_SHEET);
  sheet.getRange(1, 1, SAMPLE_KB.length, 3).setValues(SAMPLE_KB);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#fff2cc');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(2, 220);
  sheet.setColumnWidth(3, 480);
  console.log(`✅ 已建立知識庫（${SAMPLE_KB.length - 1} 則問答）`);
}

/**
 * 把知識庫與活動資料整理成一段文字，放進提示詞。
 * 每次都重新讀取，所以管理者修改後立即生效。
 */
function getKnowledgeText() {
  const lines = ['【常見問答】'];
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(KB_SHEET);
  if (sheet) {
    sheet.getDataRange().getValues().slice(1)
      .filter(r => r[1] && r[2])
      .forEach(r => lines.push(`Q：${r[1]}\nA：${r[2]}`));
  }

  lines.push('', '【活動資料】');
  listEvents().forEach(e => {
    lines.push(`${e['編號']}｜${e['名稱']}｜${e['日期']}｜${e['地點']}｜` +
      (e['剩餘名額'] > 0 ? `剩餘 ${e['剩餘名額']} 位` : '已額滿') + `｜${e['說明']}`);
  });

  return lines.join('\n');
}
