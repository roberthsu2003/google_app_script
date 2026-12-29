/**
 * 「Web App 與 API 基礎」 ｜ 延伸：呼叫外部公開 API
 *
 * 範例使用免金鑰的匯率 API（open.er-api.com），取得新台幣匯率並寫入試算表。
 * 流程和呼叫任何 API 都一樣：送出請求 → 檢查狀態碼 → 解析 JSON → 取出需要的資料。
 */

const RATE_API = 'https://open.er-api.com/v6/latest/TWD';

// 取得匯率（加上快取：6 小時內重複呼叫直接用上次的結果，減少對外請求）
function fetchRates() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('rates');
  if (cached) {
    console.log('使用快取資料');
    return JSON.parse(cached);
  }

  const res = UrlFetchApp.fetch(RATE_API, { muteHttpExceptions: true });
  const code = res.getResponseCode(); // HTTP 狀態碼：200 成功、404 找不到、500 伺服器錯誤……
  if (code !== 200) throw new Error(`匯率 API 回應錯誤（${code}）`);

  const json = JSON.parse(res.getContentText());
  if (json.result !== 'success') throw new Error('匯率 API 回傳失敗：' + json['error-type']);

  cache.put('rates', JSON.stringify(json), 6 * 60 * 60); // 快取 6 小時（單位：秒）
  return json;
}

// 把常用幣別的匯率寫入「匯率」工作表
function updateRateSheet() {
  const json = fetchRates();
  const currencies = { USD: '美元', JPY: '日圓', EUR: '歐元', KRW: '韓元', CNY: '人民幣', HKD: '港幣' };

  // API 給的是「1 新台幣 = 多少外幣」，換算成「1 外幣 = 多少新台幣」比較直覺
  const rows = [['幣別', '名稱', '1 外幣 = ? 新台幣', '更新時間']];
  Object.keys(currencies).forEach(code => {
    const rate = json.rates[code];
    rows.push([code, currencies[code], Math.round(1 / rate * 10000) / 10000, json.time_last_update_utc]);
  });

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('匯率') || ss.insertSheet('匯率');
  sheet.clear();
  sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold').setBackground('#cfe2f3');
  console.log('匯率已更新');
}
