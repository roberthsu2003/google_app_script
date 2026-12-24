// 建立一個 Apps Script 專案資料夾，並下載線上的程式
// 用法（在課程資料夾 gas-course 執行）：npm run new -- unit02 <指令碼 ID 或編輯器網址>
//
// 做三件事：
// 1. 建立子資料夾，用 clasp clone-script 下載 Apps Script 專案
// 2. 在 .clasp.json 設定 scriptExtensions，讓之後 pull 下來的檔案維持 .gs（和課程程式一致）
// 3. 把剛下載的 .js 檔改名成 .gs（例如「程式碼.js」→「程式碼.gs」）

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const [folder, idOrUrl] = process.argv.slice(2);
if (!folder || !idOrUrl) {
  console.log('用法：npm run new -- <資料夾名稱> <指令碼 ID 或 Apps Script 編輯器網址>');
  console.log('例如：npm run new -- unit02 1AbCdEf...');
  process.exit(1);
}

// 可以貼指令碼 ID，也可以直接貼編輯器網址（…/projects/<ID>/edit）
const match = String(idOrUrl).match(/[-\w]{25,}/);
if (!match) {
  console.log('看不出指令碼 ID。請到 Apps Script「專案設定」複製「指令碼 ID」。');
  process.exit(1);
}
const scriptId = match[0];

const dir = path.resolve(process.cwd(), folder);
if (fs.existsSync(dir) && fs.readdirSync(dir).length > 0) {
  console.log(`資料夾 ${folder} 已經有檔案。每個 Apps Script 專案要用一個新的空資料夾。`);
  process.exit(1);
}
fs.mkdirSync(dir, { recursive: true });

console.log(`下載 Apps Script 專案到 ${folder} ……`);
const result = spawnSync('npx', ['clasp', 'clone-script', scriptId], {
  cwd: dir,
  stdio: 'inherit',
  shell: process.platform === 'win32', // Windows 要透過命令提示字元執行 npx
});
if (result.status !== 0) {
  console.log('\n下載失敗。常見原因：還沒執行 npx clasp login、沒有開啟 Apps Script API、指令碼 ID 貼錯。');
  process.exit(1);
}

// 讓 pull 下來的檔案也用 .gs
const configPath = path.join(dir, '.clasp.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
config.scriptExtensions = ['.gs', '.js'];
fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');

// 剛下載的 .js 改名成 .gs
function renameJsToGs(current) {
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && !entry.name.startsWith('.')) renameJsToGs(full);
    } else if (entry.name.endsWith('.js')) {
      fs.renameSync(full, full.slice(0, -3) + '.gs');
    }
  }
}
renameJsToGs(dir);

console.log(`\n完成！${folder} 已經對應到這個 Apps Script 專案。接下來：`);
console.log(`1. 把課程的 .gs 檔複製到 ${folder} 資料夾（只複製 .gs）`);
console.log(`2. cd ${folder}`);
console.log('3. npx clasp push');
