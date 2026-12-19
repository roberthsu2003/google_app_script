import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';

// 測試使用記憶體資料庫與模擬回應，不連到 Google 或 LINE。
const env = { GAS_URL: 'https://script.google.com/macros/s/test/exec',
  ADMIN_PASSWORD: 'example', EVENTS_API_KEY: 'test-key', LINE_CHANNEL_SECRET: 'test', LINE_RELAY_TOKEN: 'relay' };
const admin = { 'X-Admin-Password': env.ADMIN_PASSWORD };
function send(body, headers = {}, path = '/api/events', config = env) {
  return worker.fetch(new Request('https://example.org' + path, {
    method: 'POST', headers, body: JSON.stringify(body)
  }), config);
}

test('未授權、未配置或未知操作都不能轉送', async () => {
  for (const action of ['add','update','delete','ai_describe','registrations','snapshot','history']) {
    assert.equal((await send({ action })).status, 403);
    assert.equal((await send({ action }, admin, '/api/events', {})).status, 403);
  }
  assert.equal((await send({ action: 'unknown' }, admin)).status, 400);
});

test('公開報名與取消不夾帶金鑰，管理操作由 Worker 加入金鑰', async t => {
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.href, env.GAS_URL);
    sent.push(JSON.parse(options.body));
    return Response.json({ ok: true, data: [] });
  });
  for (const action of ['register','cancel','registrations'])
    await send({ action, events: [], destination: 'x', key: 'ignored' }, admin);
  assert.deepEqual(sent, [{ action:'register' }, { action:'cancel' },
    { action:'registrations', key:env.EVENTS_API_KEY }]);
});

test('相同日期更新同一列，讀取歷史不再呼叫 GAS', async t => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../migrations/0001_daily_stats.sql', import.meta.url), 'utf8'));
  // 在本機用 SQLite 執行與 D1 相同的 SQL。
  const DB = { prepare(sql) {
    const stmt = db.prepare(sql);
    return { bind: (...args) => ({ run: () => stmt.run(...args) }), all: () => ({ results: stmt.all() }) };
  }};
  let count = 0;
  t.mock.method(globalThis, 'fetch', async () => Response.json({ ok:true,
    data:{ 活動數:6, 總名額:270, 總報名人數:++count } }));
  for (const action of ['snapshot','snapshot','history']) {
    const { data } = await (await send({ action }, admin, '/api/events', { ...env, DB })).json();
    assert.equal(data.length, 1);
    assert.equal(data[0].signups, count);
  }
  assert.equal(count, 2);
  db.close();
});

test('只轉送通過原文簽章驗證的 LINE 事件', async t => {
  const body = { destination:'U123', events:[] };
  const headers = { 'X-Line-Signature': createHmac('sha256', env.LINE_CHANNEL_SECRET)
    .update(JSON.stringify(body)).digest('base64') };
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response('OK'));
  assert.equal((await send(body, {}, '/api/line')).status, 401);
  assert.equal((await send({ ...body, events:[{}] }, headers, '/api/line')).status, 401);
  assert.equal((await send(body, headers, '/api/line')).status, 200);
  assert.equal(mock.mock.callCount(), 1);
  assert.deepEqual(JSON.parse(mock.mock.calls[0].arguments[1].body), { ...body, relayToken:env.LINE_RELAY_TOKEN });
});
