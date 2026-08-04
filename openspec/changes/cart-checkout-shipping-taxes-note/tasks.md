## 1. Locale copy

- [x] 1.1 在 `Motion/locales/en.default.json` 的 `cart.general` 新增 `shipping_and_taxes_html`
- [x] 1.2 确认 `/pages/shipping`（handle `shipping`）在商店存在；Liquid 优先 `pages.shipping.url`
- [x] 1.3 （可选）对其它已启用 locale JSON 同步同键

## 2. Cart drawer markup

- [x] 2.1 更新 `Motion/snippets/cart-drawer.liquid`：checkout 上方输出 `shipping_and_taxes_html` + `[data-cart-shipping-taxes-note]`
- [x] 2.2 链接无 `target="_blank"`，位置在 `cart__checkout-wrapper` 正上方

## 3. Cart page markup

- [x] 3.1 在 `Motion/sections/main-cart.liquid` 的 `cart__checkout-wrapper` 正上方插入固定 note
- [x] 3.2 评估 `cart_text` 块 fallback，避免重复
- [x] 3.3 保持 checkout 按钮、terms、additional checkout buttons 行为不变

## 4. Theme settings & visibility (A/B Control baseline)

- [x] 4.1 新增 Theme Editor 开关 `cart_shipping_taxes_note_enable`（默认 off）
- [x] 4.2 在 `theme.css` 增加规则：无 `--theme-enabled` 时隐藏 `[data-cart-shipping-taxes-note]`（Control 不展示主题 note）
- [x] 4.3 开关 on 时添加 `.cart__shipping-taxes-note--theme-enabled` 并显示 note

## 5. Elevate 外部 CSS/JS（A/B Variation）

- [x] 5.1 维护 `scripts/elevateab/cart-checkout-shipping-taxes-note.js`（注入 note、防重复、监听抽屉刷新）
- [x] 5.2 维护 `scripts/elevateab/cart-checkout-shipping-taxes-note.css`（与主题 note 样式对齐）
- [x] 5.3 维护 `scripts/elevateab/README.md`（Elevate 配置步骤、Pathnames `*`、本地 Console 调试）
- [ ] 5.4 在 Elevate 创建 Custom Code Experiment：Control 空 / Variation 粘贴 JS+CSS，Pathnames `*`，Launch 前 QA
- [ ] 5.5 QA：Control 无 note；Variation 在 `/cart` 与任意页抽屉均可见；Shipping 链到 `/pages/shipping`；加购后仍可见

## 6. Verification (theme path)

- [x] 6.1 主题开关 **on** 时：购物车页与抽屉均可见文案与链接
- [x] 6.2 加购/改数量后抽屉刷新后文案仍在
- [x] 6.3 空购物车无异常布局

## 7. Post-win rollout

- [ ] 7.1 Variation 胜出后：Theme Editor 打开 `cart_shipping_taxes_note_enable`
- [ ] 7.2 下线 Elevate Custom Code 实验，避免与主题双轨
- [ ] 7.3 全量后抽检 Mobile/Desktop 样式与链接
