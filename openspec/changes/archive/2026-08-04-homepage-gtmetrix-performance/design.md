## Context

**当前 GTmetrix 基线**（报告 `eurAI74y`，www.level8cases.com）：

| 指标 | 数值 | 说明 |
|--------|-------|-------|
| GTmetrix Grade / Score | C / 75 | 目标：B（≥80） |
| Performance | 68 | 权重 60% |
| Structure | 85 | 权重 40% |
| FCP | 0.93s | 良好 |
| Speed Index | 1.07s | 良好 |
| LCP | 0.93s | 良好 — 非主要优化杠杆 |
| **TBT** | **1337ms** | **Performance 主要瓶颈（权重 30%）** |
| CLS | 0.000 | 良好 |
| Network payload | 9,075 KiB | Structure Impact 0.71，AuditScore 0% |
| DOM elements | 1,971 | Structure Impact 0.15 |

**线上站点发现**（已通过首页抓取确认）：

- 基线：所有页面 `<head>` 同步加载 GTM；本变更仅首页延迟 GTM
- `yett` 保持 **禁用** — 本变更不使用
- Slideshow 通过 `Link: rel=preload` 与 `loading="eager"` **同时预加载**桌面（~243 KB @ 1920w）与移动（~189 KB @ 832w）banner
- Swiper CSS/JS **加载两次**（slideshow + testimonials）；slideshow 仅 **一张有效 slide** 仍加载 Swiper 资源
- Hero 视频 MP4 **约 5.5 MB**，带 `autoplay` 且无 `preload="none"`
- Firework（`asset.fwcdn3.com`）与 Instafeed（`cdn.nfcube.com`）通过 App block 在 `<head>` 注入脚本 — **必须保持可用**
- 首页 HTML 约 469 KB，25 个 JS / 10 个 CSS 资源
- 部署方式：Git commit → 主题商店自动同步（无需手动 `shopify theme push`）

## Goals / Non-Goals

**Goals：**

- 将 **TBT** 从 1337ms 降至 **<400ms**（Phase 1 中间目标 <600ms）
- 通过 Hero 视频延迟与消除冗余 eager 加载，降低 **Structure network-payload 审计**影响
- 在不移除 Firework、Instafeed 的前提下，将 GTmetrix 评级从 **C 提升至 B（≥80）**
- 分 **增量 Git commit** 发布，每批后进行 GTmetrix 回归

**Non-Goals：**

- 移除或替换 Firework / Instafeed App block
- 重写首页布局或 section 顺序（除非 Hero 视频懒加载所必需）
- **从 `templates/index.json` 删除 disabled sections** — disabled block/section 可能日后在 Theme Editor 重新启用；备份 JSON 仅用于灾难恢复
- 完整拆分 `theme.css` 或提取 critical CSS（后续工作）
- 商品/集合页性能（仅首页）
- 在 Shopify Files 中重新压缩图片（运营建议，非代码要求）

## Decisions

### 1. TBT：仅首页 GTM 延迟（不使用 `yett`）

**决策：** 仅在 `template.name == 'index'` 时，将同步 GTM 引导替换为在首次 `scroll` / `click` / `touchstart` / `keydown` 后注入 `gtm.js`。其他模板使用 **原有立即加载** 的 GTM 引导。

**理由：** TBT 是首页 Performance 最大拖累。仅首页延迟 GTM，可在 GTmetrix 收益与商品/结账页分析完整性之间取得平衡。

**明确排除：** 重新启用 `yett` 脚本延迟 — 经评审因可能影响 Firework、Instafeed、Facebook Pixel 及 GTM/dataLayer 行为而拒绝。

**曾考虑方案：** 首页 `yett` + GTM 延迟 → 已拒绝（用户决策：不启用 `yett`）。

### 2. GTM：首页首次交互触发；其他页面立即加载

**决策：** 首页使用首次交互触发（非 `requestIdleCallback`）。非首页在页面加载时按原逻辑加载 GTM。

**理由：** 保护 commerce 模板上的转化追踪，同时减少首页交互前的主线程工作。

**曾考虑方案：** 全站延迟 GTM → 已拒绝（影响商品/结账分析）。

### 3. Swiper：共享加载器 + 条件引入

**决策：** 创建 `snippets/spk-swiper-assets.liquid`，通过 Liquid assign 标志（如 `spk_swiper_assets_loaded`）每页 **只加载一次** `swiper-bundle.min.css` 与 CDN JS。更新 `spk-slideshow-banner.liquid` 与 `testimonials.liquid` 使用该 snippet，替代内联重复引用。slideshow 在 `section.blocks` 中 **少于 2 个已启用（非 disabled）slide** 时 **完全不加载 Swiper**。

**理由：** 消除重复 CSS/JS，无轮播行为时不加载 Swiper。

**曾考虑方案：** 用原生 CSS scroll 替代 Swiper → 已拒绝（范围蔓延）。

### 4. Banner 图片：按视口 eager 加载

