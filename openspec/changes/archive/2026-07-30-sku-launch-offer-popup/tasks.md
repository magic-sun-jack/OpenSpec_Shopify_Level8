## 1. Metafield 与数据层

- [x] 1.1 Admin 创建 variant metafields：
  - `custom.sku_launch_coupon_code`（Single line text，可选）
  - `custom.sku_launch_offer_message`（Single line text，促销文案，可选）
- [x] 1.2 `product-template.liquid` JSON 映射扩展为 `{ "<variant_id>": { "code": "...", "message": "..." } }`

## 2. 优惠条 Snippet（按 Figma 重构）

- [x] 2.1 重构 `sku-launch-offer-popup.liquid` 为 **inline bar**（非 modal overlay）
- [x] 2.2 PC 布局（Figma 1236:275）：双区齐全时单行 flex，左 icon+文案，右 dashed code box + 按钮
- [x] 2.3 Mobile 布局（Figma 1239:545）：双区齐全时两行，上文案下 code box（303×48，responsive）
- [x] 2.4 样式 token：`#F0EDE2` / `#696143` / `#222` / `#F4E29C`，Poppins，圆角 8px/6px
- [x] 2.5 导出 gift icon SVG 至 `Motion/assets/sku-launch-offer-gift.svg` 并在 snippet 引用
- [x] 2.6 促销文案 + code 从 JSON 动态填充分区展示（message 空不展示文案行；code 空不展示 code 框；**无 locale 默认文案**）
- [x] 2.7 按钮文案固定 `COPY CODE`（locale，不可后台编辑）
- [x] 2.8 JS：首屏 `initial_variant_id` 检查 + `variant:change` 显示/隐藏/更新
- [x] 2.9 JS：触发条件改为 code **或** message 非空；切换时按分区显隐 message / code 区域
- [x] 2.10 入场动画（slide/fade），非遮罩
- [x] 2.11 Message emphasis：`$` 金额 + `%` 百分比（含 `up to 15% off`）→ `24px / font-weight: 600`
- [x] 2.12 三种布局形态 CSS：仅 message / 仅 code / 双区（PC + Mobile）
- [x] 2.13 渲染位置：`buy_buttons` 区块内、Add to cart 上方

## 3. 接入与 locale

- [x] 3.1 `product-template.liquid` render 传入 `initial_variant_id: current_variant.id`（`buy_buttons` 区块）
- [x] 3.2 `en.default.json`：`sku_launch_offer_copy` = `COPY CODE`、`sku_launch_offer_copied`
- [x] 3.3 移除 `sku_launch_offer_message_default` 的使用（已从 locale 删除）
- [x] 3.4 移除 modal 相关 locale（badge/title/note）

## 4. 验证

- [x] 4.1 仅 message — 首屏/切换展示文案行，无 code 框
- [x] 4.2 仅 code — 首屏/切换展示 code 框，无文案行、无默认文案
- [x] 4.3 双区齐全 — message + code + COPY CODE 均正确
- [x] 4.4 两者皆空 — 隐藏整条
- [x] 4.5 message 含 `$100` 与 `up to 15% off` — emphasis 样式正确
- [x] 4.6 纯 CTA 文案（无 `$`/`%`）— 全文 14px，无 emphasis
- [x] 4.7 点击 COPY CODE — 剪贴板正确，反馈后恢复固定文案
- [x] 4.8 PC（≥750px）双区布局对照 Figma 1236:275
- [x] 4.9 Mobile（375px）双区布局对照 Figma 1239:545
- [x] 4.10 位置：Add to cart 正上方
- [x] 4.11 Admin 修改 message / code — 前端同步更新
