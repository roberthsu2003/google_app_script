// LINE 入口：確認訊息真的來自 LINE，才轉送給 Apps Script。
// 三個機密用 wrangler secret put 設定：GAS_URL、LINE_CHANNEL_SECRET、LINE_RELAY_TOKEN

function text(message, status = 200) {
  return new Response(message, {
    status, headers: { 'Content-Type': 'text/plain;charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

// 用 Channel secret 計算原始內容的簽章，和 LINE 附上的簽章比對。
// 內容被改過，或不知道 Channel secret，都會比對失敗。
async function isFromLine(bytes, signature, secret) {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(signature)) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const expected = Uint8Array.from(atob(signature), c => c.charCodeAt(0));
  return crypto.subtle.verify('HMAC', key, expected, bytes);
}

async function webhook(request, env) {
  if (!env.GAS_URL || !env.LINE_CHANNEL_SECRET || !env.LINE_RELAY_TOKEN) {
    return text('Worker 還沒有設定好機密', 503);
  }

  // 先核對原始內容，通過後才解析 JSON
  const bytes = await request.arrayBuffer();
  const signature = request.headers.get('x-line-signature') || '';
  if (!await isFromLine(bytes, signature, env.LINE_CHANNEL_SECRET)) return text('簽章不符', 401);

  const { destination, events } = JSON.parse(new TextDecoder().decode(bytes));
  if (!destination || !Array.isArray(events)) return text('事件格式錯誤', 400);

  // 只轉送到 Google 的網址，並附上轉送憑證，讓 Apps Script 知道是 Worker 送來的
  const url = new URL(env.GAS_URL);
  if (url.origin !== 'https://script.google.com' || !url.pathname.endsWith('/exec')) {
    return text('GAS_URL 不是部署後的網址', 502);
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ destination, events, relayToken: env.LINE_RELAY_TOKEN })
  });
  return res.ok && (await res.text()) === 'OK' ? text('OK') : text('Apps Script 沒有接受這個事件', 502);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/') return text('LINE 入口運作中');
    if (pathname !== '/api/line') return text('找不到路徑', 404);
    if (request.method !== 'POST') return text('方法不支援', 405);
    try {
      return await webhook(request, env);
    } catch {
      return text('請檢查 Apps Script 部署與 Worker 設定', 502);
    }
  }
};
