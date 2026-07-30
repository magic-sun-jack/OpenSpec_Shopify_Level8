## Context

- 主题代码位于 `./Motion`；产品页 `main-product.liquid` → `product-template.liquid`
- 变体切换 dispatch 全局 `variant:change`；首屏用 `current_variant.id`
- 优惠条渲染位置：`buy_buttons` 区块内、**Add to cart 按钮上方**
- **设计稿（最终视觉来源）**：
  - PC: [Figma 1236:275](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1236-275&m=dev)
  - Mobile: [Figma 1239:545](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1239-545&m=dev)
- 早期参考 Meepo `.monster-launch-offer` modal **已废弃**，以 Figma 为准

## Goals / Non-Goals

**Goals:**

- 选中 / 首屏 SKU 配置了 message 和/或 code → 展示 inline 优惠条（可带 slide/fade 入场）
- 促销文案 + coupon code **后台可编辑**；`COPY CODE` 按钮文案 **固定**
- **分区展示**：有 message 才显示文案行；有 code 才显示虚线 code box + COPY CODE
- 文案中 `$` 金额与 `%` 百分比自动 emphasis（含 `up to 15% off` 中的 `15%`）
- PC 横条单行布局（双区齐全时）；Mobile 两行紧凑布局
- code 一键复制（clipboard + fallback）

**Non-Goals:**

- 全屏 modal overlay
- 后台编辑按钮文案
- message 为空时使用 locale 默认文案（如 `SAVE $100 with code`）
- quick-shop / product.modal 复用

## Decisions

### 决策 1：Inline 优惠条，非 Modal

- **选择**：产品页内嵌 `.sku-launch-offer-bar`，`variant:change` / 首屏检查控制 `hidden` 与入场动画
- **理由**：Figma 设计为横条/卡片，符合「不大面积、尤其手机端」；比 modal 干扰更小
- **「跳出」语义**：通过 slide-down / fade-in 动画实现，非遮罩弹窗

### 决策 2：可编辑字段 vs 固定字段

| 内容 | 来源 | 可编辑 |
|------|------|--------|
| 促销文案 | variant metafield `custom.sku_launch_offer_message` | ✅ Admin |
| Coupon code | variant metafield `custom.sku_launch_coupon_code` | ✅ Admin |
| 按钮文案 `COPY CODE` | locale `products.general.sku_launch_offer_copy` | ❌ 固定 |
| 复制成功反馈 | locale `products.general.sku_launch_offer_copied` | ❌ 固定 |
| Gift icon | theme asset SVG | ❌ 固定 |

### 决策 3：展示触发与分区规则

**触发条件**：`sku_launch_coupon_code` **或** `sku_launch_offer_message` 任一非空 → 展示优惠条；**两者皆空 → 隐藏整条**。

**分区规则**（无 locale 默认文案）：

| code | message | 优惠条 | 文案行（icon + message） | code 框 + COPY CODE |
|------|---------|--------|--------------------------|---------------------|
| ❌ | ❌ | 隐藏 | — | — |
| ❌ | ✅ | 显示 | ✅ | ❌ |
| ✅ | ❌ | 显示 | ❌ | ✅ |
| ✅ | ✅ | 显示 | ✅ | ✅ |

**典型文案类型（运营在 message 中 plain text 填写）**：

| 类型 | 示例 | 常见配置 |
|------|------|----------|
| 金额 + code | `Exclusive limited-time offer — get $100 off the yellow-black model. Enter code at checkout.` | message + code |
| 百分比 + code | `Early bird discount – 15% off for a limited time. Applied at checkout.` | message + code |
| 纯 CTA | `Get a limited-time gift with the yellow-black model. Add to cart now!` | 仅 message |

### 决策 4：Message emphasis（auto-parse）

- **来源**：plain text metafield，**不支持 HTML**
- **自动 emphasis 规则**（匹配片段包裹 `.sku-launch-offer-bar__emphasis`）：
  - `$` 金额：`\$[\d,]+(?:\.\d{2})?`（如 `$100`、`$1,234.56`）
  - `%` 百分比：`\d+(?:\.\d+)?%`（如 `15%`、`15.5%`；**含** `up to 15% off` 中的 `15%`）
