## 1. 基线与备份

- [x] 1.1 导出 `templates/index.json` 备份（含 `interactive-qa-modal` block 树），供灾难恢复
- [x] 1.2 记录基线 GTmetrix 指标（Grade、Performance、Structure、TBT、payload），测试地点与报告 `eurAI74y` 一致

## 2. Phase 1 — TBT：首页 GTM 延迟（Commit 1）

- [x] 2.1 ~~首页启用 `yett`~~ **已取消** — `yett` 不启用，保留 snippet 不引用
- [x] 2.2 ~~扩展 `yett.liquid` 黑名单~~ **已取消** — 未使用 `yett`，不适用
- [x] 2.3 仅首页延迟 GTM（首次交互）；其他模板恢复立即加载
- [x] 2.4 通过 Git commit 部署；验证首页 Firework 嵌入与 Instafeed 网格仍正常（本地浏览器：Firework 嵌入可见、Instafeed 4 帖正常渲染）
- [ ] 2.5 重新运行 GTmetrix；确认首页 TBT 改善；将结果记入 `baseline-metrics.md`（桌面 [Br53z5ae](https://gtmetrix.com/reports/www.level8cases.com/Br53z5ae)：TBT **1.5s**，**未改善** vs 基线 1337ms — 瓶颈为其他第三方 JS）

## 3. Phase 2 — Swiper 去重（Commit 2）

- [x] 3.1 创建 `snippets/spk-swiper-assets.liquid`，每页只加载一次 CSS + JS
- [x] 3.2 重构 `snippets/spk-slideshow-banner.liquid`，使用共享 Swiper 资源 snippet
- [x] 3.3 重构 `sections/testimonials.liquid`，使用共享 Swiper 资源 snippet（移除重复 link/script）
- [x] 3.4 slideshow 少于两张已启用 slide 时不加载 Swiper 资源；静态渲染首张 slide
- [x] 3.5 通过 Git commit 部署；验证 slideshow 与 testimonials 轮播行为（本地浏览器：testimonials 点击切换正常；banner 为静态单图，符合设计）
- [x] 3.6 重新运行 GTmetrix；确认页面源代码中无重复 `swiper-bundle`（本地 `localhost:9292` 源码检查：仅 1 份 CSS + 1 份 JS）

## 4. Phase 3 — Payload：图片与 Hero 视频（Commit 3）

- [x] 4.1 扩展 `snippets/image-element.liquid`，在 eager/preload 时支持 `fetchpriority`
- [x] 4.2 更新 `snippets/spk-slideshow-banner.liquid`：按视口仅 eager/preload 一个 banner 变体（桌面或移动）；隐藏变体 lazy 加载
- [x] 4.3 验证首页响应头中 banner `rel=preload` 至多一条（本地 `localhost:9292` 响应头无 banner 图片 preload）
- [x] 4.4 更新 `sections/hero-video.liquid`：设置 `preload="none"`，移除初始 autoplay，添加 IntersectionObserver 在接近视口时播放
- [x] 4.5 通过 Git commit 部署；验证滚动后 Hero 视频可播放，且 MP4 不在首屏 network waterfall 中（本地浏览器：首屏 `readyState=0`/paused；滚动后自动播放 `currentTime>0`）
- [x] 4.6 重新运行 GTmetrix；确认 Structure network-payload 审计改善且总 payload 明显下降（桌面 [Br53z5ae](https://gtmetrix.com/reports/www.level8cases.com/Br53z5ae)：5.25 MB vs 基线 9,075 KiB，↓ ~41%；FCP/LCP/SI 均改善）

## 5. Phase 4 — DOM 清理（**已取消**）

- [x] 5.0 ~~导出 `templates/index.json` 备份~~ — 备份位于 `backups/templates.index.json.backup`（仅作恢复）
- [x] 5.1 ~~从 `templates/index.json` 移除 disabled sections~~ **已取消** — 保留 disabled sections，便于日后在 Theme Editor 重新启用
- [x] 5.2 ~~确认首屏以下 section 的 lazyload~~ **已取消** — 超出范围；不修改 `index.json`
- [x] 5.3 ~~部署 DOM 清理~~ **不适用**
- [x] 5.4 ~~DOM 清理后最终 GTmetrix~~ **不适用** — 最终 GTmetrix 见下方 Phase 3 验收

## 6. 验收

- [x] 6.1 在变更说明或 PR 描述中记录 GTmetrix 前后对比
- [ ] 6.2 GTM Preview：首页在首次交互后触发 tag；商品页打开即触发 tag
- [x] 6.3 确认共享 snippet 变更未导致非首页模板回归（本地浏览器：PDP `/products/voyageur-carry-on-20` 正常，GTM 立即加载、swiper 仍 1+1）
- [ ] 6.4 最终 GTmetrix（Phase 1–3）：Grade ≥ B（80+），TBT <400ms，Firework + Instafeed 功能正常（桌面 [Br53z5ae](https://gtmetrix.com/reports/www.level8cases.com/Br53z5ae)：Grade **C ~76**，TBT 1.5s — 均未达标；Payload ✅ ↓41%；App 功能 ✅）
