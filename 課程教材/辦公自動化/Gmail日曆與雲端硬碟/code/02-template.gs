/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 範例 2：信件範本與佔位符
 *
 * 範本中用 {{欄位名稱}} 當作佔位符，程式用每個人的資料取代它，
 * 就能產生「每個人內容都不一樣」的個人化信件。
 */

/**
 * 把範本中的 {{欄位}} 換成資料物件中對應的值。
 * @param {string} template 範本，例如 '親愛的 {{姓名}} 您好'
 * @param {Object} data 資料，例如 { 姓名: '王小明' }
 * @return {string} 取代後的文字
 */
function fillTemplate(template, data) {
  return template.replace(/{{(.*?)}}/g, function (match, key) {
    const value = data[key.trim()];
    if (value === undefined) return match;          // 找不到欄位就保留原樣，方便發現錯字
    if (value instanceof Date) {                     // 日期轉成好讀的格式
      return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    }
    return value;
  });
}

// 2-1：試試看範本的效果（只印在執行記錄，不寄信）
function demoTemplate() {
  const template = '親愛的 {{姓名}} 您好，您本期應繳 {{金額}} 元，請於 {{截止日}} 前完成繳費。{{備註}}';
  const data = { 姓名: '王小明', 金額: 1200, 截止日: new Date() };
  console.log(fillTemplate(template, data));
  // 親愛的 王小明 您好，您本期應繳 1200 元，請於 2026-12-05 前完成繳費。{{備註}}
  // ↑ 資料中沒有「備註」，所以保留原樣，提醒你範本或資料有缺
}
