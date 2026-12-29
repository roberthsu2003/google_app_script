/**
 * 「LINE 訂便當」 ｜ 練習題 C 參考答案
 *
 * 使用方式：在 04-bot-commands.gs 的 handleTextMessage() 最前面加入一行：
 *     if (handleExtraCommands(event, text)) return;
 * 這樣新指令會先被處理，沒有符合時才走原本的流程。
 */

function handleExtraCommands(event, text) {
  const userId = event.source.userId;
  const reply = messages => lineReply(event.replyToken, messages);

  // C1：我的訂閱
  if (text === '我的訂閱') {
    const row = getUserSheet().getDataRange().getValues().find(r => r[0] === userId);
    const subscribed = row && row[4] === '是';
    reply(textMessage(subscribed ? '🔔 你目前「已訂閱」訂餐提醒' : '🔕 你目前「沒有訂閱」訂餐提醒',
      [subscribed ? '取消訂閱' : '訂閱']));
    return true;
  }

  // C2：熱門（今天訂最多份的 3 種便當）
  if (text === '熱門') {
    const top = getTodaySummary().items.sort((a, b) => b.數量 - a.數量).slice(0, 3);
    if (top.length === 0) {
      reply(textMessage('今天還沒有人訂便當', ['菜單']));
      return true;
    }
    const menu = listMenu(true);
    reply([
      textMessage('🔥 今天最多人訂：\n' + top.map(g => `${g.品名} ${g.數量} 份`).join('\n')),
      menuCarousel(top.map(g => menu.find(m => m.代號 === g.代號)).filter(Boolean)),
    ]);
    return true;
  }

  // C5：我的訂單改用卡片顯示
  if (text === '我的訂單') {
    const mine = findMyOrder(userId);
    if (!mine) return false; // 交給原本的流程回覆「還沒有訂」
    reply(orderReceiptFlex(mine));
    return true;
  }

  // C6：管理員專用指令
  if (text === '統計') {
    const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
    if (userId !== admin) return false; // 不是管理員：當作一般文字，顯示使用說明
    reply(textMessage(summaryText08()));
    return true;
  }

  return false;
}

// 把今日統計整理成一則文字，C4 與 C6 共用
function summaryText08() {
  const s = getTodaySummary();
  if (s.份數 === 0) return '今天沒有人訂便當';
  return [
    `📊 ${lunchToday()} 訂餐統計`,
    ...s.items.map(g => `${g.代號} ${g.品名}：${g.數量} 份，${g.小計} 元`),
    `合計 ${s.份數} 份，${s.金額} 元`,
  ].join('\n');
}

// C4：截止後把統計推播給管理員（會真的推播）
function pushSummaryToAdmin08() {
  if (getTodaySummary().份數 === 0) return console.log('今天沒有訂單，不推播');
  const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
  if (!admin) throw new Error('請先設定指令碼屬性 ADMIN_USER_ID');
  linePush(admin, textMessage(summaryText08()));
}

// 安裝每天上午 11 點的觸發器。先移除舊的，避免重複發送
function setupSummaryTrigger08() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'pushSummaryToAdmin08')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('pushSummaryToAdmin08').timeBased().everyDays(1).atHour(11).inTimezone('Asia/Taipei').create();
}

// C5：訂單卡片
function orderReceiptFlex(order) {
  // 一列兩欄：左邊是項目名稱，右邊是內容
  const line = (label, value) => ({
    type: 'box', layout: 'horizontal',
    contents: [
      { type: 'text', text: label, size: 'sm', color: '#555555', flex: 2 },
      { type: 'text', text: String(value), size: 'sm', align: 'end', wrap: true, flex: 4 },
    ],
  });
  return {
    type: 'flex',
    altText: `我的訂單：${order.品名} × ${order.數量}`,
    contents: {
      type: 'bubble',
      body: {
        type: 'box', layout: 'vertical', spacing: 'md',
        contents: [
          { type: 'text', text: '今天的訂單', weight: 'bold', size: 'lg' },
          { type: 'separator' },
          line('編號', order.編號),
          line('品項', order.品名),
          line('單價', `${order.單價} 元`),
          line('數量', `${order.數量} 份`),
          { type: 'separator' },
          { type: 'text', text: `共 ${order.小計} 元`, weight: 'bold', size: 'lg', align: 'end', color: '#188038' },
        ],
      },
      footer: {
        type: 'box', layout: 'vertical',
        contents: [{ type: 'button', style: 'secondary', height: 'sm', action: { type: 'message', label: '取消訂單', text: '取消訂單' } }],
      },
    },
  };
}

// ===== 不用 LINE 也能測試：只印出回覆，不送出 =====
// 需要先在 handleTextMessage() 加入 handleExtraCommands 那一行
function testExtra08() {
  // 先訂一份再看卡片。最後一項：非管理員傳「統計」時應顯示使用說明
  ['我的訂閱', '訂 B 1', '我的訂單', '熱門', '統計'].forEach(text => {
    console.log('傳送：' + text);
    simulateText(text);
  });
  console.log('C4 會推播的內容：\n' + summaryText08());
}
