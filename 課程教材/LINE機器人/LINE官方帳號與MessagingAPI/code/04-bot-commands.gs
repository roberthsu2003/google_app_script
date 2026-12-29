/**
 * 「LINE 訂便當」 ｜ 機器人指令：收到文字訊息時要做什麼
 *
 * 指令一覽：
 *   菜單            → 以卡片顯示今天供應的便當
 *   訂 代號 數量    → 訂餐，例如「訂 A 2」；沒寫數量就是 1 份
 *   我的訂單        → 查看今天訂了什麼
 *   取消訂單        → 取消今天的訂單
 *   訂閱 / 取消訂閱 → 還沒訂餐時，是否要收到提醒
 *   我的ID          → 顯示自己的 userId（測試推播用）
 *   其他文字        → 顯示使用說明
 */

const MAIN_MENU = ['菜單', '我的訂單', '訂閱', '說明'];

// 「訂 A 2」「訂A餐2份」「訂 a」都看得懂。「訂閱」後面不是英文代號，不會誤判
const ORDER_PATTERN = /^訂\s*([A-Za-z])\s*餐?\s*(?:(\d+)\s*份?)?$/;

function handleTextMessage(event, text) {
  const userId = event.source.userId;
  const reply = messages => lineReply(event.replyToken, messages);

  if (text === '菜單') {
    const items = listMenu();
    if (items.length === 0) return reply(textMessage('今天沒有供應便當', MAIN_MENU));
    return reply([
      textMessage(`今天有 ${items.length} 種便當，${getLunchConfig('截止時間')} 截止 👇`),
      menuCarousel(items),
    ]);
  }

  const order = text.match(ORDER_PATTERN);
  if (order) {
    const result = placeOrder(userId, order[1].toUpperCase(), order[2] === undefined ? 1 : Number(order[2]));
    return reply(textMessage(result.message, result.ok ? ['我的訂單', '取消訂單'] : MAIN_MENU));
  }

  if (text === '我的訂單') {
    const mine = findMyOrder(userId);
    if (!mine) return reply(textMessage('你今天還沒有訂便當', MAIN_MENU));
    return reply(textMessage(`你今天訂了：${mine.品名} × ${mine.數量}，共 ${mine.小計} 元`, ['取消訂單', '菜單']));
  }

  if (text === '取消訂單') {
    return reply(textMessage(cancelMyOrder(userId).message, MAIN_MENU));
  }

  if (text === '訂閱') {
    upsertUser(userId, { 訂閱: '是' });
    return reply(textMessage('✅ 已訂閱！早上還沒訂便當時會提醒你。', ['取消訂閱', '菜單']));
  }

  if (text === '取消訂閱') {
    upsertUser(userId, { 訂閱: '' });
    return reply(textMessage('已取消訂閱。想再收到提醒時，傳「訂閱」即可。', MAIN_MENU));
  }

  if (text === '我的ID') {
    return reply(textMessage('你的 userId 是：\n' + userId));
  }

  return reply(helpMessage());
}

function welcomeMessage() {
  return [
    textMessage('歡迎加入！我是訂便當小幫手 🍱'),
    helpMessage(),
  ];
}

function helpMessage() {
  return textMessage(
    '你可以傳這些指令給我：\n' +
    '🍱 菜單：看看今天有什麼\n' +
    '🛒 訂 代號 數量：例如「訂 A 1」\n' +
    '📋 我的訂單\n' +
    '❌ 取消訂單\n' +
    '🔔 訂閱：還沒訂便當時提醒你\n' +
    '🔕 取消訂閱',
    MAIN_MENU
  );
}

// ===== 給選單使用的模擬測試 =====
function simulateMenu() {
  simulateText('菜單');
  showSimulation();
}

function simulateOrder() {
  simulateText('訂 A 2');
  showSimulation();
}
