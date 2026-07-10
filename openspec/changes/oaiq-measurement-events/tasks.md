# Tasks: OAIQ 电商漏斗埋点

## Theme（代码库）

- [x] 1.1 官方 IIFE + `init` 移至 `theme.liquid` `<head>`
- [x] 1.2 `contents_viewed` 含 `contents[]`（product 页 Liquid 直出）
- [x] 1.3 `items_added` 含 `amount` / `currency` / `contents[]`（cart add 响应）
- [x] 1.4 `checkout_started` 含完整 payload（`/cart.js`）
- [x] 1.5 动态结账按钮单独触发 `checkout_started`
- [x] 1.6 `oaiq-events.js` 保留在 body 底部

## Admin（手动）

- [x] 2.1 Customer Events Pixel：`checkout_completed` → `order_created`（完整 payload + `event_id`）
- [ ] 2.2 上线后验证四个事件 payload 与 Ads Manager 一致

## Verification

- [ ] 3.1 标准 PDP：浏览 → 加购 → Checkout → 下单
- [ ] 3.2 PageFly PDP：浏览 → 加购
- [ ] 3.3 Shop Pay / 动态结账 → `checkout_started` 含 cart contents