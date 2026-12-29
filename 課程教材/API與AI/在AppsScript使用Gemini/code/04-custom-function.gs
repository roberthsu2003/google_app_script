/**
 * 「Gemini 回饋分析」 ｜ 範例 4：在儲存格中使用 AI —— 自訂函式 =AI()
 *
 * 用法：
 *   =AI("翻譯成英文", A2)
 *   =AI("用 10 個字摘要", C2)
 *   =AI("這則留言的情緒是正面、中立還是負面？只回答一個詞", C2)
 *
 * ⚠️ 注意：
 *   - 試算表重新計算時會再次呼叫 AI，因此加上 6 小時快取，同樣的內容不會重複呼叫
 *   - 往下拖曳填滿 100 格 = 同時發出 100 個請求，很容易超過免費額度，請少量使用
 *   - 大量資料請用 analyzeFeedback() 這種「按按鈕逐筆處理」的方式
 */

/**
 * 用 Gemini 處理儲存格內容。
 * @param {string} instruction 指令，例如 "翻譯成英文"
 * @param {string} input 要處理的內容（通常是一個儲存格）
 * @return AI 的回答
 * @customfunction
 */
function AI(instruction, input) {
  if (!instruction) return '';
  if (input === '' || input === undefined) return '';

  const prompt = `${instruction}\n\n內容：${input}\n\n請直接給出結果，不要加任何說明或前言。`;

  // 用提示詞內容產生快取的鑰匙（太長的文字不能直接當鑰匙，所以先轉成雜湊值）
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, prompt, Utilities.Charset.UTF_8);
  const cacheKey = 'ai_' + Utilities.base64Encode(digest);
  const cache = CacheService.getScriptCache();
  const cached = cache.get(cacheKey);
  if (cached !== null) return cached;

  const answer = askGemini(prompt);
  cache.put(cacheKey, answer, 6 * 60 * 60); // 快取 6 小時（上限）
  return answer;
}
