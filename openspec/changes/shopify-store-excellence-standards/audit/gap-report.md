# Gap Report — Shopify 商店卓越标准

**审计日期**: 2026-06-03  
**项目**: LEVEL8 Motion Theme  
**审计方式**: 代码静态分析 + 线上 HTML 抽样（US / EU）

---

## 总览

| 维度 | 状态 | 优先级最高问题 |
|------|------|----------------|
| 性能 | **PARTIAL** | CSS 超预算、Google Fonts 阻塞、App 脚本过多 |
| SEO | **PARTIAL** | 首页/集合页 JSON-LD 缺失（seo-schema 被注释） |
| 架构 | **PARTIAL** | PageFly 与原生 theme 资源重复；30+ pf section 硬编码 `eu.level8cases.com` |
| 转化 | **PASS** | 变体/加购/预售逻辑完整（product-form + theme.js market preorder） |
| 国际化 | **PARTIAL** | 50 个 context 模板 ✓；PageFly 内大量 host 硬编码 ✗ |
| App 治理 | **FAIL** | 16 个 App，存在 Pixel/弹窗/关联销售冗余 |
| 可维护 | **PARTIAL** | Git 管理 ✓；缺发布 checklist 和 settings 同步文档 |
| 体验 | **PARTIAL** | skip-link ✓；404 有引导 ✓；search empty 依赖 locale |

---

## 1. 性能 — PARTIAL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| theme.js gzip ≤ 300KB | ✓ 65KB | — |
| theme.css gzip ≤ 150KB | ✗ 161KB | P1 |
| GTM async | ✓ | — |
| Google Fonts 非阻塞 | ✗ 同步加载 | P1 |
| Elevate AB redirect.js defer | ✗ 无 defer | P1 |
| 图片 lazy load（collection grid） | ✓ image-element 默认 lazy | — |
| Lighthouse CWV | 待测 | P1 |

---

## 2. SEO — PARTIAL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| canonical（layout） | ✓ `{{ canonical_url }}` | — |
| 首页 h1 唯一 | ✓ logo h1 + visually-hidden shop name | — |
| 商品页 h1 唯一 | ✓ product-single__title | — |
| 集合页 h1 唯一 | ✓ | — |
| 首页 JSON-LD Organization | ✗ seo-schema 被注释 | **P0** |
| 集合页 JSON-LD CollectionPage | ✗ seo-schema 被注释 | **P0** |
| 商品页 JSON-LD Product | ✓ Shopify 原生输出 | — |
| 商品页 BreadcrumbList | ✗ seo-schema 被注释 | P1 |
| hreflang（US 首页） | ✓ 线上检测到 | — |
| hreflang（EU 首页） | ✓ 32 条 | — |

---

## 3. 架构 — PARTIAL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| product-grid-item 复用 | ✓ snippet 化 | — |
| product-form 复用 | ✓ | — |
| price 展示集中 | ✓ 共用 snippet | — |
| PageFly section 命名 | ✓ pf- 前缀 | — |
| PageFly 市场硬编码 | ✗ 30+ section 含 `if (host === "eu.level8cases.com")` | P2 |
| layout 无业务逻辑 | ✓ 仅结构 | — |

---

## 4. 转化 — PASS

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| Ajax add-to-cart | ✓ theme.js cartAdd route | — |
| 变体切换更新价格 | ✓ theme.js VariantSelector | — |
| 缺货按钮禁用 | ✓ soldOut string + variant logic | — |
| 市场级预售 | ✓ `data-variant-preorder-market-json` + theme.js | — |
| 免费赠品兼容 | 待 runtime 验证 | P2 |

---

## 5. 国际化 — PARTIAL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| context 模板数量 | ✓ 50 个 | — |
| markets.json 配置 | ✓ US/CA/EU/UK/UAE/INT | — |
| 货币硬编码 | ✓ 使用 Shopify money filter | — |
| PageFly host 硬编码 | ✗ 应迁移至 localization/market API | P2 |
| EU cookie consent | 待确认负责 App/Section | P2 |

---

## 6. App 治理 — FAIL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| App inventory 文档 | ✓ 已创建 | — |
| App 数量 | 16 个 | P1 |
| Pixel 冗余（Omega + GTM） | 可能重复 | P1 |
| 弹窗冗余（CrazyRocket + Omnisend） | 可能重复 | P2 |
| Elevate AB 阻塞脚本 | ✗ | P1 |
| 卸载残留检测流程 | ✓ checklist 已建立 | — |

---

## 7. 可维护 — PARTIAL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| Git 版本管理 | ✓ | — |
| 分支命名 | ✓ 线上主题/功能分支 | — |
| settings 同步策略文档 | ✗ 未建立 | P1 |
| 发布前 checklist | ✗ 未建立 | P1 |
| rollback 流程 | ✗ 未文档化 | P1 |

---

## 8. 体验 — PARTIAL

| 检查项 | 结果 | 优先级 |
|--------|------|--------|
| skip-link | ✓ theme.liquid | — |
| main landmark | ✓ `<main id="MainContent">` | — |
| hero-video autoplay 开关 | ✓ `data-video-autoplay="false"` when disabled | — |
| 404 引导 | ✓ locale + featured-collection | — |
| search empty state | ✓ main-search.liquid no_results_html | — |
| accessibility-fixes.js | ✓ 延迟 4s 加载 | — |
| form label 全覆盖 | 待审计 | P2 |

---

## P0 修复清单（立即）

1. **启用 `seo-schema.liquid`** — 首页 Organization/WebSite、集合页 CollectionPage 当前缺失
2. （无其他代码级 P0；转化/国际化核心逻辑正常）

## P1 修复清单（下一迭代）

1. Google Fonts 非阻塞加载
2. Elevate AB redirect.js 添加 defer
3. theme.css 体积优化（161KB → ≤150KB gzip）
4. 评估 Omega Pixel / CrazyRocket 冗余
5. 建立发布 checklist + settings 同步文档

## P2 修复清单（backlog）

1. PageFly section 市场硬编码迁移
2. 无障碍 form label / alt text 全面审计
3. PageFly vs 原生 CSS/JS 去重
4. EU cookie consent 明确归属
