/**
 * 「HtmlService 內部工具」 ｜ 用品資料的讀取與領用
 * 網頁會呼叫 listSupplies 和 takeSupply。
 */

// 讀取全部用品，回傳物件陣列
function listSupplies() {
  return getSheet_('用品').getDataRange().getValues().slice(1)
    .filter(row => row[0])
    .map(([id, name, unit, stock, safety]) => ({
      編號: id, 名稱: name, 單位: unit, 庫存: stock, 安全庫存: safety,
    }));
}

// 領用一項用品：檢查 → 扣庫存 → 寫入紀錄
// data 範例：{ id: 'S001', qty: 3, person: '測試甲' }
function takeSupply(data) {
  const { id, qty, person } = checkRequest_(data);

  // 一次只處理一個人的領用，避免兩個人同時領走最後一個
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_('用品');
    const rows = sheet.getDataRange().getValues();
    const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
    if (index === -1) throw new Error('找不到用品：' + id);

    const [, name, unit, stock] = rows[index];
    if (qty > stock) {
      throw new Error(`庫存不足，${name}只剩 ${stock} ${unit}`);
    }

    sheet.getRange(index + 1, 4).setValue(stock - qty);
    getSheet_('領用紀錄').appendRow([new Date(), id, name, qty, person]);
    SpreadsheetApp.flush(); // 釋放鎖之前，先確定資料已寫入
    return `已登記：${person}領用${name} ${qty} ${unit}，剩 ${stock - qty} ${unit}`;
  } finally {
    lock.releaseLock();
  }
}

// 檢查網頁送來的資料，不合格就停止
function checkRequest_(data) {
  const id = String((data && data.id) || '').trim();
  const person = String((data && data.person) || '').trim();
  const qty = Number(data && data.qty);
  if (!id) throw new Error('請選擇用品');
  if (!Number.isInteger(qty) || qty < 1) throw new Error('數量請填 1 以上的整數');
  if (!person) throw new Error('請填寫領用人');
  if (person.length > 20) throw new Error('領用人請在 20 個字以內');
  // 開頭是這些符號時，試算表可能把文字當成公式
  if (/^[=+\-@]/.test(person)) throw new Error('領用人不能以 =、+、-、@ 開頭');
  return { id, qty, person };
}

// 在編輯器測試。只測讀取和錯誤情況，不會改變庫存
function testSupplies05A() {
  console.log(`${listSupplies().length} 項用品`);
  const cases = [
    { id: 'S004', qty: 999, person: '測試甲' },
    { id: 'S001', qty: 0, person: '測試甲' },
    { id: 'S001', qty: 1, person: '' },
    { id: 'S999', qty: 1, person: '測試甲' },
  ];
  cases.forEach(data => {
    try {
      takeSupply(data);
    } catch (err) {
      console.log('已擋下：' + err.message);
    }
  });
}
