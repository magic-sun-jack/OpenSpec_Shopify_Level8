## Context

购物车结账 CTA 出现在两处：

1. **购物车页** — `Motion/sections/main-cart.liquid`：`cart__checkout-wrapper` 内的 checkout 按钮；上方通过固定 note + locale 键输出文案。
2. **购物车抽屉** — `Motion/snippets/cart-drawer.liquid`：结账按钮上方同结构 note。

商店侧期望固定文案：`Taxes and shipping calculated at checkout`，其中 **shipping** 跳转 `/pages/shipping`。

**A/B 约束**：店铺已安装 [Elevate A/B Testing](https://elevateab.app/)（`theme.liquid` 内 `redirect.js`）。本 change 需支持 **Custom Code Experiment**，在主题默认不展示 note 时由 Variation 注入，避免与 Control 混淆。

约束：改动仅限 `./Motion` 主题文件 + 仓库 `scripts/elevateab/` 参考脚本；保持现有结账按钮与 additional checkout buttons 行为不变。

## Goals / Non-Goals

**Goals:**

- 结账按钮正上方始终可见指定英文文案（启用时），**shipping** 可点击至 `/pages/shipping`
- 购物车页与抽屉行为一致、DOM 位置紧邻 checkout 按钮
- 文案走 locale（HTML 键），便于后续多语言扩展
- **支持 Elevate 外部 CSS/JS A/B**：Control 无 note；Variation 注入与主题一致的文案与样式
- 主题内预留 `[data-cart-shipping-taxes-note]` 与 `.cart__shipping-taxes-note--theme-enabled`，胜出后仅开 Theme Editor 开关即可全量，无需再跑 Elevate 注入

**Non-Goals:**

- 不实现结账前运费/税费实时预估计算器
- 不改购物车页 footer note list（Free shipping / warranty 等）
- 不强制新建 Shopify Admin page（假设 `/pages/shipping` 已存在或由运营维护）
- Elevate 脚本不提交到主题 assets（仅仓库 `scripts/elevateab/` 供复制粘贴，避免双轨长期并存）

## Decisions

### 决策 1：新增专用 HTML locale 键

- **选择**：`cart.general.shipping_and_taxes_html`，文案为 `Taxes and <a>shipping</a> calculated at checkout`；shipping 链接通过 `shipping_url` 插值（`pages.shipping.url` fallback `/pages/shipping`）
- **理由**：语义清晰，支持 i18n 与可点击 shipping

### 决策 2：主题开关默认关闭，DOM 锚点常驻

- **选择**：Theme Editor → Cart → `cart_shipping_taxes_note_enable`（默认 `false`）。Liquid 始终输出带 `[data-cart-shipping-taxes-note]` 的 note 容器；仅当开关为 on 时添加 `.cart__shipping-taxes-note--theme-enabled` 并显示。
- **CSS**：`.cart__shipping-taxes-note:not(.cart__shipping-taxes-note--theme-enabled) { display: none; }`（或等价规则），保证 Control 组用户看不到主题 note。
- **理由**：A/B 期间 Control 与未开开关时体验一致；胜出后只改开关，无需再改 Liquid。

### 决策 3：Elevate 外部脚本负责 Variation 注入（推荐 A/B 路径）

- **选择**：仓库维护 `scripts/elevateab/cart-checkout-shipping-taxes-note.js` + `.css`，运营粘贴到 Elevate **Custom Code Experiment → Variation**。
- **Control**：不填 JS/CSS（店铺保持无 note）。
- **Variation JS 行为**：
  - 查找 `.cart__checkout-wrapper`（购物车页 `/cart` + 抽屉 `#CartDrawerForm`）
  - 在 wrapper **正上方**插入 note（class `eab-cart-shipping-taxes-note`，`data-eab-cart-shipping-note="1"`）
  - 若相邻已有 `.cart__shipping-taxes-note` 且**可见**（主题开关已开），则**不重复插入**
  - 监听 `MutationObserver` + `cart:updated` / `shopify:section:load`，抽屉 AJAX 刷新后补注
- **Variation CSS**：字号、间距、链接 underline 与 `theme.css` 中 `.cart__shipping-taxes-note` 对齐
- **Pathnames**：抽屉场景填 `*`；仅测购物车页填 `/cart`
- **备选（否决）**：Variation 仅 CSS 显示已有隐藏 DOM —— 与「主题默认隐藏」冲突时 Elevate 只需 JS 注入更简单，Control 更干净。

### 决策 4：链接目标

- Liquid：`pages.shipping.url` fallback `/pages/shipping`
- Elevate JS：优先复用页面上已有 `a[href*="/pages/shipping"]` 的 href，否则 fallback `/pages/shipping`
- 同页导航，无 `target="_blank"`

### 决策 5：样式

- 主题：`theme.css` 内 `.cart__shipping-taxes-note` 规则（12px mobile / 13px desktop，`opacity: 1`）
- A/B：Elevate CSS 镜像相同选择器 + `.eab-cart-shipping-taxes-note`，避免 Variation 与全量后视觉漂移

## Risks / Trade-offs

- **[/pages/shipping 404]** → 实现前确认 page handle
- **[Elevate 与主题双轨同时展示]** → 主题开关保持 off 直至实验结束；JS 检测避免重复插入
- **[抽屉 Pathnames 漏配 `*`]** → 仅 `/cart` 时抽屉内无 Variation → README 明确填 `*`
- **[Ajax 抽屉重绘丢失 Variation]** → MutationObserver + 防抖重注入
- **胜出后未关 Elevate 实验** → runbook：先开主题开关 → QA → 结束/下线 Elevate 实验

## Migration Plan

1. 主题：locale + Liquid 锚点 + 隐藏 CSS + 开关（off）
2. A/B：Elevate Custom Code 上线 Control/Variation，Pathnames `*`
3. 胜出：Theme Editor 打开 `cart_shipping_taxes_note_enable` → 下线 Elevate Variation JS/CSS
4. 回滚：关开关或结束 Elevate 实验，还原 locale/Liquid 即可

## Open Questions

- 商店 page handle 是否确认为 `shipping`？
- A/B 主指标：Checkout Start Rate 还是 Conversion Rate？（建议 Checkout Start Rate + Mobile 优先）
- 实验周期与最小样本量由运营/Elevate 侧定义
