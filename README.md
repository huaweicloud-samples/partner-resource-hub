# partner-resource-hub

海外伙伴资源中心，汇集解决方案、Demo、迁移指导与工具等。

本站基于 **VitePress 1.6.4** 静态生成：每篇资源以 Markdown 编写，提供中英文两个版本，构建时生成静态页面并输出 `sitemap.xml`。中文站点位于根路径 `/`，英文站点位于 `/en/`。

## 目录结构

```text
.
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts              # VitePress 配置：locales、base、rewrites、sitemap、主题
│   │   ├── content-md.mjs          # Markdown 插件：资源链接/图片/附件/PPTX 重写
│   │   ├── project-assets.mjs      # 项目目录内 images/、files/ 的原位服务与输出
│   │   ├── data/resources.data.ts  # 构建时扫描内容，生成首页/附件/推荐数据
│   │   └── theme/                  # 自定义主题：首页、资源页头部/附件/推荐、PPTX、灯箱
│   ├── index.md                    # 中文首页
│   ├── en/index.md                 # 英文首页
│   ├── public/                     # logo.svg、.nojekyll
│   ├── solutions/                  # 解决方案（category: solution）
│   ├── demos/                      # Demo（category: demo）
│   ├── migration/                  # 迁移指导（category: migration）
│   └── tools/                      # 工具（category: tool）
├── scripts/
│   ├── content.mjs                 # 内容扫描、校验、路由重写
│   └── validate-content.mjs        # 校验入口
├── tests/projects.test.mjs         # 内容校验与外链/路由测试
├── .github/workflows/ci.yml        # GitHub Actions：PR / push 时构建与内容校验（CI 门禁）
├── .github/workflows/deploy.yml    # GitHub Actions：合并到 main 后构建并部署 Pages
├── package.json
└── README.md
```

## 本地开发

需要 Node.js 20+。

```bash
npm install
npm run dev
```

默认 base 为 `/partner-resource-hub/`，开发服务器地址通常是：

- 中文首页：<http://localhost:5173/partner-resource-hub/>
- 英文首页：<http://localhost:5173/partner-resource-hub/en/>
- 示例资源：<http://localhost:5173/partner-resource-hub/solutions/nacos-cluster/>

其他命令：

```bash
npm test          # 运行内容扫描与校验逻辑测试
npm run build     # 校验内容并构建静态站点到 docs/.vitepress/dist
npm run preview   # 本地预览构建产物
```

部署在自定义域名或用户主页（如 `https://<user>.github.io/`）时，可通过环境变量覆盖 base：

```bash
BASE_PATH=/ npm run build
BASE_PATH=/my-repo/ npm run build
```

## 新增资源

### 项目目录结构

每个资源都是一个目录，采用与 `nacos-cluster` 示例一致的目录结构。将示例项目 `docs/solutions/nacos-cluster/` 复制到对应分类目录，使用全站唯一的文件夹名。图片和附件与 README 放在同一项目目录下，中英文共用：

```text
docs/solutions/nacos-cluster/
├── README.zh.md
├── README.en.md
├── images/
│   ├── architecture.png
│   └── step-01.png
└── files/
    ├── solution.pptx
    └── terraform.zip
```

- 中文页面：`/solutions/nacos-cluster/`
- 英文页面：`/en/solutions/nacos-cluster/`
- 两种语言在页面右上角自动互链，相关推荐也保持当前语言。

在 README 中直接使用相对路径：

```md
![架构图](./images/architecture.png)

[方案演示](./files/solution.pptx)

[下载示例](./files/terraform.zip)
```

- 独立成段的 PPTX 链接会自动转换为可翻页、全屏、下载的在线预览组件；仅列在 `files/` 的 PPTX 作为普通附件下载。
- `files/` 下的公开文件会自动列在资源页「项目附件」中。所有提交的文件都会公开，提交前请检查。
- 图片和附件路径相对于当前 Markdown 文件，文件名大小写需与 Git 记录一致；带空格的路径可写成 `[方案](<./files/项目 介绍.pptx>)`。
- 站内互链可写相对 `.md` 路径，例如 `[另一个项目](../other-project/README.zh.md)`，构建时会转换为当前语言对应路由。

### front matter 字段

中英文文件都必须包含：

