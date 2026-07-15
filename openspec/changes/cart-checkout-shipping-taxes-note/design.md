## Context

购物车结账 CTA 出现在两处：

1. **购物车页** — `Motion/sections/main-cart.liquid`：`cart__checkout-wrapper` 内的 checkout 按钮；上方目前通过 `cart_text` block 间接展示 `cart.general.shipping_at_checkout`（且块文案可覆盖），英文 locale 该键为空字符串。
2. **购物车抽屉** — `Motion/snippets/cart-drawer.liquid`：结账按钮上方已有固定的 `ajaxcart__note` + `shipping_at_checkout`，同样因 locale 为空而不显示有效文案。

主题 schema 中已有类似文案草稿（含 discounts），且 `products.general.shipping_policy_html` 展示了「Shipping 可链接」的 locale HTML 模式。商店侧期望固定文案：`Shipping and taxes calculated at checkout`，且 Shipping 跳转 `/pages/shipping`。

约束：改动仅限 `./Motion` 主题文件；保持现有结账按钮与 additional checkout buttons 行为不变。

## Goals / Non-Goals

**Goals:**

- 结账按钮正上方始终可见指定英文文案（主市场），Shipping 可点击至 `/pages/shipping`
- 购物车页与抽屉行为一致、DOM 位置紧邻 checkout 按钮
- 文案走 locale（HTML 键），便于后续多语言扩展

**Non-Goals:**

- 不实现结账前运费/税费实时预估计算器
- 不改购物车页 footer note list（Free shipping / warranty 等）
- 不强制新建 Shopify Admin page（假设 `/pages/shipping` 已存在或由运营维护）
- 不改 Theme Editor `cart_text` block 的商家自定义能力（可与其并存；固定提示与结账按钮绑定）

## Decisions

### 决策 1：新增专用 HTML locale 键，而非复用空的 `shipping_at_checkout`

- **选择**：新增如 `cart.general.shipping_and_taxes_html`，内容为  
  `"<a href=\"/pages/shipping\">Shipping</a> and taxes calculated at checkout"`
- **理由**：现有 `shipping_at_checkout` 在 schema 草稿含 discount 文案且多语言已有不同表述；新键语义清晰，避免污染旧键默认值。抽屉与购物车页都改读新键；旧键可保留以免其它引用报错。
- **备选（否决）**：只填 `shipping_at_checkout` 纯文本 —— 无法实现 Shipping 可点击。
- **备选（否决）**：硬编码 Liquid `<a>` —— 不符合主题 i18n 惯例。

### 决策 2：固定渲染在 `cart__checkout-wrapper` 正上方，不依赖 Theme Editor block

- **选择**：在 checkout wrapper 紧上方插入一段固定的 `ajaxcart__note`（或等价 class）输出新 locale 键。
- **理由**：需求是「checkout 按钮上方」，block 顺序/内容可由商家改掉，固定插入才能保证位置与文案稳定。
- **与现有 `cart_text` 关系**：若 Theme Editor 已配置 cart_text，可能出现两条说明；可接受。若产品后续要去重，再隐藏空 fallback 的 cart_text 默认 shipping 行即可（本次可不改 block 逻辑，或在 main-cart 将空 fallback 改为不输出，以避免重复）。

### 决策 3：链接目标使用相对路径 `/pages/shipping`

- **选择**：locale HTML 内写 `/pages/shipping`（或 `{{ routes.root_url }}pages/shipping` 若需多市场根路径）。
- **理由**：需求明确指定该 path；相对路径在同站导航最简单。
- **备选**：Theme setting 选 page 对象 —— 更灵活但超出本次范围。
- **多市场**：若开启 Markets + 语言子路径，优先用 `routes.root_url | append: 'pages/shipping'` 或 `pages['shipping'].url`（若 page 存在）以避免挂语言前缀时链到错误根。实现时优先 `pages.shipping.url`（Liquid `pages['shipping']`），fallback `/pages/shipping`。

### 决策 4：样式保持低调

- 使用现有 `<small>` / `ajaxcart__note` / `text-center`（抽屉）风格；链接用主题默认 a 样式或 underline，不新增独立 CSS 文件，除非对比度/间距不足再在 section `{% style %}` 微调。

## Risks / Trade-offs

- **[/pages/shipping 不存在导致 404]** → 实现前在店铺后台确认 page handle 为 `shipping`；Open Question 记录运营核对项。
- **[购物车页与 cart_text block 文案重复]** → 清空或调整 cart_text 默认 fallback；验收时检查 Theme Editor 配置。
- **[多语言店铺英文以外显示英文]** → 先补 `en.default.json`；其它 locale 可后续翻译，或暂复制英文字符串避免空白。
- **[Ajax 抽屉重绘后丢失]** → 抽屉 markup 在 snippet 内静态渲染，随 theme cart AJAX 通常整体替换 footer；验收时触发加购/改数量确认提示仍在。

## Migration Plan

1. 更新 locale → 改 `cart-drawer` 与 `main-cart` → 主题预览验收
2. 回滚：还原三处文件即可，无数据迁移

## Open Questions

- 商店 page handle 是否确认为 `shipping`？（路径 `/pages/shipping`）
- 购物车页若已有自定义 `cart_text` 富文本，是否仍保留固定提示（默认：是，两者并存）
- 「本页跳转」是否允许 `target="_blank"`？（默认：否，同页导航）
