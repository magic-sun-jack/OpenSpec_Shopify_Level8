# App Inventory

**审计日期**: 2026-06-03  
**来源**: `config/settings_data.json` app embed blocks

| # | App | Block Type | 用途 | 影响范围 | Theme 残留文件 | 负责人 |
|---|-----|------------|------|----------|----------------|--------|
| 1 | PageFly Page Builder | app-embed | 落地页/商品页可视化编辑 | 全局 head + 50+ pf sections | `sections/pf-*.liquid`, `snippets/pf-*.liquid`, `assets/pf-*.css`, `snippets/pagefly-app-header.liquid` | 待填 |
| 2 | T Lab AI Language Translate | custom_translations | 多语言翻译 | 全局 | 无 theme 文件 | 待填 |
| 3 | Amplified Email Abandon Cart | app-embed | 弃购邮件 | 全局 | 无 theme 文件 | 待填 |
| 4 | Simprosys Google Shopping Feed | core_settings_block | Google Shopping  feed | 全局 | 无 theme 文件 | 待填 |
| 5 | BOGOS Free Gift | app-embed | 免费赠品 | 商品页/购物车 | 无 theme 文件 | 待填 |
| 6 | Smile.io | smile-shopify-app | 会员积分 | 全局 | 无 theme 文件 | 待填 |
| 7 | Instafeed | head-block | Instagram feed | 全局 head | 无 theme 文件 | 待填 |
| 8 | Frequently Bought Together | app-embed-block | 关联购买 | 商品页 | 无 theme 文件 | 待填 |
| 9 | Qikify Checkout | app-embed | 结账定制 | 结账流程 | 无 theme 文件 | 待填 |
| 10 | Firework Shoppable Video | firework-header | 可购物视频 UGC | 全局 head | 无 theme 文件 | 待填 |
| 11 | Bundler | bundler-script-append | 捆绑销售 | 商品页/购物车 | 无 theme 文件 | 待填 |
| 12 | Omnisend Email Marketing | app-embed | 邮件/SMS 营销 | 全局 | 无 theme 文件 | 待填 |
| 13 | Omega Facebook Pixel | app-embed-block | Facebook Pixel | 全局 head | 无 theme 文件 | 待填 |
| 14 | Elevate AB Testing | abtester | A/B 测试 | 全局 head + redirect.js | `layout/theme.liquid` L144-150 | 待填 |
| 15 | CrazyRocket Spin Wheel | crazyrocket-script | 转盘弹窗 | 全局 | 无 theme 文件 | 待填 |
| 16 | LinkedOption | app-embed | 变体关联选项 | 商品页 | 无 theme 文件 | 待填 |

## 功能冗余分析（5.2）

| 类别 | 涉及 App | 建议 |
|------|----------|------|
| 弹窗/促销 | CrazyRocket Spin Wheel + GTM 弹窗 | 评估是否只需一个入口；CrazyRocket 与 Omnisend 弹窗可能重叠 |
| Pixel 追踪 | Omega Facebook Pixel + GTM | GTM 已可管理 FB Pixel，考虑移除 Omega 避免重复 firing |
| 邮件营销 | Omnisend + Amplified Abandon Cart | 确认弃购流程不重复发送 |
| 关联销售 | Frequently Bought + Bundler | 功能重叠，评估合并为一个 |
| A/B 测试 | Elevate AB | redirect.js 阻塞渲染，优先优化加载方式 |

## Render-Blocking 脚本（5.3）

| 脚本 | 来源 | 状态 | 计划 |
|------|------|------|------|
| `redirect.js` (Elevate AB) | theme.liquid | **阻塞** | 添加 defer |
| Google Fonts CSS | theme.liquid | **阻塞** | 改为 preload + onload |
| GTM | theme.liquid | async ✓ | 保持 |
| PageFly header | pagefly-app-header | 待测 | 审计 pf 页面 |

## App 卸载 Checklist（5.4）

卸载任一 App 后，在 theme 代码中 grep 以下关键词：

```
shopify://apps/<app-handle>
<app-name>
pagefly (若卸载 PageFly)
elevateab.app
crazyrocket
smile.io
omnisend
qikify
firework
bogos
bundler
linkedoption
instafeed
simprosys
amplified
omega-facebook
t-lab
```

同时检查 `config/settings_data.json` 中对应 block 是否已移除。
