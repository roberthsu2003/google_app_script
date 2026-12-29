/**
 * 「設備報修系統」 ｜ 網頁應用程式（Web App）的入口
 *
 * GET  ?action=equipment        公開：可以報修的設備
 * POST { key, action, ... }     需要金鑰：只有 Worker 知道 API_KEY
 * POST { destination, events }  LINE 的事件，由 Worker 驗證簽章後轉送
 *
 * ⚠️ 改過程式後，要「部署 → 管理部署作業 → 編輯 → 新版本」，網站和 LINE 才會用到。
 */

// 只挑需要的欄位，網頁多傳 userId 也不會被使用
const REPAIR_ACTIONS = {
  create: b => createTicket({ equipmentId: b.equipmentId, problem: b.problem, name: b.name, email: b.email }),
  query: b => queryTicket(b.id, b.email),
  cancel: b => cancelTicket(b.id, { email: b.email }),
  list: () => listTickets().map(t => {
    const item = pick_(t, PUBLIC_TICKET.concat(['姓名', 'AI類別', 'AI急迫性', 'AI建議']));
    item.已綁定LINE = !!t['LINE userId'];
    return item;
  }).reverse(),
  update: b => updateTicket(b.id, b.status, b.note),
  stats: () => getRepairStats(),
};

function doGet(e) {
  return repairJson_(() => {
    const action = e && e.parameter && e.parameter.action;
    if (action !== 'equipment') throw new Error('不支援的查詢，請使用 ?action=equipment');
    return listEquipment();
  });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents) || {};
  } catch (err) {
    return repairJson_(() => { throw new Error('請求內容不是正確的 JSON'); });
  }
  // LINE 的事件一定有 destination 與 events 兩個欄位
  if (body.destination !== undefined && Array.isArray(body.events)) return handleLineWebhook(body);

  return repairJson_(() => {
    const key = PropertiesService.getScriptProperties().getProperty('API_KEY');
    if (!key || body.key !== key) throw new Error('API 金鑰錯誤');
    if (!Object.keys(REPAIR_ACTIONS).includes(body.action)) throw new Error('不支援的操作');
    return REPAIR_ACTIONS[body.action](body);
  });
}

function repairJson_(work) {
  let result;
  try {
    result = { ok: true, data: work() };
  } catch (err) {
    result = { ok: false, error: err.message };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
