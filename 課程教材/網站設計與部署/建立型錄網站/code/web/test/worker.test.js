// 用模擬的商品和記憶體資料庫測試 Worker，不會連到 Google 或 Cloudflare。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';

const sql = readFileSync(new URL('../migrations/0001_inquiries.sql', import.meta.url), 'utf8');

function setup(t) {
  const db = new DatabaseSync(':memory:');
  db.exec(sql);
  const DB = { prepare(text) {
    const stmt = db.prepare(text);
    return {
      bind: (...args) => ({
        run: () => ({ meta: { last_row_id: Number(stmt.run(...args).lastInsertRowid) } }),
      }),
      all: () => ({ results: stmt.all() }),
    };
  } };
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    ok: true, data: [{ 編號: 'P004', 名稱: '無線滑鼠', 價格: 690, 庫存: 45 }],
  }));
  return { DB, GAS_URL: 'https://example.com/exec', ADMIN_PASSWORD: 'example' };
}

const call = (env, path, options) =>
  worker.fetch(new Request('https://example.com' + path, options), env);
const send = (env, body) =>
  call(env, '/api/inquiries', { method: 'POST', body: JSON.stringify(body) });
const good = { productId: 'P004', quantity: 2, company: '測試公司', email: 'a@example.com' };

test('讀得到商品，其他路徑回傳 404', async t => {
  const env = setup(t);
  assert.equal((await (await call(env, '/api/products')).json()).data.length, 1);
  assert.equal((await call(env, '/api/other')).status, 404);
});

test('詢價單使用試算表的名稱和價格', async t => {
  const env = setup(t);
  const res = await send(env, { ...good, unit_price: 1, product_name: '假的' });
  assert.equal(res.status, 201);
  const [row] = env.DB.prepare('SELECT * FROM inquiries').all().results;
  assert.equal(row.unit_price, 690);
  assert.equal(row.product_name, '無線滑鼠');
});

test('不正確的詢價不會存進資料庫', async t => {
  const env = setup(t);
  for (const wrong of [{ quantity: 0 }, { quantity: 1.5 }, { company: ' ' },
    { email: 'abc' }, { productId: 'P999' }]) {
    assert.equal((await send(env, { ...good, ...wrong })).status, 400);
  }
  assert.equal((await call(env, '/api/inquiries', { method: 'POST', body: 'x' })).status, 400);
  assert.equal(env.DB.prepare('SELECT * FROM inquiries').all().results.length, 0);
});

test('密碼正確才能查看詢價單', async t => {
  const env = setup(t);
  await send(env, good);
  const read = (config, password) =>
    call(config, '/api/inquiries', { headers: { 'X-Admin-Password': password } });
  assert.equal((await call(env, '/api/inquiries')).status, 403);
  assert.equal((await read(env, 'wrong')).status, 403);
  assert.equal((await read({ ...env, ADMIN_PASSWORD: '' }, '')).status, 403);
  assert.equal((await (await read(env, 'example')).json()).data.length, 1);
});
