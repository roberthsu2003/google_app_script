/**
 * 「LINE 訂便當」 ｜ 主動推播：提醒還沒訂便當的人
 *
 * ⚠️ 推播（push）會計入官方帳號每月的訊息額度；回覆（reply）不會。
 *    額度依方案而定，可以用選單「查詢本月推播額度」查看。
 */

/**
 * 找出要提醒的人：已訂閱、今天還沒訂、今天還沒提醒過。
 * 今天提醒過的 userId 記在指令碼屬性 LUNCH_REMINDED，隔天自動重新計算。
 */
function getReminderTargets() {
  const ordered = listTodayOrders().map(o => o.userId);
  const reminded = getRemindedToday_();
  return getSubscribers().filter(u => !ordered.includes(u.userId) && !reminded.includes(u.userId));
}

// 預覽：只列出名單，不推播
function previewLunchReminder() {
  const targets = getReminderTargets();
  const names = targets.map(u => u.顯示名稱 || '（沒有名稱）').join('、');
  showLineResult(targets.length ? `會提醒 ${targets.length} 位：${names}` : '沒有需要提醒的人');
}

// 推播提醒（會真的送出，並計入額度）
function remindNotOrdered() {
  if (!isLunchOpen()) return showLineResult('已經過了截止時間，不再提醒');
  const targets = getReminderTargets();
  if (targets.length === 0) return showLineResult('沒有需要提醒的人');

  const message = textMessage(`🍱 你今天還沒訂便當，${getLunchConfig('截止時間')} 截止。`, ['菜單']);
  let sent = 0;
  targets.forEach(u => {
    try {
      linePush(u.userId, message);
      sent += 1;
      markReminded_(u.userId);   // 送出一位記一位，中途停止也不會重複提醒
    } catch (err) {
      console.error(`提醒 ${u.顯示名稱} 失敗：${err.message}`); // 一人失敗，繼續傳給下一位
    }
  });
  showLineResult(`需要提醒 ${targets.length} 位，推播成功 ${sent} 位`);
}

// 給觸發器使用：週六、週日不提醒
function dailyLunchReminder() {
  const day = Number(Utilities.formatDate(new Date(), 'Asia/Taipei', 'u')); // 1＝週一 … 7＝週日
  if (day > 5) return console.log('週末不提醒');
  remindNotOrdered();
}

// 每天早上 9 點到 10 點之間執行。先移除舊的，避免重複提醒
function setupReminderTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'dailyLunchReminder')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyLunchReminder').timeBased().everyDays(1).atHour(9).inTimezone('Asia/Taipei').create();
  showLineResult('已安裝：平日早上 9 點到 10 點之間提醒');
}

function getRemindedToday_() {
  const raw = PropertiesService.getScriptProperties().getProperty('LUNCH_REMINDED');
  const saved = raw ? JSON.parse(raw) : {};
  return saved.day === lunchToday() ? saved.ids : [];
}

function markReminded_(userId) {
  const ids = getRemindedToday_().concat(userId);
  PropertiesService.getScriptProperties()
    .setProperty('LUNCH_REMINDED', JSON.stringify({ day: lunchToday(), ids: ids }));
}
