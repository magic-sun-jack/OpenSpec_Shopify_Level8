## Context

上一 change（`homepage-gtmetrix-performance`）把首页 payload 降 ~41%、绘制指标全面改善，但 **TBT 未降**（桌面 1337→1500ms）。诊断显示 GTM 移出关键路径后，主线程阻塞由其余第三方脚本主导。

第三方脚本在主题中有三种注入方式，可控程度不同：

1. **主题直控（inline `<script src>`）** —— `layout/theme.liquid` 中 Elevate AB 的 `redirect.js`（第 203 行）。可直接改加载时机。
2. **App block（`type: apps`）** —— `templates/index.json` 中的 Firework（`firework-embed`）与 Instafeed（`app-block`）。主题控制其**位置**，但脚本由 Shopify/ App 注入，主题无法直接改写其 init 逻辑。
3. **`{{ content_for_header }}` 注入的 App embed** —— Judge.me、TranslationLab、Klaviyo 等。主题**无法编辑**其标签；只能通过 Theme Editor「App embeds」开关或 App 自身设置控制，且开关通常**全站生效**（非仅首页）。

约束：不得移除任何 App 的业务功能，仅改加载时机；不改首页视觉；不引入 `yett`。

## Goals / Non-Goals

**Goals:**

- 首页 TBT < 400ms、GTmetrix Grade ≥ B（对齐 `eurAI74y` 桌面设置复测）
- 建立首页第三方脚本清单：源、是否首屏必需、主线程执行耗时、延迟策略
- 主题可直控脚本（Elevate `redirect.js`）延迟到交互/idle
- 折叠下方 App（Firework/Instafeed）延迟到进入视口后初始化
- 各 App 在其目标页面/位置功能不回退

**Non-Goals:**

- 不改写 `{{ content_for_header }}` 直接输出的 App 标签
- 不移除任何 App
- 不改 GTM（已完成）
- 不做非首页模板的第三方加载时机变更

## Decisions

### 决策 1（已撤销）：Elevate AB `redirect.js` 不可延迟

原计划延迟 `redirect.js` 到交互/idle。**task 1 实测已撤销此决策**：仓库存在大量 `templates/index.eab-*.json`（Elevate 首页 A/B 变体模板）与 `snippets/elevateab.liquid`，`redirect.js` 负责首页变体分流，**处于关键路径**。延迟会破坏分流、造成首屏闪烁。→ **保留 redirect.js 即时加载**，且其实测执行耗时很小（非 TBT 主因）。TBT 优化聚焦 Firework + Google + AdRoll + Omnisend。

### 决策 2：Firework / Instafeed —— 优先用 App 自带懒加载，其次视口挂载

两者均在首屏下方。首选**开启 App 自身的 lazy-load 设置**（Firework 有 "lazy load embed"，Instafeed 通常在滚动到视图时加载）—— 零主题风险。若 App 无有效懒加载，则由主题在 app block 外层容器上用 IntersectionObserver 延迟触发（需 App 暴露手动 init，多数不暴露 → 归为 Open Question）。

- **备选（否决）**：主题删除 app block 脚本标签 —— app block 脚本由 Shopify 注入，主题无法可靠拦截，且易破坏功能。

### 决策 3：content_for_header 类 App（Judge.me/TranslationLab 等）—— 清单 + Theme Editor 管控

先测每个的主线程执行耗时并判断首页是否必需。对首页无展示需求者：优先用 App 自身「仅在特定页面加载」设置；若无，则评估 Theme Editor App embed 全站开关的影响面后再决定。**此项以文档化操作说明为主，非代码改动。**

### 决策 4：清单与预算文档化

新建 `third-party-inventory.md`（change 内），逐项记录：脚本源、首屏是否必需、GTmetrix/Lighthouse 实测执行耗时、延迟策略、验证结果。作为 TBT 预算的追踪依据。

## Risks / Trade-offs

- **[延迟 Elevate 分流导致首屏闪烁/分流失效]** → 实现前确认首页有无 active test；有则该项跳过或改用 App 侧配置。
- **[App block 脚本无法被主题拦截]** → 优先 App 自带懒加载；主题 IntersectionObserver 仅在 App 暴露手动 init 时可行，否则记为受限项。
- **[content_for_header App embed 开关全站生效]** → 关闭前评估对 PDP/集合页的影响；宁可保留也不误伤功能。
- **[延迟后埋点/分流事件漏计]** → 部署后用 GTM Preview + Elevate 后台验证首页事件与分流。
- **[TBT 仍无法达标]** → 若受限于 App 自身实现，记录为受限结论并输出「联系 App 厂商/替换 App」的后续建议，而非强改。

## Migration Plan

1. 先出清单与执行耗时基线（`third-party-inventory.md`），据此排序 TBT 贡献。
2. 分批实现：先 Elevate `redirect.js`（低风险、主题直控）→ 再 Firework/Instafeed App 侧懒加载 → 最后 content_for_header 类管控。
3. 每批 Git commit → 主题商店自动同步 → 在 `https://www.level8cases.com/` 做 GTmetrix 桌面回归（对齐 `eurAI74y`）+ 功能验证。
4. **回滚**：每项改动独立可回滚（恢复 theme.liquid 片段 / 关闭 App 懒加载设置 / 重开 App embed）。

## Open Questions

- Elevate AB 首页当前是否有 active A/B test？若有，`redirect.js` 是否必须首屏同步执行？
- Firework / Instafeed App 是否提供官方 lazy-load 开关或手动 init API？
- Judge.me / TranslationLab 是否支持「非首页不加载」的 App 侧配置，避免动全站 App embed 开关？
