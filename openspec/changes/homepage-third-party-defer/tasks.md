## 1. 基线与清单

- [x] 1.1 从 GTmetrix 桌面报告（对齐 `eurAI74y`）导出「Reduce JavaScript execution time」+ Lighthouse「Third-party usage」，记录每个第三方脚本的主线程执行耗时 — 用 Lighthouse `bootup-time`（移动 `/tmp/lh_prod.json`、桌面 `/tmp/lh_tp_desktop.json`）逐 URL 归因
- [x] 1.2 新建 `third-party-inventory.md`：逐项记录 源 / 首屏是否必需 / 执行耗时 / 注入方式（inline·app block·content_for_header）/ 延迟策略
- [x] 1.3 按 TBT 贡献从高到低排序，确定实现优先级 — 已按 Lighthouse + Pingdom HAR 综合重排（见 inventory）
- [x] 1.4 确认 Open Questions：Elevate 不可延迟、Firework 有 `fwn-async.js`、Instafeed 726ms 非首屏、Judge.me 0 请求、GTM defer 网络层生效（HAR 0 gtag 请求）
- [x] 1.5 Pingdom HAR 分析（[67cee9c1](https://tool.pingdom.com/v1/tests/67cee9c1f1000000/har?download=true)）：297 请求 / 3.85MB / DCL 1066ms；发现 checkout-web 1.32MB 雪崩、Mailchimp 463ms 最慢请求、Amplified 重复加载 → 已写入 inventory

> 后台操作详细步骤见 `ops-runbook.md`（A–H 节）。



## 2. Firework 懒加载（最高优先级 · 移动 eval 904ms · HAR 71ms 即加载）

- [x] 2.1 确认 Firework 官方懒加载：**有 `fwn-async.js`（IntersectionObserver 自动延迟）**；生产当前注入即时版 module `fwn.js`

- [~] 2.2 ~~主题 IntersectionObserver 触发~~ — **代码不可行**：loader 是 `content_for_header` 服务端注入的字面 `<script>`，主题 JS 无法拦截

- [x] 2.3 **首页解法（已执行）**：Theme Editor 关闭 `firework-header`；首页靠 `index.json` → `advanced_content_AncrKg` 内联 `fwn-async.js`（非 ops-runbook §A 全站切 async）
- [x] 2.4 切换后验证：首屏 HTML 无 head `fwn.js`；滚动后 `fwn.js` @ ~18s 加载；视频墙正常 — 详见 `third-party-inventory.md` §Firework 首页懒加载验收（2026-07-15）



## 3. Shopify Web Pixels Manager 像素精简（后台操作，非代码）

> GA4/Ads、AdRoll、Omnisend、Meta、Bing、TikTok 等均为 WPM 像素；HAR 中 Facebook fbevents 101KB 由 WPM 在 DCL 前加载。

- [ ] 3.1 按 `ops-runbook.md` §B 盘点客户事件像素，识别重复/低价值项
- [ ] 3.2 停用首页非必要像素（优先 AdRoll 24 请求噪音、GoAffPro/CJ/Preciso/ParcelPanel），记录到 inventory
- [ ] 3.3 Omnisend / AdRoll App 后台确认加载时机设置（§G）
- [ ] 3.4 验证：核心转化事件仍正常上报；AdRoll 请求数下降



## 4. Mailchimp / Amplified / 次要 App（Pingdom HAR 新发现）

- [x] 4.1 **Mailchimp**：移除 `snippets/footer-newsletter.liquid` 中无用的 `mc-validate.js`（Mailchimp 表单已注释，footer 使用 Omnisend）；部署后 HAR 验证
- [ ] 4.2 **Amplified**：按 §D 去重（ccjs/ckjs 各 2 次 → 各 1 次）并评估必要性
- [ ] 4.3 **次要 App**：按 §E 评估 PageFly / Automizely / Bogos / Smile / oaiq / Preciso
- [x] 4.4 **Instafeed / Judge.me**：HAR 确认 Instafeed 726ms 非首屏、Judge.me 0 请求 → 低优先级
- [x] 4.5 **Elevate redirect.js** 保留即时加载（A/B 分流关键路径）
- [x] 4.6 **主题代码延迟空间已耗尽**；剩余收益均为后台操作



## 5. checkout-web 预加载调查（Shopify 平台行为）

- [x] 5.1 按 `ops-runbook.md` §F 调查：Shop Pay / 动态结账设置、主题是否渲染 checkout 组件 — 首页无 dynamic checkout；preload 来自 `content_for_header`
- [x] 5.2 记录结论到 `third-party-inventory.md`：**不可控**（Shopify 平台 checkout-web 预加载）
- [x] 5.3 纳入 task 7.2 受限项



## 6. 部署与回归验证

- [ ] 6.1 按 ops-runbook 优先级分批执行**后台操作**（Firework → WPM → Amplified）；主题代码侧 Mailchimp 已处理（task 4.1）
- [x] 6.2 每批后在 `https://www.level8cases.com/` 跑 GTmetrix 桌面（对齐 `eurAI74y`），记录到 inventory 复测表 — 2026-07-16 [kpkLR6f2](https://gtmetrix.com/reports/www.level8cases.com/kpkLR6f2/)：TBT **1200ms**（↓300ms vs Br53z5ae），Grade C (70)，未达 <400ms
- [ ] 6.3 功能回归：Firework 视频、Instafeed 图墙、Elevate 分流、结账流程（Shop Pay + 标准结账）— 首页 Firework ✅；补丁模板 PDP Firework ✅（2026-07-16）；Instafeed / Elevate / 结账待测
- [ ] 6.4 GTM Preview：首页无交互不加载 gtag；交互后正常
- [ ] 6.5 Pingdom / DevTools 抽查：GTM 0 请求、Firework async（首页 ✅）、Mailchimp 不在首页



## 7. PDP Firework loader 补丁（关闭 header 后的回归修复）

> 方案详见 `third-party-inventory.md` §PDP loader 补丁方案。

- [x] 8.1 新建 `Motion/snippets/spk-firework-async-loader.liquid`（输出 module + nomodule `fwn-async.js`）
- [x] 8.2 在 4 个 `firework-embed-product` 模板（`pf-f25f302f`、`pf-f0dc2a53`、`pf-eef7e75c`、`pf-85982c6f`）的 embed block **之前**插入 `spk_firework_async_loader` custom block（`{% render 'spk-firework-async-loader' %}`）
- [x] 8.3 首页 `advanced_content_AncrKg` 改 render snippet，DRY loader markup
- [x] 8.4 验收（两层）— 2026-07-16 部署后复测 PASS：
  - [x] 8.4a **补丁模板**：`creator-carry-on-20?view=pf-85982c6f` HTML 含 `fwn-async.js`（loader 在 embed 前）；首屏无 head `fwn.js`；滚到 embed 后 666×250、Shadow DOM 3 节点、`fwn.js` 懒加载
  - [x] 8.4b **模板分配**：Creator Carry-On 默认 `pf-5a3cbbbc` 无 Firework embed、无 loader — ✅ N/A（非回归）；Admin 全量商品-模板绑定盘点建议运营后续跟进
- [x] 8.5 确认 `firework-header` 保持关闭，首页 lazy load 不退化 — 2026-07-15 复测 PASS（head 无 `fwn.js`；`fwn.js` @ ~16.5s 滚动后加载；视频墙 Shadow DOM 正常）



## 8. 收尾

- [ ] 7.1 最终 GTmetrix 桌面：TBT < 400ms 且 Grade ≥ B — **未达标**（kpkLR6f2：TBT 1200ms、Grade C 70%）
- [ ] 7.2 若受 App/平台限制未达标，输出受限结论（含 checkout-web）与后续建议 — TBT：WPM 599ms + checkout-web；Performance/SI：**7/10 轮播启用第 3 slide + 大图** 为 SI 主嫌疑（见 inventory §Speed Index 归因）；Firework 懒加载主要贡献 TBT −300ms
- [ ] 7.3 更新 `third-party-inventory.md` 最终状态，准备 archive