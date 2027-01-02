/**
 * 「設備報修系統」 ｜ LINE 機器人指令
 *
 *   設備                     → 列出可以報修的設備
 *   報修 EQ01 沒有畫面       → 直接報修
 *   綁定 F001 me@gmail.com   → 把網頁的報修綁定到這個 LINE 帳號
 *   我的報修                 → 列出還沒結案的報修
 *   取消 F001                → 先確認，再取消
 *   我的ID、說明
 *   其他文字                 → 回覆可以使用的指令
 *
 * 02-webhook.gs 收到文字訊息時，會呼叫 handleTextMessage。
 */

const MAIN_MENU = ['設備', '報修', '我的報修', '說明'];

function handleTextMessage(event, text) {
  let message;
  try {
    message = runCommand_(event.source.userId, text);
  } catch (err) {
    // 規則不允許時，把原因告訴使用者，例如「已有人報修」
    message = textMessage('❌ ' + err.message, MAIN_MENU);
  }
  // 不是指令：告訴他可以怎麼說
  return lineReply(event.replyToken, message || helpMessage());
}

// 是指令就執行並回傳訊息，不是指令就回傳 null
function runCommand_(userId, text) {
  let m;

  if (text === '設備') {
    const items = listEquipment();
    return textMessage('可以報修的設備：\n' +
      items.map(e => `${e.編號} ${e.名稱}（${e.地點}）`).join('\n'), items.map(e => '報修 ' + e.編號));
  }

  // 報修 EQ01 沒有畫面
  if ((m = text.match(/^報修\s*(EQ\d{2})\s+([\s\S]+)$/i))) {
    const name = (getDisplayName(userId) || 'LINE 使用者').replace(/^[=+\-@\s]+/, '').slice(0, 30);
    const ticket = createTicket({
      equipmentId: m[1], problem: m[2], name: name || 'LINE 使用者', userId: userId,
    });
    return textMessage(`✅ 已報修 ${ticket.編號}\n${ticket.設備名稱}（${ticket.地點}）\n狀態改變時會通知你。`, ['我的報修', '取消 ' + ticket.編號]);
  }
  if ((m = text.match(/^報修\s*(EQ\d{2})$/i))) {
    return textMessage(`請加上問題描述，例如：\n報修 ${m[1].toUpperCase()} 沒有畫面`);
  }
  if (text === '報修') {
    return textMessage('請傳「報修 設備編號 問題」，例如：\n報修 EQ01 沒有畫面\n\n不知道編號時，傳「設備」查詢。', ['設備']);
  }

  // 綁定 F001 me@gmail.com
  if ((m = text.match(/^綁定\s*(F\d{3,})\s+(\S+@\S+)$/i))) {
    const ticket = bindTicket(m[1], m[2], userId);
    return textMessage(`✅ 綁定成功：${ticket.編號} ${ticket.設備名稱}\n狀態改變時會用 LINE 通知你。`, ['我的報修']);
  }
  if (text === '綁定') {
    return textMessage('請傳「綁定 報修編號 Email」，例如：\n綁定 F001 me@gmail.com\n編號在報修確認信中。');
  }

  if (text === '我的報修') {
    const list = listMyTickets(userId);
    if (list.length === 0) return textMessage('目前沒有未結案的報修。\n在網頁報修的話，請先傳「綁定 報修編號 Email」。', MAIN_MENU);
    return textMessage('你的報修：\n' + list.map(t =>
      `${t.編號}｜${t.設備名稱}（${t.地點}）\n　${t.狀態}${t.處理說明 ? '：' + t.處理說明 : ''}`).join('\n'), MAIN_MENU);
  }

  // 取消 F001 → 先確認，按下按鈕才真的取消
  if ((m = text.match(/^取消\s*(F\d{3,})$/i))) {
    const ticket = findOwnTicket_(m[1], { userId: userId });
    return textMessage(`確定要取消 ${ticket.編號} ${ticket.設備名稱}的報修嗎？`, ['確定取消 ' + ticket.編號, '不用了']);
  }
  if ((m = text.match(/^確定取消\s*(F\d{3,})$/i))) {
    const ticket = cancelTicket(m[1], { userId: userId });
    return textMessage(`已取消 ${ticket.編號} ${ticket.設備名稱}的報修`, MAIN_MENU);
  }
  if (text === '不用了') return textMessage('好的，報修保留', MAIN_MENU);

  if (text === '我的ID') return textMessage('你的 userId 是：\n' + userId);
  if (text === '說明') return helpMessage();
  return null;
}

// 從「使用者」工作表找出 LINE 顯示名稱
function getDisplayName(userId) {
  const row = getUserSheet().getDataRange().getValues().find(r => r[0] === userId);
  return row ? row[1] : '';
}

function welcomeMessage() {
  return [textMessage('歡迎加入！我是報修小幫手 🔧'), helpMessage()];
}

function helpMessage() {
  return textMessage(
    '你可以傳這些指令給我：\n' +
    '🖨️ 設備：查詢設備編號\n' +
    '🔧 報修 編號 問題：例如「報修 EQ01 沒有畫面」\n' +
    '📋 我的報修\n' +
    '❌ 取消 報修編號\n' +
    '🔗 綁定 報修編號 Email：用 LINE 接收網頁報修的進度\n' +
    '☎️ 其他問題請撥總務分機 501\n\n' +
    '有冒煙、漏電或燒焦味時，請先遠離設備，再撥分機 501。',
    MAIN_MENU
  );
}

// ===== 給選單使用的模擬測試 =====
function simulateRepair() {
  simulateText('報修 EQ01 沒有畫面');
  showSimulation();
}

function simulateMyTickets() {
  simulateText('我的報修');
  showSimulation();
}

// 從選單輸入任何訊息來測試
function simulateCustom() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('模擬訊息', '請輸入要測試的訊息（不會送到 LINE）：', ui.ButtonSet.OK_CANCEL);
  const text = res.getResponseText().trim();
  if (res.getSelectedButton() !== ui.Button.OK || !text) return;
  simulateText(text);
  showSimulation();
}
