# 发布前检查清单（Pre-Release Checklist）

## 发布信息

- [ ] 发布分支: _______________
- [ ] Shopify theme 名称: _______________
- [ ] 发布人: _______________
- [ ] 日期: _______________

---

## 1. 性能

- [ ] index / product 首屏 Lighthouse mobile 已测（LCP ≤ 2.5s, CLS ≤ 0.1）
- [ ] theme.js + vendor JS gzip ≤ 300KB
- [ ] theme.css gzip ≤ 150KB（或已记录例外原因）
- [ ] 无新增 render-blocking 第三方脚本

## 2. SEO

- [ ] 首页 JSON-LD Organization/WebSite 正常输出
- [ ] 商品页 Product schema 含 price/availability
- [ ] 集合页 CollectionPage schema 正常
- [ ] canonical 标签正确
- [ ] 每页仅 1 个 h1

## 3. 架构

- [ ] 无新增重复 Liquid 逻辑（3+ 处相同代码应提取 snippet）
- [ ] 新 section 命名符合 kebab-case 规范
- [ ] 无硬编码英文文案（应走 locale）

## 4. 转化

- [ ] 商品页变体切换：价格/图片/库存同步
- [ ] 缺货变体：加购按钮 disabled + sold out 文案
- [ ] 预售商品：preorder 按钮文案正确
- [ ] Ajax 加购成功 + 失败错误提示
- [ ] 购物车抽屉/页面正常

## 5. 国际化

- [ ] US 市场 smoke test 通过
- [ ] 至少 1 个额外市场 smoke test 通过（EU 或 UK）
- [ ] 价格货币格式正确
- [ ] context 模板生效（如适用）

## 6. App 治理

- [ ] 无新增冗余 App
- [ ] App inventory 文档已更新
- [ ] 卸载 App 后无 Liquid/CSS/JS 残留

## 7. 可维护

- [ ] 所有变更已 Git commit（Conventional Commits 中文）
- [ ] settings_data.json diff 已 review
- [ ] 上一版 theme 已保留（rollback 用）

## 8. 体验

- [ ] 移动端 375px 无横向滚动
- [ ] skip-link 可聚焦
- [ ] 404 / empty search 有引导链接
- [ ] 视频 autoplay 遵循 Theme Editor 开关

---

## 发布后

- [ ] 发布后 15 分钟内 spot check 首页 + 1 商品页
- [ ] GTM/Analytics 事件正常
- [ ] 无 console error 暴增
- [ ] 如需 rollback：重新 publish 上一版 theme（目标 ≤ 15 分钟）

## Git 分支 ↔ Shopify Theme 对应

| Git 分支 | Shopify Theme | 用途 |
|----------|---------------|------|
| `线上主题` | Live theme | 生产 |
| `feature/*` | Unpublished `<branch-name>` | 功能开发 |
| `fix/*` | Unpublished `<branch-name>` | 修复 |

## Rollback 流程

1. Shopify Admin → Online Store → Themes
2. 找到保留的上一版 theme（至少保留 7 天）
3. Actions → Publish
4. 验证首页 + 商品页 + 加购
5. 目标时间：≤ 15 分钟
