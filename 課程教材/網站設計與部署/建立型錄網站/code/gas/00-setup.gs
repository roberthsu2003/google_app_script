/**
 * 「建立型錄網站」 ｜ 準備範例資料
 *
 * 執行 setup07()：
 *   1. 建立「商品」工作表，放入 6 筆虛構商品
 *   2. 記下試算表 ID，部署後的網址才知道要讀哪一份試算表
 * 「商品」工作表已有資料時會停止，不會覆蓋。
 */

const PRODUCT_SHEET = '商品';

// 每筆商品：[編號, 名稱, 分類, 價格, 庫存, 說明, 成本]
const SAMPLE_PRODUCTS = [
  ['P001', '人體工學椅', '辦公家具', 4800, 12, '可調整椅背與扶手高度', 3100],
  ['P002', '電動升降桌', '辦公家具', 12800, 3, '桌面寬 140 公分，可記憶高度', 8900],
  ['P003', '27 吋螢幕', '電腦周邊', 6500, 0, '可旋轉直立，附 USB-C 接頭', 4700],
  ['P004', '無線滑鼠', '電腦周邊', 690, 45, '靜音按鍵，可連接兩台電腦', 380],
  ['P005', 'A4 影印紙', '文具耗材', 550, 80, '一箱 5 包，每包 500 張', 410],
  ['P006', '白板筆組', '文具耗材', 180, 26, '黑、藍、紅、綠各一支', 95],
];

function setup07() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從試算表的「擴充功能 → Apps Script」開啟專案再執行');

  const sheet = ss.getSheetByName(PRODUCT_SHEET) || ss.insertSheet(PRODUCT_SHEET);
  if (sheet.getLastRow() > 0) {
    throw new Error('「商品」工作表已有資料。要重建時，請先自己刪除這張工作表');
  }

  const data = [['編號', '名稱', '分類', '價格', '庫存', '說明', '成本']]
    .concat(SAMPLE_PRODUCTS);
  sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
  sheet.getRange(1, 1, 1, data[0].length)
    .setFontWeight('bold')
    .setBackground('#cfe2f3');
  sheet.setFrozenRows(1);

  PropertiesService.getScriptProperties()
    .setProperty('CATALOG_SPREADSHEET_ID', ss.getId());
  console.log('已建立 6 筆商品');
}
