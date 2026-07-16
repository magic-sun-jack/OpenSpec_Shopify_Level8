# 首页第三方脚本清单与执行基线

来源：Lighthouse `bootup-time`（逐 URL JS 执行时间）+ Pingdom HAR 网络瀑布，生产 `https://www.level8cases.com/`，2026-07-07。
- 移动端 Lighthouse：`/tmp/lh_prod.json`（TBT 7,070ms，Main-thread 20.7s，Bootup 8.4s）
- 桌面端 Lighthouse：`/tmp/lh_tp_desktop.json`（TBT 270ms lab，Main-thread 4.6s，Bootup 1.8s）
- **Pingdom HAR**：[67cee9c1](https://tool.pingdom.com/v1/tests/67cee9c1f1000000/har?download=true)（2026-07-07 08:17 UTC，297 请求，3.85 MB，DCL 1066ms，Load 1412ms）

> ⚠️ **实验室 vs GTmetrix 差异**：本地 headless Lighthouse 桌面 TBT 仅 270ms，而 GTmetrix 桌面报 1,500ms。差异来自环境（GTmetrix 真实网络 + 广告/同意脚本完整触发、无缓存）。**以 GTmetrix 桌面（对齐 `eurAI74y`）为达标口径**；Lighthouse 用于 JS 执行归因，Pingdom HAR 用于网络瀑布与加载时机归因（不直接量 TBT）。

## 按厂商聚合的 JS 执行时间（eval 为主线程脚本执行）

| 厂商 / 脚本 | 注入方式 | 移动 eval | 桌面 eval | 首屏必需? | 延迟策略 |
|---|---|---|---|---|---|
| **Firework**（`asset.fwcdn3.com/js/.../fwn/*.js`） | 首页：`advanced_content` custom liquid（`fwn-async.js`）；~~`firework-header`~~ 已关闭 | **904ms** | **220ms** | 否（折叠下方视频墙） | ✅ 首页：`firework-header` 关闭 + body `fwn-async.js`；PDP embed 待补丁 |
| **Google GTM+GA4+Ads**（`googletagmanager.com` gtm.js + gtag G-G2Y57VFJW9 + AW-10808490547） | 首页 GTM 已延迟；gtag/Ads 由 GTM 内触发 | **768ms** | **207ms** | 否 | 已首页延迟 GTM；确认 Ads/GA tag 是否可延后触发 |
| **AdRoll**（`d.adroll.com`,`s.adroll.com`） | content_for_header app embed | 231ms | 小 | 否（再营销像素） | idle / 交互后加载（经 GTM 或 App 设置） |
| **Omnisend**（`omnisnippet1.com` forms/main.js + monitoring.js） | content_for_header app embed | 187ms | 63ms | 否（弹窗/表单） | idle 加载（Omnisend 后台有加载时机设置） |
| **Amplified / CK**（`amplifiedcdn.com` ckjs/ccjs） | content_for_header app embed | 129ms | 小 | 待确认 | 去重 + idle；HAR：**ccjs/ckjs 各加载 2 次**，共 192KB |
| **Mailchimp**（`s3.amazonaws.com/.../mc-validate.js`） | content_for_header / 表单 | 45ms | 小 | 否（表单校验） | **首页停用 embed 或表单聚焦时加载**（HAR：140KB，最慢单请求 463ms） |
| **Elevate AB**（`ds0wlyksfn0sb.cloudfront.net/redirect.js`） | 主题直控（`theme.liquid` + `snippets/elevateab.liquid`） | 小 | 小 | **是（关键路径）** | **不可延迟** —— 见下方结论 |
| **Shopify checkout-web 预加载**（`checkout-web/assets/c1/*-legacy.js`） | Shopify Shop Pay / checkout extensibility | — | — | 结账必需，首页不必需 | **几乎不可控**；HAR：DCL 后 85 请求 / 1.32 MB |
| **PageFly**（`pagefly-page-builder` helper 脚本） | app extension | — | — | 否（首页 9 脚本 72KB @44ms） | Theme Editor app embed 评估 |
| **OpenAI oaiq**（`bzrcdn.openai.com/sdk/oaiq.min.js`） | app / 自定义像素 | — | — | 待确认 | WPM 或 App 后台评估 |
| **Automizely / Smile.io / Bogos / Preciso** | WPM 像素 / app embed | — | — | 低 | WPM 精简候选 |

> Shopify 核心/主题（perf-kit、wpm、trekkie、theme.js、swiper）不计入第三方；`Unattributable`（移动 2,742ms / 桌面 744ms）为无法归因的主线程执行，部分来自上述脚本的运行时。

## Pingdom HAR 网络瀑布摘要（67cee9c1）

| 指标 | 值 |
|---|---|
| 总请求 | 297 |
| 总传输 | 3.85 MB |
| JS 请求 | 182 |
| 第三方传输占比 | 19.1%（0.74 MB） |
| DOM Interactive | 876 ms |
| DOMContentLoaded | 1066 ms |
| Load Event | 1412 ms |
| DCL 前 JS | 1086 KB / 83 脚本 |
| DCL 后 JS | 1496 KB / 99 脚本 |

**关键时序（ms from navigationStart）：**

| 时机 | 脚本 | 传输 | 备注 |
|---|---|---|---|
| 44ms | Elevate `redirect.js` | 10 KB | A/B 分流，不可延迟 |
| 71ms | Firework `fwn.js` + chunks | 41 KB | 即时版，非 `fwn-async.js` |
| 80ms | WPM loader (`/cdn/wpm/*`) | 89 KB | onload 后拉像素链 |
| 113ms | Mailchimp `mc-validate.js` | **140 KB** | **全 HAR 最慢单请求 463ms** |
| 574ms+ | Omnisend（5 脚本） | 92 KB | forms + monitoring |
| 726ms | Instafeed（`cdn.nfcube.com`） | 23 KB | 较晚，非首屏 |
| 1070ms+ | **checkout-web legacy 雪崩** | **1.32 MB** | 85 请求，持续到 2500ms+ |
| — | **Google GTM/gtag** | **0 请求** | ✅ 首页 GTM defer 生效（无交互） |

## 按 TBT / 主线程贡献排序的优先级（Lighthouse + HAR 综合）

1. **Firework** —— 单一最大第三方 JS eval（移动 904ms）；HAR：71ms 即加载 → **最高优先级**（切 `fwn-async.js`）。
2. **Shopify checkout-web 预加载** —— HAR 新发现：DCL 后 1.32 MB / 85 脚本；可能显著贡献 TBT，但主题几乎不可控 → **调查项**。
3. **Google GA4 / Ads** —— Lighthouse eval 768ms；本次 HAR 0 请求（GTM defer + 无交互），真实用户交互后会加载 → WPM 精简。
4. **Mailchimp `mc-validate.js`** —— HAR 提升优先级：140KB + 463ms 最慢请求，DCL 前加载 → 停用首页 embed。
5. **AdRoll** —— eval 231ms + HAR **24 请求** cookie-sync 噪音 → WPM 精简。
6. **Omnisend** —— eval 187ms，HAR 92KB @574ms → App 后台延迟。
7. **Amplified** —— eval 129ms + HAR **重复加载**（ccjs×2、ckjs×2，192KB）→ 去重 + 评估必要性。
8. **PageFly / Automizely / Smile / Bogos / Preciso** —— HAR 新发现，合计 ~180KB，次要精简候选。
9. **Instafeed** —— HAR 726ms 才加载 23KB；Judge.me 0 请求 → **低优先级**。

## Open Questions 结论（task 1.4）

- ✅ **Elevate 首页有 active A/B 测试** —— 证据：仓库存在大量 `templates/index.eab-*.json` 变体模板 + `snippets/elevateab.liquid`，`redirect.js` 负责首页变体分流。**结论：redirect.js 处于关键路径，不能延迟到首次交互**，否则破坏分流并造成首屏闪烁。→ **撤销 design 决策 1 的「延迟 Elevate」**，改为保留即时加载；TBT 优化聚焦 Firework + Google + AdRoll + Omnisend。
- ✅ **Firework 有官方懒加载 `fwn-async.js`** —— [官方文档](https://docs.firework.com/firework-for-developers/web/faq-and-troubleshooting)：`fwn-async.js`（~1KB）用 IntersectionObserver 把主 `fwn.js` 延迟到组件进入视口。**但生产当前注入的是即时版** module `fwn.js`（见下）。
  - 生产 `<head>`（Firework `firework-header` app embed，经 `content_for_header` 服务端注入字面标签）：
    ```html
    <script async type="module" src='//asset.fwcdn3.com/js/module/integrations/shopify.js'></script>
    <script async type="module" src='//asset.fwcdn3.com/js/module/fwn.js?business_id=gdQNDv'></script>
    ```
  - **主题侧无法安全拦截**：这是服务端已渲染的字面 `<script>`，主题 JS 在其之后运行，`document.createElement` 劫持只能拦运行时动态创建的脚本，拦不住字面标签；`type=module` 默认 defer 但仍在初始加载执行 → 计入 TBT。
  - **唯一零风险解法（需 App 后台/Theme Editor，非代码）**：将 Firework loader 从 `fwn.js` 切到官方 `fwn-async.js`。路径见 tasks 2.1。
- ✅ **Instafeed / Judge.me** —— Pingdom HAR 确认：Instafeed `cdn.nfcube.com` 在 **726ms** 加载（23KB），非首屏；Judge.me **0 请求** → 低优先级。
- ✅ **GTM 首页 defer 在网络层生效** —— Pingdom HAR **0 个** `googletagmanager.com` 请求（测试无用户交互）。
- ⏳ **checkout-web 预加载** —— HAR 发现 DCL 后 1.32MB/85 请求；需调查是否 Shop Pay / 加速结账设置导致，主题侧几乎不可控。
- ⏳ **AdRoll / Omnisend / GA / Ads** —— 经 WPM（后台客户事件）精简；本次 HAR 中 Facebook fbevents (101KB) 由 WPM 在 DCL 前加载。

## 决定性发现：多数第三方是 Shopify Web Pixels Manager（WPM）像素，非主题代码

生产 HTML（`/tmp/prod_home.html` L916 `wpmLoader`）显示，以下第三方**全部注册在 Shopify Web Pixels Manager**，由 Shopify 的 `/cdn/wpm/*` loader 在 `onload` 后统一加载，配置在 **Shopify 后台 → 设置 → 客户事件（Customer events）**，**不在主题代码，也不经主题的 GTM 容器**：

- **Google GA4 + Ads**（`google_tag_ids: ["G-G2Y57VFJW9","AW-10808490547"]`，WPM app id 510787807）
- **AdRoll**（advertisableEid `YLCVKAOR...`，id 2167308511）
- **Omnisend**（brandID `67c8fafc...`，id 779256031）
- **Facebook/Meta**（pixel 744891706028630，id 964034783 + CAPI）
- 其余：Bing、TikTok(CBMJ...)、GoAffPro、ParcelPanel、Bogos、PageFly analytics、CJ、Preciso 等

**影响：** 这些**无法用主题代码延迟/移除**。WPM 已在 `onload` 后加载（本身已是延迟设计），但脚本执行仍计入 TBT。可操作的杠杆只有：
1. **Shopify 后台 → 设置 → 客户事件**：停用/精简不必要的像素（尤其重复的 GA/Ads/Meta/多个再营销像素）。
2. 各 App 后台自身的加载时机设置。
3. 这属于**运营/后台操作，非代码改动**。

### 主题代码可动的第三方延迟杠杆 —— 已基本耗尽

| 第三方 | 可否主题代码延迟 | 说明 |
|---|---|---|
| GTM 容器 | ✅ 已完成 | 上一 change 首页延迟 |
| Elevate `redirect.js` | ❌ 不可延迟 | 首页 A/B 分流关键路径 |
| Firework loader（首页） | ✅ 已完成 | Theme Editor 关闭 `firework-header` + `index.json` body `fwn-async.js` |
| Firework loader（PDP embed） | ⚠️ 待补丁 | 见下方「PDP loader 补丁方案」 |
| GA/Ads/AdRoll/Omnisend/Meta/… | ❌ 非代码 | Shopify WPM 像素，后台管控 |

**结论：本 change 的「主题代码延迟第三方」空间已耗尽；后续 TBT 收益主要来自 Shopify 后台（客户事件像素精简）+ Firework app 设置 + Mailchimp/Amplified 治理，均为运营操作。checkout-web 预加载为 Shopify 平台行为，需单独调查。**

## TBT 来源修正（Lighthouse + Pingdom HAR 综合）

```
TBT ≈ ① 早期第三方 JS 执行（Firework / FB fbevents / Omnisend / Amplified）
    + ② WPM 像素链（onload 后；真实用户交互后还有 GA/Ads）
    + ③ DCL 后 checkout-web legacy 雪崩（1.32 MB / 85 请求）← HAR 新发现
    + ④ AdRoll cookie-sync 网络+执行（24 请求）
```

Pingdom 网络指标良好（DCL 1.07s、Load 1.41s），但 GTmetrix TBT 1.5s 说明：**主线程阻塞主要来自 JS 执行（非传输体积）**，且 DCL 后仍有大量脚本在 TBT 测量窗口内运行。

## 修正说明

原 proposal/design 假设瓶颈是 Firework/Instafeed/Judge.me/Elevate/TranslationLab。**实测修正**：
- JS 执行大头：**Firework、Google(GTM/GA/Ads)、AdRoll、Omnisend、Amplified**
- Instafeed 非首屏（726ms 才加载）；Judge.me 首页未加载；Elevate 不可延迟
- **Pingdom HAR 新增**：checkout-web 预加载（1.32MB）、Mailchimp 140KB 最慢请求、Amplified 重复加载、PageFly/Automizely 等次要 App

## 部署后 GTmetrix / Pingdom 复测记录

### GTmetrix

| 批次 | 改动 | 报告 URL | TBT | Grade | 备注 |
|---|---|---|---|---|---|
| 基线 | — | [eurAI74y](https://gtmetrix.com/reports/www.level8cases.com/eurAI74y/) | 1337ms | C (75) | 上一 change 前 |
| Phase1-3 后 | GTM/Swiper/payload | [Br53z5ae](https://gtmetrix.com/reports/www.level8cases.com/Br53z5ae) | 1500ms | C (~76) | TBT 未降，触发本 change |
| Firework 懒加载 | 关闭 header + body `fwn-async.js` + Mailchimp 移除 | [kpkLR6f2](https://gtmetrix.com/reports/www.level8cases.com/kpkLR6f2/) | **1200ms** | C (70) | 2026-07-16；San Francisco / Chrome；TBT ↓300ms vs Br53z5ae |
| 复测 #2 | 同上 | [9JNusvWD](https://gtmetrix.com/reports/www.level8cases.com/9JNusvWD/) | **1060ms** | C (71) | Perf 63%；SI 3.3s |
| 复测 #3 | 同上 | [Lwkee42e](https://gtmetrix.com/reports/www.level8cases.com/Lwkee42e/) | **1340ms** | C (72) | Perf 62%；SI 3.3s |

**kpkLR6f2 / 复测 vs 基线对比（桌面，San Francisco / Chrome）：**

| 指标 | eurAI74y | Br53z5ae | kpkLR6f2（三次 SI 中位） | Δ vs Br53z5ae |
|---|---|---|---|---|
| TBT | 1337ms | 1500ms | **~1200ms** | **−300ms** |
| Performance | 68% | 69% | **60~63%** | **−6~9** |
| LCP | 0.93s | 0.837s | **0.7~0.9s** | ≈ Good |
| **Speed Index** | 1.07s | **0.856s** | **3.3~3.7s** | **+2.4~2.8s** |
| 请求数 | — | 589 | 444~445 | −145 |
| Payload | 9.07 MB | 5.25 MB | 5.40 MB | ≈ |

**JS 执行归因（kpkLR6f2 Top issues）：** WPM loader 599ms、gtag 288ms、trekkie 265ms；**Firework 未出现在 Top 5** → 懒加载生效。checkout-web hydrate 208KB 仍在 Critical payload 中。

### Speed Index / Performance 下降归因（2026-07-16 修正）

**Performance 下降（69% → 60~63%）的评分机制：**

| Lighthouse 指标 | 权重 | Br53z5ae score | kpk 复测 score | 对 Performance 贡献变化 |
|---|---|---|---|---|
| Speed Index | 10% | **0.99** (0.9s) | **0.13~0.21** (3.3~3.7s) | **≈ −8.6 分** |
| TBT | 30% | 0.01 (1490ms) | 0.02 (~1200ms) | ≈ +0.3 分（仍在极差档） |
| LCP | 25% | 0.97 | 0.96 | ≈ −0.25 分 |
| FCP | 10% | 0.94 | 0.90 | ≈ −0.4 分 |
| CLS | 25% | 1.0 | 1.0 | 0 |

**结论：** Performance 跌分几乎全来自 **Speed Index**；TBT 虽改善 270~300ms，但 Lighthouse 对 TBT >600ms 均给 ~0 分，无法抵消 SI 损失。

**Speed Index 机制：** 衡量视口内「视觉完整度」填充速度（filmstrip），≠ LCP。kpk 复测 LCP ~926ms 但 SI ~3730ms → LCP 后视口仍在 ~2.8s 内持续变化。

**最可能原因 — 7/10（周五）下午轮播变更（Shopify Theme Editor sync）：**

| 时点 | Motion commit | 轮播 `slideshow_VGgexY` 变更 |
|---|---|---|
| 7/7 Br53 复测前 | `7eef9df8` | **1 张生效** slide（`image_mB9WK7` independence_day）；`image_NcbgBU` **disabled** |
| 7/10 16:17 | `0e7480b9` | 主 slide 换 `voyageur_series_banner_7.10`（~269KB） |
| 7/10 17:46 | `9bedb3ab` | **`image_NcbgBU` 启用** + 换 `1_0280aecc` / `2_f25761fd`（~350KB）→ **2 张 slide 生效** |

轮播设置：`lazyload_images: false`（eager 加载）、`spk_swiper: true` → 多 slide + 大图直接拖慢 hero 视口 visual completeness → SI 升高。

**次要因素 — 7/15 Firework 懒加载：** 确定改善 TBT（−300ms）；`fw-player-deck` 在 section 排序第 10 位，**大概率 below fold**，对 SI 直接影响弱。三次复测 SI 稳定 ~3.3s，**非单次测试偶然**。

**待验证 A/B（暂不实施）：** Theme Editor 临时 disable `image_NcbgBU` 或恢复单 slide → 跑 GTmetrix；若 SI 回到 ~1s 量级，坐实轮播归因。

### Pingdom HAR

| 批次 | 时间 (UTC) | HAR | 请求 | 传输 | DCL | Load | 备注 |
|---|---|---|---|---|---|---|---|
| 基线 | 2026-07-07 08:17 | [67cee9c1](https://tool.pingdom.com/v1/tests/67cee9c1f1000000/har?download=true) | 297 | 3.85 MB | 1066ms | 1412ms | GTM 0 req；归因基线 |
| 复测（无改动） | 2026-07-08 06:46 | `har (1).json`（本机） | 292 | 3.84 MB | 913ms | 1287ms | **ops-runbook 未执行**；见下方对比 |

### 主题代码实施记录

| 批次 | 改动 | 文件 | 预期效果 |
|---|---|---|---|
| Code-1 | 移除无用 `mc-validate.js` | `snippets/footer-newsletter.liquid` | Mailchimp 表单已注释、footer 使用 Omnisend；去掉 140KB 最慢请求 |
| Code-2 | PDP Firework async loader | `snippets/spk-firework-async-loader.liquid` + 4 product templates + `index.json` DRY | 关闭 header 后恢复 embed-product PDP；仍 lazy load |
| _待部署验证_ | 上线后 spot-check PDP | — | 8.4a ✅ PASS（2026-07-16）；8.4b 默认模板 N/A 已确认 |

### checkout-web 预加载调查结论（task 5）

**结论：Shopify 平台行为，主题侧不可安全拦截。**

| 调查项 | 发现 |
|---|---|
| 来源 | `content_for_header` 注入的 `checkouts/internal/preloads.js`、`shop.app/checkouts/internal/preloads.js`；DCL 后 `cdn/shopifycloud/checkout-web/assets/c1/*-legacy.js` 雪崩（85 req / 1.32MB） |
| 首页主题是否渲染 Shop Pay / dynamic checkout | **否** — `show_dynamic_checkout` 仅 PDP/PageFly 商品模板；`index.json` 无 payment button |
| `layout/theme.liquid` 是否主动 preload checkout | **否** — 仅 `theme.css` preload；checkout 脚本非主题写入 |
| 触发原因 | 店铺启用 Shop Pay / Shopify checkout extensibility 后，平台在 storefront 预加载 checkout 运行时（含首页） |
| 可控性 | **不可控**（主题代码）；仅能通过 Shopify 后台结账/Shop Pay 设置或联系 Shopify 支持评估，**禁止**主题拦截 checkout-web 脚本 |
| TBT 影响 | DCL 后 1.3MB JS 仍在 TBT 测量窗口内执行 → 纳入 task 7.2 受限项 |

### Pingdom 对比结论（67cee9c1 vs 2026-07-08 复测）

**结论：后台优化项均未动；网络时序小幅改善，TBT 相关脚本无变化。**

| 维度 | 基线 → 复测 | 说明 |
|---|---|---|
| 总请求 / 传输 | 297 → 292（-5）；3.85 → 3.84 MB | 基本持平 |
| DCL / Load | 1066 → 913ms（**-153ms**）；1412 → 1287ms（**-125ms**） | 网络层略好，≠ TBT 改善 |
| Firework | `fwn.js` 即时版 → 仍 `fwn.js` | ❌ 未切 `fwn-async.js` |
| GTM/gtag | 0 → 0 请求 | ✅ 首页 defer 仍生效 |
| Mailchimp | 140KB `mc-validate.js` → 仍在，最慢 460ms | ❌ 未停用 |
| Amplified | ccjs×2、ckjs×2 → 仍重复 | ❌ 未去重 |
| AdRoll | 24 req / 58KB → 24 req / 58KB | ❌ 未精简 |
| Omnisend / WPM | 5 req / 92KB；89KB → 无变化 | ❌ 未精简 |
| checkout-web | 85 req / 1.32MB → 81 req / 1.31MB | ≈ 微减，本质未变 |
| 加载时机偏移 | `fwn.js` 71→433ms；`mc-validate` 113→384ms | 同 URL 仍在，仅调度差异 |
| App 版本轮换 | PageFly 298→299；trekkie/Firework chunk hash 变 | CDN 正常更新，非性能优化 |

**下一步**：按 `ops-runbook.md` 执行 B（WPM 精简）→ C（Mailchimp）→ D（Amplified）后，再抓 HAR 做改前/改后 diff。Firework 首页懒加载已改用「关闭 header + body async」路径（见下）。

---

## Firework 首页懒加载验收（2026-07-15）

**操作**：Theme Editor → App embeds → 关闭 `firework-header`（`shopify://apps/firework-shoppable-video-ugc/blocks/firework-header/...`）。首页视频墙继续由 `index.json` → `advanced_content_AncrKg`（`firework code version`）内联 `fwn-async.js` + `<fw-player-deck>` 提供。

**验收方式**：生产 `https://www.level8cases.com/` — HTML 源码检查 + DevTools Performance resource timing + 滚动功能测试。

### HTML 源码（cache-bust fetch，2026-07-15）

| 检查项 | 改前（07-07 基线） | 改后 | 结果 |
|---|---|---|---|
| `firework-header` app block 注释 | ✅ 存在 | ❌ 不存在 | ✅ |
| `<head>` 含 `module/fwn.js` | ✅ | ❌ | ✅ |
| `<head>` 含 `integrations/shopify.js` | ✅ | ❌ | ✅ |
| body 含 `fwn-async.js` | ✅（与 head 双轨） | ✅（唯一 loader 入口） | ✅ |
| body 含 `fw-player-deck` | ✅ | ✅ | ✅ |

### Network / 加载时序（DevTools，改后）

| 脚本 | 改前 startTime | 改后 startTime | 说明 |
|---|---|---|---|
| `fwn-async.js` | ~537ms（与 head `fwn.js` 并行） | ~1465ms | stub，~1KB |
| `module/fwn.js` | **~435–661ms（首屏）** | **~18300ms（滚动后）** | ✅ 移出首屏 TBT 窗口 |
| `integrations/shopify.js` | ~435ms（head） | 不加载 | 随 header 一并移除 |

### 功能回归（首页）

| 检查项 | 结果 |
|---|---|
| `fw-player-deck` 渲染 | ✅ 1220×603px |
| Shadow DOM 视频轮播 | ✅（如 "It's not just luggage"） |
| 滚动到视频墙后 `fwn.js` 加载 | ✅ |
| `<video>` 元素出现 | ✅ |

**首页结论：PASS** — 懒加载按设计工作；`fwn.js` 主脚本仅在 embed 进入视口后加载。

### PDP spot-check（关闭 header 副作用）

| 页面 | 模板 | head `fwn.js` | loader / embed | 结果 |
|---|---|---|---|---|
| `/products/voyageur-carry-on-20` | 默认 | ❌ | PageFly 自有视频（非 Firework UGC） | ✅ 不受影响 |
| `/products/creator-carry-on-20` | 默认 `pf-5a3cbbbc` | ❌ | **无 embed、无 loader** | ✅ N/A（非回归；本就不展示 Firework） |
| `/products/creator-carry-on-20?view=pf-85982c6f` | 强制补丁模板 | ❌ | `fwn-async.js` + `<fw-embed-feed>` | ✅ **PASS**（2026-07-16）— 滚到 embed 后 666×250、Shadow DOM 有内容、`fwn.js` 懒加载 |
| `/products/gibraltar-aluminum-carry-on-20` | 默认 | ❌ | 无 Firework embed | ✅ N/A |

**根因**：Firework `firework-embed-product` app block 只输出 `<fw-embed-feed>` 等自定义元素，**不包含 loader**；以前依赖全站 `firework-header` 注入 `fwn.js` + `shopify.js`。关闭 header 后，带 embed 的 PDP 需在模板中插入 `spk_firework_async_loader` block（render `spk-firework-async-loader.liquid`，内含 `fwn-async.js`），且 **商品实际使用的模板** 必须包含该 block。

**待办**：见下方「PDP loader 补丁方案」。GTmetrix 桌面复测（TBT / Grade）仍待 task 6.2。

---

## PDP loader 补丁方案（草案）

**目标**：在保持首页 `firework-header` 关闭的前提下，恢复带 Firework app embed 的 PDP 视频墙，且仍用 `fwn-async.js` 懒加载（不恢复全站 head `fwn.js`）。

### 范围

**需要补丁**（`firework-embed-product` app block，HTML 无 loader）：

| 模板 | Firework block |
|---|---|
| `product.pf-f25f302f.json` | `firework_embed_product_wHNm9Y` |
| `product.pf-f0dc2a53.json` | `firework_embed_product_zR7zqB` |
| `product.pf-eef7e75c.json` | `firework_embed_product_xzKg4j` |
| `product.pf-85982c6f.json` | `firework_embed_product_YTY6VF`、`QeLtrA` |

**不需要补丁**（已内联 `fwn.js`，或 PageFly 自管 loader）：

| 模板 | 原因 |
|---|---|
| `product.pf-3b8360da.json` | custom HTML 含 `fwn.js` |
| `product.pf-9ccae9ec.json` | custom HTML 含 `fwn.js` |
| `product.pf-0f62d74f.json` | custom HTML 含 `fwn.js` |
| `product.eab-SLw0T1J1ZZ.json` | custom HTML 含 `fwn.js` |
| PageFly section liquid（`pf-4df0f28b` 等） | 硬编码 `fwn.js` / `fwn-async` |

**不在范围**：首页（已有 `advanced_content_AncrKg`）、集合页、购物车等。

### 推荐实现（方案 A — 共享 snippet + 产品模板 section）

```
┌─────────────────────────────────────────────────────────┐
│  snippets/spk-firework-async-loader.liquid  （新建）     │
│    module + nomodule fwn-async.js?business_id=gdQNDv    │
└──────────────────────────┬──────────────────────────────┘
                           │ render
         ┌─────────────────┴─────────────────┐
         ▼                                   ▼
  index.json（可选重构）              4 个 product 模板
  advanced_content 改 render          新增 apps section 或
  避免 duplicate loader               liquid block 在 embed 上方
```

**步骤**：

1. **新建 snippet** `Motion/snippets/spk-firework-async-loader.liquid`：
   ```liquid
   <script async type="module" src="//asset.fwcdn3.com/js/module/fwn-async.js?business_id=gdQNDv"></script>
   <script async nomodule src="//asset.fwcdn3.com/js/fwn-async.js?business_id=gdQNDv"></script>
   ```
   与首页 `index.json` L1629 保持一致；后续 DRY 可把首页 custom liquid 改为 `{% render 'spk-firework-async-loader' %}`。

2. **在 4 个 product 模板中**，于 Firework app block **之前**插入 `spk_firework_async_loader` custom block，内容为 `{% render 'spk-firework-async-loader' %}`。loader 在 `block_order` 中排在 embed 之前即可 — `fwn-async.js` 会扫描页面上所有 `fw-*` 元素并按视口 lazy init。

3. **（可选 DRY）** 重构首页 `advanced_content_AncrKg`：loader 改 render snippet，保留 `<fw-player-deck>` 在 custom liquid 或独立 block。

4. **验收**（每个补丁 PDP + 1 个对照 PDP）：
   - 首屏 Network：无 `module/fwn.js`；有 `fwn-async.js`
   - 滚到 embed：`fwn.js` 加载，`fw-embed-feed` 非 0×0，Shadow DOM 有内容
   - 对照：`product.pf-3b8360da` 等已有 `fwn.js` 的页面行为不变

### 备选（方案 B — `theme.liquid` 条件注入）

在 `layout/theme.liquid` 增加：

```liquid
{%- if template.name == 'product' -%}
  {%- render 'spk-firework-async-loader' -%}
{%- endif -%}
```

| 优点 | 缺点 |
|---|---|
| 改 1 处，自动覆盖未来新增 embed 的 PDP | 所有 PDP 多加载 ~1KB async stub（含无 Firework 的 PDP） |
| 不逐个改 4 个 JSON 模板 | 与已内联 `fwn.js` 的 4 个模板**可能双 loader**（需验证是否冲突） |

**结论**：优先 **方案 A**（精确范围、无 double-loader 风险）；若模板维护成本高再评估方案 B + 排除列表。

### 风险与回滚

| 风险 | 缓解 |
|---|---|
| 与 PageFly 硬编码 `fwn.js` 双 loader | 方案 A 仅改 4 个 embed-product 模板；不改含 inline `fwn.js` 的模板 |
| `fwn-async` 在 embed 之前未执行 | loader section 排序必须在 app block 之前 |
| 多 market context JSON | 同步改 `*.context.*.json` 若 section 顺序受影响 |

**回滚**：删除 snippet + 恢复 4 个 product 模板；或重新启用 `firework-header`（会恢复首页 TBT 问题，不推荐）。

### 实施记录（2026-07-15）

| 文件 | 改动 |
|---|---|
| `snippets/spk-firework-async-loader.liquid` | 新建 — module + nomodule `fwn-async.js` |
| `templates/index.json` | `advanced_content_AncrKg` loader 改 `{% render 'spk-firework-async-loader' %}` |
| `templates/product.pf-f25f302f.json` | main 块 `spk_firework_async_loader` 在 embed 之前 |
| `templates/product.pf-f0dc2a53.json` | 同上 |
| `templates/product.pf-eef7e75c.json` | 同上 |
| `templates/product.pf-85982c6f.json` | 同上 |

**待部署验收**：task 8.4 ✅ PASS（2026-07-16）；task 8.5 ✅ PASS（2026-07-15）。

### Task 8.4 / 8.5 部署后复测

| Task | 页面 | 结果 | 证据 |
|---|---|---|---|
| **8.5** | 首页 | ✅ PASS | HTML：无 `firework-header`、head 无 `fwn.js`、body 有 `fwn-async.js` + `fw-player-deck`；滚动后 `fwn.js` @ ~16.5s，Shadow DOM 有视频轮播 |
| **8.4a** | Creator Carry-On `?view=pf-85982c6f` | ✅ PASS（2026-07-16） | HTML 含 `fwn-async.js`（L4941，embed 前）；首屏无 head `fwn.js`；滚到 embed → 666×250、Shadow DOM 3 节点、`fwn.js` 懒加载 |
| **8.4b** | Creator Carry-On 默认 URL | ✅ N/A | 默认模板 `pf-5a3cbbbc` 无 Firework embed、无 loader — 非回归 |

**8.4 结论（2026-07-16）**：补丁模板 loader 已生效；`spk_firework_async_loader` → `fwn-async.js` 链路正常。Creator Carry-On 默认流量不走补丁模板，若需 PDP 视频墙需改 Admin 模板分配。

**后续可选**：
1. Shopify Admin 盘点哪些商品绑定 `pf-f25f302f` / `pf-f0dc2a53` / `pf-eef7e75c` / `pf-85982c6f`
2. 对照：`product.pf-3b8360da` 等 inline `fwn.js` 页面无 double-loader

### 预估工作量

| 任务 | 估时 |
|---|---|
| snippet + 4 模板 JSON | ~30 min |
| 首页 DRY 重构（可选） | ~15 min |
| PDP 验收 ×4 | ~20 min |
| GTmetrix 复测 | 异步（task 6.2） |
