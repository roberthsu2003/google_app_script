/**
 * 「LINE 智慧客服」 ｜ 對話記憶：讓 AI 記得最近幾句話（「設備報修系統」使用同一個檔案）
 *
 * Gemini 本身不會記得上一次的對話，每次呼叫都是全新的。
 * 想讓它理解「那第二個呢？」這種問題，就要把最近的對話一起送過去（options.history）。
 *
 * 用 CacheService 依 userId 保存，30 分鐘沒有互動就自動清除。
 */

const MEMORY_TURNS = 5;          // 保存最近 5 輪（一問一答算一輪）
const MEMORY_SECONDS = 30 * 60;  // 30 分鐘

// 取得某位使用者的對話紀錄：[{ role: 'user', text }, { role: 'model', text }, ...]
function getHistory(userId) {
  const raw = CacheService.getScriptCache().get('chat_' + userId);
  return raw ? JSON.parse(raw) : [];
}

// 存入一輪對話，只保留最近 MEMORY_TURNS 輪
function saveTurn(userId, question, answer) {
  const history = getHistory(userId);
  history.push({ role: 'user', text: question }, { role: 'model', text: answer });
  const recent = history.slice(-MEMORY_TURNS * 2);
  CacheService.getScriptCache().put('chat_' + userId, JSON.stringify(recent), MEMORY_SECONDS);
}

function clearHistory(userId) {
  CacheService.getScriptCache().remove('chat_' + userId);
}
