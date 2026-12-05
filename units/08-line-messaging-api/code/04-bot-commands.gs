/**
 * 單元 08 ｜ 機器人指令：收到文字訊息時要做什麼
 *
 * 指令一覽：
 *   活動            → 以卡片顯示所有還有名額的活動
 *   查詢 關鍵字     → 搜尋活動（例如「查詢 線上」、「查詢 E003」）
 *   訂閱 / 取消訂閱 → 有新活動時是否要收到通知
 *   我的ID          → 顯示自己的 userId（測試推播用）
 *   其他文字        → 顯示使用說明
 */

const MAIN_MENU = ['活動', '查詢 線上', '訂閱', '說明'];

function handleTextMessage(event, text) {
  const userId = event.source.userId;
  const reply = messages => lineReply(event.replyToken, messages);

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

  return reply(helpMessage());
}

function welcomeMessage() {
  return [
    textMessage('歡迎加入！我是活動小幫手 🙌'),
    helpMessage(),
  ];
}

function helpMessage() {
  return textMessage(
    '你可以傳這些指令給我：\n' +
    '📅 活動：看看有哪些活動\n' +
    '🔍 查詢 關鍵字：搜尋活動\n' +
    '🔔 訂閱：有新活動時通知你\n' +
    '🔕 取消訂閱',
    MAIN_MENU
  );
}