| 字段       | 必填 | 说明                                                                                                                           |
| ---------- | ---- | ------------------------------------------------------------------------------------------------------------------------------ |
| `title`    | 是   | 文章标题                                                                                                                       |
| `date`     | 是   | 发布日期，格式 `YYYY-MM-DD`，中英文需一致，列表按日期倒序                                                                      |
| `tags`     | 是   | 标签数组，如 `[AI, 大模型]`，也可写成多行 `-` 列表                                                                             |
| `excerpt`  | 是   | 摘要，展示在卡片与文章头部，同时作为页面描述                                                                                   |
| `link`     | 否   | 官方资源链接                                                                                                                   |
| `linkText` | 否   | 官方链接按钮文案，中文默认「查看官方资源」，英文默认「View official resource」                                                 |
| `related`  | 否   | 关联资源 slug 数组，如 `[nacos-cluster, example-cloud-cost-estimator]`；仅在明确声明时才在页面底部展示「相关资源」，默认不展示 |

示例：

```markdown
---
title: 弹性云服务器快速入门 Demo
date: 2026-12-20
tags: [ECS, 入门, 实操]
excerpt: 从创建实例到部署 Web 应用的完整演示，十分钟上手弹性云服务器 ECS。
link: https://github.com/huaweicloud-samples
linkText: 查看示例仓库
---
```

### 内容校验

`npm run dev`、`npm run build` 前会自动运行 `scripts/validate-content.mjs`，检查：

- 中英文版本是否成对
- 必填 front matter 字段与日期格式
- 中英文 `date` 是否一致
- 项目目录名 / `slug` 是否冲突
- 正文引用的本地图片、附件是否存在
- 忽略 `~$` 开头的 Office 临时文件及隐藏文件

## Markdown 写作约定

- 使用 `##`、`###` 作为章节标题，页面右侧自动生成目录。
- 代码块自动高亮并提供复制按钮。
- 表格自动支持横向滚动，适配移动端。
- 图片点击可放大预览，支持下载。
- 外部链接自动在新窗口打开。
- 阅读时长由正文长度自动估算。
- 中文页面使用根路径，英文页面使用 `/en/` 前缀，同时在 `en/` 目录下支持资源互链。

## 页面功能

- **双语站点**：中文根路径 `/`、英文 `/en/`，VitePress 语言切换保持资源页对应关系。
- **语言自动跳转**：首次访问根首页时按浏览器语言决定——浏览器首选语言为中文则留在中文，英文及任何不受支持的语言都跳转到英文首页；用户手动切换语言后会记住选择（`localStorage`），之后不再自动覆盖。
- **首页**：Hero、资源统计、分类筛选（支持 `?category=`）、关键词即时搜索、资源卡片、共建说明、反馈入口。
- **资源页**：面包屑、分类标签、标题、摘要、日期、阅读时长、tags、官方链接、右侧目录、阅读进度、附件列表、相关推荐、反馈入口。
- **资源搜索**：仅在首页「精选资源」区域右上角提供即时关键词筛选，不再在顶部导航放置搜索框。
- **深色 / 浅色主题**：跟随系统，可手动切换并记住选择。
- **SEO**：构建时生成 `sitemap.xml`，并为每篇资源输出中英文 `hreflang` 互链。
- **响应式与无障碍**：适配桌面与移动端，包含跳转链接、状态提示、键盘焦点样式、`prefers-reduced-motion` 支持。

## 部署到 GitHub Pages

仓库包含两个工作流：

- `.github/workflows/ci.yml`：在 PR 及推送到 `main` 时执行 `npm ci`、`npm test`、`npm run build`，作为合并前的门禁（建议在分支保护中将 **Build & Test** 设为必过检查）。
- `.github/workflows/deploy.yml`：仅在合并到 `main`（push）或手动触发时构建并上传 `docs/.vitepress/dist` 部署到 Pages。

首次部署前，打开仓库 **Settings → Pages**，在 **Build and deployment** 中将 **Source** 选择为 **GitHub Actions**。

两个工作流默认都使用 `/partner-resource-hub/` 作为 base；可在仓库 **Settings → Secrets and variables → Actions → Variables** 中添加 `BASE_PATH` 变量覆盖（例如 `/`）。

`docs/public/.nojekyll` 会随构建复制进产物，避免 GitHub Pages 的 Jekyll 处理忽略以下划线开头的资源文件。

## 依赖与许可

- 文档框架：`vitepress@1.6.4`
- PPTX 预览：`@aiden0z/pptx-renderer@1.4.0`（通过 npm 依赖安装，页面按需动态加载浏览器构建）
