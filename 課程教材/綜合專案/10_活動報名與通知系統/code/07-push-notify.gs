/**
 * 單元 10 ｜ 主動推播：有新活動時通知訂閱者
 *
 * ⚠️ 推播（push）會計入官方帳號每月的訊息額度；回覆（reply）不會。
 *    額度依方案而定，可以用選單「查詢本月推播額度」查看。
 */

// 推播一則測試訊息給所有訂閱者
function pushTestToSubscribers() {
  const subs = getSubscribers();
  let sent = 0;
  subs.forEach(u => {
    try {
      linePush(u.userId, textMessage(`${u.顯示名稱} 你好！這是一則測試推播 🔔`));
      sent += 1;
    } catch (err) {
      console.error(`推播給 ${u.顯示名稱} 失敗：${err.message}`); // 一人失敗，繼續傳給下一位
    }
  });
  showLineResult(`訂閱者 ${subs.length} 位，推播成功 ${sent} 位`);
}

/**
 * 檢查有沒有「還沒通知過」的新活動，有的話推播給訂閱者。
 * 已通知過的活動編號記在指令碼屬性 NOTIFIED_IDS，避免重複通知。
 */
function notifyNewEvents() {
  const props = PropertiesService.getScriptProperties();
  const events = listEvents();
  const notifiedRaw = props.getProperty('NOTIFIED_IDS');

  // 第一次執行：把現有活動都當作「已通知」，只通知之後新增的
  if (notifiedRaw === null) {
    props.setProperty('NOTIFIED_IDS', JSON.stringify(events.map(e => e['編號'])));
    showLineResult('第一次執行：已記錄現有活動，之後新增的活動才會通知');
    return;
  }

  const notified = JSON.parse(notifiedRaw);
  const fresh = events.filter(e => notified.indexOf(e['編號']) === -1);
  if (fresh.length === 0) {
    showLineResult('沒有新活動');
    return;
  }

  const subs = getSubscribers();
  let sent = 0;
  subs.forEach(u => {
    try {
      linePush(u.userId, [textMessage(`🎉 有 ${fresh.length} 個新活動！`), eventCarousel(fresh)]);
      sent += 1;
    } catch (err) {
      console.error(`推播給 ${u.顯示名稱} 失敗：${err.message}`);
    }
  });

  props.setProperty('NOTIFIED_IDS', JSON.stringify(notified.concat(fresh.map(e => e['編號']))));
  showLineResult(`新活動 ${fresh.length} 個，訂閱者 ${subs.length} 位，推播成功 ${sent} 位`);
}

// 每小時自動檢查一次
function setupNotifyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'notifyNewEvents')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('notifyNewEvents').timeBased().everyHours(1).create();
  showLineResult('已安裝：每小時檢查新活動');
}
