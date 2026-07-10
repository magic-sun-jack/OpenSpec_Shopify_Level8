## Context

滚动文案由 `sections/scrolling-text.liquid` + `snippets/scrolling-text.liquid` 实现。当前通过 CSS `@keyframes scrolling-text` 对 `.scrolling-text__inner` 做无限循环动画，文案重复渲染 35 次以填满跑马灯。该 section 已用于 `header-group.json` 顶部公告栏，并支持倒计时（`show_countdown`）并排展示。

商家需求：在 Theme Editor 增加「是否滚动」开关，默认开启，关闭后文案静态展示。

## Goals / Non-Goals

**Goals:**
- 新增 `enable_scrolling` checkbox，默认 `true`
- 关闭时静态展示单条文案，保留链接/样式/倒计时
- 开启时与现有行为完全一致
- 尊重 `prefers-reduced-motion`

**Non-Goals:**
- 不改变文案内容、倒计时逻辑或 header-group 布局结构
- 不新增 JS 动画引擎（继续用 CSS）
- 不修改 PageFly 或其他第三方滚动组件

## Decisions

### 1. Setting 位置与 ID

在 `sections/scrolling-text.liquid` schema 中、`direction` 设置之前插入：

```json
{
  "type": "checkbox",
  "id": "enable_scrolling",
  "label": "t:sections.marquee.settings.enable_scrolling.label",
  "default": true
}
```

**理由**：与方向/速度同属动画行为，逻辑分组清晰。默认 `true` 保证向后兼容。

### 2. 静态模式实现：CSS class + 简化 DOM

在 snippet 根元素增加 modifier class：`scrolling-text--static`（当 `enable_scrolling == false`）。

- **滚动模式**：保持现有 DOM（35 个 span + animation class）
- **静态模式**：只输出 1 个 span，添加 `scrolling-text--static` class

在 snippet `{% style %}` 或 `theme.css` 中为 `.scrolling-text--static .scrolling-text__inner` 设置：
- `animation: none`
- `justify-content: center`（水平居中）
- `white-space: nowrap` 或允许换行（视设计，默认单行居中）

**备选**：始终输出 35 个 span，仅用 CSS 停动画 — **否决**，静态模式重复文案无意义且影响无障碍。

### 3. direction / speed 设置在静态模式下

使用 Shopify `visible_if`（若主题 Shopify 版本支持）或保持可见但不生效。

推荐：当 `enable_scrolling` 为 false 时，通过 schema `visible_if` 隐藏 `direction`、`speed`、`text_spacing`（Shopify 2.17+）。若当前主题版本不支持，保留可见并在 design 注释说明「仅滚动模式生效」。

### 4. prefers-reduced-motion

在 `theme.css` 增加：

```css
@media (prefers-reduced-motion: reduce) {
  .scrolling-text__inner {
    animation: none !important;
  }
}
```

静态模式与 reduced-motion 共用「无动画」展示，DOM 可统一为单 span（reduced-motion 时即使 enable_scrolling 为 true 也不重复 35 次 — 可选优化，首版仅在 CSS 层停动画）。

### 5. 无障碍

静态模式下 `aria-label` 保留在文案容器上；链接包裹逻辑不变。`accessibility-fixes.js` 中针对 `.scrolling-text` 的修复继续适用。

## Risks / Trade-offs

- **[Risk] 现有 JSON 无 `enable_scrolling` 字段** → Liquid 中 `section.settings.enable_scrolling | default: true` 兜底，行为不变
- **[Risk] 静态模式长文案溢出** → 可加 `text-overflow: ellipsis` 或允许换行；首版用 `overflow: hidden; text-overflow: ellipsis` 于窄屏
- **[Trade-off] visible_if 兼容性** → 不支持时设置项仍显示，商家可能困惑

## Migration Plan

1. 部署主题代码（无需修改 `header-group.json`，缺省 default 生效）
2. Theme Editor 预览：确认顶部公告仍滚动
3. 手动关闭某实例的「是否滚动」，确认静态展示
4. 回滚：移除 setting 与 class 分支即可

## Open Questions

- 静态模式下长文案是否允许换行（多行居中）还是强制单行省略？**建议首版单行居中，溢出省略。**
