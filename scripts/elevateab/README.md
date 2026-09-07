# Elevate AB 外部脚本

本目录脚本用于 [Elevate A/B Testing](https://elevateab.app/) **Custom Code Experiment** — **先测后上主题**，Control vs Variation 对比。主题正式实现见 `Motion/` 与对应 OpenSpec change。

---

## 实验 A — 购物车结账运费/税费提示（已胜出，主题承接）

A/B Variation 已通过。正式实现在 Motion：结账按钮（`.cart__checkout-wrapper`）正上方常驻  
`Taxes and shipping calculated at checkout`（**shipping** → `/pages/shipping`）。

OpenSpec：**`cart-shipping-taxes-note-promote-to-theme`**（主题全量）。  
实验档案（勿再当实现源）：`openspec/changes/cart-checkout-shipping-taxes-note`。

### 文件（仅对照，勿再作为店面依赖）

| 文件 | 原用途 |
|------|------|
| `cart-checkout-shipping-taxes-note.js` | 曾粘贴到 Elevate **Variation → JavaScript** |
| `cart-checkout-shipping-taxes-note.css` | 曾粘贴到 Elevate **Variation → CSS** |

主题发布后请 **结束 / 下线** 对应 Elevate Custom Code 实验。主题 markup 带 `.cart__shipping-taxes-note--theme-enabled`，未下线时脚本应跳过插入；仍应尽快关实验，避免双轨。

无 Theme Editor 开关；回滚需 revert 主题。

---

<details>
<summary>实验期配置（档案，勿新开）</summary>

1. Elevate → **Custom Code Experiment**
2. **Control**：不填代码
3. **Variation**：粘贴上表 JS + CSS
4. **Pathnames**：抽屉填 `*`

当时 QA：Control 无文案；Variation 在 `/cart` 与任意页抽屉可见；shipping 同页跳转；加购后仍在。

Click-Through 曾跟踪：

| 场景 | ID |
|------|-----|
| 购物车页 | `#eab-cart-shipping-taxes-link-cart` |
| 购物车抽屉 | `#eab-cart-shipping-taxes-link-drawer` |

</details>

---

## 实验 B — 产品页 Add to Cart 下方信任文案

用于测试标准 PDP Add to Cart 按钮下方一行信任/保障小字。与 Header **Show trust badges** 同一开关：仅 `show_trust_badges === true` 的 market 注入。

OpenSpec change：`pdp-atc-trust-text`。**Phase 1 不改主题**，仅 Elevate 注入。

### 文件

| 文件 | 用途 |
|------|------|
| `pdp-atc-trust-text.js` | 粘贴到 Elevate 实验 **Variation → JavaScript** |
| `pdp-atc-trust-text.css` | 粘贴到 Elevate 实验 **Variation → CSS** |

### Elevate 配置步骤

1. [Elevate 后台](https://elevateab.app/) → **Experiments** → **New Experiment** → **Custom Code Experiment**
2. **Control**：不填代码（任意 market 均无 trust line）
3. **Variation**：
   - **JavaScript**：复制 `pdp-atc-trust-text.js` 全文
   - **CSS**：复制 `pdp-atc-trust-text.css` 全文
4. **Pathnames**：`/products/*`（跨 market 域名均适用；门禁与文案按页面 DOM / hostname 自动切换）
5. 保存 → 按下方 QA 清单验收 → **Launch**

修改实验期文案：编辑 JS 内 `COPY_BY_MARKET` 后重新粘贴。hostname 不全时改 `HOSTNAME_TO_MARKET`。

### trust badges 门禁

读取主题已有 `#header-trust-badges-setting[data-show-trust-badges]`（**不改** `Motion/`）：

- 值为 `true` → 注入
- 非 `true`（含节点缺失）→ **不注入**，并移除已有 `[data-eab-pdp-atc-trust]`

当前主题 context（以店铺设置为准）：

| Market | `show_trust_badges` | Variation 预期 |
|--------|---------------------|----------------|
| us     | true                | 有文案 |
| eu     | true                | 有文案 |
| canada | true                | 有文案 |
| uk     | false               | **无**文案 |
| 默认   | false               | **无**文案 |

### 各 market 文案（初稿，运营可改 `COPY_BY_MARKET`）

Desktop 四项；Mobile 去掉 Secure checkout，避免 375 宽单行溢出（12px Poppins 全句约 401px，Mobile 约 292px）。

| Market | Desktop | Mobile |
|--------|---------|--------|
| us     | Lifetime warranty · Free shipping · 30-day returns · Secure checkout | Lifetime warranty · Free shipping · 30-day returns |
| eu     | 同 us | 同 us |
| canada | 同 us | 同 us |
| uk     | 表内有句，但 trust badges 关 → **不展示** | 同左 |
| default| 同 us | 同 us |

### hostname 映射（`data-market-handle` 优先）

解析顺序：`form [data-market-handle]` → `HOSTNAME_TO_MARKET` → `default`。

| hostname | market |
|----------|--------|
| `www.level8cases.com` | us |
| `level8cases.com` | us |
| `eu.level8cases.com` | eu |
| `uk.level8cases.com` | uk |
| `ca.level8cases.com` | canada |

Shopify Markets 主路径靠 `data-market-handle`；上表仅作 hostname fallback。域名变更后改 JS 常量。

`www` 上非 US 访客的 handle 可能是 `international`（不在 `COPY_BY_MARKET` 内）→ 回退 hostname → `us` 文案；是否展示仍只看 `data-show-trust-badges`。从部分地区访问 `uk` / `eu` / `ca` 子域可能被 Shopify 重定向到 `www`，QA 时以页面上的门禁属性为准。

### Launch 前 QA 清单

- [ ] **Control**：任意 market 标准 PDP Add to Cart 下方**无** trust line
- [ ] **Variation + US / EU / Canada**：`show_trust_badges` 为 true 时可见对应 market 文案
- [ ] **Variation + UK**：`show_trust_badges` 为 false → **无** trust line
- [ ] **Variation**：Desktop（≥1280px）按钮下方可见文案，左对齐，尽量单行
- [ ] **Variation**：Mobile（<1280px）文案居中，尽量单行；`<360px` 允许换行
- [ ] **Variation**：有 / 无 Shop Pay（dynamic checkout）的 PDP 均正确注入
- [ ] **Variation**：切换颜色/尺码变体后文案仍在
- [ ] 加购、SKU launch offer bar 行为不受影响
- [ ] PageFly 产品页（`pf-product-form`）**无**误注入
- [ ] 确认 `Motion/` 主题**未**为本次实验改动

### 行为说明

- 仅在 URL 为 `/products/*` 且存在 `form.product-single__form` 时注入（排除 PageFly `pf-product-form`）
- **门禁**：`#header-trust-badges-setting[data-show-trust-badges]` 必须为 `true`
- **文案**：`COPY_BY_MARKET`，按 market handle → hostname → `default`
- 锚点：优先 `.payment-buttons` 之后，否则 `#spk-payment-buttons-btn` / `button[name="add"]` 之后
- 元素：`[data-eab-pdp-atc-trust="1"]`，含 desktop / mobile 两个 `<p>`，断点 1280px
- `MutationObserver`（80ms 防抖）+ `shopify:section:load`：变体切换后补注，防重复；门禁关闭时清掉已注入节点

### 本地调试（上线 Elevate 前）

在 `www.level8cases.com/products/...` 打开标准 PDP，Console 粘贴 `pdp-atc-trust-text.js`；注入 CSS：

```javascript
var s = document.createElement('style');
s.textContent = `/* paste pdp-atc-trust-text.css here */`;
document.head.appendChild(s);
```

UK 验收：在 `uk.level8cases.com/products/...` 粘贴同一脚本，确认**不**出现 trust line。

### 建议实验目标

- **Add to Cart Rate** 或 **Conversion Rate**
- 可先 **Mobile only** 验证居中与单行效果

### 胜出后（Phase 2 全量上线）

1. 实现 OpenSpec `pdp-atc-trust-text` tasks 第 6 节（`header.liquid` + `product-form.liquid`，参考 commit `db167822`，**与 trust badges 联动**）
2. 各 market `header-group.context.*.json` 文案与 `show_trust_badges` 对齐
3. **结束 / 下线** Elevate Custom Code 实验，避免双轨
4. Desktop / Mobile 抽检文案与样式
