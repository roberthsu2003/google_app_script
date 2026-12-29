// 用模擬的 Apps Script 和記憶體資料庫測試 Worker，不會連到 Google、LINE 或 Cloudflare。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';

const sql = readFileSync(new URL('../migrations/0001_daily_stats.sql', import.meta.url), 'utf8');

function setup(t, answer = { ok: true, data: { 全部: 4, 未結案: 3 } }) {
  const db = new DatabaseSync(':memory:');
  db.exec(sql);
  const DB = { prepare(text) {
    const stmt = db.prepare(text);
    return { bind: (...args) => ({ run: () => stmt.run(...args) }), all: () => ({ results: stmt.all() }) };
  } };
  const sent = [];
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const body = options && JSON.parse(options.body);
    sent.push({ url: String(url), body });
    return body?.events ? new Response('OK') : Response.json(answer);
  });
  const env = { DB, GAS_URL: 'https://script.google.com/macros/s/TEST/exec', GAS_API_KEY: 'key',
    ADMIN_PASSWORD: 'example', LINE_CHANNEL_SECRET: 'secret', LINE_RELAY_TOKEN: 'relay' };
  const call = (path, options, config = env) =>
    worker.fetch(new Request('https://example.com' + path, options), config);
  const post = (path, body, headers = {}) =>
    call(path, { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { env, sent, call, post };
}

test('報修只轉送需要的欄位，由 Worker 加入金鑰', async t => {
  const { sent, call, post } = setup(t);
  assert.equal((await call('/api/equipment')).status, 200);
  assert.match(sent[0].url, /\?action=equipment$/);
  await post('/api/tickets', { equipmentId: 'EQ01', problem: '沒有畫面', name: '測試甲',
    email: 'a@example.com', userId: 'U1', action: 'list', key: 'x' });
  assert.deepEqual(sent[1].body, { equipmentId: 'EQ01', problem: '沒有畫面', name: '測試甲',
    email: 'a@example.com', action: 'create', key: 'key' });
  assert.equal((await call('/api/other')).status, 404);
});

test('違反規則回傳 400，設定錯誤回傳 502', async t => {
  const { env, sent, call, post } = setup(t, { ok: false, error: '已有人報修' });
  const res = await post('/api/tickets', { equipmentId: 'EQ03' });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, '已有人報修');
  const before = sent.length;
  const wrong = await call('/api/equipment', {}, { ...env, GAS_URL: 'https://example.com/exec' });
  assert.equal(wrong.status, 502);
  assert.equal(sent.length, before); // 網址不對就不送出
});

test('密碼正確才能管理，同一天的統計只有一列', async t => {
  const { env, sent, call, post } = setup(t);
  const password = { 'X-Admin-Password': 'example' };
  for (const path of ['/api/admin/tickets', '/api/admin/stats']) {
    assert.equal((await call(path)).status, 403);
    assert.equal((await post(path, {}, { 'X-Admin-Password': 'wrong' })).status, 403);
  }
  const empty = { headers: { 'X-Admin-Password': '' } };
  assert.equal((await call('/api/admin/tickets', empty, { ...env, ADMIN_PASSWORD: '' })).status, 403);
  assert.equal(sent.length, 0);

  assert.equal((await call('/api/admin/tickets', { headers: password })).status, 200);
  await post('/api/admin/tickets', { id: 'F001', status: '處理中', note: '' }, password);
  assert.deepEqual(sent.at(-1).body, { id: 'F001', status: '處理中', note: '', action: 'update', key: 'key' });
  await post('/api/admin/stats', {}, password);
  const { data } = await (await post('/api/admin/stats', {}, password)).json();
  assert.equal(data.length, 1);
  assert.equal(data[0].open, 3);
});

test('LINE 簽章正確才轉送', async t => {
  const { env, sent, call, post } = setup(t);
  const body = JSON.stringify({ destination: 'U1', events: [] });
  const sign = text => ({ 'x-line-signature': createHmac('sha256', 'secret').update(text).digest('base64') });
  assert.equal((await post('/api/line', body)).status, 401);
  assert.equal((await post('/api/line', body + ' ', sign(body))).status, 401);
  assert.equal(sent.length, 0);
  assert.equal((await post('/api/line', body, sign(body))).status, 200);
  assert.equal(sent[0].body.relayToken, 'relay');
  const noLine = await call('/api/line', { method: 'POST', body }, { ...env, LINE_RELAY_TOKEN: '' });
  assert.equal(noLine.status, 503);
});
