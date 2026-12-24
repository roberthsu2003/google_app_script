---
# ============================================================
# DESIGN.md 標準範本（依照 Google 官方開放規格）
# 井字號（#）為結構說明，實際產出時可保留簡要註解或移除說明文字。
# ============================================================
version: alpha
name: 木日老宅咖啡設計系統          # 最重要：代表這套設計系統的名稱，可使用繁體中文（如：木日老宅咖啡設計系統、木日 Kibi）
description: 一句話說明這個網站的風格定位、使用情境與整體感覺

colors:                          # 色碼建議使用 #RRGGBB；不可使用純黑 #000000
  primary: "#8B5E3C"             # 品牌主色：主要按鈕、主要文字連結
  primary-hover: "#734C2F"       # 主要按鈕滑鼠移上狀態
  on-primary: "#FFFFFF"          # 放在主色上的文字顏色
  accent: "#A8601E"              # 強調色：重點標籤或徽章，少量使用
  surface: "#FAF8F5"             # 頁面主底色
  surface-alt: "#F2ECE4"         # 交替區塊底色
  surface-card: "#FFFFFF"        # 卡片底色
  text: "#1E1B18"                # 主要文字色（深灰或深褐，不可用純黑 #000000）
  text-muted: "#6B655E"          # 次要文字色：日期、輔助說明
  border: "#E5DFD7"              # 細框線、分隔線
  danger: "#B3261E"              # 錯誤與警告訊息色

typography:                      # 建議「英文字型在前、繁體中文字型在後」，一律寫工具認得的英文正式字型名
  display:                       # 主視覺大標題
    fontFamily: "'Playfair Display', 'Noto Serif TC', serif"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1.15
  headline:                      # 區塊標題
    fontFamily: "'Playfair Display', 'Noto Serif TC', serif"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.25
  title:                         # 卡片標題
    fontFamily: "'Plus Jakarta Sans', 'Noto Sans TC', sans-serif"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.4
  body:                          # 內文
    fontFamily: "'Plus Jakarta Sans', 'Noto Sans TC', sans-serif"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.7
  label:                         # 按鈕、標籤
    fontFamily: "'Plus Jakarta Sans', 'Noto Sans TC', sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4

rounded:                         # 圓角（不可改名為 borderRadius）
  sm: 4px
  md: 8px
  lg: 16px
  full: 999px

spacing:                         # 間距
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  section: 96px                  # 大區塊之間的上下留白

components:                      # 元件；所有顏色、字型、圓角需使用 "{群組.名稱}" 引用上方 Token
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 14px
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  tag-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: 24px
  card-meta:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-muted}"
    typography: "{typography.label}"
  section-alt:
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.text}"
  input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    height: 48px
  input-error:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.danger}"
  divider:
    backgroundColor: "{colors.border}"
    height: 1px
  page:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
---

# 我的專案名稱 設計規範

<!-- 以下章節名稱與順序為 Google 官方規格要求；沒用到的章節可略過，但出現的章節不可改名或調換順序。 -->

## Overview

- **設計系統名稱**：（對應上方 `name`，可使用繁體中文）
- **核心設計風格**：（例如：編輯雜誌風、現代 SaaS 風、極簡風）
- **目標對象**：（說明主要使用者輪廓與情境）
- **核心行動目標**：（例如：引導使用者點擊「立即預約」）

## Colors

- **primary**：只用在主要行動按鈕與關鍵文字連結。
- **accent**：重點標籤與促銷徽章，每個畫面最多一處。
- **surface／surface-alt**：區塊交替時只使用這兩個底色，維持節奏感。

## Typography

- **設計階段**：Figma / pen.dev / Google Stitch 直接使用上方指定的英文正式字型名稱。
- **轉成網頁階段（必須執行）**：生成 HTML / React 時，必須在 `<head>` 加入對應的 Google Fonts `<link>`（或於 CSS 最上方加入非 Google Fonts 台灣開源字型的 emfont CDN `@import`），不可只寫 `font-family` 而漏掉字型下載連結。
- **響應式字級**：手機版 `display` 縮小至 `32px`、`headline` 縮小至 `26px`，`body` 維持 `17px`。

## Layout

- 桌機內容最大寬度 `1200px`；手機左右保留 `20px` 安全邊距。
- 卡片格狀排列：桌機 3 欄、平板 2 欄、手機 1 欄。

## Elevation & Depth

- （說明陰影、1px 邊框或純 CSS 層次細節；不可在 YAML 自創欄位）

## Shapes

- 按鈕使用 `rounded.md`，卡片使用 `rounded.lg`，標籤使用膠囊形 `rounded.full`。

## Motion & Micro-interaction

- 按鈕 hover 過渡時間 `150ms`；避免大幅度閃爍或持續無限循環動畫。

## Voice & Content Strategy

- （說明頁面文案語氣與禁止使用的推銷用語）

## Components

- **主要按鈕** → `button-primary`、`button-primary-hover`
- **卡片** → `card`、`card-meta`
- **表單** → `input`、`input-error`

## Do's and Don'ts

- Do：每個視覺區塊最多只放一顆主要按鈕，保持視覺焦點清晰。
- Don't：不可使用純黑 `#000000` 作為文字或背景色。
- Don't：不可使用無理由的紫藍漸層、霓虹發光或過多浮誇陰影。
- Don't：不可使用 Emoji 充當介面圖示，改用 Google Material Symbols（Outlined）。

## Changelog

- v1.0：建立第一版設計規範。
