## Context

See `proposal.md` for why. Winning copy and placement live in `scripts/elevateab/cart-checkout-shipping-taxes-note.js` / `.css` (Elevate Variation). Motion today still uses empty `cart.general.shipping_at_checkout` in the drawer and as `cart_text` fallback; there is no `shipping_and_taxes_html`, no theme setting, and no `.cart__shipping-taxes-note` CSS.

Checkout CTA surfaces:

1. Cart page — `Motion/sections/main-cart.liquid` → `.cart__checkout-wrapper`
2. Drawer — `Motion/snippets/cart-drawer.liquid` → `#CartDrawerForm` / `.cart__checkout-wrapper`

The sibling change `openspec/changes/cart-checkout-shipping-taxes-note` is the A/B archive (switch + Elevate dual-track). This change does **not** edit that folder. Theme work is only `./Motion` plus a README pointer under `scripts/elevateab/`.

## Goals / Non-Goals

**Goals:**

- Theme Liquid always renders the winning note immediately above `.cart__checkout-wrapper` when checkout controls are shown
- Locale HTML + `pages.shipping.url` (fallback `/pages/shipping`); visual parity with Elevate CSS
- Remove the empty drawer `shipping_at_checkout` row
- Safe overlap with a still-running Elevate experiment (no duplicate notes)

**Non-Goals:**

- Theme Editor enable/hide setting
- Shipping/tax estimate or rate lookup
- Copying Elevate JS into theme assets
- Rewriting or archiving the A/B OpenSpec change in this workstream
- Changing cart footer trust list (`Free 3-6 days shipping` etc.) or checkout/terms/Shop Pay buttons

## Decisions

### 决策 1：无开关，Liquid 常驻

- **选择**：有 checkout 控件时始终输出 note。不新增 `cart_shipping_taxes_note_enable`，也不使用「默认 `display: none`」CSS。
- **理由**：A/B 已胜出；开关是实验期 Control 基线，全量后是漏开开关的风险。
- **备选（否决）**：默认关 + Theme Editor 打开 — 与「常驻无开关」冲突。

### 决策 2：locale 键 `cart.general.shipping_and_taxes_html`

- **选择**：`Taxes and <a href="{{ shipping_url }}">shipping</a> calculated at checkout`。`shipping_url` = `pages.shipping.url`，否则 `/pages/shipping`。
- **理由**：与 A/B 文案一致，shipping 可点；不复用空的 `shipping_at_checkout`（位置不对，且无链接插值）。
- **其它 locale**：`en.default.json` 为实验胜出文案；其它已有 storefront locale 文件写入**同一英文 HTML**，避免缺键露出 translation key。后续翻译不在本 change。

### 决策 3：固定插在 `.cart__checkout-wrapper` 正上方

- **选择**：购物车页与抽屉各插入同一结构，例如  
  `div.cart__item-row.ajaxcart__note.cart__shipping-taxes-note.cart__shipping-taxes-note--theme-enabled` + `[data-cart-shipping-taxes-note]` + `<small>` 内 locale HTML。
- **理由**：与 Elevate 插入点一致。`--theme-enabled` **不是开关**，只是与现网 Elevate JS 的「可见主题 note」检测对齐，避免实验未下线时插入第二条。
- **备选（否决）**：改 `shipping_at_checkout` 行文案 — 抽屉里该行在 subtotal 与 terms 之间，不是 CTA 正上方。

### 决策 4：清掉空的 legacy 行

- **选择**：删除抽屉中仅输出空 `shipping_at_checkout` 的 `ajaxcart__note`。购物车页 `cart_text`：有商家文案则保留该块；**blank 时不要 fallback 到 `shipping_at_checkout`**（避免空 `<small>` 或与固定 note 语义重复）。
- **理由**：英文 `shipping_at_checkout` 为空；全量后空行是回归。

### 决策 5：样式跟 Elevate CSS，无隐藏规则

- **选择**：把 `scripts/elevateab/cart-checkout-shipping-taxes-note.css` 中针对 `.cart__shipping-taxes-note` 的规则迁入 `theme.css`（12px / ≥590px 13px、`opacity: 1`、链接 underline、与 wrapper 间距）。**不要**写 `:not(--theme-enabled) { display: none }`。
- **理由**：全量后主题是唯一样式源。

### 决策 6：Elevate 只下线、不进 assets

- **选择**：不把 JS 打进主题。更新 `scripts/elevateab/README.md` 实验 A：主题已承接；发布后结束 Custom Code 实验。仓库可保留 JS/CSS 作对照。
- **理由**：主题 Liquid 随 AJAX 抽屉重绘；不再需要 MutationObserver。

## Risks / Trade-offs

- **[/pages/shipping 404]** → 实现前确认 handle `shipping`；Liquid 用 `pages.shipping.url`
- **[Elevate 与主题双 note]** → markup 带 `--theme-enabled`；发布后尽快结束实验
- **[其它语言仍是英文句子]** → 与当时英文 A/B 一致；i18n 另开 change
- **[回滚]** → 无开关，需 revert 主题或临时 CSS 隐藏（不作为产品开关）

## Migration Plan

1. Motion：locale + 两处 Liquid + theme.css；去掉空 `shipping_at_checkout` 行
2. 主题发布到店铺
3. QA：购物车页、任意页抽屉、加购后、Mobile/Desktop、shipping 链接
4. 结束 Elevate Custom Code 实验
5. 回滚：revert 本 change 的 Motion 提交（或紧急隐藏 CSS）

## Open Questions

（无 — 开关、预估、新 change 与 A/B 档案拆分已在探索中拍板。）
