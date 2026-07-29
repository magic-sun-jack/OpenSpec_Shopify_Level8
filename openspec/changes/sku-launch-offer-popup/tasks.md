## 1. Metafield 与数据层

- [ ] 1.1 Admin 创建 variant metafields：
  - `custom.sku_launch_coupon_code`（Single line text，触发字段）
  - `custom.sku_launch_offer_message`（Single line text，促销文案，可编辑）
- [x] 1.2 `product-template.liquid` JSON 映射扩展为 `{ "<variant_id>": { "code": "...", "message": "..." } }`

## 2. 优惠条 Snippet（按 Figma 重构）

- [x] 2.1 重构 `sku-launch-offer-popup.liquid` 为 **inline bar**（非 modal overlay）
- [x] 2.2 PC 布局（Figma 1236:275）：单行 flex，左 icon+文案，右 dashed code box + 按钮
- [x] 2.3 Mobile 布局（Figma 1239:545）：两行，上文案下 code box（303×48，responsive）
- [x] 2.4 样式 token：`#F0EDE2` / `#696143` / `#222` / `#F4E29C`，Poppins，圆角 8px/6px
- [x] 2.5 导出 gift icon SVG 至 `Motion/assets/sku-launch-offer-gift.svg` 并在 snippet 引用
- [x] 2.6 促销文案 + code 从 JSON 动态填充（message 空则 locale 默认）
- [x] 2.7 按钮文案固定 `COPY CODE`（locale，不可后台编辑）
- [x] 2.8 JS：首屏 `initial_variant_id` 检查 + `variant:change` 显示/隐藏/更新
- [x] 2.9 JS：复制 + fallback；反馈后恢复 `COPY CODE`
- [x] 2.10 入场动画（slide/fade），非遮罩

## 3. 接入与 locale

- [x] 3.1 `product-template.liquid` render 传入 `initial_variant_id: current_variant.id`（置于 blocks 循环后、产品 meta 栏内）
- [x] 3.2 `en.default.json`：`sku_launch_offer_copy` = `COPY CODE`、`sku_launch_offer_copied`、`sku_launch_offer_message_default`
- [x] 3.3 移除 modal 相关 locale（badge/title/note）

## 4. 验证

- [ ] 4.1 默认 SKU 有 code — 首屏展示 inline 条，文案与 code 正确（需 Admin 配置 metafield 后线上验证）
- [ ] 4.2 默认 SKU 无 code — 首屏不展示（需线上验证）
- [ ] 4.3 切换无 code variant — 隐藏（需线上验证）
- [ ] 4.4 切换有 code variant — 展示且 code/message 更新（需线上验证）
- [ ] 4.5 点击 COPY CODE — 剪贴板正确，反馈后恢复固定文案（需线上验证）
- [x] 4.6 PC（≥750px）布局对照 Figma 1236:275（代码：750px breakpoint 单行 flex）
- [x] 4.7 Mobile（375px）布局对照 Figma 1239:545（代码：749px 两行 + 303px code box）
- [ ] 4.8 Admin 修改 message / code — 前端同步更新（需 Admin + 线上验证）
