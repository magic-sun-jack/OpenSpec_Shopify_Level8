# 基线性能审计

**审计日期**: 2026-06-03  
**站点**: https://www.level8cases.com  
**主题**: Motion v10.5.0（LEVEL8 定制）

## 1.1 Lighthouse Mobile（index / product / collection / cart）

| 模板 | URL | LCP | CLS | INP | Performance Score | 备注 |
|------|-----|-----|-----|-----|-------------------|------|
| index | `/` | 待测 | 待测 | 待测 | 待测 | PageSpeed API 超时，需本地 Lighthouse 复测 |
| product | `/products/voyageur-luggage-2-piece-set` | 待测 | 待测 | 待测 | 待测 | 同上 |
| collection | `/collections/all-luggage-level8` | 待测 | 待测 | 待测 | 待测 | 同上 |
| cart | `/cart` | 待测 | 待测 | 待测 | 待测 | 同上 |

**手动复测命令**:
```bash
npx lighthouse https://www.level8cases.com --form-factor=mobile --only-categories=performance
```

**线上 HTML 快速检查（2026-06-03）**:
- 首页 h1 数量: 1 ✓
- GTM 使用 async ✓
- 首页 JSON-LD: 缺失 ✗（`seo-schema` 被注释）

## 1.2 主题资源体积（gzip 压缩后）

| 资源 | 原始大小 | gzip 大小 | 预算 | 结果 |
|------|----------|-----------|------|------|
| theme.js | 306 KB | **65 KB** | — | ✓ |
| vendor-scripts-v14.js | 128 KB | **39 KB** | — | ✓ |
| theme.css | 760 KB | **161 KB** | ≤ 150 KB | ✗ 超 11 KB |
| swiper-bundle.min.js | 146 KB | 39 KB | — | 按需加载 |
| **首屏 JS 合计** (theme + vendor) | — | **~104 KB** | ≤ 300 KB | ✓ |

> 注：预算针对「主题自有资源」。线上首屏还包含 15+ App 脚本、`content_for_header` 注入、Google Fonts（render-blocking），实际传输体积远高于主题文件合计。

## 1.3 第三方脚本审计（layout/theme.liquid）

| 脚本 | 位置 | 加载方式 | 风险 |
|------|------|----------|------|
| GTM (GTM-NK3JLVN) | `<head>` | async 注入 | 低 |
| theme 配置 inline | `<head>` | 同步 inline | 低（体积小） |
| vendor-scripts-v14.js | `<head>` | defer ✓ | 低 |
| theme.js | `<head>` | defer ✓ | 低 |
| Google Fonts CSS | `<head>` | **同步 stylesheet** | **高（阻塞渲染）** |
| Elevate AB redirect.js | `<head>` | **无 defer/async** | **高（阻塞）** |
| pagefly-app-header | `<head>` | include | 中 |
| content_for_header | `<head>` | Shopify + 15 App | 高 |
| wheelify-hide-cart.js | `</body>` | defer ✓ | 低 |
| accessibility-fixes.js | `</body>` | 4s 延迟注入 ✓ | 低 |

## 性能维度结论

**状态: PARTIAL**

| 优先级 | 问题 |
|--------|------|
| P0 | 无 |
| P1 | theme.css gzip 161KB 超预算；Google Fonts 同步阻塞；Elevate AB redirect.js 无 defer |
| P1 | 15+ App 脚本叠加，首屏总 JS 预计远超 300KB |
| P2 | PageFly 页面独立 CSS/JS 与原生 theme 资源重复 |
