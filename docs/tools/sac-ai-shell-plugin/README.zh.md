---
title: "SAC AI Shell 解决方案实践：部署与使用指南"
date: 2026-12-31
tags: [SAC, AI Shell, Huawei Cloud, Terraform, RFS]
excerpt: "使用 SAC AI Shell 工作台注册 Terraform 方案，核对资源配额与报价，通过华为云 RFS 部署应用并管理实例。"
---

## 1. 项目简介

SAC AI Shell Solution Practice 将固定 Terraform 方案封装为**可注册、可配置、可询价、可部署、可运维**的 Web 产品：

```text
选择方案 → 方案规划 → 资源选购 → 部署交付 → 应用使用 → 运维管理
```

| 模块 | 端口 | 职责 |
| --- | --- | --- |
| 用户工作台 | `127.0.0.1:5000` | 方案发现、配置规划、配额预检、真实报价、部署确认、应用访问、实例运维 |
| 运营后台 | `127.0.0.1:6001` | 方案注册、模板解析、发布、下架、回退、开发模式签发 |
| AI Shell 执行层 | — | 会话、凭据、权限、Agent 预设、工具调用、RFS 执行 |
| 华为云 RFS | — | Terraform 资源栈、执行计划、部署状态、事件、卸载 |

两个端口只监听 `127.0.0.1`，需通过 SSH 隧道或同机浏览器访问（见 §4）。

---

## 2. 环境要求

| 项 | 要求 | 说明 |
| --- | --- | --- |
| 操作系统 | Windows 10/11 或受支持的 Linux x64 | 本文以 Linux 服务器为准 |
| Node.js | **≥ 20** | 构建与启动器均依赖；`npm ci` 需随带的 npm |
| AI Shell 运行时 | 官方桌面运行时 | Linux 默认查找 `~/.aishell-app/linux-unpacked`，Windows 默认 `%LOCALAPPDATA%\Programs\AI Shell` |
| 华为云账号 | 具有目标区域权限的 AK/SK | 需可访问 RFS、ECS、VPC、CES、IMS、EIP等 |
| 网络 | 可访问华为云 API 与公开价格接口 | |

### 2.1 Node.js 20 安装与验证

```bash
# Ubuntu/Debian（NodeSource 方式）
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# 或使用 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
source ~/.bashrc
nvm install 20

# 验证（主版本须 ≥ 20）
node -v     # 形如 v20.x.x
npm -v
```

