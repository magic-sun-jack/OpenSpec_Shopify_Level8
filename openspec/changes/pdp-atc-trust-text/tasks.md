## 1. Elevate 参考脚本（Phase 1 — 不改主题）

- [x] 1.1 新建 `scripts/elevateab/pdp-atc-trust-text.js`：定位 `.product-single__form` 内 Add to Cart 按钮组，正下方注入 trust line
- [x] 1.2 锚点 fallback：优先 `.payment-buttons` 之后，否则 `button[name="add"]` / `#spk-payment-buttons-btn` 之后
- [x] 1.3 **`show_trust_badges` 门禁**：读 `#header-trust-badges-setting[data-show-trust-badges]`，非 `true` 时不注入并移除已有节点
- [x] 1.4 **`COPY_BY_MARKET`**：按 market（`data-market-handle` → hostname 映射 → `default`）取 Desktop / Mobile 文案
- [x] 1.5 防重复：`[data-eab-pdp-atc-trust]`；`MutationObserver` + 防抖；变体切换后补注
- [x] 1.6 限制范围：仅 `/products/*` 且存在 `form.product-single__form` 时处理

## 2. Elevate 参考样式

- [x] 2.1 新建 `scripts/elevateab/pdp-atc-trust-text.css`：12px / #666 / line-height 1.5 / margin-top 10px
- [x] 2.2 Desktop（≥1280px）：左对齐、`white-space: nowrap`；Mobile（<1280px）：居中；`<360px` 允许换行
- [x] 2.3 class 前缀 `eab-pdp-atc-trust-text`，与主题 class 隔离

## 3. Elevate 文档

- [x] 3.1 更新 `scripts/elevateab/README.md`：trust badges 门禁、各 market 文案表、hostname 映射
- [x] 3.2 文档含：US/EU/Canada 有文案、UK 无文案（trust badges 关）、Control/Variation、Pathnames、QA
- [x] 3.3 建议实验指标：Add to Cart Rate / Conversion Rate

## 4. Phase 1 QA（Elevate 上线前/后）

- [x] 4.1 **Control**：任意 market 均无 trust line
- [x] 4.2 **Variation + US/EU/Canada**：`show_trust_badges` 为 true 的 market 可见对应文案
- [x] 4.3 **Variation + UK**：`show_trust_badges` 为 false → **无** trust line
- [x] 4.4 Desktop / Mobile 分文案、尽量单行
- [x] 4.5 有 / 无 Shop Pay 的 PDP 均正确；变体切换后文案仍在
- [x] 4.6 PageFly 无误注入；`Motion/` 零改动

## 5. Elevate 实验配置（运营）

- [ ] 5.1 创建 Custom Code Experiment：Control 空 / Variation 粘贴 JS+CSS
- [ ] 5.2 Pathnames：`/products/*`（跨 market 域名均适用）
- [ ] 5.3 Launch 前按 4.x QA 验收

## 6. Post-win rollout（Phase 2 — 暂缓）

- [ ] 6.1 `header.liquid`：`show_trust_badges` 开启时展示 ATC 文案；各 market Desktop / Mobile textarea
- [ ] 6.2 `product-form.liquid` 原生渲染（参考 `db167822`；**与 trust badges 联动**）
- [ ] 6.3 `header-group.context.*.json` 各 market 文案与 `show_trust_badges` 对齐
- [ ] 6.4 下线 Elevate；全量 QA

## 7. Reference check

- [x] 7.1 对照 `cart-checkout-shipping-taxes-note` 双轨模式
- [x] 7.2 对照 `db167822`（trust badges 联动语义）
