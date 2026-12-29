/**
 * 「LINE 智慧客服」 ｜ 知識庫：AI 回答問題時依據的資料
 *
 * AI 不知道你們公司的菜單和規定。我們把兩種資料一起放進提示詞：
 *   1. 「知識庫」工作表：常見問答（管理者可以隨時修改，機器人立即使用新資料）
 *   2. 「菜單」工作表：「LINE 訂便當」的便當、價格與是否供應
 */

const KB_SHEET = '知識庫';

const SAMPLE_KB = [
  ['類別', '問題', '答案'],
  ['訂餐', '怎麼訂便當？', '在 LINE 傳「菜單」看今天的便當，再傳「訂 代號 數量」，例如「訂 A 1」。'],
  ['訂餐', '可以改成別的便當嗎？', '截止前再傳一次新的訂餐指令，就會取代原本的訂單。'],
  ['訂餐', '怎麼取消訂單？', '截止前傳「取消訂單」。'],
  ['訂餐', '超過截止時間還能訂嗎？', '截止後不能再訂、改或取消，需要協助請洽總務部分機 501。'],
  ['付款', '怎麼付款？', '每月 5 日前，以現金或轉帳向總務部繳交上個月的便當錢。'],
  ['付款', '可以開收據嗎？', '便當由員工自費，沒有提供收據。'],
  ['取餐', '便當幾點可以拿？', '中午 12:00 開始取餐，請在 12:30 前取走。'],
  ['取餐', '便當要去哪裡拿？', '1 樓茶水間，依品名分區擺放，請拿自己訂的品項。'],
  ['取餐', '便當拿錯或少了怎麼辦？', '請立即到總務部，或撥分機 501。'],
  ['餐點', '有素食嗎？', 'D 素食便當是蛋奶素，目前沒有全素的選項。'],
  ['餐點', '可以少飯或不加辣嗎？', '目前不能客製，便當都依店家的固定份量製作。'],
  ['其他', '餐盒要丟哪裡？', '請把廚餘倒進茶水間的廚餘桶，紙盒沖洗後放進回收桶。'],
  ['聯絡', '總務的服務時間是什麼時候？', '週一至週五 9:00–18:00，分機 501。'],
];

// 建立知識庫範例資料（已存在時不覆蓋）
function setup09() {
  const ss = getCourseSpreadsheet();
  if (ss.getSheetByName(KB_SHEET)) {
    showLineResult('「知識庫」工作表已存在，沒有覆蓋');
    return;
  }
  const sheet = ss.insertSheet(KB_SHEET);
  sheet.getRange(1, 1, SAMPLE_KB.length, 3).setValues(SAMPLE_KB);
  sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#fff2cc');
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(2, 220);
  sheet.setColumnWidth(3, 480);
  showLineResult(`已建立「知識庫」（${SAMPLE_KB.length - 1} 則問答）`);
}

/**
 * 把知識庫與今日菜單整理成一段文字，放進提示詞。
 * 每次都重新讀取，所以管理者修改後立即生效。
 */
function getKnowledgeText() {
  const lines = ['【常見問答】'];
  const sheet = getCourseSpreadsheet().getSheetByName(KB_SHEET);
  if (sheet) {
    sheet.getDataRange().getValues().slice(1)
      .filter(r => r[1] && r[2])
      .forEach(r => lines.push(`Q：${r[1]}\nA：${r[2]}`));
  }

  lines.push('', `【今日菜單】（${getLunchConfig('截止時間')} 截止訂餐）`);
  listMenu(true).forEach(m => {
    lines.push(`${m.代號}｜${m.品名}｜${m.價格} 元｜${m.供應 ? '供應中' : '今天沒有供應'}｜${m.說明}`);
  });

  return lines.join('\n');
}