Windows：从 [nodejs.org](https://nodejs.org/) 下载 20.x LTS 安装包，勾选"Add to PATH"后 `node -v` 验证。

### 2.2 AI Shell 运行时

```bash
# 官方 install.sh 安装到 ~/.aishell-app
# 验证关键文件存在：
ls ~/.aishell-app/linux-unpacked/resources/app.asar
```

安装在其他位置时，用 `SAC_AI_SHELL_INSTALL` 指向 `linux-unpacked` 目录（见 §2.3 环境变量）。

### 2.3 运行配置（环境变量）

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `SAC_ADMIN_PASSWORD` | `1234` | 运营后台管理员密码（共享环境必须覆盖） |
| `SAC_ADMIN_PORT` | `6001` | 运营后台端口 |
| `SAC_CATALOG_DIR` | `.sac-web/catalog` | 已发布方案目录 |
| `SAC_WORKBENCH_WEB_URL` | `http://127.0.0.1:5000` | 后台生成的用户端入口 |
| `SAC_AI_SHELL_INSTALL` | 平台默认路径 | AI Shell 安装目录（指向 `linux-unpacked`） |
| `DSH_HOME` | `~/.aishell` | AI Shell 数据根目录（本项目实际使用 `.sac-web`） |

---

## 3. 从零部署

### 3.1 获取代码

[下载 SAC AI Shell 插件（ZIP）](./files/sac-ai-shell-plugin.zip)。以下命令假设已将压缩包上传到服务器的 `/root/` 目录。两种获取方式任选其一。

```bash
# 方式一：解压项目附件
unzip /root/sac-ai-shell-plugin.zip -d /root/

# 方式二：从 GitHub 仓库克隆
git clone https://github.com/huaweicloud-samples/sac-ai-shell-plugin.git /root/sac-ai-shell-plugin
```

### 3.2 安装依赖并构建

```bash
cd /root/sac-ai-shell-plugin/dsh-plugin
npm ci            # 按 package-lock 精确安装依赖（生成 node_modules/）
npm run build     # 构建 client.js（产物，勿手改）
```

> 压缩包若已含构建好的 `client.js`，此步可跳过；从 GitHub 克隆或修改过 `client-entry.js` 后必须执行。

压缩包已排除 `.sac-web/`（运行状态）、`node_modules/`、历史备份，解压后是纯代码。

### 3.3 安装 AI Shell 运行时（仅首次）

```bash
# 官方安装脚本，安装到 ~/.aishell-app/linux-unpacked
curl -fsSL https://aishell.obs.cn-north-4.myhuaweicloud.com/pkg/install.sh | bash
# 验证
ls ~/.aishell-app/linux-unpacked/resources/app.asar
```

若安装在其他位置，启动时用环境变量 `SAC_AI_SHELL_INSTALL` 指向 `linux-unpacked` 目录。

### 3.4 目录结构

```text
/root/sac-ai-shell-plugin/
├── dsh-plugin/               # 插件源码（核心）
│   ├── index.js              # 宿主端：路由、引擎、凭据、健康检查、ECS 日志
│   ├── client-entry.js       # 用户端 UI 源码（工作台界面）
│   ├── my-solutions.js       # 方案实例列表/详情组件
│   ├── admin.html / admin.js # 运营后台
│   ├── start-web.js          # 启动器：清凭据、装配 profile、拉起宿主与后台
│   ├── build-client.js       # 前端构建脚本（产出 client.js）
│   └── client.js             # 构建产物（勿手改）
├── start-sac-web.sh          # Linux 守护启动脚本（循环重启 start-web.js）
├── start-sac-web.bat         # Windows 对应脚本
├── .sac-web/                 # 运行状态（首次启动自动生成，含凭据/实例数据）
│   ├── profiles/web/         # DSH profile（package.json + cordis.patch.yml）
│   ├── credentials/          # 加密的华为云 AK/SK 存储
│   ├── state.json            # 实例/会话状态
│   └── ecs-template-logs/    # ECS 部署日志快照
└── README.md / docs/         # 项目文档
```

> 临时体验也可不做 3.5/3.6，直接前台运行 `./start-sac-web.sh`，但服务器重启后需手动再启动一次。

### 3.5 注册 systemd 服务

创建 `/etc/systemd/system/sac-web.service`：

```ini
[Unit]
Description=SAC AI Shell Web (workbench + admin)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=/root/sac-ai-shell-plugin
Environment=SAC_ADMIN_PASSWORD=REPLACE_WITH_YOUR_OWN_PASSWORD
ExecStart=/bin/bash /root/sac-ai-shell-plugin/start-sac-web.sh
Restart=always
RestartSec=5
KillMode=control-group

[Install]
WantedBy=multi-user.target
```

> `SAC_ADMIN_PASSWORD` 用于登录运营后台（6001）。启动服务前，请将 `REPLACE_WITH_YOUR_OWN_PASSWORD` 替换为独立的强密码。

### 3.6 启动与验证

```bash
systemctl daemon-reload
systemctl enable --now sac-web

# 验证
systemctl is-active sac-web                 # active
ss -lntp | grep -E ':5000|:6001'            # 两个端口 LISTEN
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:6001/   # 200

# 查看工作台入口（token 每次重启都会变化）
journalctl -u sac-web --no-pager | grep 'aishell web'
# 输出形如：aishell web: http://127.0.0.1:5000/?token=xxxx
```

### 3.7 启动器每次启动时自动做的事（重要）

`start-web.js` 在拉起服务前会**每次**执行：

1. **清空已保存的华为云 AK/SK**（安全要求：重启/宕机后必须重新录入凭据）；
2. 清除持久化的登录提示状态（IAM 表单回到"未配置凭据"初始态）；
3. 清理残留的 `package.json.lock` 写锁（防止历史强杀进程导致配置写入永久死锁）；
4. 装配 profile 依赖（`@local/ai-deploy-workbench` 符号链接）并生成 `workbench.patch.yml` 覆盖层。

因此：**每次重启服务后，第一件事都是重新录入 AK/SK**（见 §5.1）。

---

## 4. 访问方式

两个服务只监听本机回环地址，远程访问需建 SSH 隧道：

```bash
# 在本地机器执行：本地 5000/6001 → 服务器对应端口(x.x.x.x替换为自己的ip)
ssh -L 5000:127.0.0.1:5000 -L 6001:127.0.0.1:6001 root@x.x.x.x
```

| 入口 | 地址 | 认证 |
| --- | --- | --- |
| 用户工作台 | `http://127.0.0.1:5000/?token=<本次启动令牌>` | URL 令牌（每次重启变化，从 journal 获取） |
| 运营后台 | `http://127.0.0.1:6001/` | 用户名 `admin`，密码为 `SAC_ADMIN_PASSWORD` 的配置值 |
| 开发模式 | 运营后台 →「进入开发模式」生成短时令牌 URL | 令牌 8 小时有效 |

**运营后台登录页**（`http://127.0.0.1:6001/`）：

![运营后台登录页](./images/admin-login.png)

**用户工作台首页**（带 token 访问 `http://127.0.0.1:5000/`）：

![用户工作台首页](./images/workbench-home.png)

---


## 5. 运营后台操作

登录 `http://127.0.0.1:6001/`（使用 `admin` 和已配置的密码）：

![运营后台主界面](./images/admin-main.png)

1. **注册方案**：上传/填写方案模板（Terraform HCL 或 JSON），系统解析 variable/resource/outputs 生成配置表单；
2. **发布**：校验资产后直接发布为不可变版本；支持下架、回退；
3. **方案部署入口**：获取用户侧受控入口 URL；
4. **进入开发模式**：生成 8 小时有效的开发模式 URL，开放工作区、Agent 预设、权限、模型、插件等高级设置。

---

## 6. 用户工作台使用流程

### 6.1 录入华为云凭据（每次重启后必做）

1. 打开工作台，点击输入框上方的「未配置凭据」；
2. 在「华为云 IAM 认证」表单选择 **选项二：配置 AK/SK**；
3. 建议使用 API Explorer 获取的**临时凭据**；填入 ACCESS KEY / SECRET KEY（可选 SECURITY TOKEN）；
4. 提交后系统会做 IAM 只读核验，通过后顶部显示已配置的账户名；再次点击该标签可查看账户并执行确认/退出。

![华为云 IAM 认证表单（未配置状态）](./images/iam-credentials-form.png)

> 凭据仅加密保存在服务器 `.sac-web/credentials/`，且服务重启即清空。

### 6.2 接入模型（华为云 MaaS）

工作台对话需要大模型，默认接入**华为云 MaaS**；模型设置在开发模式入口中配置（运营后台 →「进入开发模式」生成 URL 后打开）：

1. 左下角「设置」→「模型」，点击自定义模型API；
2. 在华为云MaaS平台控制台获取 API Key，填入「API 密钥」；
3. 展开「自定义设置」，确认 API 地址为 `https://api.modelarts-maas.com/openai/v1`，填入模型 ID（如 `deepseek-v4.1-flash-1017`，也可点「获取可用模型」拉取）；
4. 点「保存」，回到对话页点击输入框右下角「请选择模型」，选择对应模型即可开始对话。

![设置-模型](./images/model-settings.png)

![编辑 maas 提供商](./images/maas-provider-edit.png)

### 6.3 方案部署全流程

1. **方案库**（左侧导航）：浏览运营端已发布的方案，选择一个方案进入；

![方案库](./images/solution-catalog.png)

2. **方案规划**：查看方案说明、架构图与 Terraform 资源依赖，确认无误后点右下角「下一步：资源选购」；

![方案规划](./images/flow-2-plan.png)

3. **资源选购**：按需填写带宽、计费模式、ECS 规格、登录密码、系统盘大小等参数；点「资源配额」做只读预检、点「获取真实报价」查看费用，通过后点「下一步：部署交付」；

![资源选购](./images/flow-3-select.png)

4. **部署交付**：确认配置后发起 RFS 部署，页面实时展示 5 个阶段进度（读取固定模板 → 创建资源栈 → 生成执行计划 → 执行资源部署 → 登记交付结果）；点开「部署事件与执行记录」可展开查看 RFS 资源栈状态明细。任务在后台执行，关闭页面不影响进度；完成后点「访问应用」；

![部署交付](./images/flow-4-delivery.png)

5. **应用使用**：页面列出 Terraform outputs 中的全部访问入口（如应用 Web 地址、部署日志地址），点「打开」直接访问或「复制」链接；点开「ECS 应用部署日志」可展开查看 ECS 上的安装执行日志；

![应用使用](./images/flow-5-app.png)

6. **运维管理**：查看实例运行状态、应用端口连通性与 CES 监控；可执行「AI 健康检查」「运行日志」「方案卸载」等运维操作（资源扩容暂未支持），完成后点「进入统一实例管理」查看实例详情。

![运维管理](./images/flow-6-ops.png)

### 6.4 方案实例与运维

左侧导航「方案实例」列出全部实例，点击行进入详情：

![方案实例列表](./images/instance-list.png)

| 页签 | 内容 |
| --- | --- |
| 概览 | 实例 ID、方案版本、区域、Stack ID、交付摘要、状态 |
| 关联云资源 | 资源 ID · 类型 · 状态（等宽字体显示） |
| 部署记录 | 任务 ID、订单 ID、提交/完成时间、最终状态 |
| 运维记录 | 操作类型、授权引用、时间、结果 |

详情页四个页签：

| 概览 | 关联云资源 |
| --- | --- |
| ![实例详情-概览](./images/instance-detail-overview.png) | ![实例详情-关联云资源](./images/instance-detail-resources.png) |

| 部署记录 | 运维记录 |
| --- | --- |
| ![实例详情-部署记录](./images/instance-detail-deployments.png) | ![实例详情-运维记录](./images/instance-detail-operations.png) |

详情页底部操作条：

- **AI 运维**：唤起 AI 运维会话（实例须为运行中/已停止）；
- **查看交付会话**：回到该实例的交付对话；
- **再次部署 / 卸载**：按实例状态启用；卸载完成后实例回到未部署外观。

---


## 7. 日常运维

### 7.1 服务管理

```bash
systemctl restart sac-web     # 重启（会清空 AK/SK，需重新录入）
systemctl status sac-web
journalctl -u sac-web -f       # 实时日志
```

### 7.2 日志排查

```bash
journalctl -u sac-web --since '10 minutes ago' --no-pager
# 关键行：
#   方案运营后台已启动 http://127.0.0.1:6001
#   aishell web: http://127.0.0.1:5000/?token=...   ← 工作台入口
#   [aiwb] registered N workbench skills
# 已知的无害告警：dsh: patch: entry "account-controller" not found
```

### 7.3 数据与备份

- 实例/会话状态：`.sac-web/state.json`
- ECS 日志快照：`.sac-web/ecs-template-logs/`
- profile 配置：`.sac-web/profiles/web/cordis.patch.yml`
- 备份代码前请排除 `.sac-web/`（含加密凭据）与 `node_modules/`。

---

## 8. 常见问题（FAQ）

| 现象 | 原因 / 处理 |
| --- | --- |
| 重启后工作台要求重新录入 AK/SK | **设计如此**（安全要求），每次启动清空凭据 |
| 工作台 URL 打不开 | token 已随重启变化，从 `journalctl -u sac-web` 取最新 `?token=` |
| IAM 认证录入后仍显示"未配置凭据" | 检查 `.sac-web/profiles/web/package.json.lock` 是否为 0 字节残留锁（新版本启动器已自动清理）；确认保存时 IAM 校验通过 |
| 健康状态不更新 | 健康检查只在「立即检查」时更新，被动浏览不会刷新 |
| 修改了 UI 不生效 | 未重新构建 `client.js`，或浏览器未硬刷新 |
| 运维阶段不可用 | 实例状态未知/凭据失效时阶段被禁用，先重新录入凭据并刷新云状态 |

---

## 9. 安全说明

1. AK/SK 仅加密存储于服务器本地，**服务重启即清空**，需要时重新录入；
2. 工作台入口令牌每次重启轮换，运营后台密码通过 systemd 环境变量管理；
3. 两个服务只绑定 `127.0.0.1`，公网不可直达，远程使用必须走 SSH 隧道；
4. 导出/备份代码时务必排除 `.sac-web/` 目录（含加密凭据与实例数据）。
