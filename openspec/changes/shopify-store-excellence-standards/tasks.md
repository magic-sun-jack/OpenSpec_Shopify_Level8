## 1. 基线审计（Phase 1）

- [x] 1.1 对 index、product、collection、cart 四个模板跑 Lighthouse mobile 审计，记录 LCP/CLS/INP 基线
- [x] 1.2 统计 index 和 product 首屏 JS/CSS 传输体积，对照 performance spec 预算（JS ≤ 300KB, CSS ≤ 150KB）
- [x] 1.3 审计 `layout/theme.liquid` 及 `<head>` 中第三方脚本加载方式（GTM、Pixel、App embed）
- [x] 1.4 检查 product/collection/index 页面语义 HTML：h1 数量、landmark 元素、heading 层级
- [x] 1.5 验证 JSON-LD Schema 输出（index Organization、product Product、collection CollectionPage）
- [x] 1.6 检查多市场 hreflang 与 canonical 配置（US、EU、UK、Canada 各抽 1 页）
- [x] 1.7 梳理 `settings_data.json` 中所有 App embed，创建 App inventory 文档
- [x] 1.8 检查商品页变体切换、加购、缺货/预售按钮状态（抽 3 个代表商品）
- [x] 1.9 检查 context 模板覆盖情况（`*.context.eu.json` 等）与 Liquid 硬编码市场分支
- [x] 1.10 输出 gap report：按 8 个维度列出 PASS / FAIL / PARTIAL 及优先级（P0/P1/P2）

## 2. P0 阻断修复（Phase 2）

- [x] 2.1 修复 gap report 中 P0 级别的 SEO 问题（缺失 canonical、Schema 错误、重复 h1）
- [x] 2.2 修复 P0 级别的转化问题（加购失败、变体切换不同步、缺货按钮状态错误）
- [x] 2.3 修复 P0 级别的国际化问题（错误货币显示、市场模板未生效）
- [x] 2.4 移除或修复导致页面崩溃/白屏的 App 脚本冲突
- [ ] 2.5 在 unpublished theme 上完成 US + EU 市场 smoke test（首页、商品页、加购、结账入口）

## 3. P1 性能与 SEO 优化（Phase 3）

- [x] 3.1 为首屏以下图片添加 `loading="lazy"` 和 explicit width/height（collection grid、product gallery）
- [x] 3.2 将非关键 JS 改为 defer 或 idle/interaction 后加载（GTM 除外，单独评估）
- [ ] 3.3 审查并合并重复的 CSS/JS 引用（PageFly vs 原生 theme assets）
- [x] 3.4 启用或完善 `snippets/seo-schema.liquid`，确保 Product schema 包含 price/availability
- [x] 3.5 为多市场页面补充 hreflang 标签（如缺失）
- [ ] 3.6 复测 Lighthouse，确认 index/product 达到 performance spec 预算

## 4. P2 架构与体验改进（Phase 4）

- [ ] 4.1 识别 3+ 处重复的 Liquid 逻辑，提取为 snippet（优先 price、product-card、variant-selector）
- [ ] 4.2 将硬编码英文文案迁移到 `locales/en.default.json`（至少覆盖 product-form、cart、404）
- [x] 4.3 为 hero-video 等视频 section 确认 autoplay Theme Editor 开关生效
- [ ] 4.4 检查并修复无障碍问题：form label、alt text 缺失、focus indicator
- [ ] 4.5 优化 404 和 empty search 页面的引导文案与导航链接
- [x] 4.6 清理已卸载 App 的 Liquid/CSS/JS 残留（对照 App inventory）

## 5. App 治理（Phase 4 并行）

- [x] 5.1 完成 App inventory 文档：每个 App 的名称、用途、影响模板、theme 残留文件
- [x] 5.2 识别功能冗余 App（重复 popup、重复 pixel、重复 review），提出合并/移除建议
- [x] 5.3 标记所有 render-blocking App 脚本，制定 defer 或替换计划
- [x] 5.4 建立 App 卸载 checklist：卸载后需 grep 的域名/脚本/snippet 列表

## 6. 可维护性与发布流程（Phase 5）

- [x] 6.1 编写 Theme Editor vs Git 同步策略文档（settings_schema vs settings_data 分工）
- [x] 6.2 编写发布前检查清单（pre-release checklist），嵌入 8 维度关键检查项
- [x] 6.3 确认 Git 分支与 Shopify unpublished theme 命名对应关系
- [x] 6.4 定义 rollback 流程：保留上一版 theme 至少 7 天，15 分钟内可回滚
- [ ] 6.5 团队 review 全部 spec 与 checklist，approve 后归档本 change（`/opsx:archive`）
