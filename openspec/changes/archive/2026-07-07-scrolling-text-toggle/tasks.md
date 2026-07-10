## 1. Schema 与翻译

- [x] 1.1 在 `sections/scrolling-text.liquid` schema 新增 `enable_scrolling` checkbox，`default: true`，置于 direction 设置之前
- [x] 1.2 在 `locales/en.default.schema.json` 的 `sections.marquee.settings` 下添加 `enable_scrolling.label`（及 info 如需要）
- [x] 1.3 同步其他已有 schema 语言文件（de/es/fr/it）的翻译 key

## 2. 模板与样式

- [x] 2.1 更新 `snippets/scrolling-text.liquid`：根据 `enable_scrolling` 输出 `scrolling-text--static` modifier class
- [x] 2.2 滚动关闭时只渲染 1 条文案 span；开启时保持 35 条重复 span 的现有逻辑
- [x] 2.3 在 snippet `{% style %}` 或 `assets/theme.css` 添加静态模式样式（`animation: none`、居中、溢出省略）
- [x] 2.4 添加 `@media (prefers-reduced-motion: reduce)` 规则，强制停止 marquee 动画
- [x] 2.5 确认 `show_countdown` 开启时静态+倒计时 flex 布局正常

## 3. 验证

- [x] 3.1 Theme Editor：新 section 默认「是否滚动」为开启，文案滚动
- [x] 3.2 关闭开关后预览：文案静态居中显示，链接可点击
- [x] 3.3 验证 `header-group.json` 现有实例未改 JSON 时仍默认滚动
- [x] 3.4 移动端窄屏下静态长文案不撑破布局
