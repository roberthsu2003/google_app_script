// 「建立型錄網站」：型錄網站的 Worker。
// GET  /api/products    讀取試算表的商品
// POST /api/inquiries   送出詢價，存進 D1
// GET  /api/inquiries   查看詢價單，需要管理密碼

function reply(data, status = 200) {
  const body = status < 400 ? { ok: true, data } : { ok: false, error: data };
  return Response.json(body, { status });
}

// 向 Apps Script 要商品。網址存在 GAS_URL，不寫在程式裡。
async function getProducts(env) {
  const res = await fetch(env.GAS_URL + '?action=list');
  const result = await res.json();
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

async function addInquiry(request, env) {
  const body = await request.json().catch(() => null);
  const company = String(body?.company ?? '').trim();
  const email = String(body?.email ?? '').trim();
  const quantity = Number(body?.quantity);

  // 網頁的檢查可以被略過，所以 Worker 要再檢查一次。
  if (!company || company.length > 50) return reply('請填寫公司名稱', 400);
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100) {
    return reply('電子郵件格式不正確', 400);
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
    return reply('數量要是 1 到 999 的整數', 400);
  }

  // 名稱和價格以試算表為準，不使用網頁送來的數字。
  const product = (await getProducts(env)).find(p => p.編號 === body.productId);
  if (!product) return reply('找不到商品', 400);

  // 問號會依序換成 bind 的內容，使用者輸入的文字不會被當成 SQL 執行。
  const result = await env.DB.prepare(`
    INSERT INTO inquiries
      (product_id, product_name, unit_price, quantity, company, email)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(product.編號, product.名稱, product.價格, quantity, company, email)
    .run();
  return reply({ id: result.meta.last_row_id }, 201);
}

async function listInquiries(request, env) {
  const password = request.headers.get('X-Admin-Password');
  if (!env.ADMIN_PASSWORD || password !== env.ADMIN_PASSWORD) {
    return reply('需要管理密碼', 403);
  }
  const { results } = await env.DB
    .prepare('SELECT * FROM inquiries ORDER BY id DESC LIMIT 50')
    .all();
  return reply(results);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const route = `${request.method} ${pathname}`;
    try {
      if (route === 'GET /api/products') return reply(await getProducts(env));
      if (route === 'POST /api/inquiries') return await addInquiry(request, env);
      if (route === 'GET /api/inquiries') return await listInquiries(request, env);
      return reply('找不到路徑', 404);
    } catch (err) {
      // 詳細原因只留在記錄，不顯示給使用者。
      console.error(err);
      return reply('請檢查 GAS_URL、Apps Script 部署與 D1 資料表', 502);
    }
  },
};
