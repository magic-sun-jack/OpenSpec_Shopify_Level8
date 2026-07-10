# 后台操作 Runbook —— 第三方脚本延迟（非代码部分）

面向有 Shopify admin / App 后台权限的执行者。所有操作**不改主题代码**，改前请记录当前状态便于回滚。
每完成一步，在 `third-party-inventory.md` 底部复测表登记 GTmetrix 结果。

达标口径：**GTmetrix 桌面**（对齐基线 `eurAI74y`，San Francisco / Chrome）TBT < 400ms、Grade ≥ B。

**操作优先级（Pingdom HAR + Lighthouse 综合）：**

1. Firework → `fwn-async.js`
2. Shopify 客户事件像素精简（含 AdRoll 24 请求噪音）
3. Mailchimp 首页停用
4. Amplified 去重 / 评估
5. 调查 checkout-web 预加载（Shopify 平台行为）

---

## A. Firework —— 切换到官方懒加载 `fwn-async.js`（最高优先级）

**为什么**：首页折叠下方的 Firework 视频墙，其 loader `fwn.js` 是首屏最大单一第三方 JS（移动 eval ~~904ms / 桌面 ~220ms）。官方 `fwn-async.js`（~~1KB）用 IntersectionObserver 把主脚本延迟到组件进入视口才加载。

当前生产注入（`<head>`，Firework app embed）：

```html
<script async type="module" src="//asset.fwcdn3.com/js/module/integrations/shopify.js"></script>
<script async type="module" src="//asset.fwcdn3.com/js/module/fwn.js?business_id=gdQNDv"></script>
```

**操作路径（按可用者选其一）：**

1. **Firework App 后台**（首选）
  - 登录 Firework Business 后台 → 找到 Shopify 集成 / Embed 或 Performance 设置。
  - 开启 "Async / Lazy load"（若有）；或将 loader 从 `fwn.js` 切到 `fwn-async.js`。
  - 说明：
  - 即此功能。
2. **Shopify Theme Editor → App embeds**（若 Firework embed 在此可配）
  - 在线商店 → 主题 → 自定义 → 左下角 App embeds。
  - 找到 Firework（firework-header）→ 若提供 async/lazy 选项则开启。
3. **联系 Firework 支持**（若前两者都无开关）
  - 请求把该店铺 embed loader 改为 `fwn-async.js` 或启用 viewport 懒加载。

**附加优化（可选）**：Firework embed 若不需自动播放，设 `autoplay="false"` 可进一步减少加载的 JS 与视频文件（见官方文档）。

**验证**：

- 线上打开首页 → DevTools Network，过滤 `fwcdn3` → 首屏加载时**不应**立即下载 `module/fwn.js`（只应有 ~1KB 的 async loader）。
- 滚动到 Firework 视频墙 → `fwn.js` 此时才加载，视频墙正常渲染、可播放。

---

## B. Shopify Web Pixels Manager —— 客户事件像素精简

**为什么**：GA4、Google Ads、AdRoll、Omnisend、Meta、Bing、TikTok 等**全部**注册为 Shopify Web Pixels，主题代码无法延迟；它们由 Shopify `wpm` loader 加载，执行计入 TBT。唯一杠杆是**精简/停用非必要像素**。

生产实测已启用的像素（`wpmLoader` 配置，WPM id）：


| 像素 / App                                             | WPM id     | 建议                   |
| ---------------------------------------------------- | ---------- | -------------------- |
| Google GA4 + Ads (`G-G2Y57VFJW9` / `AW-10808490547`) | 510787807  | 核心转化，保留；确认无重复 GA 配置  |
| AdRoll (`YLCVKAOR...`)                               | 2167308511 | 再营销，按投放需要评估是否保留      |
| Omnisend                                             | 779256031  | 邮件/弹窗，保留；后台设加载时机     |
| Meta/Facebook (pixel 744891706028630) + CAPI         | 964034783  | 保留核心，检查是否与其他 FB 像素重复 |
| TikTok (`CBMJ...`)                                   | 2093973727 | 按投放评估                |
| GoAffPro                                             | 628818143  | 联盟，评估首页是否必需          |
| ParcelPanel                                          | 1241284831 | 物流追踪，首页通常不需 → 候选停用   |
| Bogos                                                | 1647640799 | 赠品，首页评估              |
| PageFly analytics                                    | 1442119903 | 评估                   |
| CJ / Preciso / Sim / ChatGPT 等 CUSTOM 像素             | 多个         | 逐一评估价值，停用低价值项        |


**操作路径**：Shopify 后台 → 设置（Settings）→ 客户事件（Customer events）

1. 逐条查看已连接的像素/自定义像素。
2. 对**重复**（同一平台多个像素）或**低价值/首页不需要**的项：先记录配置 → 停用（Disconnect / 关闭）。
3. 优先处理再营销与联盟类（AdRoll/GoAffPro/CJ/Preciso/ParcelPanel）等对首页转化非必需者。
4. **保留**核心转化链路：GA4、Google Ads、Meta 主像素、Omnisend。

**验证**：

- 停用后在 GTmetrix 桌面复测 TBT。
- Pingdom / DevTools：AdRoll 请求数应显著下降（基线 **24 请求**）。
- 在 Shopify 后台客户事件的实时预览 / GA4 DebugView / Meta Events Manager 确认核心事件（page_view、add_to_cart、begin_checkout、purchase）仍正常上报。

---

