/**
 * 「Apps Script 入門」 ｜ 除錯練習：這個檔案「故意」有錯誤！
 * 每個函式都有一個問題。請依序執行，閱讀錯誤訊息，
 * 先自己猜原因，再使用「prompts/03-fix-error.md」的提示詞請 AI 協助。
 * 答案在 exercises/answers.md。
 */

// 錯誤 1：執行後會出現錯誤訊息
function bug1() {
  const sheet = SpreadsheetApp.getActivesheet();
  sheet.getRange('A1').setValue('測試');
}

// 錯誤 2：執行後會出現 TypeError
// （提示：你的試算表裡真的有叫「成績單」的工作表嗎？）
function bug2() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('成績單');
  sheet.getRange('A1').setValue('測試');
}

// 錯誤 3：沒有出現錯誤，但結果不對（預期總分 170，卻得到別的結果）
function bug3() {
  const chinese = '80';
  const math = 90;
  const total = chinese + math;
  console.log('總分：' + total);
}

// 錯誤 4：沒有出現錯誤，但結果不對（預期印出最後一個水果「芭樂」）
function bug4() {
  const fruits = ['蘋果', '香蕉', '芭樂'];
  console.log('最後一個水果：' + fruits[fruits.length]);
}

// 錯誤 5：沒有出現錯誤，但 60 分的同學被判定為不及格
function bug5() {
  const score = 60;
  if (score > 60) {
    console.log('及格');
  } else {
    console.log('不及格');
  }
}
