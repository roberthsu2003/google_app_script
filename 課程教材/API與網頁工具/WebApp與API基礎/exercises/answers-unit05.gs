/**
 * 「Web App 與 API 基礎」 ｜ 練習題 C 參考答案
 *
 * 把下列函式加入專案後，還要修改 03-api.gs 的 ROUTES 與 handleRequest（見各題註解），
 * 最後記得「管理部署作業 → 編輯 → 新版本」重新部署，網址才會使用新程式。
 */

// C1：統計資料
//   ROUTES.GET 加入：  stats: p => getStats(),
function getStats() {
  const events = listEvents();
  return {
    活動數: events.length,
    總名額: events.reduce((sum, e) => sum + Number(e['名額']), 0),
    總報名人數: events.reduce((sum, e) => sum + Number(e['已報名']), 0),
    額滿活動: events.filter(e => e['剩餘名額'] === 0).map(e => e['編號']),
  };
}

// C2：只列出還有名額的活動
//   ROUTES.GET 的 list 改成：  list: p => listEventsC2(p.keyword, p.available),
function listEventsC2(keyword, available) {
  let events = listEvents(keyword);
  if (available === 'true') {             // 網址參數都是「文字」，所以要和 'true' 比較
    events = events.filter(e => e['剩餘名額'] > 0);
  }
  return events;
}

// C3：報名（已報名 + 1），不需要 API 金鑰
//   ROUTES.POST 加入：  register: b => registerEvent(b.id),
//   並在 03-api.gs 加入公開的 POST 清單，修改金鑰檢查：
//     const PUBLIC_POST = ['register'];
//     if (method === 'POST' && PUBLIC_POST.indexOf(action) === -1) checkApiKey(params.key);
function registerEvent(id) {
  if (!id) throw new Error('缺少 id 參數');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // 多人同時報名時避免超賣
  try {
    const sheet = getEventSheet();
    const event = readEvents().find(e => e['編號'] === id);
    if (!event) throw new Error('找不到活動：' + id);
    if (event['剩餘名額'] <= 0) throw new Error(`「${event['名稱']}」已額滿`);

    const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    sheet.getRange(event._row, header.indexOf('已報名') + 1).setValue(Number(event['已報名']) + 1);
    return getEvent(id);
  } finally {
    lock.releaseLock();
  }
}

// C4：get 沒有帶 id 時，回傳清楚的錯誤
//   ROUTES.GET 的 get 改成：  get: p => getEventC4(p.id),
function getEventC4(id) {
  if (!id) throw new Error('缺少 id 參數，例如 ?action=get&id=E001');
  return getEvent(id);
}

// C5：匯率換算（自己的 API 轉呼叫外部 API）
//   ROUTES.GET 加入：  convert: p => convertCurrency(p.amount, p.to),
//   需要同一專案中有 05-fetch-open-data.gs（fetchRates）
function convertCurrency(amount, to) {
  const n = Number(amount);
  if (!amount || isNaN(n)) throw new Error('amount 必須是數字');
  const code = String(to || '').toUpperCase();
  const rate = fetchRates().rates[code];
  if (!rate) throw new Error('不支援的幣別：' + to);
  return { 新台幣: n, 幣別: code, 金額: Math.round(n * rate * 100) / 100 };
}
