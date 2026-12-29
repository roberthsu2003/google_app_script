/**
 * 「觸發器與表單」 ｜ 實作：表單送出時自動處理報名
 *
 * 表單送出 → 可安裝觸發器呼叫 handleFormSubmit(e) →
 *   1. 產生報名編號（A0001、A0002…）
 *   2. 判斷正取或候補（依設定區的場次名額）
 *   3. 寄出確認信或候補通知
 *   4. 把報名編號、狀態、通知時間寫回試算表
 *   5. 場次額滿（含候補）時，自動從表單選項移除；全部額滿就關閉表單
 *
 * 觸發器由 06-setup-triggers.gs 的 setupTriggers() 安裝。
 */

// 候補名額：每個場次正取額滿後，還可以再收幾位候補
const WAITLIST_LIMIT = 2;

/**
 * 表單送出時由觸發器呼叫。
 * 試算表的「表單送出」事件物件 e 包含：
 *   e.range       新增的那一列
 *   e.values      填答內容（陣列，第一個是時間戳記）
 *   e.namedValues 填答內容（物件），例如 { 姓名: ['王小明'], Email: ['...'], ... }
 */
function handleFormSubmit(e) {
  console.log('收到表單：' + JSON.stringify(e.namedValues)); // 在「執行項目」中可以看到

  // 同一份試算表可以連結好幾份表單，只處理「報名資料」的回應
  if (e.range.getSheet().getName() !== REG_CONFIG.sheetName) return;

  // 鎖定：同時有多人送出時，一個一個處理，避免名額計算錯誤
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    processRegistration(e.range.getSheet(), e.range.getRow(), e.namedValues);
    SpreadsheetApp.flush(); // 確定資料已寫入，才輪到下一個人
  } finally {
    lock.releaseLock();
  }
}

/**
 * 處理一筆報名。
 * @param {Sheet} sheet 報名資料工作表
 * @param {number} row 第幾列
 * @param {Object} namedValues （可省略）表單原始填答，用來取得最準確的文字（例如手機開頭的 0）
 */
function processRegistration(sheet, row, namedValues) {
  const cols = getColumnMap(sheet); // 也會確保系統欄位存在
  const values = sheet.getRange(1, 1, sheet.getLastRow(), sheet.getLastColumn()).getValues();
  const header = values[0];
  const get = (r, name) => r[cols[name] - 1]; // 小工具：依欄位名稱取值

  // 1. 把這一列轉成物件
  const record = {};
  header.forEach((name, i) => record[name] = values[row - 1][i]);
  if (namedValues) {
    Object.keys(namedValues).forEach(k => record[k] = namedValues[k][0]);
  }
  if (record['報名編號']) {
    console.log(`第 ${row} 列已處理過，跳過`);
    return;
  }

  // 2. 計算同場次「其他人」的正取與候補人數
  const session = record['場次'];
  const capacity = REG_CONFIG.sessions[session];
  const others = values.slice(1).filter((r, i) => i + 2 !== row && get(r, '場次') === session);
  const accepted = others.filter(r => get(r, '狀態') === '正取').length;
  const waiting = others.filter(r => get(r, '狀態') === '候補').length;

  // 3. 決定狀態
  let status;
  if (capacity === undefined) {
    status = '場次錯誤';
  } else if (accepted < capacity) {
    status = '正取';
  } else {
    status = '候補';
    record['候補順位'] = waiting + 1;
  }
  record['狀態'] = status;
  record['報名編號'] = 'A' + String(row - 1).padStart(4, '0'); // 第 2 列 → A0001

  // 4. 寄信
  let notifyResult;
  try {
    if (status === '正取') {
      sendMail(record['Email'], REG_CONFIG.confirmSubject, REG_CONFIG.confirmBody, record);
    } else if (status === '候補') {
      sendMail(record['Email'], REG_CONFIG.waitlistSubject, REG_CONFIG.waitlistBody, record);
    }
    notifyResult = status === '場次錯誤' ? '未寄送' : new Date();
  } catch (err) {
    notifyResult = '寄信失敗：' + err.message;
  }

  // 5. 寫回試算表（依欄位名稱找位置，表單新增題目導致欄位移動也不會寫錯）
  const fields = ['報名編號', '狀態', '通知時間'].map(name => cols[name]);
  const outputValues = [record['報名編號'], status, notifyResult];
  if (fields.every((col, i) => col === fields[0] + i)) {
    sheet.getRange(row, fields[0], 1, outputValues.length).setValues([outputValues]);
  } else {
    // 使用者移動過欄位時，只更新指定的格子，保留中間的公式。
    fields.forEach((col, i) => sheet.getRange(row, col).setValue(outputValues[i]));
  }
  console.log(`第 ${row} 列：${record['姓名']} → ${record['報名編號']} ${status}`);

  // 6. 更新表單場次選項
  updateSessionChoices(sheet);
}

