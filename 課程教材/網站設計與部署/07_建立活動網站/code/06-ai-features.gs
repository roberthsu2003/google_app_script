/**
 * 單元 07 ｜ 給前端介面使用的新功能：儀表板統計、AI 產生活動介紹
 */

/**
 * 儀表板統計（GET ?action=stats）
 * 回傳整體數字，以及每個活動的報名率，方便前端畫圖表。
 */
function getDashboardStats() {
  const events = listEvents();
  const totalSeats = events.reduce((sum, e) => sum + Number(e['名額']), 0);
  const totalSignups = events.reduce((sum, e) => sum + Number(e['已報名']), 0);
  return {
    活動數: events.length,
    總名額: totalSeats,
    總報名人數: totalSignups,
    整體報名率: totalSeats ? Math.round(totalSignups / totalSeats * 100) : 0,
    額滿活動數: events.filter(e => e['剩餘名額'] === 0).length,
    各活動: events.map(e => ({
      編號: e['編號'],
      名稱: e['名稱'],
      日期: e['日期'],
      報名率: Number(e['名額']) ? Math.round(Number(e['已報名']) / Number(e['名額']) * 100) : 0,
    })),
  };
}

/**
 * AI 產生活動介紹（POST，需要金鑰）
 *   方式 1：{ "action": "ai_describe", "key": "...", "data": { "名稱": "...", "日期": "...", "地點": "..." } }
 *           → 用還沒存檔的資料產生（新增活動表單使用）
 *   方式 2：{ "action": "ai_describe", "key": "...", "id": "E001", "save": true }
 *           → 為既有活動產生，save 為 true 時直接寫回「說明」欄
 * 回傳：{ 說明: '...', 標語: '...' }
 */
function aiDescribeEvent(data, id, save) {
  let info = data;
  if (id) info = getEvent(id);
  if (!info || !info['名稱']) throw new Error('需要活動名稱（data.名稱）或活動編號（id）');

  const schema = {
    type: 'object',
    properties: {
      說明: { type: 'string', description: '活動介紹，60 字以內，說明對象與收穫' },
      標語: { type: 'string', description: '吸引人的一句話標語，15 字以內' },
    },
    required: ['說明', '標語'],
  };

  const result = askGeminiJson(
    `請為以下活動撰寫介紹與標語：
名稱：${info['名稱']}
日期：${info['日期'] || '未定'}
地點：${info['地點'] || '未定'}
目前說明：${info['說明'] || '（無）'}`,
    schema,
    { system: '你是活動企劃，使用繁體中文，語氣親切專業。只根據提供的資訊撰寫，不要編造講師姓名、價格等細節。' }
  );

  if (id && save === true) {
    updateEvent(id, { 說明: result.說明 });
  }
  return result;
}

// 不用部署就能測試
function testAiFeatures() {
  console.log(JSON.stringify(getDashboardStats(), null, 2));
  console.log(aiDescribeEvent({ 名稱: 'Google 表單進階應用', 日期: daysFromToday(30), 地點: '線上' })); // daysFromToday 在單元 05 的 00-setup.gs
}
