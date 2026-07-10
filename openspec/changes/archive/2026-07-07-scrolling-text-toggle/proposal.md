## Why

滚动文案（`scrolling-text` section）目前始终播放 CSS 跑马灯动画，商家无法在 Theme Editor 中关闭滚动效果。促销文案较短或需要静态展示时，强制滚动影响可读性，也可能触发 `prefers-reduced-motion` 用户的不适。需要增加「是否滚动」开关，默认保持现有滚动行为。

## What Changes

- 在 `sections/scrolling-text.liquid` schema 中新增 checkbox 设置：`enable_scrolling`（是否滚动），默认 `true`
- 关闭滚动时，文案静态居中（或单行）展示，保留链接、配色、倒计时等现有能力
- 开启滚动时，行为与当前一致（方向、速度、间距设置继续生效）
- 关闭滚动时，方向/速度设置可在 Theme Editor 中隐藏或保持可见但不生效（实现细节见 design.md）
- 补充 locale schema 翻译（`en.default.schema.json` 及已有语言文件中的 `marquee` 区块）

## Capabilities

### New Capabilities

- `scrolling-text-section`: 滚动文案 section 的滚动开关、静态/动态展示模式及与倒计时的兼容行为

### Modified Capabilities

（无 — 此为 section 级功能增强，不修改现有主规格中的跨主题标准）

## Impact

- `sections/scrolling-text.liquid` — 新增 section setting
- `snippets/scrolling-text.liquid` — 条件渲染滚动/静态 DOM 与 CSS class
- `assets/theme.css` — 可选：静态模式样式（或在 snippet `{% style %}` 内联）
- `locales/*.schema.json` — 新增 setting label
- `sections/header-group.json` 及 context 变体 — 现有实例默认 `enable_scrolling: true`，行为不变
