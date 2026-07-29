## Why

产品页在特定 SKU（变体）被选中时，需要向用户展示可复制的优惠券码，以提升 launch / 促销转化。设计稿已确定（Figma L8页面），采用 **PC / 手机端差异化 inline 优惠条**，而非大面积 modal；后台可编辑促销文案与 code，按钮文案固定。

## What Changes

- 选中配置了 coupon 的变体时，在产品页展示 **inline 优惠条**（带入场动画，非全屏 modal）
- **页面初次加载时**：若默认 SKU（`current_variant`）已配置 coupon，同样展示优惠条
- 视觉遵循 Figma：
  - **PC**：[node 1236-275](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1236-275&m=dev) — 单行横条，左侧 icon + 文案，右侧虚线 code box + 按钮
  - **Mobile**：[node 1239-545](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1239-545&m=dev) — 两行：上文案，下 code box
- **可编辑（Admin / metafield）**：促销文案、coupon code
- **固定（locale）**：按钮文案 `COPY CODE`（及复制成功反馈）
- 变体级 metafield 驱动；有 code 即展示，无 code 隐藏

## What Does NOT Change

- 不修改加购、库存、价格同步等既有变体逻辑
- 不使用全屏 modal overlay（设计稿为 inline bar）
- 按钮文案不可在后台编辑
- 不改变 quick-shop modal 或其它全局 popup
- 不在默认 SKU 无 code 时展示优惠条

## Capabilities

### New Capabilities

（无全新 capability — 扩展 conversion + experience）

### Modified Capabilities

- `conversion`：指定 SKU 展示可复制 coupon inline 条；文案与 code 可配置
- `experience`：Figma PC / Mobile 双端布局与紧凑展示

## Impact

- `Motion/snippets/sku-launch-offer-popup.liquid` — 重构为 inline 优惠条（或重命名为 `sku-launch-offer-bar.liquid`）
- `Motion/snippets/product-template.liquid` — 变体 offer JSON + render
- `Motion/locales/en.default.json` — 固定按钮文案 `COPY CODE` / 复制反馈
- Shopify Admin — variant metafields：
  - `custom.sku_launch_coupon_code`（单行，必填以触发）
  - `custom.sku_launch_offer_message`（单行或多行，促销文案，可编辑）
- **风险**：现有 modal 实现需按 Figma 重做；gift icon 需导出 SVG 至 theme assets
