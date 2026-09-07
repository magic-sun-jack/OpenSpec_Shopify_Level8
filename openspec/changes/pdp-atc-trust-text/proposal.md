## Why

产品页 Add to Cart 是转化关键节点，但当前主表单按钮下方缺少简短的信任/保障说明。在加购按钮正下方增加一行小字可在决策瞬间强化购买信心。

**先测后上主题**：在不动 `Motion/` 主题默认体验的前提下，用 Elevate A/B Custom Code 做 Control vs Variation 对比；Variation 胜出后再合并进主题。

**与 trust badges 联动**：仅当 Header 的 **Show trust badges** 为开启时展示 ATC 下方文案（与底部 trust badges 同一开关、同一市场策略）。不同国家/市场域名使用不同文案（US / EU / UK / Canada 等）。

## What Changes

### Phase 1 — Elevate A/B（本 change 优先交付，**不改主题**）

- 维护 `scripts/elevateab/pdp-atc-trust-text.js` + `.css`
- **Control**：不填代码
- **Variation**：标准 PDP Add to Cart 正下方注入信任/保障小字
- **显示条件**：读取主题已有 `#header-trust-badges-setting` 的 `data-show-trust-badges`；仅当值为 `true` 时注入（与各 market 的 `header-group.context.*.json` 中 `show_trust_badges` 一致，**无需改主题**）
- **市场/域名文案**：JS 内 `COPY_BY_MARKET` 按 market handle 或 hostname 解析（`us` / `eu` / `uk` / `canada` / `default`）；Desktop / Mobile 可分别配置
- 默认 US 文案：`Lifetime warranty · Free shipping · 30-day returns · Secure checkout`（其它 market 可配置不同句）
- 响应式：≥1280px Desktop 左对齐；<1280px Mobile 居中；尽量单行
- Pathnames：`/products/*`

### Phase 2 — 主题全量（Variation 胜出后，暂缓）

- Header section：`show_trust_badges` 开启时展示 ATC 下方文案
- 各 market 可配置不同 Desktop / Mobile 文案（`header-group.context.*.json` 或 Theme Editor market 上下文）
- `product-form.liquid` 原生渲染（参考 `db167822`，**恢复与 trust badges 开关联动**）

## What Does NOT Change（Phase 1）

- **不修改** `Motion/` 下 Liquid / CSS / JSON
- 不覆盖 PageFly 产品页
- 不在 Mobile 固定底栏下方注入
- 文案无链接、无图标

## Capabilities

### Modified Capabilities

- `experience`：ATC 下方 trust line **依赖 show_trust_badges**；**按 market/域名分文案**；Phase 1 Elevate 注入 / Phase 2 主题原生

## Impact

### Phase 1

- `scripts/elevateab/pdp-atc-trust-text.js` — 增加 trust badges 门禁 + market 文案映射
- `scripts/elevateab/pdp-atc-trust-text.css` — 样式不变
- `scripts/elevateab/README.md` — 更新条件与市场 QA

### Phase 2（预留）

- `Motion/sections/header.liquid` — market 级 Desktop / Mobile textarea（或 context JSON）
- `Motion/snippets/product-form.liquid`
- `Motion/sections/header-group.context.*.json` — 各 market 文案与 `show_trust_badges` 对齐

### 现有主题能力（Phase 1 只读）

- `#header-trust-badges-setting[data-show-trust-badges]` — 已按 market 输出（如 US/EU/Canada `true`，UK `false`）
- `button [data-market-handle]` — 可作为 market fallback
