# OpenSpec_Shopify_Level8

LEVEL8 Shopify 主题的 **OpenSpec 规划 / Cursor 工具 / VS Code 启动配置**，主题代码在子目录 `Motion/`。

## 目录结构

```
OpenSpec_Shopify_Level8/
├── Motion/                      # Shopify 主题代码（可部署，独立 git）
│   ├── assets/ config/ layout/ locales/ sections/ snippets/ templates/
│   └── .shopifyignore
├── openspec/                    # OpenSpec changes & specs
├── .cursor/                     # Cursor skills / commands / rules
├── .vscode/                     # launch.json（cwd 指向 ./Motion）
├── scripts/                     # shopify theme dev 重试脚本
├── Level8.code-workspace        # 多根工作区（推荐打开）
└── README.md
```

## 使用方式

1. 用 Cursor / VS Code 打开 `Level8.code-workspace`（同时包含本目录与 `./Motion`）。
2. OpenSpec / `/opsx-*` 命令在本目录的 `openspec/` 下读写。
3. 主题实现改动写到 `./Motion`。
4. Shopify Theme Dev / Pull：使用 Run and Debug 中的配置（工作目录已指向 `./Motion`）。

## 路径约定

| 用途 | 路径 |
|------|------|
| 主题代码 | `./Motion` |
| OpenSpec | `./openspec` |
| Cursor skills | `./.cursor/skills` |
| Theme Dev 脚本 | `./scripts/shopify-dev-retry.ps1` |
