# Theme Editor vs Git 同步策略

## 分工原则

| 变更类型 | 修改位置 | 同步方向 |
|----------|----------|----------|
| 新增 section 设置项 | `sections/*.liquid` schema + `config/settings_schema.json` | Git → Shopify（push theme） |
| 修改 section 默认值 | section schema 内 `default` | Git → Shopify |
| 运营调整 Banner/文案/图片 | Theme Editor | Shopify → Git（pull settings_data） |
| 新增/删除 section 实例 | Theme Editor（templates/*.json） | Shopify → Git |
| App embed 开关 | Shopify Admin | Shopify → Git（pull settings_data） |
| 静态资源（JS/CSS） | `assets/` | Git → Shopify |
| 多市场 context 模板 | `templates/*.context.*.json` | Git ↔ Shopify 双向需 review |

## 工作流

### 开发新功能（代码驱动）

1. 在功能分支开发 Liquid/JS/CSS
2. `shopify theme push --unpublished --theme <name>` 到预览 theme
3. 预览 theme smoke test
4. Merge 到 `线上主题` 分支
5. Push 到 live theme 或 publish unpublished theme

### 运营配置变更（Editor 驱动）

1. 在 **unpublished 副本 theme** 上修改，不在 live theme 直接改
2. `shopify theme pull --only config/settings_data.json` 拉取变更
3. `git diff config/settings_data.json` review 差异
4. 确认无意外覆盖后 commit
5. 与代码变更一起发布

## 禁止事项

- 禁止在 live theme 直接改代码不同步 Git
- 禁止 blind merge `settings_data.json`（先 diff review）
- 禁止在 Git 和 Theme Editor 同时改同一 section 的配置

## settings_data.json 处理

该文件由 Shopify 自动生成，冲突频繁。建议：

- `.gitignore` 中 **不要** 忽略此文件（需追踪运营配置）
- pull 前先 commit 本地代码变更
- 冲突时优先保留 Git 中的 schema 结构，合并运营数据
