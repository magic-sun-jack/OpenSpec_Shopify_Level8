## Why

结账前用户需要明确知道运费与税费在 checkout 才计算，并快速跳转到运费政策页。当前购物车页/抽屉虽有 `shipping_at_checkout` 占位，但英文文案为空，且「Shipping」不可点击，无法直达 `/pages/shipping`。

## What Changes

- 在结账按钮**正上方**展示文案：`Shipping and taxes calculated at checkout`
- 其中 **Shipping** 为可点击链接，跳转到本站 `/pages/shipping`（同页导航，非新标签页强制）
- 覆盖购物车页（`main-cart`）与购物车抽屉（`cart-drawer`），保证两侧文案与链接一致
- 通过 locale 键（含 HTML）维护文案，避免硬编码；修正现有空的 `shipping_at_checkout` 或新增专用 HTML 翻译键
- 文案样式与现有 `ajaxcart__note` / `<small>` 层级对齐，不明显干扰结账 CTA

## Capabilities

### New Capabilities

- `cart-checkout-shipping-note`: 结账按钮上方的运费/税费说明文案，以及 Shipping → `/pages/shipping` 的链接行为

### Modified Capabilities

（无 — 此为购物车 UI 文案增强，不修改现有主规格中的跨主题标准）

## Impact

- `Motion/sections/main-cart.liquid` — 结账按钮上方固定/更新提示文案与链接
- `Motion/snippets/cart-drawer.liquid` — 抽屉内结账按钮上方文案与链接
- `Motion/locales/en.default.json`（及其他需同步的 locale）— 文案与 HTML 链接
- 依赖商店已存在页面 `pages/shipping`（或等价 handle）；若不存在链接会 404，实现前需确认
