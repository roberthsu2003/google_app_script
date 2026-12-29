import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import worker from '../src/index.js';

// 測試使用假機密與模擬回應，不會連到 LINE 或 Google。
const env = {
  GAS_URL: 'https://script.google.com/macros/s/test/exec',
  LINE_CHANNEL_SECRET: 'test-secret', LINE_RELAY_TOKEN: 'test-relay'
};
const body = { destination: 'U123', events: [] };
const signed = { 'X-Line-Signature': createHmac('sha256', env.LINE_CHANNEL_SECRET)
  .update(JSON.stringify(body)).digest('base64') };

function send(data, headers = {}, config = env) {
  return worker.fetch(new Request('https://example.org/api/line', {
    method: 'POST', headers, body: JSON.stringify(data)
  }), config);
}

test('只有簽章正確的事件會轉送', async t => {
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response('OK'));
  assert.equal((await send(body)).status, 401);                             // 沒有簽章
  assert.equal((await send({ ...body, events: [{}] }, signed)).status, 401); // 內容被更動
  assert.equal(mock.mock.callCount(), 0);
  assert.equal((await send(body, signed)).status, 200);                     // 簽章與內容相符
  assert.equal(mock.mock.callCount(), 1);
  assert.deepEqual(JSON.parse(mock.mock.calls[0].arguments[1].body),
    { ...body, relayToken: env.LINE_RELAY_TOKEN });
});

test('Apps Script 拒絕，或機密沒設定時，不會回報成功', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('ignored'));
  assert.equal((await send(body, signed)).status, 502);
  assert.equal((await send(body, signed, {})).status, 503);
  assert.equal((await send(body, signed, { ...env, GAS_URL: 'https://example.com/exec' })).status, 502);
});

test('首頁可以確認部署，其他路徑會拒絕', async () => {
  const get = path => worker.fetch(new Request('https://example.org' + path), env);
  assert.equal((await get('/')).status, 200);
  assert.equal((await get('/api/line')).status, 405);
  assert.equal((await get('/other')).status, 404);
});
