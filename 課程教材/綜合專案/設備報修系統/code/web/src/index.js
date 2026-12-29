// 「設備報修系統」：報修網站的 Worker，也是 LINE 訊息的入口。
//
// 公開　GET  /api/equipment          可以報修的設備
// 　　　POST /api/tickets            送出報修
// 　　　POST /api/tickets/query      用編號和 Email 查進度
// 　　　POST /api/tickets/cancel     用編號和 Email 取消
// 管理　GET  /api/admin/tickets      所有報修
// 　　　POST /api/admin/tickets      更新狀態
// 　　　GET  /api/admin/stats        最近 30 天的統計
// 　　　POST /api/admin/stats        儲存今日統計
// LINE　POST /api/line               驗證簽章後轉送
//
// 機密：GAS_URL、GAS_API_KEY、ADMIN_PASSWORD、LINE_CHANNEL_SECRET、LINE_RELAY_TOKEN

function reply(data, status = 200) {
  const body = status < 400 ? { ok: true, data } : { ok: false, error: data };
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

// 送資料給 Apps Script。只允許送到 Google 的部署網址，避免把金鑰送到別的地方。
async function sendToGas(env, payload) {
  const url = new URL(env.GAS_URL);
  if (url.origin !== 'https://script.google.com' || !url.pathname.endsWith('/exec')) {
    throw new Error('GAS_URL 不是部署後的網址');
  }
  if (!payload) url.search = '?action=equipment';
  const res = await fetch(url, payload && {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Apps Script 回傳 ' + res.status);
  return res;
}

// 執行一項操作，並在這裡加入金鑰。瀏覽器看不到 GAS_API_KEY。
async function run(env, action, data = {}) {
  if (!env.GAS_API_KEY) throw new Error('還沒設定 GAS_API_KEY');
  const res = await sendToGas(env, { ...data, action, key: env.GAS_API_KEY });
  return res.json();
}

const answer = result => result.ok ? reply(result.data) : reply(result.error, 400);

// 每種操作只取需要的欄位，其他內容不轉送。
const PUBLIC_ACTIONS = {
  '/api/tickets': ['create', ['equipmentId', 'problem', 'name', 'email']],
  '/api/tickets/query': ['query', ['id', 'email']],
  '/api/tickets/cancel': ['cancel', ['id', 'email']],
};

async function readFields(request, fields) {
  const body = await request.json().catch(() => null);
  return Object.fromEntries(fields.map(name => [name, String(body?.[name] ?? '')]));
}

// 每天一列：同一天再儲存一次，就更新原本的數字。
async function saveStats(env) {
  const result = await run(env, 'stats');
  if (!result.ok) return answer(result);
  await env.DB.prepare(`
    INSERT INTO daily_stats (day, total, open)
    VALUES (date('now', '+8 hours'), ?, ?)
    ON CONFLICT (day) DO UPDATE SET total = excluded.total, open = excluded.open
  `).bind(result.data.全部, result.data.未結案).run();
  return listStats(env);
}

async function listStats(env) {
  const { results } = await env.DB
    .prepare('SELECT day, total, open FROM daily_stats ORDER BY day DESC LIMIT 30').all();
  return reply(results);
}

async function admin(request, env, route) {
  const password = request.headers.get('X-Admin-Password');
  if (!env.ADMIN_PASSWORD || password !== env.ADMIN_PASSWORD) return reply('需要管理密碼', 403);
  if (route === 'GET /api/admin/tickets') return answer(await run(env, 'list'));
  if (route === 'POST /api/admin/tickets') {
    return answer(await run(env, 'update', await readFields(request, ['id', 'status', 'note'])));
  }
  if (route === 'GET /api/admin/stats') return listStats(env);
  if (route === 'POST /api/admin/stats') return saveStats(env);
  return reply('找不到路徑', 404);
}

// 用 Channel secret 核對簽章，確認訊息真的來自 LINE（和「LINE 訂便當」相同）。
async function isFromLine(bytes, signature, secret) {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(signature)) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const expected = Uint8Array.from(atob(signature), c => c.charCodeAt(0));
  return crypto.subtle.verify('HMAC', key, expected, bytes);
}

async function webhook(request, env) {
  if (!env.LINE_CHANNEL_SECRET || !env.LINE_RELAY_TOKEN) return reply('還沒有設定 LINE', 503);
  const bytes = await request.arrayBuffer();
  const signature = request.headers.get('x-line-signature') || '';
  if (!await isFromLine(bytes, signature, env.LINE_CHANNEL_SECRET)) return reply('簽章不符', 401);

  const { destination, events } = JSON.parse(new TextDecoder().decode(bytes));
  if (!destination || !Array.isArray(events)) return reply('事件格式錯誤', 400);
  const res = await sendToGas(env, { destination, events, relayToken: env.LINE_RELAY_TOKEN });
  return (await res.text()) === 'OK' ? new Response('OK') : reply('Apps Script 沒有接受這個事件', 502);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const route = `${request.method} ${pathname}`;
    try {
      if (route === 'GET /api/equipment') return answer(await (await sendToGas(env)).json());
      if (route === 'POST /api/line') return await webhook(request, env);
      if (pathname.startsWith('/api/admin/')) return await admin(request, env, route);
      if (request.method === 'POST' && Object.hasOwn(PUBLIC_ACTIONS, pathname)) {
        const [action, fields] = PUBLIC_ACTIONS[pathname];
        return answer(await run(env, action, await readFields(request, fields)));
      }
      return reply('找不到路徑', 404);
    } catch (err) {
      // 詳細原因只留在記錄，不顯示給使用者。
      console.error(err);
      return reply('請檢查 Apps Script 部署、Worker 設定與 D1 資料表', 502);
    }
  },
};
