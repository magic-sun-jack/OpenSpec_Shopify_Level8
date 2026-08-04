# 实现说明 — homepage-gtmetrix-performance

## 代码变更（可提交）

### Phase 1 — TBT / GTM

- `layout/theme.liquid`：
  - **仅首页**（`template.name == 'index'`）：在首次 `scroll` / `click` / `touchstart` / `keydown` 后加载 GTM
  - **其他所有模板**：GTM 立即加载（原有 async 引导，分析行为不变）
  - **`yett` 不启用** — `{% include 'yett' %}` 已移除；`snippets/yett.liquid` 保持原样，供日后按需开启

#### GTM 行为说明

| 页面 | GTM 加载 | 对分析的影响 |
|------|----------|----------------|
| **首页** | 首次用户交互后加载 `gtm.js` | 零交互跳出可能漏计；有滚动/点击的用户正常 |
| **产品 / 集合 / 购物车等** | 打开页面即加载（与改前一致） | 转化与 page_view 不受影响 |

**验证：**

- 首页：GTM Preview → 交互前未连接 → 滚动/点击后容器连上
- 非首页：GTM Preview → 打开即连接

**未采用：** `yett` 批量延迟第三方脚本（避免影响 Firework / Instafeed / Facebook Pixel 等，且降低维护复杂度）

### Phase 2 — Swiper

- `snippets/spk-swiper-assets.liquid`：通过 `{% include %}` 实现每页只加载一次
- `snippets/spk-slideshow-banner.liquid`：≤1 张 slide 时跳过 Swiper；轮播激活时使用共享资源
- `sections/testimonials.liquid`：使用共享 Swiper 资源

### Phase 3 — Payload

- `snippets/image-element.liquid`：支持 `fetchpriority`；**`loading: false` → eager + preload**（主题既有约定，第 60–62 行）
- `snippets/spk-slideshow-banner.liquid`：有移动图时首屏用 `<picture>`；否则用 `image-element` 且 `desktop_loading = false`（eager）
- `sections/hero-video.liquid`：MP4 `preload="none"` + IntersectionObserver 自动播放

### Phase 4 — DOM 清理（**已取消**）

- **未实现** — disabled sections 保留在 `templates/index.json`，便于日后重新启用
- 备份：`openspec/changes/homepage-gtmetrix-performance/backups/templates.index.json.backup`（仅作恢复）

## 部署后验证清单

1. **首页功能**
   - [ ] Firework 视频 section 可播放
   - [ ] Instafeed 网格正常加载
   - [ ] Testimonials 移动端轮播正常
   - [ ] 滚动到 Hero MP4 后可播放
   - [ ] Banner 在移动端与桌面端显示正常

2. **性能**
   - [ ] GTmetrix 复测（与 `eurAI74y` 相同测试地点）
   - [ ] Phase 1 TBT 目标：<600ms（仅首页 GTM 延迟；不用 yett）
   - [ ] 最终目标：Grade ≥ B，TBT <400ms
   - [ ] 查看网页源代码：仅一份 `swiper-bundle` CSS/JS
   - [ ] 响应头：banner 图片 preload 至多一条

3. **分析**
   - [ ] 首页：GTM Preview — 首次滚动/点击后 tag 触发
   - [ ] 商品页：GTM Preview — 页面加载即触发 tag
   - [ ] 部署后对比 GA4 Realtime 首页 vs 商品页

4. **回归**
   - [ ] 商品 / 集合页加载正常

将结果记录到 `baseline-metrics.md`。