- **样式**：`font-size: 24px; font-weight: 600;`（与 Figma 金额段一致）
- **无匹配时**：整段 `14px / font-weight: 500`
- **安全**：先 HTML-escape 再插入 `<span>`，禁止 Admin 直接写 HTML

### 决策 5：Figma 视觉规格

#### 共用 token

| Token | 值 |
|-------|-----|
| 容器背景 | `#F0EDE2` |
| 主文字 / 边框 | `#696143` |
| 圆角 | `8px` |
| 字体 | Poppins |
| 按钮背景 | `#222222` |
| 按钮文字 | `#F4E29C` |
| Gift icon | 20×20px |

#### PC（1236:275）— 双区齐全时

```
┌─────────────────────────────────────────────────────────────┐
│ bg #F0EDE2  rounded 8px                                     │
│  🎁  SAVE $100 with code          ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │
│  14px/24px/14px  #696143          │ LEVEL82026  [COPY CODE]│  │
│  left 20px top 12px               └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
└─────────────────────────────────────────────────────────────┘
```

- 整体：**单行 flex**，左侧 icon+文案，右侧虚线 code box（`gap 64px` 内）
- 促销文案：14px Medium + 24px SemiBold（emphasis 段）+ 14px Medium
- Code：`20px` Medium，`#696143`
- 按钮：`px 16 py 6`，`rounded 6px`，`12px` SemiBold

#### PC — 仅 message 时

```
┌─────────────────────────────────────────────────────────────┐
│ 🎁  Early bird discount – 15% off … Applied at checkout.   │
└─────────────────────────────────────────────────────────────┘
```

- 无右侧 code box；文案行占满可用宽度

#### PC — 仅 code 时

```
┌─────────────────────────────────────────────────────────────┐
│                    ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐     │
│                    │ LEVEL82026          [COPY CODE] │     │
│                    └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘     │
└─────────────────────────────────────────────────────────────┘
```

- 无文案行与 gift icon 行（或仅 code box 区，实现时保持视觉对齐）

#### Mobile（1239:545）

- **双区齐全**：两行 — 上文案，下 code box（~303×48，responsive）
- **仅 message**：单行文案
- **仅 code**：单行 code box

#### 断点

- `≤ 749px`：Mobile 布局
- `≥ 750px`：PC 布局

### 决策 6：数据 JSON 结构

```json
{
  "42760524693598": {
    "code": "LEVEL82026",
    "message": "Exclusive limited-time offer — get $100 off the yellow-black model. Enter code at checkout."
  },
  "50514973491423": {
    "code": null,
    "message": "Get a limited-time gift with the yellow-black model. Add to cart now!"
  }
}
```

- Liquid 循环 variant metafields 输出至 `data-variant-sku-launch-offer-json`

### 决策 7：首屏 + 变体切换

- DOM ready：`showOfferForVariant(initial_variant_id)`
- `variant:change`：按分区规则更新 message / code 区域可见性与内容；两者皆空则 `hidden`

### 决策 8：复制交互

- 仅当 code 区可见时渲染 `COPY CODE` 按钮
- 点击复制 code 至剪贴板；反馈后恢复 `COPY CODE`

## Risks / Trade-offs

- **[分区布局]** → 三种形态（仅文案 / 仅 code / 双区）需在 PC/Mobile 分别验证
- **[长文案]** → Type A 类长句在 Mobile 多行 + 内嵌 24px emphasis 可能导致行高不齐，可接受
- **[无默认文案]** → 仅配 code 未配 message 时，用户只看到 code 框，运营需在 Admin 明确配置

## Migration Plan

1. Admin 创建 metafields：`sku_launch_coupon_code`、`sku_launch_offer_message`
2. 实现分区展示 + emphasis 解析 + 移除 message 默认 fallback
3. 配置测试 variant（仅 message / 仅 code / 双区）→ 验证 PC / Mobile / 复制 / 首屏 / 切换

## Open Questions

- ~~设计图~~ ✅ 已提供 Figma PC + Mobile
- ~~message emphasis~~ ✅ `$` + `%` auto-parse
- ~~无 code 是否展示~~ ✅ 可仅展示 message
- ~~默认文案~~ ✅ 不使用；message 空则不展示文案行
