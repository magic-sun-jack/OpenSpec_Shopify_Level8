## Why

结账前用户需要明确知道运费与税费在 checkout 才计算，并快速跳转到运费政策页。当前购物车页/抽屉虽有 `shipping_at_checkout` 占位，但英文文案为空，且「Shipping」不可点击，无法直达 `/pages/shipping`。

同时需要 **先测后全量**：在不动主题默认体验的前提下，用 Elevate A/B 外部 CSS/JS 对 Control vs Variation 做转化对比，胜出后再通过 Theme Editor 开关全量启用主题内实现。

## What Changes

- 在结账按钮**正上方**展示文案：`Shipping and taxes calculated at checkout`
- 其中 **Shipping** 为可点击链接，跳转到本站 `/pages/shipping`（同页导航，非新标签页强制）
- 覆盖购物车页（`main-cart`）与购物车抽屉（`cart-drawer`），保证两侧文案与链接一致
- 通过 locale 键（含 HTML）维护文案，避免硬编码；修正现有空的 `shipping_at_checkout` 或新增专用 HTML 翻译键
- 文案样式与现有 `ajaxcart__note` / `<small>` 层级对齐，不明显干扰结账 CTA
- **A/B 测试双轨**：
  - **主题轨（正式）**：Liquid 渲染 + Theme Editor 开关 `cart_shipping_taxes_note_enable`（默认关闭）；DOM 锚点 `[data-cart-shipping-taxes-note]`
  - **外部轨（实验）**：`scripts/elevateab/cart-checkout-shipping-taxes-note.js` + `.css` 粘贴到 Elevate Custom Code Experiment 的 Variation；Control 不填代码

## Capabilities

### New Capabilities

- `cart-checkout-shipping-note`: 结账按钮上方的运费/税费说明文案，以及 Shipping → `/pages/shipping` 的链接行为；支持主题开关与 Elevate 外部脚本两种启用方式

### Modified Capabilities

（无 — 此为购物车 UI 文案增强，不修改现有主规格中的跨主题标准）

## Impact

- `Motion/sections/main-cart.liquid` — 结账按钮上方固定 note 与 `[data-cart-shipping-taxes-note]` 锚点
- `Motion/snippets/cart-drawer.liquid` — 抽屉内同上
- `Motion/locales/en.default.json` — `cart.general.shipping_and_taxes_html`
- `Motion/assets/theme.css` — note 样式；未启用主题开关时隐藏（供 A/B Control 对照）
- `Motion/config/settings_schema.json` + locale schema — `cart_shipping_taxes_note_enable` 开关
- `scripts/elevateab/cart-checkout-shipping-taxes-note.js` — Elevate Variation JavaScript（A/B 注入）
- `scripts/elevateab/cart-checkout-shipping-taxes-note.css` — Elevate Variation CSS
- `scripts/elevateab/README.md` — Elevate 配置与 QA 说明
- 依赖商店已存在页面 `pages/shipping`（或等价 handle）
