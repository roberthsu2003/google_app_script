# 「HtmlService 內部工具」練習題答案

## A. 觀念題

**A1.** (a) HtmlService　(b) ContentService　(c) HtmlService
人直接操作畫面用 HtmlService，其他程式讀取資料用 ContentService。

**A2.** 不一定。誰能打開由部署時的「誰可以存取」決定。選「所有人」時，知道網址就能使用。

**A3.** `/dev` 執行最新上傳的程式，只有能編輯專案的人可以打開，用來測試。`/exec` 執行部署時的版本，給使用者使用，改程式後要更新版本。

**A4.** 網頁上的限制可以被繞過，例如用開發人員工具修改。寫入試算表之前，一定要在 `.gs` 檔再檢查一次。

**A5.** 名稱以底線結尾的函式，網頁不能用 `google.script.run` 呼叫。這樣能減少別人可以直接執行的函式。

## B. 讀程式

**B1.** 先取得鎖的人領用成功，庫存變成 0。另一個人等到鎖釋放後重新讀取庫存，會看到庫存不足。

**B2.** 不會。失敗時只顯示原因並恢復按鈕，沒有清空表單，可以改完再送出。

**B3.** 畫面停在「處理中…」，按鈕也不會恢復。使用者不知道發生了什麼事。

## C. 實作

**C1.** 在 `index.html` 的 `showSupplies` 中，找到顯示庫存的那一行，換成下列程式：

```javascript
const cell = row.insertCell();
cell.textContent = `${item['庫存']} ${item['單位']}`;
if (item['庫存'] < item['安全庫存']) {
  const mark = document.createElement('span');
  mark.className = 'error';
  mark.textContent = '　需補貨';
  cell.append(mark);
}
```

資料夾庫存 1、安全庫存 5，膠帶庫存 0、安全庫存 2，所以這兩項會出現提醒。

**C2.** 把[答案程式](./answers-unit05A.gs)複製到 `unit05A/gs`。原子筆庫存是 20 時，在編輯器新增下列測試並執行：

```javascript
function testReturn05A() {
  console.log(returnSupply({ id: 'S001', qty: 3, person: '測試甲' }));
}
```

執行記錄應是「已歸還：原子筆 3 支，現在有 23 支」，「領用紀錄」多一筆數量 -3。測完刪除這個測試函式，把庫存改回 20。

**C3.** 使用同一份答案程式的 `onOpen` 和 `openSupplyDialog`。上傳後重新整理試算表，等選單出現再點選「用品管理 → 開啟領用登記」，第一次會要求授權。對話框和網頁使用同一個 `index.html`，但只有能打開試算表的人可以使用。
