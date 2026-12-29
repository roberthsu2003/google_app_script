/**
 * 「試算表自動化」 ｜ 範例 4：自訂函式 —— 在儲存格中直接使用自己寫的函式
 *
 * 使用方式：儲存程式後，回到試算表在儲存格輸入
 *   =RATING(G2)         → 單一儲存格
 *   =RATING(G2:G13)     → 一整欄，結果會自動往下填滿
 *   =WITH_TAX(100)      → 105
 *
 * 注意：
 *   - 函式註解中的 @customfunction 讓試算表在輸入時顯示提示
 *   - 自訂函式只能「計算並回傳值」，不能修改其他儲存格、不能寄信
 */

/**
 * 依月平均業績（萬元）回傳評等（A、B、C、D、F）。
 * @param {number|number[][]} avg 月平均業績，或一個範圍
 * @return 評等
 * @customfunction
 */
function RATING(avg) {
  // 如果傳進來的是範圍（二維陣列），就對每一格分別計算
  if (Array.isArray(avg)) {
    return avg.map(row => row.map(cell => RATING(cell)));
  }
  if (avg === '' || avg === null) return '';
  if (avg >= 90) return 'A';
  if (avg >= 80) return 'B';
  if (avg >= 70) return 'C';
  if (avg >= 60) return 'D';
  return 'F';
}

/**
 * 計算含稅價格（預設稅率 5%）。
 * @param {number} price 未稅價格
 * @param {number} rate 稅率，例如 0.05（可省略）
 * @return 含稅價格（四捨五入到整數）
 * @customfunction
 */
function WITH_TAX(price, rate) {
  const r = (rate === undefined) ? 0.05 : rate;
  return Math.round(price * (1 + r));
}
