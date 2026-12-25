# 提示詞 03：文件範本產生 PDF（延伸實作）

> 這段提示詞用來改成自己的文件。`unit03` 已有同名函式，在 `unit03` 使用時，請加一句「直接修改原有函式，不要重複定義」。

## 範本

```
我想用 Google Apps Script 依照 Google 文件範本，
為試算表「通知名單」中的每個人產生 PDF。
範本文件中有 {{姓名}}、{{金額}}、{{截止日}}、{{開立日期}} 等佔位符，
範本文件 ID 存在指令碼屬性 TEMPLATE_ID。

請寫：
1. createPdf(data, folder)：複製範本 → 用 body.replaceText 取代佔位符
   （注意 replaceText 是正規表示式，{ } 要跳脫）→ saveAndClose →
   轉成 PDF 存到 folder → 把文件複本移到垃圾桶 → 回傳 PDF 檔案
2. generatePdfs()：為名單中每個人產生 PDF，存到「單元03練習/繳費通知單」資料夾，
   並把 PDF 網址寫入「PDF」欄（沒有這一欄就新增）
3. 寄送通知信時，把該人的 PDF 當作附件
請加上繁體中文註解。
```

📄 參考答案：[`code/06-pdf-from-template.gs`](../code/06-pdf-from-template.gs)

## 常見應用

- 獎狀、證書、結業證明
- 報價單、收據、繳費單
- 合約、聘書
