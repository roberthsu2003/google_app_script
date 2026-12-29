/**
 * 「建立型錄網站」 ｜ 商品 API
 *
 * GET 網址?action=list　回傳所有商品
 * 只提供查詢。需要改價格或庫存時，直接改試算表。
 */

// 可以公開的欄位。「成本」不在清單裡，所以不會出現在網址的回應中。
const PUBLIC_FIELDS = ['編號', '名稱', '分類', '價格', '庫存', '說明'];

function doGet(e) {
  try {
    const action = e && e.parameter && e.parameter.action;
    if (action !== 'list') throw new Error('不支援的查詢，請使用 ?action=list');
    return jsonResponse_({ ok: true, data: listProducts_() });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

// 一次讀取整張工作表，再把每一列變成「欄位名稱：內容」的物件。
function listProducts_() {
  const id = PropertiesService.getScriptProperties()
    .getProperty('CATALOG_SPREADSHEET_ID');
  if (!id) throw new Error('找不到試算表 ID，請先執行 setup07');

  const sheet = SpreadsheetApp.openById(id).getSheetByName(PRODUCT_SHEET);
  if (!sheet) throw new Error('找不到「商品」工作表');

  const [headers, ...rows] = sheet.getDataRange().getValues();
  return rows
    .filter(row => row[headers.indexOf('編號')])
    .map(row => {
      const product = {};
      PUBLIC_FIELDS.forEach(name => {
        product[name] = row[headers.indexOf(name)];
      });
      return product;
    });
}

function jsonResponse_(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// 部署前先在編輯器執行，從執行記錄核對資料。
function testCatalogApi() {
  console.log(doGet({ parameter: { action: 'list' } }).getContent());
}
