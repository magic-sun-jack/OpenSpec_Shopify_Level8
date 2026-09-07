## Context

```
Header（按 market 渲染）
  └── #header-trust-badges-setting
        data-show-trust-badges="true|false"   ← Phase 1 门禁（只读）

product-form.liquid（不改）
  └── button [data-market-handle="us|eu|uk|canada"]  ← 文案 market fallback
```

店铺现状（`header-group.context.*.json`）：

| Market | show_trust_badges |
|--------|-------------------|
| us     | true              |
| eu     | true              |
| canada | true              |
| uk     | false             |
| 默认   | false             |

Phase 1 **不修改主题**，Elevate 脚本读取上述 DOM 信号决定是否注入、用哪套文案。

## Goals / Non-Goals

**Goals（Phase 1）:**

- 仅 `show_trust_badges === true` 的 market 展示 ATC 下方文案
- 不同 market / 域名使用不同 Desktop / Mobile 文案
- Control vs Variation A/B；尽量单行展示

**Goals（Phase 2）:**

- 主题原生实现；Theme Editor / context JSON 维护各 market 文案

**Non-Goals（Phase 1）:**

- 修改 `Motion/` 主题文件
- PageFly、固定底栏、文案链接/图标

## Decisions

### 决策 1：与 trust badges 开关联动（恢复 db167822 语义）

- **选择**：`data-show-trust-badges !== 'true'` 时 **不注入**、不展示
- **理由**：用户要求 trust badges 开关打开才展示；与底部 badges 同一运营策略
- **Phase 1 实现**：读 `#header-trust-badges-setting`（主题已按 market 渲染正确值）
- **Phase 2**：Liquid/JS 同样判断 `show_trust_badges`；不再独立 `show_info_under_add_to_cart` 单独启用（或该开关从属于 trust badges 子选项）
- **否决**：Phase 1 独立开关 — 与用户需求冲突

### 决策 2：按 market / 域名区分文案

- **选择**：JS 内 `COPY_BY_MARKET` 结构：

```javascript
COPY_BY_MARKET = {
  us:     { desktop: '...', mobile: '...' },
  eu:     { desktop: '...', mobile: '...' },
  uk:     { desktop: '...', mobile: '...' },
  canada: { desktop: '...', mobile: '...' },
  default:{ desktop: '...', mobile: '...' }
}
```

- **Market 解析顺序**：
  1. `form.querySelector('[data-market-handle]')` 的 `data-market-handle`（Shopify Markets）
  2. `window.location.hostname` 映射表（如 `www.level8cases.com` → `us`，`uk.level8cases.com` → `uk`）
  3. fallback `default`
- **理由**：域名与 market 在 LEVEL8 多站点/ Markets 并存；双重 fallback 更稳
- **Phase 2**：Header textarea 按 market context 配置，或 `header-group.context.*.json` 存各 market 文案

### 决策 3：默认文案（待运营确认各 market 差异）

| Market | Desktop / Mobile 默认（初稿） |
|--------|-------------------------------|
| us     | Lifetime warranty · Free shipping · 30-day returns · Secure checkout |
| eu     | Lifetime warranty · Free shipping · 30-day returns · Secure checkout |
| canada | Lifetime warranty · Free shipping · 30-day returns · Secure checkout |
| uk     | （trust badges 关 → 不展示；若开启则与 us 同句，可后续本地化） |
| default| 同 us |

> UK 当前 `show_trust_badges: false`，Variation 在 UK 不应出现文案 — 这是预期行为。

### 决策 4–6：DOM 锚点、单行样式、Pathnames

- 与上一版一致：`.payment-buttons` / `#spk-payment-buttons-btn` 之后；1280px 断点；`/products/*`

### 决策 7：trust badges 关闭时移除已注入文案

- **选择**：每次 `injectAll` 先检查门禁；若 `show_trust_badges !== 'true'`，移除页面内 `[data-eab-pdp-atc-trust]` 节点
- **理由**：避免 market 切换或设置变更后残留

## Risks / Trade-offs

- **[hostname 映射不全]** → 以 `data-market-handle` 为主；README 维护 hostname 表
- **[UK 无文案]** → 预期（trust badges 关）；QA 需覆盖
- **[Elevate 跨 market 单实验]** → Pathnames `/products/*` 仍适用；各域名访问时门禁+文案自动切换

## Migration Plan

1. 更新 Elevate JS（门禁 + COPY_BY_MARKET）+ README
2. QA：US/EU/Canada 有文案；UK 无文案；trust badges 关的 market 无文案
3. Elevate Launch
4. Phase 2 胜出后：主题实现 + 各 market context 文案

## Open Questions

- EU / Canada 最终英文/本地化文案是否与 US 完全相同？
- 各 market 正式域名 hostname 映射表（运营确认后写入 JS `HOSTNAME_TO_MARKET`）
