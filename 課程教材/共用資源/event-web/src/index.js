// 瀏覽器只能選擇指定操作。固定目的地，避免把金鑰送到其他網站。
const reads = ['list', 'get', 'stats'];
const publicWrites = ['register', 'cancel'];
const managed = ['add', 'update', 'delete', 'ai_describe', 'registrations', 'snapshot', 'history'];

function reply(data, status = 200) {
  return Response.json(status === 200 ? { ok: true, data } : { ok: false, error: data },
    { status, headers: { 'Cache-Control': 'no-store' } });
}

async function gas(env, query, body) {
  const url = new URL(env.GAS_URL);
  if (url.origin !== 'https://script.google.com' || !url.pathname.endsWith('/exec')) throw Error();
  url.search = new URLSearchParams(query);
  const res = await fetch(url, body ? {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  } : {});
  if (!res.ok) throw Error();
  return res;
}

// 從 GAS 取得最新數字，避免把瀏覽器自行填入的數字寫入報表。
async function report(env, action) {
  if (action === 'snapshot') {
    const { ok, data } = await (await gas(env, { action: 'stats' })).json();
    if (!ok) return reply('讀取統計失敗', 502);
    await env.DB.prepare(`
      INSERT INTO daily_stats(day, events, seats, signups)
      VALUES(date('now','+8 hours'), ?, ?, ?)
      ON CONFLICT(day) DO UPDATE SET events=excluded.events,
        seats=excluded.seats, signups=excluded.signups
    `).bind(data.活動數, data.總名額, data.總報名人數).run();
  }
  const rows = await env.DB.prepare('SELECT * FROM daily_stats ORDER BY day DESC LIMIT 30').all();
  return reply(rows.results);
}

// LINE 必須先驗原始位元組，再解析 JSON。轉送憑證與管理金鑰分開。
async function webhook(request, env) {
  if (!env.LINE_CHANNEL_SECRET || !env.LINE_RELAY_TOKEN) return reply('尚未設定 LINE', 503);
  const signature = request.headers.get('x-line-signature') || '';
  if (!/^[A-Za-z0-9+/]{43}=$/.test(signature)) return reply('缺少有效簽章', 401);
  const bytes = await request.arrayBuffer();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.LINE_CHANNEL_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify('HMAC', key, Uint8Array.from(atob(signature), c => c.charCodeAt(0)), bytes);
  if (!valid) return reply('簽章不符', 401);
  const { destination, events } = JSON.parse(new TextDecoder().decode(bytes));
  if (!destination || !Array.isArray(events)) return reply('事件格式錯誤', 400);
  const res = await gas(env, {}, { destination, events, relayToken: env.LINE_RELAY_TOKEN });
  return (await res.text()) === 'OK' ? new Response('OK') : reply('轉送未獲確認', 502);
}

async function route(request, env) {
  const { pathname, searchParams } = new URL(request.url);
  const method = request.method;
  if (pathname === '/api/line' && method === 'POST') return webhook(request, env);
  if (pathname !== '/api/events') return reply('找不到路徑', 404);
  let res;
  if (method === 'GET') {
    const action = searchParams.get('action');
    if (!reads.includes(action)) return reply('不支援的查詢', 400);
    res = await gas(env, { action, keyword: searchParams.get('keyword') || '', id: searchParams.get('id') || '' });
  } else if (method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return reply('JSON 格式錯誤', 400); }
    const { action, id, email, eventId, data, save } = body || {};
    // 只轉送業務欄位，禁止透過網站端點夾帶 Webhook 或自訂金鑰。
    const payload = { action, id, email, eventId, data, save };
    if (managed.includes(action)) {
      if (!env.ADMIN_PASSWORD || request.headers.get('x-admin-password') !== env.ADMIN_PASSWORD)
        return reply('需要管理密碼', 403);
      if (action === 'history' || action === 'snapshot') return report(env, action);
      if (!env.EVENTS_API_KEY) return reply('未設定活動金鑰', 503);
      payload.key = env.EVENTS_API_KEY;
    } else if (!publicWrites.includes(action)) return reply('不支援的操作', 400);
    res = await gas(env, {}, payload);
  } else return reply('方法不支援', 405);
  const result = await res.json();
  return result.ok ? reply(result.data) : reply(result.error, 400);
}

export default {
  async fetch(request, env) {
    try { return await route(request, env); }
    catch { return reply('請檢查 GAS 部署、Worker 設定與 D1 資料表', 502); }
  }
};
