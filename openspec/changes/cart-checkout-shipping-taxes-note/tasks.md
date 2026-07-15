## 1. Locale copy

- [x] 1.1 在 `Motion/locales/en.default.json` 的 `cart.general` 新增 `shipping_and_taxes_html`，值为带 Shipping 链接的句子：`<a href="/pages/shipping">Shipping</a> and taxes calculated at checkout`
- [x] 1.2 确认 `/pages/shipping`（handle `shipping`）在商店存在；若 Liquid 可用 `pages['shipping'].url`，优先用其替换硬编码 path（fallback 仍为 `/pages/shipping`）
- [x] 1.3 （可选）对其它已启用 locale JSON 同步同键，避免非英语店铺输出空白键名

## 2. Cart drawer markup

- [x] 2.1 更新 `Motion/snippets/cart-drawer.liquid`：将 checkout 按钮上方的 `shipping_at_checkout` 改为输出 `shipping_and_taxes_html`（保持 `| t` HTML 安全输出方式）
- [x] 2.2 确保链接无 `target="_blank"`，位置仍在 `cart__checkout-wrapper` 正上方

## 3. Cart page markup

- [x] 3.1 在 `Motion/sections/main-cart.liquid` 的 `cart__checkout-wrapper` 正上方插入固定 note，输出 `shipping_and_taxes_html`
- [x] 3.2 评估 `cart_text` 块空文案时的 `shipping_at_checkout` fallback：若会造成与固定 note 重复，改为不输出或清空该 fallback
- [x] 3.3 保持 checkout 按钮、terms、additional checkout buttons 行为不变

## 4. Verification

- [x] 4.1 主题预览：购物车页有商品时，结账按钮上方可见完整文案；点击 Shipping 同页跳转到 `/pages/shipping`
- [x] 4.2 主题预览：购物车抽屉同样展示文案与链接；加购/改数量后抽屉刷新后文案仍在
- [x] 4.3 空购物车状态无异常布局错误
