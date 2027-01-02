/**
 * 「Web App 與 API 基礎」 ｜ 範例 1：JSON —— 程式之間交換資料的共通格式
 *
 * JSON 長得很像 JavaScript 的物件，但它是「文字」：
 *   物件 → 文字：JSON.stringify(物件)   （送出資料前）
 *   文字 → 物件：JSON.parse(文字)       （收到資料後）
 */

// 1-1：物件與 JSON 文字互相轉換
function demoJson() {
  const event = { 編號: 'E001', 名稱: '入門工作坊', 名額: 30, 線上: false };

  const text = JSON.stringify(event);
  console.log(text);          // {"編號":"E001","名稱":"入門工作坊","名額":30,"線上":false}
  console.log(typeof text);   // string ← 是文字！

  const obj = JSON.parse(text);
  console.log(obj.名稱);       // 入門工作坊
  console.log(typeof obj);    // object

  // 排版好讀的寫法（第三個參數是縮排空格數）
  console.log(JSON.stringify(event, null, 2));
}

// 1-2：API 常見的資料結構 —— 物件裡面有陣列，陣列裡面有物件
function demoNested() {
  const response = {
    ok: true,
    data: [
      { 編號: 'E001', 名稱: '入門工作坊', 名額: 30 },
      { 編號: 'E002', 名稱: '提示詞實戰', 名額: 50 },
    ],
    message: '共 2 筆',
  };

  console.log(response.ok);              // true
  console.log(response.data.length);     // 2
  console.log(response.data[1].名稱);     // 提示詞實戰
  response.data.forEach(e => console.log(`${e.編號} ${e.名稱}`));
}

// 1-3：JSON 的限制 —— 沒有「日期」型別
function demoDate() {
  const obj = { 名稱: '工作坊', 日期: new Date(2027, 0, 9) };
  const text = JSON.stringify(obj);
  console.log(text); // {"名稱":"工作坊","日期":"2027-01-08T16:00:00.000Z"} ← 變成 UTC 時間的文字，還差了 8 小時！

  // 所以 API 回傳日期前，要自己轉成好讀的文字
  const fixed = { 名稱: obj.名稱, 日期: Utilities.formatDate(obj.日期, Session.getScriptTimeZone(), 'yyyy-MM-dd') };
  console.log(JSON.stringify(fixed)); // {"名稱":"工作坊","日期":"2027-01-09"}
}

// 1-4：常見錯誤 —— 解析格式錯誤的 JSON
function demoParseError() {
  const bad = "{名稱: '工作坊'}"; // JSON 的欄位名稱和文字都必須用「雙引號」
  try {
    JSON.parse(bad);
  } catch (err) {
    console.log('解析失敗：' + err.message);
  }
}
