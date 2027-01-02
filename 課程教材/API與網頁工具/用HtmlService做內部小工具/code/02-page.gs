/**
 * 「HtmlService 內部工具」 ｜ 網頁的入口
 * 有人打開網址時執行 doGet，把 index.html 的內容送給瀏覽器。
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('辦公用品領用登記')
    // 讓手機用適合的寬度顯示
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
