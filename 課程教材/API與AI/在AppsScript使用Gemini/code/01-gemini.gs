/**
 * 「Gemini 回饋分析」 ｜ Gemini 共用模組（之後的單元會一直重複使用這個檔案）
 *
 *   askGemini(prompt, options)             → 回傳文字
 *   askGeminiJson(prompt, schema, options) → 回傳依照 schema 的物件（結構化輸出）
 *
 * options（都可以省略）：
 *   system   系統指示：設定 AI 的角色與規則
 *   history  對話紀錄：[{ role: 'user' | 'model', text: '...' }]（「LINE 智慧客服」的聊天機器人會用到）
 *   model    指定模型，省略時使用指令碼屬性 GEMINI_MODEL，再沒有就用 DEFAULT_MODEL
 *
 * 使用 Gemini API 的 generateContent 方法（REST）。
 */

// 預設模型：「latest」別名會由 Google 自動指向最新的 Flash 模型。
// 想固定使用某個模型，到指令碼屬性新增 GEMINI_MODEL（例如執行 listGeminiModels() 查到的名稱）。
const DEFAULT_MODEL = 'gemini-flash-latest';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

/**
 * 問 Gemini，回傳文字。
 * @param {string} prompt 提示詞
 * @param {Object} options 選項，見檔案開頭說明
 * @return {string}
 */
function askGemini(prompt, options) {
  const json = callGemini(buildRequest(prompt, options), options);
  return extractText(json);
}

/**
 * 問 Gemini，要求依照 JSON Schema 回傳，並解析成物件。
 * @param {string} prompt 提示詞
 * @param {Object} schema JSON Schema，描述要回傳的欄位與型別
 * @param {Object} options 選項
 * @return {Object}
 */
function askGeminiJson(prompt, schema, options) {
  const body = buildRequest(prompt, options);
  body.generationConfig = {
    responseMimeType: 'application/json', // 要求回傳 JSON
    responseJsonSchema: schema,           // 並且符合這個結構
  };
  const text = extractText(callGemini(body, options));
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error('AI 回傳的不是正確的 JSON：' + text.slice(0, 200));
  }
}

// 組出請求內容
function buildRequest(prompt, options) {
  const opts = options || {};
  const contents = (opts.history || []).map(h => ({ role: h.role, parts: [{ text: h.text }] }));
  contents.push({ role: 'user', parts: [{ text: prompt }] });

  const body = { contents: contents };
  if (opts.system) {
    body.systemInstruction = { parts: [{ text: opts.system }] };
  }
  return body;
}

/**
 * 送出請求。遇到「太頻繁（429）」或「伺服器忙碌（5xx）」時，等待後自動重試。
 */
function callGemini(body, options) {
  const model = (options && options.model) || getGeminiModel();
  const url = `${GEMINI_BASE}/models/${model}:generateContent`;
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': getGeminiKey() }, // 金鑰放在標頭，不放在網址中
      payload: JSON.stringify(body),
      muteHttpExceptions: true,
    });
    const code = res.getResponseCode();
    const text = res.getContentText();

    if (code === 200) return JSON.parse(text);

    const retryable = code === 429 || code >= 500;
    if (retryable && attempt < maxAttempts) {
      const wait = 5000 * attempt * attempt; // 5 秒、20 秒
      console.log(`Gemini 回應 ${code}，${wait / 1000} 秒後重試（第 ${attempt} 次）`);
      Utilities.sleep(wait);
      continue;
    }
    throw new Error(explainGeminiError(code, text, model));
  }
}

// 從回應中取出文字
function extractText(json) {
  if (!json.candidates || json.candidates.length === 0) {
    const reason = json.promptFeedback && json.promptFeedback.blockReason;
    throw new Error('AI 沒有回應' + (reason ? `（提示詞被安全機制阻擋：${reason}）` : ''));
  }
  const candidate = json.candidates[0];
  const parts = (candidate.content && candidate.content.parts) || [];
  const text = parts
    .filter(p => p.text && !p.thought) // 略過「思考摘要」，只取正式回答
    .map(p => p.text)
    .join('');
  if (!text) {
    throw new Error(`AI 沒有回傳文字（結束原因：${candidate.finishReason || '未知'}）`);
  }
  return text.trim();
}

// 把錯誤代碼翻譯成看得懂的中文
function explainGeminiError(code, text, model) {
  let detail = '';
  try { detail = JSON.parse(text).error.message; } catch (e) { detail = text.slice(0, 200); }

  if (code === 400 && /API key/i.test(detail)) return 'Gemini 金鑰無效，請重新設定 GEMINI_API_KEY';
  if (code === 400) return 'Gemini 請求格式錯誤：' + detail;
  if (code === 401) return 'Gemini 金鑰尚未生效或無效。剛建立的金鑰請等一分鐘再試';
  if (code === 403 && /verif/i.test(detail)) return 'Gemini 專案需要驗證，請依訊息中的網址完成驗證：' + detail;
  if (code === 403) return 'Gemini 金鑰沒有權限：' + detail;
  if (code === 404) return `找不到模型「${model}」，請執行 listGeminiModels() 查詢可用的模型名稱`;
  if (code === 429) return 'Gemini 使用量超過限制（請求太頻繁或額度用完），請稍後再試';
  if (code >= 500) return 'Gemini 伺服器忙碌，請稍後再試';
  return `Gemini 錯誤（${code}）：${detail}`;
}

function getGeminiKey() {
  const key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!key) throw new Error('尚未設定 GEMINI_API_KEY，請從選單「AI 工具 → ① 設定 Gemini 金鑰」設定');
  return key;
}

function getGeminiModel() {
  return PropertiesService.getScriptProperties().getProperty('GEMINI_MODEL') || DEFAULT_MODEL;
}

// 測試連線
function testGemini() {
  const answer = askGemini('用一句繁體中文跟我打招呼，並說出你是哪個模型。');
  console.log(`模型：${getGeminiModel()}\n回答：${answer}`);
  return answer;
}

// 列出目前金鑰可以使用、支援 generateContent 的模型
function listGeminiModels() {
  const res = UrlFetchApp.fetch(`${GEMINI_BASE}/models?pageSize=200`, {
    headers: { 'x-goog-api-key': getGeminiKey() },
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) {
    throw new Error(explainGeminiError(res.getResponseCode(), res.getContentText(), '-'));
  }
  const models = JSON.parse(res.getContentText()).models || [];
  models
    .filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') !== -1)
    .forEach(m => console.log(`${m.name.replace('models/', '')}　${m.displayName || ''}`));
  console.log('想固定使用其中一個，把名稱存入指令碼屬性 GEMINI_MODEL');
}
