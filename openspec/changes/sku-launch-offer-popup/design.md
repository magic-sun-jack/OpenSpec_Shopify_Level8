## Context

- 主题代码位于 `./Motion`；产品页 `main-product.liquid` → `product-template.liquid`
- 变体切换 dispatch 全局 `variant:change`；首屏用 `current_variant.id`
- **设计稿（最终视觉来源）**：
  - PC: [Figma 1236:275](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1236-275&m=dev)
  - Mobile: [Figma 1239:545](https://www.figma.com/design/S99nl91KaoaTW8RzROxuiF/L8%E9%A1%B5%E9%9D%A2?node-id=1239-545&m=dev)
- 早期参考 Meepo `.monster-launch-offer` modal **已废弃**，以 Figma 为准

## Goals / Non-Goals

**Goals:**

- 选中 / 首屏有 code 的 SKU → 展示 inline 优惠条（可带 slide/fade 入场）
- 促销文案 + coupon code **后台可编辑**；`COPY CODE` 按钮文案 **固定**
- PC 横条单行布局；Mobile 两行紧凑布局
- code 一键复制（clipboard + fallback）

**Non-Goals:**

- 全屏 modal overlay
- 后台编辑按钮文案
- quick-shop / product.modal 复用

## Decisions

### 决策 1：Inline 优惠条，非 Modal

- **选择**：产品页内嵌 `.sku-launch-offer-bar`，`variant:change` / 首屏检查控制 `hidden` 与入场动画
- **理由**：Figma 设计为横条/卡片，符合「不大面积、尤其手机端」；比 modal 干扰更小
- **「跳出」语义**：通过 slide-down / fade-in 动画实现，非遮罩弹窗

### 决策 2：可编辑字段 vs 固定字段

| 内容 | 来源 | 可编辑 |
|------|------|--------|
| 促销文案（如 `SAVE $100 with code`） | variant metafield `custom.sku_launch_offer_message` | ✅ Admin |
| Coupon code（如 `LEVEL82026`） | variant metafield `custom.sku_launch_coupon_code` | ✅ Admin |
| 按钮文案 `COPY CODE` | locale `products.general.sku_launch_offer_copy` | ❌ 固定 |
| 复制成功反馈 | locale `products.general.sku_launch_offer_copied` | ❌ 固定 |
| Gift icon | theme asset SVG | ❌ 固定 |

- **触发规则**：`sku_launch_coupon_code` 非空 → 展示；message 为空时用 locale 默认文案
- **文案格式**：message 为纯文本；设计稿中 `$100` 加粗可通过 snippet 内简单 pattern（如 `*` 包裹）或整段 plain text —— **首期 plain text 直接渲染**，运营自行控制文案

### 决策 3：Figma 视觉规格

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

#### PC（1236:275）

```
┌─────────────────────────────────────────────────────────────┐
│ bg #F0EDE2  rounded 8px                                     │
│  🎁  SAVE $100 with code          ┌─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐  │
│  14px/24px/14px  #696143          │ LEVEL82026  [COPY CODE]│  │
│  left 20px top 12px               └─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘  │
│                                   dashed border, right 8px  │
└─────────────────────────────────────────────────────────────┘
```

- 整体：**单行 flex**，左侧 icon+文案，右侧虚线 code box（`gap 64px` 内）
- 促销文案：14px Medium + 24px SemiBold（金额段）+ 14px Medium
- Code：`20px` Medium，`#696143`
- 按钮：`px 16 py 6`，`rounded 6px`，`12px` SemiBold

#### Mobile（1239:545）

```
┌──────────────────────────────┐
│ 🎁 SAVE $100 with code       │  left 16px top 12px
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐ │
│ │ LEVEL82026    [COPY CODE]│ │  w~303px h 48px, dashed
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘ │  right 16px, 第二行
└──────────────────────────────┘
```

- **两行布局**：文案行 + code box 行（非 PC 同行）
- Code box：`303px × 48px`（max-width 100% 自适应），`border dashed 1px #696143`
- 按钮在 code box 内右侧绝对定位

#### 断点

- `≤ 749px`（或项目 mobile breakpoint）：Mobile 布局
- `≥ 750px`：PC 布局

### 决策 4：数据 JSON 结构

```json
{
  "42760524693598": {
    "code": "LEVEL82026",
    "message": "SAVE $100 with code"
  }
}
```

- Liquid 循环 variant metafields 输出至 `data-variant-sku-launch-offer-json`

### 决策 5：首屏 + 变体切换

- DOM ready：`showOfferForVariant(initial_variant_id)`
- `variant:change`：有 code 显示并更新内容，无 code `hidden`

### 决策 6：复制交互

- 按钮固定文案 `COPY CODE`；点击复制 code 至剪贴板
- 反馈：按钮短暂变为 locale `Copied!` 或 icon 态，1.8s 恢复 **`COPY CODE`**

## Risks / Trade-offs

- **[现有 modal 代码需重写]** → apply 阶段按 Figma 重构 snippet
- **[message 纯文本 vs 富文本]** → 首期 plain text；若需 `$100` 自动加粗，后续可加 parsing
- **[gift icon]** → 从 Figma asset 导出 SVG 至 `Motion/assets/`
- **[重复展示]** → 每次切换有 code 的 SKU 都展示（同前）；非 modal 干扰较低

## Migration Plan

1. Admin 创建 metafields：`sku_launch_coupon_code`、`sku_launch_offer_message`
2. 重构 snippet 为 inline bar + PC/Mobile CSS
3. 导出 gift icon SVG
4. 配置测试 variant → 验证 PC / Mobile / 复制 / 首屏

## Open Questions

- ~~设计图~~ ✅ 已提供 Figma PC + Mobile
- message 是否需要支持 HTML / 加粗语法？（首期：plain text）
