/**
 * 單元 08 ｜ Flex Message：卡片式訊息
 *
 * Flex Message 用 JSON 描述版面（類似網頁的區塊排版）。
 * 可以到 LINE 官方的 Flex Message Simulator（https://developers.line.biz/flex-simulator/）
 * 拖拉設計版面，再把 JSON 複製過來修改。
 */

/**
 * 把活動陣列轉成可以左右滑動的卡片（carousel，最多 12 張）。
 * @param {Object[]} events listEvents() 回傳的活動
 */
function eventCarousel(events) {
  const bubbles = events.slice(0, 12).map(eventBubble);
  return {
    type: 'flex',
    altText: `活動列表（${events.length} 個）`, // 通知列與不支援 Flex 的裝置會顯示這段文字
    contents: { type: 'carousel', contents: bubbles },
  };
}

// 一張活動卡片
function eventBubble(e) {
  const full = e['剩餘名額'] === 0;
  return {
    type: 'bubble',
    size: 'kilo',
    header: {
      type: 'box',
      layout: 'vertical',
      backgroundColor: full ? '#d93025' : '#1a73e8',
      contents: [
        { type: 'text', text: e['編號'], color: '#ffffffcc', size: 'xs' },
        { type: 'text', text: e['名稱'], color: '#ffffff', weight: 'bold', size: 'md', wrap: true },
      ],
    },
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        { type: 'text', text: '📅 ' + e['日期'], size: 'sm', color: '#555555' },
        { type: 'text', text: '📍 ' + (e['地點'] || '未定'), size: 'sm', color: '#555555', wrap: true },
        { type: 'text', text: e['說明'] || '（尚無說明）', size: 'sm', wrap: true, maxLines: 3 },
        {
          type: 'text',
          text: full ? '已額滿' : `剩餘 ${e['剩餘名額']} / ${e['名額']} 位`,
          size: 'sm', weight: 'bold', color: full ? '#d93025' : '#188038',
        },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      contents: [{
        type: 'button',
        style: full ? 'secondary' : 'primary',
        height: 'sm',
        // 按下按鈕 = 使用者傳出「查詢 E001」，機器人就會回覆這個活動
        action: { type: 'message', label: '查看這個活動', text: '查詢 ' + e['編號'] },
      }],
    },
  };
}
