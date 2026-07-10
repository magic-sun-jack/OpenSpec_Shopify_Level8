## Why

`homepage-gtmetrix-performance` 已把 payload 降低 ~41%、FCP/LCP/Speed Index 全面改善，但 **TBT 没有下降**（桌面 1337ms → 1500ms，移动端 1.9s），Grade 仍停在 **C**。诊断结论明确：GTM 移出关键路径后，主线程阻塞由**其余第三方脚本在加载期执行**主导 —— Firework、Instafeed、Judge.me、Elevate AB、TranslationLab 等。要达到 Grade B / TBT < 400ms，必须延迟这些第三方脚本，且不破坏其业务功能。

## What Changes

- **仅首页：** 将主题可直接控制的第三方脚本（Elevate AB `redirect.js`）从立即加载改为**首次用户交互或 idle 后**加载
- **首页折叠下方 App 懒挂载：** Firework、Instafeed 等首屏不可见的 embed，改为进入视口（IntersectionObserver）后再初始化其脚本，从首屏 TBT 中移除其执行时间
- **建立第三方脚本清单与执行时间基线：** 依据 GTmetrix「Reduce JavaScript execution time」+ Lighthouse「Third-party usage」，逐项记录每个脚本的执行耗时、首页是否必需、可延迟策略
- **首页非必需 App embed 管控：** 对首页无展示需求的 App（如仅 PDP 使用的 Judge.me 评论、TranslationLab 等），通过 Theme Editor App embed 或模板条件在首页关闭/不加载
- 每批部署后复用 `homepage-gtmetrix-performance` 的 GTmetrix 回归清单，验证 TBT 下降且各 App 功能正常

## What Does NOT Change

- **不移除任何 App 的业务功能** —— Firework 视频、Instafeed 图墙、Judge.me 评论、Elevate AB 分流在其应出现的页面/位置仍正常工作，只改变**加载时机**
- 不改变首页视觉布局与首屏内容
- 不再改动 GTM（已在上一个 change 完成首页延迟）
- 不引入 `yett` 批量拦截（沿用上一个 change 的决策，避免与分析/App 冲突）

## Capabilities

### New Capabilities

<!-- 无新增能力；本次是对既有 performance 能力的收紧 -->

### Modified Capabilities

- `performance`：收紧「Third-party script deferral」要求 —— 从「GTM 不阻塞渲染」扩展为「首页所有非首屏必需第三方脚本必须延迟到交互/idle 或视口可见后加载」，并新增首页 TBT 上限与第三方脚本执行时间预算。

## Impact

- **布局 / 主题**：`layout/theme.liquid`（Elevate AB `redirect.js` 延迟）、承载 Firework / Instafeed 的 section/snippet（懒挂载逻辑）
- **Theme Editor**：首页 App embed 开关（非代码，需操作说明）
- **不在范围：** 修改 `{{ content_for_header }}` 直接输出的 App 标签（Shopify 注入，不可编辑）；移除 App
- **分析 / 业务**：延迟加载可能影响首屏即触发的分流/埋点，需在 Elevate AB 与 GTM Preview 中验证首页分流与事件仍生效
- **部署**：Git commit → 绑定主题商店自动同步；每批发布后在 `https://www.level8cases.com/` 做 GTmetrix 桌面回归（对齐 `eurAI74y` 位置/设置）