**决策：** 在 `spk-slideshow-banner.liquid` 中，仅对第一张 slide：

- 同时有桌面 + 移动图时：使用 `<picture>`，单张 eager `img` + `fetchpriority="high"`（移动 `source` + 桌面 fallback）
- 使用 `image-element` 分别渲染桌面/移动 `<img>` 时：
  - 首屏桌面：`loading: false`（主题约定，见下），`fetchpriority: 'high'`
  - 隐藏的移动变体：`loading: true`（lazy）

**本主题中 `loading: false` 即 eager：** `snippets/image-element.liquid` 将 `loading == false` 映射为 `loading: 'eager'` 且 `preload: true`（第 60–62 行）。`spk-slideshow-banner.liquid` 等处 `assign desktop_loading = false` 为有意设计；除非重构 snippet API，**不要**改为字符串 `'eager'`。

使用 `<picture>` 或带明确 loading 标志的分别 render，确保 Shopify **不会** 为两个变体同时发出双 `rel=preload` Link 头。

**理由：** 线上响应头显示两张图都被预加载（约 432 KB），但仅显示一张。LCP 已 0.93s，此改动主要减少 payload 与主线程解码。

**说明：** 移动优先测试可能需要反向（移动 eager、桌面 lazy），或 `<picture>` 仅对匹配 source 预加载一次。实现应通过 `media` 属性确保 **仅一个** preload。

### 5. Hero 视频：基于 Intersection 的懒加载

**决策：** 在 `sections/hero-video.liquid` 中，对 `.mp4` 源：

- 设置 `preload="none"`，初始 markup 移除 `autoplay`
- 添加轻量 JS（section 内或 `theme.js` 钩子），用 `IntersectionObserver`（`rootMargin: '200px'`）在可见时调用 `video.play()`；保留 `muted` + `playsinline` 以符合自动播放策略

**理由：** 约 5.5 MB MP4 主导 Structure payload 审计。视频 section 在页面中部（`index.json` 顺序中的 `hero_video_XaKWef`）。

**曾考虑方案：** 用 poster 图替代视频 → 已拒绝（视觉变更）。

### 6. Disabled sections：保留在 `templates/index.json`（**已取消清理**）

**决策：** **不** 从 `templates/index.json` 删除 disabled section 条目。disabled section（如 `interactive-qa-modal`、disabled slideshow block）保留，便于商家在 Theme Editor 重新启用，无需从 Git/备份恢复。

**理由：** 运营灵活性优先于 JSON/模板体积的边际收益。disabled section 不在店面渲染；disabled JSON 对 GTmetrix DOM 的影响可接受。

**备份：** `openspec/changes/homepage-gtmetrix-performance/backups/templates.index.json.backup` 仅作灾难恢复 — 不代表应删除线上模板配置。

**曾考虑方案：** 为 Structure 审计删除 disabled block → **已拒绝**（用户决策：未来可能重新启用）。

### 7. 部署批次

**决策：** 三个实现 commit，对应回归检查点（已移除 Phase 4 DOM 清理）：

1. 首页 GTM 延迟（Commit 1）
2. Swiper 去重 + 条件加载
3. Banner 视口加载 + Hero 视频懒加载

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|------------|
| 首页延迟 GTM 导致零交互跳出少计 | 范围限定首页；在 GTM Preview 验证，并在 GA4 Realtime 对比首页 vs 商品页 |
| 不用 `yett` 时首页 TBT 收益可能较小 | 依赖 Swiper 去重、Hero 视频懒加载、banner `<picture>` 获取剩余收益 |
| Firework/Instafeed 回归 | 不使用脚本拦截层；App block 不变 |
| iOS Hero 视频自动播放失败 | 使用 `muted` + `playsinline`；如有 `poster` 属性可作兜底 |
| disabled sections 增大模板 JSON 体积 | 已接受 — 保留配置以便重新启用；备份 JSON 用于恢复 |
| 后台编辑后 Shopify 同步覆盖 `index.json` | 以 Git 为单一事实来源；避免与 Theme Editor 并行改模板 |

## Migration Plan

1. 在分支实现 Phase 1 → commit → 自动部署到主题商店
2. 在 `https://www.level8cases.com/` 运行 GTmetrix（与基线报告相同地点/设置）
3. 记录 TBT、Performance、Structure、总 payload
4. 仅当前一 phase 达到中间目标时，继续 Phase 2–3
5. 回滚：revert Git commit；主题商店重新同步上一版本

## Open Questions

- ~~GTM 应延迟到 **idle** 还是 **首次交互**？~~ **已解决：** 仅首页首次交互；其他页面立即加载
- ~~是否启用 `yett`？~~ **已解决：** 否 — 不在范围
- ~~是否从 `index.json` 删除 disabled sections？~~ **已解决：** 否 — 保留以便日后重新启用
- GTmetrix 基线测试地点/设备 — 复测需使用相同设置以便有效对比
