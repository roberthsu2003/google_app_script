/**
 * 單元 10 ｜ 機器人指令
 *
 * 做法和單元 09 相同：固定指令直接回覆，其他文字交給 AI 客服。
 * 這裡把訂便當的指令換成活動，並先處理報名指令（12-line-registration.gs）。
 *
 * 指令一覽：
 *   活動            → 以卡片顯示所有還有名額的活動
 *   查詢 關鍵字     → 搜尋活動（例如「查詢 線上」、「查詢 E003」）
 *   訂閱 / 取消訂閱 → 有新活動時是否要收到通知
 *   我的ID          → 顯示自己的 userId（測試推播用）
 *   說明            → 顯示使用說明
 *   重新開始        → 清除 AI 的對話記憶
 *   真人客服        → 通知管理員
 *   其他文字        → ★ 交給 AI 客服回答（03-ai-chat.gs）
 */

const MAIN_MENU = ['活動', '我的報名', '訂閱', '說明'];

// 指令要「完全相同」才算，例如「活動」是指令，但「活動要帶什麼」會交給 AI

function handleTextMessage(event, text) {
  const userId = event.source.userId;
  const reply = messages => lineReply(event.replyToken, messages);

  // ★ 單元 10：報名相關指令
  if (handleRegistrationCommands(event, text)) return;

  if (text === '活動' || text === '活動列表') {
    const events = listEvents().filter(e => e['剩餘名額'] > 0);
    if (events.length === 0) return reply(textMessage('目前沒有可報名的活動', MAIN_MENU));
    return reply([
      textMessage(`目前有 ${events.length} 個活動可以報名 👇`),
      eventCarousel(events),
    ]);
  }

  if (text.startsWith('查詢')) {
    const keyword = text.replace(/^查詢\s*/, '');
    if (!keyword) return reply(textMessage('請在「查詢」後面加上關鍵字，例如：查詢 線上', MAIN_MENU));

    // 編號直接查單一活動，其他用關鍵字搜尋
    const found = /^E\d{3}$/i.test(keyword)
      ? listEvents().filter(e => e['編號'] === keyword.toUpperCase())
      : listEvents(keyword);
    if (found.length === 0) return reply(textMessage(`找不到和「${keyword}」有關的活動`, MAIN_MENU));
    return reply([textMessage(`找到 ${found.length} 個活動：`), eventCarousel(found)]);
  }

  if (text === '訂閱') {
    upsertUser(userId, { 訂閱: '是' });
    return reply(textMessage('✅ 已訂閱！有新活動時會通知你。', ['取消訂閱', '活動']));
  }

  if (text === '取消訂閱') {
    upsertUser(userId, { 訂閱: '' });
    return reply(textMessage('已取消訂閱。想再收到通知時，傳「訂閱」即可。', MAIN_MENU));
  }

  if (text === '我的ID') {
    return reply(textMessage('你的 userId 是：\n' + userId));
  }

  if (text === '說明') {
    return reply(helpMessage());
  }

  if (text === '重新開始') {
    clearHistory(userId);
    return reply(textMessage('好的，我們重新開始！有什麼想問的嗎？', MAIN_MENU));
  }

  if (text === '真人客服') {
    requestHuman(userId, '（使用者主動要求真人客服）');
    return reply(textMessage('已通知真人客服，我們會盡快回覆你 🙏'));
  }

  // ★ 不是指令：交給 AI 客服
  return handleAiMessage(event, text);
}

// 給選單使用：模擬傳送「活動」
function simulateList() {
  simulateText('活動');
  showSimulation();
}

function welcomeMessage() {
  return [
    textMessage('歡迎加入！我是 AI 學習社的 AI 小幫手 🙌'),
    helpMessage(),
  ];
}

function helpMessage() {
  return textMessage(
    '你可以傳這些指令給我：\n' +
    '📅 活動：看看有哪些活動\n' +
    '🔍 查詢 關鍵字：搜尋活動\n' +
    '📝 報名 編號：例如「報名 E001」\n' +
    '📋 我的報名：查詢、取消報名\n' +
    '🔔 訂閱：有新活動時通知你\n' +
    '🔕 取消訂閱\n' +
    '💬 其他問題直接問我，例如「線上課程要準備什麼？」\n' +
    '🙋 真人客服：轉給工作人員',
    MAIN_MENU
  );
}
