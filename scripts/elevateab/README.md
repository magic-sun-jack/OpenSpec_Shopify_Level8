# Elevate AB 外部脚本 — 购物车结账运费/税费提示

用于在 [Elevate A/B Testing](https://elevateab.app/) 的 **Custom Code Experiment** 中测试：

> **Taxes and shipping** calculated at checkout  
> （**shipping** 可点击跳转 `/pages/shipping`）

主题正式实现见 `Motion/` 内对应 Liquid；本目录脚本用于 **先测后上主题** 或 **Control vs Variation** 对比。

## 文件

| 文件 | 用途 |
|------|------|
| `cart-checkout-shipping-taxes-note.js` | 粘贴到 Elevate 实验 **Variation → JavaScript** |
| `cart-checkout-shipping-taxes-note.css` | 粘贴到 Elevate 实验 **Variation → CSS** |

## Elevate 配置步骤

1. [Elevate 后台](https://elevateab.app/) → **Experiments** → **New Experiment** → **Custom Code Experiment**
2. **Control**：不填代码（保持店铺原样；主题开关 `cart_shipping_taxes_note_enable` 保持关闭）
3. **Variation**：
   - **JavaScript**：复制 `cart-checkout-shipping-taxes-note.js` 全文
   - **CSS**：复制 `cart-checkout-shipping-taxes-note.css` 全文
4. **Pathnames**（按店铺购物车类型选择）：
   - 使用 **购物车抽屉**（Motion 默认 `cart_type: drawer`）：填 `*`（抽屉在任意页打开）
   - 仅测 **购物车页**：填 `/cart`
   - 两者都要：填 `*`
5. 保存 → 按下方 QA 清单验收 → **Launch**

## Launch 前 QA 清单

- [ ] **Control**：购物车页与抽屉结账按钮上方**无** shipping/taxes 文案
- [ ] **Variation**：`/cart` 页与任意页打开的抽屉均可见完整文案
- [ ] **Variation**：点击 **shipping** 同页跳转 `/pages/shipping`（或店铺 shipping 页 URL）
- [ ] **Variation**：加购 / 改数量后抽屉刷新，文案仍在
- [ ] 主题开关仍为 **关闭**，避免主题 note 与 Variation 双轨展示

## 行为说明

- 在 `.cart__checkout-wrapper` **正上方**插入提示文案
- 覆盖：**购物车页**（`/cart`）+ **购物车抽屉**（`#CartDrawerForm`）
- Shipping 链接默认 `/pages/shipping`；若页面上已有同 path 链接则复用其 `href`
- 若主题已开启 `.cart__shipping-taxes-note--theme-enabled`，脚本会检测可见 note 并**不重复插入**
- 主题 note 在 DOM 中但默认隐藏（无 `--theme-enabled`）时，Variation 仍会注入
- 监听 DOM 变化，加购/改数量后抽屉刷新仍会补注文案

## Click-Through Rate Tracking（Elevate Goals）

在 Elevate 实验中添加 **Click-Through Rate** 目标时，跟踪 **Shipping** 链接（购物车页与抽屉分开，避免 DOM 内重复 ID）：

| 场景 | ID |
|------|-----|
| 购物车页 | `#eab-cart-shipping-taxes-link-cart` |
| 购物车抽屉 | `#eab-cart-shipping-taxes-link-drawer` |

## 本地调试（上线 Elevate 前）

在 `www.level8cases.com` 打开购物车或抽屉，Console 粘贴 `cart-checkout-shipping-taxes-note.js` 内容执行；再在 Elements 里临时加入 CSS，或：

```javascript
var s = document.createElement('style');
s.textContent = `/* paste cart-checkout-shipping-taxes-note.css here */`;
document.head.appendChild(s);
```

## 胜出后（全量上线）

1. Theme Editor → Cart → 打开 **Show shipping and taxes note at checkout**
2. QA 主题路径（无需 Elevate 注入即可见 note）
3. **结束 / 下线** Elevate Custom Code 实验，避免双轨
4. Mobile / Desktop 抽检字号、间距与 Shipping 链接

## 建议实验目标

- **Checkout Start Rate** 或 **Conversion Rate**（结账按钮上方说明类文案）
- 设备：可先 **Mobile only** 验证字号与间距

## 胜出后

将变更合并进 `Motion/` 主题（见 OpenSpec change `cart-checkout-shipping-taxes-note`），再结束 Elevate 实验，避免长期双轨维护。

（详细步骤见上文 **胜出后（全量上线）**。）
