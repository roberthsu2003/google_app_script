/**
 * 「LINE 訂便當」 ｜ Flex Message：卡片式訊息
 *
 * Flex Message 用 JSON 描述版面（類似網頁的區塊排版）。
 * 可以到 LINE 官方的 Flex Message Simulator（https://developers.line.biz/flex-simulator/）
 * 拖拉設計版面，再把 JSON 複製過來修改。
 */

/**
 * 把菜單轉成可以左右滑動的卡片（carousel，最多 12 張）。
 * @param {Object[]} items listMenu() 回傳的便當
 */
function menuCarousel(items) {
  return {
    type: 'flex',
    altText: `今日菜單（${items.length} 種）`, // 通知列與不支援 Flex 的裝置會顯示這段文字
    contents: { type: 'carousel', contents: items.slice(0, 12).map(menuBubble) },
  };
}

// 一張便當卡片
function menuBubble(m) {
  return {
    type: 'bubble',
    size: 'micro',
    header: {
      type: 'box',
      layout: 'vertical',
      backgroundColor: '#188038',
      contents: [
        { type: 'text', text: m.代號, color: '#ffffff', size: 'xs' },
        { type: 'text', text: String(m.品名), color: '#ffffff', weight: 'bold', size: 'md', wrap: true },
      ],
    },
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        // text 不能是空字串，沒寫說明時改用替代文字
        { type: 'text', text: String(m.說明 || '（尚無說明）'), size: 'sm', color: '#555555', wrap: true, maxLines: 3 },
        { type: 'text', text: `${m.價格} 元`, size: 'lg', weight: 'bold' },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      contents: [{
        type: 'button',
        style: 'primary',
        color: '#188038',
        height: 'sm',
        // 按下按鈕 = 使用者傳出「訂 A 1」，機器人就會完成訂餐
        action: { type: 'message', label: '訂 1 份', text: `訂 ${m.代號} 1` },
      }],
    },
  };
}
