// 「建立型錄網站」：型錄網站的 Worker。
// GET  /api/products    讀取試算表的商品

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

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const route = `${request.method} ${pathname}`;
    try {
      if (route === 'GET /api/products') return reply(await getProducts(env));
      return reply('找不到路徑', 404);
    } catch (err) {
      // 詳細原因只留在記錄，不顯示給使用者。
      console.error(err);
      return reply('請檢查 GAS_URL 與 Apps Script 部署', 502);
    }
  },
};
