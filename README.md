# partner-resource-hub

海外伙伴资源中心，汇聚各类解决方案、Demo、迁移指导、工具等。

本站是一个 **Markdown 驱动的博客式静态站点**：每篇资源提供中英文两个 `.md` 文件，页面按浏览器语言优先级自动选择展示语言（匹配不到时使用英文），并支持手动切换。页面实时读取 Markdown 并渲染为文章，支持目录、代码复制、相关文章推荐、分类筛选与搜索。纯静态部署在 GitHub Pages，无需数据库与后端。

## 目录结构

```text
.
├── index.html                     # 首页：Hero + 文章列表 + 分类筛选 + 搜索
├── post.html                      # 文章详情页：post.html?slug=<文件名>
├── content/
│   ├── manifest.json              # 自动生成的资源索引（勿手动修改）
│   ├── solutions/                 # 解决方案（category: solution）
│   ├── demos/                     # Demo（category: demo）
│   ├── migration/                 # 迁移指导（category: migration）
│   └── tools/                     # 工具（category: tool）
│       └── <slug>.zh.md / <slug>.en.md   # 每篇资源提供中英文两个版本
├── assets/
│   ├── css/style.css              # 全站样式（含深色模式、文章排版、响应式）
│   ├── js/
│   │   ├── shared.js              # 公共逻辑：多语言、主题、导航、卡片模板、工具函数
│   │   ├── home.js                # 首页：加载索引、筛选、搜索
│   │   └── post.js                # 文章页：解析 Markdown、目录、代码复制、相关文章
│   └── vendor/
│       ├── marked.min.js          # Markdown 解析器（marked v15，MIT）
│       └── marked.LICENSE.md
├── scripts/
│   ├── build-manifest.mjs         # 扫描 Markdown 生成 content/manifest.json
│   └── serve.mjs                  # 本地预览服务器（自动监听 md 变更重建索引）
├── .github/workflows/pages.yml    # GitHub Actions 自动构建并部署 Pages
├── package.json
├── .nojekyll
└── README.md
```

## 本地预览

需要 Node.js 20+，无需安装任何依赖：

```bash
npm run dev
```

打开 <http://localhost:8000> 即可。开发服务器会：

- 启动时自动生成 `content/manifest.json`
- 监听 `content/` 目录，新增或修改 Markdown 后自动重建索引，刷新浏览器即可看到更新

换端口：`npm run dev -- 8080`。

> 注意：页面通过 `fetch` 读取 Markdown，不能直接双击 `index.html` 以 `file://` 方式打开（会提示加载失败），请使用本地服务器。

## 新增一个双语项目（推荐）

将 [Nacos 示例目录](content/solutions/nacos-cluster/) 复制到所需分类下，使用全站唯一的文件夹名。无需封面，图片和附件目录都可省略。

```text
content/solutions/nacos-cluster/
├── README.zh.md
├── README.en.md
├── images/
│   ├── architecture.png
│   └── step-01.png
└── files/
    ├── solution.pptx
    └── terraform.zip
```

两份 README 共用一个网址 `post.html?slug=nacos-cluster`。沿用下面的文档头格式，两篇各填 `title`、`date`、`excerpt`、`tags`，日期需一致。上传前请备齐两个语言版本，构建不调用翻译服务。

```md
![架构图](./images/architecture.png)

[方案演示](./files/solution.pptx)

[下载示例](./files/terraform.zip)
```

- 图片和附件路径相对于当前 README，文件名大小写要与 Git 记录一致。带空格的路径可以写为 `[方案](<./files/项目 介绍.pptx>)`。
- 将 PPTX 链接单独写成一段，正文会自动加载并展示第一页，支持翻页、全屏和下载。仅放在 `files/` 的 PPTX 只提供下载。复杂字体和动画请下载原件查看。
- 网站自动列出 `files/` 下的公开附件。两种语言共用一份，所有提交的文件都会公开，请在提交前检查。
- 站内互链可以用 `[另一个项目](../other-project/README.zh.md)`。网站按当前界面语言打开目标。
- `npm test` 可检查新旧目录兼容性和附件校验逻辑。`npm run build` 生成索引，检查语言、日期、项目名和 Markdown 引用的本地图片及附件。运行 `npm run dev` 后访问 `http://localhost:8000/post.html?slug=nacos-cluster&lang=zh`，切换语言核对两篇文档。提交项目目录和更新后的索引。

## 旧版单文件资源（继续支持）

每篇资源必须同时提供中英文两个版本，文件名格式为 `<slug>.zh.md` 与 `<slug>.en.md`，**`<slug>` 即文章标识**，例如：

```text
content/demos/my-new-demo.zh.md
content/demos/my-new-demo.en.md
```

两者对应同一个页面 `post.html?slug=my-new-demo`，页面会根据当前语言展示对应内容。各分类下的 `slug` 需全局唯一，中英文版本的 `date` 需保持一致；只提供一个语言版本时 `npm run build` 会报错。