function sendMail(to, subjectTemplate, bodyTemplate, data) {
  MailApp.sendEmail({
    to: to,
    subject: fillTemplate(subjectTemplate, data),
    htmlBody: fillTemplate(bodyTemplate, data),
    name: REG_CONFIG.senderName,
  });
}

/**
 * 依目前報名人數更新表單：
 *   額滿（正取 + 候補都滿）的場次從選項中移除；全部額滿就停止接受回應。
 */
function updateSessionChoices(sheet) {
  const formId = PropertiesService.getScriptProperties().getProperty('FORM_ID');
  if (!formId) return;

  const counts = countBySession(sheet);
  const open = Object.keys(REG_CONFIG.sessions).filter(s => {
    const c = counts[s];
    return c.正取 + c.候補 < REG_CONFIG.sessions[s] + WAITLIST_LIMIT;
  });

  const form = FormApp.openById(formId);
  const item = form.getItems(FormApp.ItemType.MULTIPLE_CHOICE)
    .find(it => it.getTitle() === '場次');

  if (open.length > 0) {
    item.asMultipleChoiceItem().setChoiceValues(open);
    form.setAcceptingResponses(true);
  } else {
    form.setAcceptingResponses(false);
    form.setCustomClosedFormMessage('所有場次皆已額滿，感謝您的支持！');
    console.log('所有場次已額滿，表單已關閉');
  }
}

// 統計每個場次的正取、候補人數，例如 { '上午場 ...': { 正取: 3, 候補: 1 } }
function countBySession(sheet) {
  const cols = getColumnMap(sheet);
  const values = sheet.getDataRange().getValues().slice(1);
  const counts = {};
  Object.keys(REG_CONFIG.sessions).forEach(s => counts[s] = { 正取: 0, 候補: 0 });
  values.forEach(r => {
    const c = counts[r[cols['場次'] - 1]];
    const status = r[cols['狀態'] - 1];
    if (c && (status === '正取' || status === '候補')) c[status]++;
  });
  return counts;
}

/**
 * 補處理：處理所有「還沒有報名編號」的列。
 * 用途：觸發器還沒安裝前就有人報名，或是想在不送出表單的情況下測試。
 */
function processPending() {
  const sheet = getRegSheet();
  const cols = getColumnMap(sheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return console.log('目前沒有報名資料');

  const ids = sheet.getRange(2, cols['報名編號'], lastRow - 1, 1).getValues();
  ids.forEach((r, i) => {
    if (r[0] === '') processRegistration(sheet, i + 2);
  });
}

/**
 * 測試工具：用程式送出 n 筆假的表單回應（Email 使用你自己的加號別名）。
 * 先手動填一次上午場。程式提交不會觸發送出事件，待回應寫入後另外執行 processPending()。
 */
function submitTestResponses() {
  const n = 4; // 加上手動送出的第一筆，共 3 位正取與 2 位候補
  const form = FormApp.openById(PropertiesService.getScriptProperties().getProperty('FORM_ID'));
  const [user, domain] = Session.getEffectiveUser().getEmail().split('@');
  const items = {};
  form.getItems().forEach(it => items[it.getTitle()] = it);
  const names = ['王小明', '陳小華', '林小美', '張阿傑', '李雅婷', '黃志豪', '吳怡君', '劉建宏'];
  const sessions = Object.keys(REG_CONFIG.sessions);

  for (let i = 0; i < n; i++) {
    const choices = items['場次'].asMultipleChoiceItem().getChoices().map(c => c.getValue());
    const session = choices.indexOf(sessions[0]) !== -1 ? sessions[0] : choices[0]; // 優先報上午場
    if (!form.isAcceptingResponses() || !session) {
      console.log('表單已關閉，停止送出');
      break;
    }
    form.createResponse()
      .withItemResponse(items['姓名'].asTextItem().createResponse(names[i % names.length]))
      .withItemResponse(items['Email'].asTextItem().createResponse(`${user}+reg${i + 1}@${domain}`))
      .withItemResponse(items['手機'].asTextItem().createResponse('09' + String(12345670 + i)))
      .withItemResponse(items['場次'].asMultipleChoiceItem().createResponse(session))
      .submit();
    console.log(`已送出第 ${i + 1} 筆：${names[i % names.length]} / ${session}`);
  }
}
