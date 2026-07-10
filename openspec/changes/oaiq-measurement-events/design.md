# Design: OAIQ 电商漏斗埋点

## Architecture

```
<head> — 官方 IIFE + init + contents_viewed (product)
<body> — oaiq-events.js
  ├── fetch 拦截 /cart/add → items_added (full payload)
  ├── cart form submit → checkout_started (via /cart.js)
  └── 动态结账 click → checkout_started

Shopify Admin Customer Events Pixel
  └── checkout_completed → order_created (full payload + event_id)
```

## Key decisions

1. **官方安装**：`<head>` 内使用 OpenAI 文档 IIFE 动态加载 SDK，移除 body 底部重复 stub。
2. **完整 payload**：所有 `measure` 调用包含 `contents[]`；commerce 事件加 `amount`（整数最小单位）和 `currency`。
3. **货币**：`window.__OAIQ_CURRENCY__` 由 Liquid `cart.currency.iso_code` 注入。
4. **加购**：解析 `/cart/add` 响应 JSON 构造 `items_added` payload。
5. **结账**：`checkout_started` 前请求 `/cart.js` 获取购物车明细。
6. **order_created**：Customer Events `checkout_completed`，`event_id: "order_" + checkout.order.id`。

## Risks

- Shop Pay 加速结账时 Customer Events 可能漏报；主题侧 click 监听作补充。
- `checkout.totalPrice.amount` 为小数（主货币单位），需 `* 100` 转 OAIQ 整数格式。
