## Why

Elevate A/B（Custom Code Variation）已验证：购物车页与抽屉结账按钮上方展示 `Taxes and shipping calculated at checkout`（**shipping** 链到运费政策页）可进入全量。实验脚本不能长期充当店面实现；`cart-checkout-shipping-taxes-note` 仅保留为实验档案，主题轨需单独可审地写进 Motion。

## What Changes

- 在 Motion 购物车页与购物车抽屉中，结账按钮（`.cart__checkout-wrapper`）**正上方常驻**渲染该 note；**无 Theme Editor 开关**
- 文案走 locale HTML 键；**shipping** 同页跳转 `pages.shipping`（fallback `/pages/shipping`）
- 样式与已胜出的 Elevate CSS 对齐（字号、间距、链接 underline）
- 去掉抽屉里依赖空翻译 `shipping_at_checkout` 的空白 note 行，避免与新 note 叠空行；不把该文案塞进现有 `cart_text` fallback（位置与 A/B 不一致）
- 不实现结账前运费/税费预估
- 不把 Elevate JS/CSS 拷进主题 assets；实验结束后由运营下线 Elevate，本 change 只在 README 标明「主题已承接、勿再依赖注入」
- 不修改 `openspec/changes/cart-checkout-shipping-taxes-note` 正文（实验档案保持原样）

## Capabilities

### New Capabilities

- `cart-checkout-shipping-note`: 购物车页与抽屉结账 CTA 上方的运费/税费说明（locale HTML、shipping 链接）；主题常驻渲染，不依赖 Elevate、不依赖主题开关

### Modified Capabilities

（无 — `openspec/specs/` 尚无已归档的购物车 note 主规格；A/B change 内 delta 不作为本仓库主规格修改）

## Impact

- `Motion/sections/main-cart.liquid` — checkout wrapper 正上方固定 note
- `Motion/snippets/cart-drawer.liquid` — 抽屉内同上；移除空的 `shipping_at_checkout` 行
- `Motion/locales/en.default.json` — `cart.general.shipping_and_taxes_html`
- 其它已启用 storefront locale JSON — 同步同键（至少英文 HTML 结构，避免缺键）
- `Motion/assets/theme.css` — `.cart__shipping-taxes-note` 样式（无「默认隐藏」规则）
- `scripts/elevateab/README.md` — 实验 A 胜出后改为主题承接说明
- 运营：主题发布后结束 Elevate Custom Code 实验，避免双轨两条 note
- 依赖商店页面 handle `shipping`（或等价 URL）
