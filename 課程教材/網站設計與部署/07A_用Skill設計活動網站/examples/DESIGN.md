---
version: alpha
name: 公司活動報名網站設計系統
description: 清楚、穩重、容易在手機上操作的活動查詢與報名介面

colors:
  primary: "#0F5C5C"
  primary-hover: "#0B4646"
  on-primary: "#FFFFFF"
  surface: "#F5F7F6"
  surface-alt: "#E3EFED"
  surface-card: "#FFFFFF"
  text: "#1F2A2E"
  text-muted: "#55636A"
  border: "#D5DCDA"
  border-input: "#7A888C"
  success: "#1B6E3C"
  success-bg: "#E4F3E9"
  danger: "#B3261E"
  danger-bg: "#FBE9E7"

typography:
  headline:
    fontFamily: "'Noto Sans TC', system-ui, sans-serif"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Noto Sans TC', system-ui, sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "'Noto Sans TC', system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "'Noto Sans TC', system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4

rounded:
  sm: 6px
  md: 10px
  full: 999px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  badge-available:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success}"
    rounded: "{rounded.full}"
  badge-full:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger}"
    rounded: "{rounded.full}"
  input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    height: 44px
---

# 公司活動報名網站設計規範

## Overview

- **使用者**：用手機查活動和報名的公司同仁
- **最重要的工作**：找到還有名額的活動
- **整體感覺**：清楚、穩重，不搶走活動資訊的注意力

## Colors

- `primary` 用於頁首、主要按鈕與重點數字。
- `success` 表示還有名額，`danger` 表示額滿或錯誤，兩者都要搭配文字。
- `border-input` 用於輸入框，`border` 用於卡片與分隔線。

## Typography

- 網頁在 `<head>` 載入 Google Fonts 的 Noto Sans TC（400、500、700）。
- 載入失敗時使用系統字型，頁面仍可正常閱讀。

## Layout

- 內容最大寬度 1000px，手機左右留白 16px。
- 活動卡片在手機排一欄，寬螢幕自動增加欄數。
- 統計數字在手機排兩欄。

## Elevation & Depth

- 卡片使用 1px 框線，不使用陰影。

## Shapes

- 按鈕與輸入框使用 `rounded.sm`，卡片使用 `rounded.md`，標籤使用 `rounded.full`。

## Motion & Micro-interaction

- 按鈕變色 150ms。不使用捲動動畫。

## Voice & Content Strategy

- 按鈕寫出動作，例如「送出報名」。
- 錯誤訊息說明下一步，例如「讀取失敗，請稍後重新整理」。

## Components

- 活動卡片依序顯示名額標籤、名稱、日期與地點、說明、報名進度。
- 額滿時顯示「已額滿」，進度條改用 `danger`。

## Do's and Don'ts

- Do：先讓使用者看到活動名稱、日期和剩餘名額。
- Don't：不使用 Emoji 當介面圖示，改用文字標示。
- Don't：不使用漸層、霓虹光或自動播放的動畫。
- Don't：不只靠紅色或綠色表達狀態。
