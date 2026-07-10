## Context

LEVEL8 使用 Motion v10.5.0 主题（Archetype Themes），运行在 `level8-group.myshopify.com`，面向多市场（US、Canada、EU、UK、UAE、International）。当前主题已深度定制：

- 大量 PageFly 落地页（`sections/pf-*.liquid`, `templates/product.pf-*.json`）
- 15+ Shopify App embed（PageFly、Smile.io、OmniSend、Qikify、Firework 等）
- 自定义 SEO Schema（`snippets/seo-schema.liquid`）、GTM、区域 context 模板
- Git 分支 `线上主题` 对应生产环境

缺少统一标准导致：性能瓶颈难以定位、App 脚本冗余、PageFly 与原生主题资源重复、发布流程依赖人工经验。

## Goals / Non-Goals

**Goals:**

- 将 8 个维度的「优秀 Shopify 商店」标准落地为可测试的 OpenSpec requirements
- 设计基线审计方法，对当前 Motion/LEVEL8 主题进行 gap analysis
- 定义分阶段改进优先级（P0 阻断发布 → P1 性能/SEO → P2 架构/体验）
- 建立发布前检查清单，嵌入现有 Git 工作流

**Non-Goals:**

- 不在本 change 中执行大规模代码重构
- 不替换 Motion 基础主题或迁移 PageFly 页面
- 不修改 Shopify Admin 后台配置（Markets、App 安装等）
- 不建立 CI/CD 自动化流水线（后续 change 可扩展）

## Decisions

### 1. 标准以 OpenSpec spec 为 source of truth

**选择**: 每个维度一份 `specs/<capability>/spec.md`，requirements 使用 SHALL/MUST，scenarios 可直接转为测试用例。

**理由**: 标准需要可审计、可版本化、可增量修改；OpenSpec 的 ADDED Requirements 格式与 archive 流程天然支持。

**替代方案**: 单独维护 checklist markdown → 拒绝，因为无法与后续 `/opsx:apply` 联动。

### 2. 审计优先于改造

**选择**: tasks 第一阶段为基线审计（Lighthouse、App 清单、模板语义检查），第二阶段起按 P0→P2 分批修复。

**理由**: LEVEL8 主题体量大，无基线的改造容易引入回归；先量化 gap 再排优先级。

### 3. PageFly 与原生主题分区治理

**选择**: PageFly 页面纳入 performance 和 app-governance 审计范围，但不强制迁移；原生 section/snippet 遵循 architecture spec。

**理由**: PageFly 页面是业务必需，短期内无法全部替换；分区治理可控制资源重复和 App 冗余。

### 4. 多市场通过 context 模板而非 Liquid 条件

**选择**: 新市场差异必须使用 `*.context.<market>.json` 模板；现有 Liquid 条件分支标记为 tech debt，逐步迁移。

**理由**: context 模板是 Shopify 官方推荐方式，Theme Editor 友好，避免 Liquid 中大量 `if market == 'eu'` 分支。

### 5. App 治理以 inventory 文档 + 发布门禁驱动

**选择**: 在 repo 中维护 App inventory（可在 `openspec/` 或 `docs/` 下），每次发布前对照检查；不引入额外 SaaS 工具。

**理由**: 低成本、可立即执行；LEVEL8 当前 App 数量（15+）已接近治理临界点。

### 6. 性能预算按模板类型设定

**选择**: index 和 product 模板 JS ≤ 300KB、CSS ≤ 150KB（compressed）；collection 和 cart 可放宽 20%。

**理由**: 首页和商品页是流量与转化核心；预算需可量化，便于 Lighthouse CI 或手动审计。

## Risks / Trade-offs

| 风险 | 缓解 |
|------|------|
| PageFly 页面难以满足性能预算 | 单独审计 PageFly vs 原生页面；PageFly 页面设独立预算或标记为例外 |
| App 卸载后 Liquid 残留难以自动检测 | 发布前 grep 已知 App 域名/脚本名；inventory 文档记录每个 App 的 theme 残留点 |
| `settings_data.json` 与 Git 冲突 | 明确 sync 策略：代码改 schema，运营改 data；pull 前 diff review |
| 多市场 smoke test 耗时长 | 自动化最小集（US + EU），其余市场轮换覆盖 |
| 标准过严阻塞正常迭代 | P0/P1/P2 分级；P0 才阻塞发布，P2 记入 backlog |

## Migration Plan

1. **Phase 0 — 标准落地**（本 change）: 创建 8 份 spec + design + tasks，团队 review 并 approve
2. **Phase 1 — 基线审计**: 按 tasks 对 index/product/collection/cart 跑 Lighthouse、App inventory、SEO 检查，输出 gap report
3. **Phase 2 — P0 修复**: 阻断发布的 issue（加购失败、Schema 缺失、canonical 错误）
4. **Phase 3 — P1 优化**: 性能预算、App 脚本 defer、图片 lazy load
5. **Phase 4 — P2 改进**: 架构去重、无障碍、PageFly 资源优化
6. **Rollback**: 每个 phase 在 unpublished theme 验证后再 publish；保留上一版 theme 至少 7 天

## Open Questions

- PageFly 页面是否设独立性能预算，还是与原生页面统一标准？
- App inventory 文档放在 `openspec/` 还是单独 `docs/` 目录？
- 是否需要引入 Lighthouse CI（GitHub Action）还是保持手动审计？
- EU/UK 市场的 cookie consent 当前由哪个 App/Section 负责，是否纳入 compliance spec 审计？