## C. Mailchimp —— 首页停用 `mc-validate.js`（Pingdom HAR 提升优先级）

**为什么**：Pingdom HAR 显示 `mc-validate.js` 是**全页最慢单请求**（463ms），140KB，在 **113ms** 即开始加载（DCL 前）。若首页无 Mailchimp 订阅表单，这是明显的浪费。

**主题代码已处理（Code-1）**：`snippets/footer-newsletter.liquid` 已移除 `mc-validate.js`——Mailchimp embed 已注释，footer 实际使用 Omnisend。部署后 DevTools 应不再看到该请求。

**若仍出现 mc-validate**（其他页面 / App embed）：

1. Shopify 后台 → 在线商店 → 主题 → 自定义 → **App embeds** → 找到 Mailchimp 相关 embed → 在首页关闭（或全站关闭若仅 PDP/博客需要）。
2. 或在 Mailchimp App 后台设置「仅特定页面加载」。
3. 若 footer 有 newsletter 表单且必须保留：评估是否可改为原生 Shopify 表单（不依赖 mc-validate.js）。

**验证**：

- DevTools Network 过滤 `mailchimp` / `mc-validate` → 首页不应再请求 `s3.amazonaws.com/downloads.mailchimp.com/js/mc-validate.js`。
- 若保留表单的页面，聚焦输入框时脚本才加载。

---

## D. Amplified / CK —— 去重与评估

**为什么**：Pingdom HAR 显示 `ccjs.umd.js` 和 `ckjs.production.min.js` **各加载 2 次**，合计 192KB + 8 请求。Lighthouse eval 129ms。

**操作路径**：

1. Amplified App 后台 → 检查是否有重复 embed 或重复像素注册（Theme Editor app embed + WPM 像素可能双重注入）。
2. Shopify 后台 → 客户事件 → 确认 Amplified 是否同时在 WPM 和 app embed 中启用，停用冗余项。
3. 若首页无即时需要（如弹窗/优惠），评估全站停用或延迟。

**验证**：

- 复测 HAR / DevTools：`ccjs.umd.js` 和 `ckjs.production.min.js` 各只应出现 1 次。

---

## E. 次要 App 精简（低优先级）

Pingdom HAR 新发现，合计 ~180KB，可在客户事件/App embed 中一并评估：


| App             | HAR 体积 | 时机      | 建议                                |
| --------------- | ------ | ------- | --------------------------------- |
| PageFly helpers | 72 KB  | 44ms    | 首页若无 PageFly section，关闭 app embed |
| Automizely      | 45 KB  | 1070ms+ | WPM 精简候选                          |
| Bogos（赠品）       | 27 KB  | 116ms   | 首页评估                              |
| Smile.io（积分）    | 12 KB  | 1071ms  | WPM 精简候选                          |
| OpenAI oaiq     | 10 KB  | 40ms    | WPM / App 评估                      |
| Preciso         | 2 KB   | 519ms   | WPM 精简候选                          |
| Instafeed       | 23 KB  | 726ms   | 低优先（已较晚加载）                        |


---

## F. checkout-web 预加载 —— 调查项（几乎不可代码控制）

**为什么**：Pingdom HAR 发现首页 DCL（~1070ms）后涌入 **85 个 checkout-web legacy 脚本，共 1.32 MB**（`hydrate-legacy.js` 224KB、`polyfills-legacy.js` 129KB 等），持续到 2500ms+。这是 Shopify Shop Pay / checkout extensibility 的预加载，可能显著贡献 TBT，但**不在主题代码控制范围内**。

**调查路径**：

1. 确认是否启用了 Shop Pay / 动态结账按钮 / 加速结账 → Shopify 后台 → 设置 → 付款。
2. 检查主题是否在首页渲染了 Shop Pay 按钮或 checkout 相关组件。
3. 查阅 Shopify 文档或联系 Shopify 支持：是否有办法减少首页 checkout-web 预加载范围。
4. 记录结论到 `third-party-inventory.md`；若不可控，在 task 6.2 记为受限项。

**注意**：此项**不要**尝试用主题代码拦截 checkout-web 脚本，可能破坏结账流程。

---

## G. 各 App 后台加载时机（次要）

- **Omnisend**：后台 → 表单/弹窗设置，若有「延迟显示 / 滚动后加载」则开启。
- **AdRoll**：后台确认像素加载时机设置。
- 均以「保留功能、延后加载」为原则，无把握则保持不动。

---

## H. 完成后统一验证清单

- [ ] GTmetrix 桌面复测（对齐 `eurAI74y`）→ 记录 TBT / Grade 到 `third-party-inventory.md` 复测表
- [ ] TBT < 400ms 且 Grade ≥ B → 达标
- [ ] Firework 视频墙滚动到位正常播放
- [ ] 首页 A/B（Elevate）分流正常、无首屏闪烁
- [ ] 核心转化事件（GA4 / Ads / Meta）仍正常上报
- [ ] Pingdom 复测或 DevTools 确认：GTM 0 请求（无交互）、Firework async、Mailchimp 不在首页、Amplified 无重复
- [ ] 结账流程冒烟测试（Shop Pay / 标准结账）—— checkout-web 调查后尤其重要

> 若 Firework 切 async 后仍未达标，按优先级继续：B（WPM 精简）→ C（Mailchimp）→ D（Amplified）→ 调查 F（checkout-web）。若仍不达标，在 task 6.2 记录受限结论。

