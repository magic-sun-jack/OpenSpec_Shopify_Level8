## 1. Locale

- [x] 1.1 在 `Motion/locales/en.default.json` 的 `cart.general` 新增 `shipping_and_taxes_html`（Taxes and linked shipping calculated at checkout）
- [x] 1.2 对其它已有 storefront locale JSON 写入同一英文 HTML 键，避免缺键
- [x] 1.3 确认商店存在 handle `shipping`；Liquid 使用 `pages.shipping.url`，否则 `/pages/shipping`

## 2. Cart drawer

- [x] 2.1 在 `Motion/snippets/cart-drawer.liquid` 的 `.cart__checkout-wrapper` 正上方输出 note（locale HTML、`[data-cart-shipping-taxes-note]`、`.cart__shipping-taxes-note--theme-enabled`）
- [x] 2.2 删除抽屉中仅渲染空 `shipping_at_checkout` 的 `ajaxcart__note` 行
- [x] 2.3 shipping 链接无 `target="_blank"`；不改 checkout / terms / additional checkout buttons

## 3. Cart page

- [x] 3.1 在 `Motion/sections/main-cart.liquid` 的 `.cart__checkout-wrapper` 正上方插入与抽屉相同结构的固定 note
- [x] 3.2 `cart_text` 有文案时保留原块；text blank 时不再 fallback 到 `shipping_at_checkout`
- [x] 3.3 不改 footer note list、checkout 按钮与 additional checkout buttons

## 4. Styles

- [x] 4.1 将 Elevate CSS 中 `.cart__shipping-taxes-note` 规则迁入 `Motion/assets/theme.css`（12px / ≥590px 13px、链接 underline、与 wrapper 间距）
- [x] 4.2 不增加「无 --theme-enabled 则隐藏」规则；不新增 Theme Editor 开关

## 5. Docs and experiment handoff

- [x] 5.1 更新 `scripts/elevateab/README.md` 实验 A：主题已承接；发布后结束 Elevate；保留 JS/CSS 仅作对照
- [x] 5.2 不把 Elevate JS/CSS 拷入主题 assets；不改 `openspec/changes/cart-checkout-shipping-taxes-note`

## 6. Verification

- [x] 6.1 购物车页与任意页抽屉：结账按钮正上方可见文案与 shipping 链接
- [x] 6.2 加购 / 改数量后抽屉刷新，note 仍在且仅一条
- [x] 6.3 空购物车无异常空白行；无运费/税费预估 UI
- [x] 6.4 Mobile / Desktop 字号与间距与胜出 Variation 一致
- [x] 6.5 主题发布后提醒运营下线 Elevate Custom Code 实验
