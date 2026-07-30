## Why

产品页在特定 SKU（变体）被选中时，需要向用户展示 launch / 促销信息（可复制 coupon 或纯文案 CTA）。设计稿已确定（Figma L8页面），采用 **PC / 手机端差异化 inline 优惠条**，而非大面积 modal；后台可编辑促销文案与 code，按钮文案固定。

## What Changes

- 变体配置了 **message 和/或 code** 时，在产品页 **Add to cart 上方** 展示 inline 优惠条（带入场动画，非全屏 modal）
- **页面初次加载时**：若默认 SKU 已配置 message 或 code，同样展示（按分区规则）
- **分区展示**：
  - 有 message → 文案行（gift icon + 文案，含 `$` / `%` emphasis）
  - 有 code → 虚线 code box + `COPY CODE`
  - 无 message → **不展示文案行**，不使用 locale 默认句
  - 无 code → **不展示 code 框**
  - 两者皆空 → 隐藏整条
- 视觉遵循 Figma：
  - **PC**：[node 1236-275](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1236-275&m=dev) — 双区齐全时单行；仅文案或仅 code 时单区
  - **Mobile**：[node 1239-545](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1239-545&m=dev) — 双区齐全时两行
- **可编辑（Admin / metafield）**：促销文案、coupon code（均为可选，但至少填一项）
- **固定（locale）**：按钮文案 `COPY CODE`（及复制成功反馈）

## What Does NOT Change

- 不修改加购、库存、价格同步等既有变体逻辑
- 不使用全屏 modal overlay（设计稿为 inline bar）
- 按钮文案不可在后台编辑
- 不改变 quick-shop modal 或其它全局 popup
- 不使用 `SAVE $100 with code` 等 locale 默认促销文案

## Capabilities

### New Capabilities

（无全新 capability — 扩展 conversion + experience）

### Modified Capabilities

- `conversion`：指定 SKU 展示 inline 优惠条；文案与 code 可独立配置、分区展示
- `experience`：Figma PC / Mobile 双端布局；message emphasis（`$` / `%`）

## Impact

- `Motion/snippets/sku-launch-offer-popup.liquid` — inline 优惠条 + 分区逻辑 + emphasis 解析
- `Motion/snippets/product-template.liquid` — 变体 offer JSON + render（`buy_buttons` 上方）
- `Motion/locales/en.default.json` — 固定按钮文案 `COPY CODE` / 复制反馈（**移除** `sku_launch_offer_message_default` 依赖）
- Shopify Admin — variant metafields：
  - `custom.sku_launch_coupon_code`（单行，可选）
  - `custom.sku_launch_offer_message`（单行或多行，促销文案，可选）
- **风险**：需支持三种布局形态（仅文案 / 仅 code / 双区）并在 variant 切换时正确显隐分区
