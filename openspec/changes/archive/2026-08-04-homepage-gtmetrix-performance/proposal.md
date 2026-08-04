## Why

LEVEL8 首页（www.level8cases.com）当前 **GTmetrix 评级 C（75 分）**，**Performance 68**，主要瓶颈是 **TBT 1337ms**（权重 30%）以及 **Structure 审计中网络传输体积失败（9,075 KiB，Impact 0.71）**。Core Web Vitals 绘制指标已较好（LCP 0.93s、CLS 0.000），优化方向是在不移除必要业务 App（Firework、Instafeed）、不改变首页视觉布局的前提下，降低主线程阻塞与首屏传输体积。

## What Changes

- **仅首页：** 将 Google Tag Manager 延迟到首次用户交互（`scroll` / `click` / `touchstart` / `keydown`）后再加载；其他模板保持 GTM 立即加载
- **不启用 `yett`** — 第三方脚本批量延迟已移出范围，避免与分析 / App 冲突
- 合并 Swiper 资源加载：按需全局只加载一次 CSS/JS；轮播仅一张有效 slide 时完全不加载 Swiper
- 修正 slideshow banner 图片加载：仅对当前视口相关图片（桌面或移动）做 eager/preload，隐藏变体 lazy 加载
- 首页 Hero MP4 懒加载（`preload="none"`，进入视口后再播放），从首屏 payload 中移除约 5.5 MB
- 每批部署后增加 GTmetrix 复测清单（Git → 主题商店自动同步）

## What Does NOT Change

- **保留 `templates/index.json` 中的 disabled sections** — 如 `interactive-qa-modal` 等禁用 section 继续留在模板 JSON 中，便于日后在 Theme Editor 重新启用，无需从备份恢复。JSON 备份仅作安全兜底；**不做 DOM/JSON 清理提交**。

## Capabilities

### New Capabilities

- `homepage-performance`：主题层首页性能要求，包括仅首页 GTM 延迟、LCP 图片加载、Hero 视频懒加载、Swiper 资源去重，同时保留 Firework 与 Instafeed 功能。

### Modified Capabilities

<!-- openspec/specs/ 中暂无既有主规格 -->

## Impact

- **布局 / 主题**：`layout/theme.liquid`、`snippets/spk-slideshow-banner.liquid`、`snippets/image-element.liquid`、`sections/hero-video.liquid`、`sections/testimonials.liquid`、`sections/slideshow.liquid`
- **不在范围：** `snippets/yett.liquid`（保持禁用 / 注释状态）
- **不在范围：** 从 `templates/index.json` 删除 disabled sections
- **资源**：共享 Swiper 加载 snippet；不移除 Firework/Instafeed App block
- **分析**：**仅首页** GTM 延迟；商品/结账/集合页行为不变。首页零交互跳出可能少计 — 部署后需在 GTM Preview 验证
- **部署**：通过 Git commit → 绑定主题商店自动同步；每批发布后应在 `https://www.level8cases.com/` 做 GTmetrix 回归
