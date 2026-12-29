// 「Cloudflare MCP 與 Wrangler」：練習用的報名率查詢。E003 故意沒有名額，用來產生一筆錯誤記錄。
const EVENTS = {
  E001: { 名稱: '試算表入門', 名額: 30, 已報名: 24 },
  E002: { 名稱: 'AI 提示詞工作坊', 名額: 20, 已報名: 9 },
  E003: { 名稱: 'LINE 機器人實作', 名額: null, 已報名: 5 },
};

// 計算報名率。沒有名額就停止，錯誤裡寫明是哪一場。
function getRate(id) {
  const event = EVENTS[id];
  if (!event.名額) throw new Error(`${id} 沒有設定名額`);
  return Math.round((event.已報名 / event.名額) * 100);
}

export default {
  async fetch(request) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === '/') return new Response('報名率查詢運作中');
    if (pathname !== '/api/rate') return Response.json({ ok: false, error: '找不到路徑' }, { status: 404 });

    const id = searchParams.get('id');
    if (!Object.hasOwn(EVENTS, id ?? '')) return Response.json({ ok: false, error: '找不到活動' }, { status: 404 });
    try {
      return Response.json({ ok: true, data: { 活動編號: id, 活動名稱: EVENTS[id].名稱, 報名率: getRate(id) } });
    } catch (err) {
      // 詳細原因只留在記錄，不顯示給使用者。
      console.error(err.message);
      return Response.json({ ok: false, error: '系統忙碌中，請稍後再試' }, { status: 500 });
    }
  },
};
