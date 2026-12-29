/**
 * 「試算表自動化」 ｜ 課堂練習 B 參考程式：客戶名單資料清理
 * 需要同一個專案中有 00-sample-data.gs（writeSampleSheet）與 02-rows-to-objects.gs（getRecords）。
 *
 * 使用方式：先執行 createMessyContacts 建立範例資料，再執行 cleanContacts。
 * 整理結果寫到「客戶名單_整理後」，不會修改原始的「客戶名單」。
 */

// 建立「客戶名單」工作表：12 筆格式混亂的虛構資料（已存在會清空重建）
function createMessyContacts() {
  // 電話前面的單引號讓試算表當成文字，開頭的 0 才不會消失
  writeSampleSheet('客戶名單', [
    ['公司名稱', '聯絡人', '電話', 'Email'],
    [' 測試甲公司', '王小明 ', "'0912345678", 'ming@example.com'],
    ['測試乙公司', '陳小華', "'0922-333-444", 'HUA@example.com'],
    ['測試丙公司 ', '林小美', "'(02)23456789", 'mei@example.com'],
    ['測試丁公司', ' 張小強', "'02-8765-4321", 'chiang@example'],
    ['測試甲公司', '王小明', "'0912 345 678", 'Ming@Example.com'],
    ['測試戊公司', '李小玲', "'12345", 'ling@example.com'],
    ['測試己公司', '黃小文', "'0933.555.666", 'wen@example.com '],
    ['測試庚公司', '吳小芳', '', 'fang@example.com'],
    ['測試乙公司', '陳小華', "'0922333444", ' hua@example.com'],
    ['測試辛公司', '劉小安', "'0955-777888", 'an.example.com'],
    ['測試壬公司', '蔡小婷', "'04-22223333", 'ting@example.com'],
    ['測試癸公司', '鄭小豪', "'0966888999", 'hao@example.com'],
  ]);
  console.log('已建立「客戶名單」，共 12 筆');
}

// 整理名單，寫到「客戶名單_整理後」
function cleanContacts() {
  const records = getRecords('客戶名單');
  const result = [];     // 整理後的資料
  const rowByEmail = {}; // 記住每個 Email 第一次出現的那一筆
  let removed = 0;

  records.forEach(record => {
    // 1. 去除前後空白，Email 轉成小寫
    const company = String(record['公司名稱']).trim();
    const contact = String(record['聯絡人']).trim();
    const email = String(record['Email']).trim().toLowerCase();

    // 2. Email 重複：不加入，改在第一筆的備註說明
    if (email !== '' && rowByEmail[email]) {
      removed += 1;
      addContactNote(rowByEmail[email], '已移除重複');
      return;
    }

    // 3. 整理電話，並檢查 Email 格式
    const phone = formatPhone(record['電話']);
    const row = [company, contact, phone.text, email, ''];
    if (!phone.ok) addContactNote(row, '電話無法判斷');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      addContactNote(row, 'Email 格式錯誤');
    }

    result.push(row);
    if (email !== '') rowByEmail[email] = row;
  });

  // 4. 電話前加單引號再寫入，讓試算表保留成文字
  const header = ['公司名稱', '聯絡人', '電話', 'Email', '備註'];
  const output = result.map(row =>
    [row[0], row[1], row[2] === '' ? '' : "'" + row[2], row[3], row[4]]);
  writeSampleSheet('客戶名單_整理後', [header].concat(output));

  console.log(`原始 ${records.length} 筆、整理後 ${result.length} 筆、` +
    `移除重複 ${removed} 筆`);
}

// 在一筆資料的備註欄加上說明，相同的說明不重複加
function addContactNote(row, note) {
  const notes = row[4] === '' ? [] : row[4].split('、');
  if (notes.indexOf(note) === -1) notes.push(note);
  row[4] = notes.join('、');
}

// 輸入各種格式的電話，輸出整理後的文字，以及能不能判斷
function formatPhone(value) {
  const original = String(value).trim();
  const digits = original.replace(/\D/g, ''); // 只留下數字

  // 手機：09 開頭，共 10 碼
  if (/^09\d{8}$/.test(digits)) {
    const text = digits.slice(0, 4) + '-' +
      digits.slice(4, 7) + '-' + digits.slice(7);
    return { text: text, ok: true };
  }
  // 市話：02～08 開頭，共 10 碼
  if (/^0[2-8]\d{8}$/.test(digits)) {
    const text = '(' + digits.slice(0, 2) + ')' +
      digits.slice(2, 6) + '-' + digits.slice(6);
    return { text: text, ok: true };
  }
  return { text: original, ok: false }; // 無法判斷：保留原樣
}
