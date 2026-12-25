/**
 * 單元 08 ｜ 練習題 C 參考答案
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
    reply(textMessage(subscribed ? '🔔 你目前「已訂閱」新活動通知' : '🔕 你目前「沒有訂閱」新活動通知',
      [subscribed ? '取消訂閱' : '訂閱']));
    return true;
  }

  // C2：熱門活動（報名率前三名）
  if (text === '熱門') {
    const top = listEvents()
      .map(e => Object.assign({ 報名率: e['已報名'] / e['名額'] }, e))
      .sort((a, b) => b.報名率 - a.報名率)
      .slice(0, 3);
    reply([textMessage('🔥 最熱門的 3 個活動：'), eventCarousel(top)]);
    return true;
  }

  // C5：查詢單一活動時，改用詳細卡片
  const m = text.match(/^查詢\s*(E\d{3})$/i);
  if (m) {
    const found = listEvents().filter(e => e['編號'] === m[1].toUpperCase());
    if (found.length === 0) return false; // 交給原本的流程回覆「找不到」
    reply(eventDetailFlex(found[0]));
    return true;
  }

  // C6：管理員專用指令
  if (text === '統計') {
    const admin = PropertiesService.getScriptProperties().getProperty('ADMIN_USER_ID');
    if (userId !== admin) return false; // 不是管理員：當作一般文字，顯示使用說明
    const s = getDashboardStats();
    const subs = getSubscribers().length;
    reply(textMessage(
      `📊 活動統計\n活動數：${s.活動數}\n總報名：${s.總報名人數} / ${s.總名額}（${s.整體報名率}%）\n` +
      `額滿活動：${s.額滿活動數}\n訂閱人數：${subs}`
    ));
    return true;
  }

  return false;
}

// C4：每天早上推播「明天的活動」給訂閱者
function remindTomorrowEvents() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const key = Utilities.formatDate(tomorrow, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const events = listEvents().filter(e => e['日期'] === key);
  if (events.length === 0) return console.log('明天沒有活動');

  getSubscribers().forEach(u => {
    try {
      linePush(u.userId, [
        textMessage(`⏰ 提醒：明天（${key}）有 ${events.length} 個活動`),
        eventCarousel(events),
      ]);
    } catch (err) {
      console.error(`提醒 ${u.顯示名稱} 失敗：${err.message}`);
    }
  });
}

// 安裝每天早上 9 點的觸發器。先移除舊的，避免重複提醒
function setupReminderTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'remindTomorrowEvents')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('remindTomorrowEvents').timeBased().everyDays(1).atHour(9).create();
}

// C5：詳細資訊卡片（含報名進度條）
function eventDetailFlex(e) {
  const pct = Math.min(100, Math.round(e['已報名'] / e['名額'] * 100));
  const full = e['剩餘名額'] === 0;
  return {
    type: 'flex',
    altText: e['名稱'],
    contents: {
      type: 'bubble',
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'md',
        contents: [
          { type: 'text', text: e['名稱'], weight: 'bold', size: 'xl', wrap: true },
          { type: 'text', text: `📅 ${e['日期']}　📍 ${e['地點'] || '未定'}`, size: 'sm', color: '#555555', wrap: true },
          { type: 'separator' },
          { type: 'text', text: e['說明'] || '（尚無說明）', wrap: true },
          { type: 'text', text: `報名進度 ${e['已報名']} / ${e['名額']}（${pct}%）`, size: 'sm', color: '#555555' },
          {
            type: 'box', layout: 'vertical', backgroundColor: '#e8eaed', height: '8px', cornerRadius: '4px',
            contents: [{
              // 進度條：內層方塊的寬度＝報名百分比（至少 1%，0% 時寬度不能為 0）
              type: 'box', layout: 'vertical', width: Math.max(pct, 1) + '%', height: '8px',
              backgroundColor: full ? '#d93025' : '#188038', contents: [],
            }],
          },
          {
            type: 'text', text: full ? '已額滿' : `還有 ${e['剩餘名額']} 個名額`,
            weight: 'bold', color: full ? '#d93025' : '#188038',
          },
        ],
      },
    },
  };
}

// ===== 不用 LINE 也能測試：只印出回覆，不送出 =====
// 需要先在 handleTextMessage() 加入 handleExtraCommands 那一行
function testExtra08() {
  // C1、C2、C5，以及非管理員傳「統計」時應顯示使用說明
  ['我的訂閱', '熱門', '查詢 E002', '統計'].forEach(text => {
    console.log('傳送：' + text);
    simulateText(text);
  });
}