1. 在 `content/` 下对应分类目录创建 `.zh.md` 与 `.en.md` 两个文件。
2. 在两个文件顶部写入各自的 front matter：

```markdown
---
title: 弹性云服务器快速入门 Demo
date: 2026-12-20
tags: [ECS, 入门, 实操]
excerpt: 从创建实例到部署 Web 应用的完整演示，十分钟上手弹性云服务器 ECS。
link: https://github.com/huaweicloud-samples
linkText: 查看示例仓库
---

## Demo 简介

正文使用标准 Markdown（支持 GFM 表格、任务列表、代码块等）。
```

英文版 `content/demos/my-new-demo.en.md` 示例：

```markdown
---
title: Elastic Cloud Server Quick Start Demo
date: 2026-12-20
tags: [ECS, Quick Start, Hands-on]
excerpt: A complete walkthrough from creating an instance to deploying a web app.
link: https://github.com/huaweicloud-samples
linkText: View sample repository
---

## Demo Overview

Use standard Markdown for the body.
```

### front matter 字段说明

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `date` | 是 | 发布日期，格式 `YYYY-MM-DD`，列表按日期倒序排列 |
| `tags` | 是 | 标签数组，如 `[AI, 大模型]`，也可写成多行 `-` 列表 |
| `excerpt` | 是 | 摘要，展示在列表卡片与文章头部 |
| `link` | 否 | 官方资源链接，展示在文章侧边栏 |
| `linkText` | 否 | 官方链接按钮文案，中文默认「查看官方资源」，英文默认「View official resource」 |

3. 运行 `npm run build` 更新 `content/manifest.json`（或运行 `npm run dev` 自动更新）。
4. 本地预览无误后提交 PR。

### Markdown 写作约定

- 使用 `##`、`###` 作为章节标题，文章页会自动生成右侧目录。
- 站内文章互链可直接写相对路径：`[数据库迁移指南](../migration/example-database-migration-guide.zh.md)`（英文版写 `.en.md`），文章页会自动转换为 `post.html?slug=...` 并保持当前界面语言；写成 `.md` 也能识别。
- 外部链接会自动在新窗口打开。
- 代码块会自动出现「复制」按钮。
- 表格会自动包裹横向滚动容器，适配移动端。
- 阅读时长由脚本按正文长度自动估算。

原有四篇示例的文件名以 `example-` 开头，标题带有「示例：」/「Example:」标记，外部链接指向华为云官方页面与示例仓库，可按实际情况替换或删除。

## 页面功能

- **中英文双语**：按浏览器 `navigator.languages` 优先级匹配中文或英文，匹配不到时回退英文；可在页头手动切换语言（记住选择），也支持 `?lang=zh` / `?lang=en` 指定语言；每篇资源提供 `.zh.md` 与 `.en.md` 两个版本
- **博客式文章页**：Markdown 渲染、阅读进度条、右侧目录高亮、代码复制、更新时间、反馈此资源、相关文章推荐
- **反馈渠道**：首页与详情页均提供「反馈与建议」入口，跳转 GitHub Issue 提交并自动预填页面地址与资源标题
- **首页**：按日期倒序展示资源卡片（日期、阅读时长、标签、摘要），支持分类筛选与关键词搜索
- **分类直达**：`index.html?category=demo` 可直接打开某个分类
- **搜索快捷键**：按 `/` 聚焦搜索框
- **深色 / 浅色主题**：跟随系统，可手动切换并记住选择
- **响应式**：适配桌面与移动端
- **无障碍**：跳转链接、`aria` 状态、键盘焦点样式、尊重 `prefers-reduced-motion`

## 部署到 GitHub Pages

### 方式一：GitHub Actions（推荐，自动构建索引）

仓库已包含 `.github/workflows/pages.yml`。推送到 `main` 分支后：

1. 打开仓库 **Settings → Pages**。
2. 在 **Build and deployment** 中将 **Source** 选择为 **GitHub Actions**。
3. 之后每次推送到 `main`，Actions 会自动执行 `node scripts/build-manifest.mjs` 并部署站点。

### 方式二：分支部署（无需 Actions）

1. 本地运行 `npm run build`，将最新的 `content/manifest.json` 一并提交。
2. **Settings → Pages → Deploy from a branch**，选择 `main` 分支的 `/ (root)` 目录并保存。

> `.nojekyll` 会跳过 Jekyll 处理，保证 `content/` 下的 Markdown 与 YAML front matter 按原样提供。

## License

详见 [LICENSE](LICENSE)。PPTX 预览使用本地浏览器版 @aiden0z/pptx-renderer 1.4.0，见 [Apache-2.0 许可](assets/vendor/pptx/LICENSE) 和 [第三方声明](assets/vendor/pptx/THIRD_PARTY_NOTICES.md)。第三方组件 `marked` 使用 MIT 协议，见 `assets/vendor/marked.LICENSE.md`。
