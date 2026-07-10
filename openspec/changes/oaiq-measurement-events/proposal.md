# Proposal: OAIQ 电商漏斗埋点

## Why

为 ChatGPT Ads（OpenAI Measurement Pixel）补齐电商漏斗四个标准事件，支持归因与转化追踪。

## What

按 [OpenAI Measurement Pixel 官方文档](https://developers.openai.com/ads/measurement-pixel) 接入电商漏斗四个标准事件，使用完整 `contents[]` / `amount` / `currency` payload。

## Scope

- `<head>` 官方 IIFE 安装 SDK
- 覆盖标准 PDP 与 PageFly 商品页
- Plus 店铺，动态结账单独触发 `checkout_started`
- `order_created` 通过 Customer Events，含 `event_id` 去重
