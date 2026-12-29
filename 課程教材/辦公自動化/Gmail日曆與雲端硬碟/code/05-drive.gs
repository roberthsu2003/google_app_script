/**
 * 「Gmail、日曆與雲端硬碟」 ｜ 範例 5：Google 雲端硬碟
 * 所有範例都在「郵件日曆練習」資料夾中操作，不會動到你其他的檔案。
 */

const PRACTICE_FOLDER = '郵件日曆練習';

/**
 * 取得指定名稱的資料夾，不存在就建立。
 * @param {string} name 資料夾名稱
 * @param {Folder} parent 上層資料夾（省略時為「我的雲端硬碟」根目錄）
 */
function getOrCreateFolder(name, parent) {
  const where = parent || DriveApp.getRootFolder();
  const found = where.getFoldersByName(name); // 回傳「迭代器」，要用 hasNext/next 取出
  return found.hasNext() ? found.next() : where.createFolder(name);
}

// 5-1：建立資料夾與文字檔
function demoCreate() {
  const folder = getOrCreateFolder(PRACTICE_FOLDER);
  folder.createFile('說明.txt', '這是程式建立的檔案。\n建立時間：' + new Date());
  console.log('資料夾網址：' + folder.getUrl());
}

// 5-2：列出資料夾中的檔案（迭代器的用法）
function demoListFiles() {
  const folder = getOrCreateFolder(PRACTICE_FOLDER);
  const files = folder.getFiles();
  while (files.hasNext()) {          // 還有下一個嗎？
    const file = files.next();       // 取出下一個
    console.log(`${file.getName()} | ${file.getMimeType()} | ${file.getSize()} bytes`);
  }
}

// 5-3：建立子資料夾並移動檔案 —— 依年月分類
function demoOrganize() {
  const folder = getOrCreateFolder(PRACTICE_FOLDER);
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const ym = Utilities.formatDate(file.getDateCreated(), Session.getScriptTimeZone(), 'yyyy-MM');
    const sub = getOrCreateFolder(ym, folder);
    file.moveTo(sub);
    console.log(`${file.getName()} → ${ym}/`);
  }
}

// 5-4：搜尋檔案（搜尋語法：title contains、mimeType、modifiedDate 等）
function demoSearchFiles() {
  const files = DriveApp.searchFiles('title contains "單元" and trashed = false');
  let n = 0;
  while (files.hasNext() && n < 10) {
    console.log(files.next().getName());
    n++;
  }
}

// 5-5：分享設定 —— 讓「知道連結的人」可以檢視
function demoShare() {
  const folder = getOrCreateFolder(PRACTICE_FOLDER);
  const file = folder.createFile('分享測試.txt', '任何知道連結的人都可以看到這個檔案');
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  console.log('分享連結：' + file.getUrl());
  // ⚠️ 正式資料請謹慎使用「知道連結的人」，也可以改用 file.addViewer('someone@example.com')
}
