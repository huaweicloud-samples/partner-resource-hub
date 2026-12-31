---
title: "华为云解决方案工具包：开发与交付 RFS 模板"
date: 2026-12-31
tags: [Huawei Cloud, RFS, Terraform, Python, Git]
excerpt: "用 Python CLI、项目模板和阶段检查，在独立 Git worktree 中开发、验证并打包华为云 RFS 解决方案。"
link: https://github.com/Silence352/huawei-cloud-solution-kit
linkText: "查看 GitHub 仓库"
---

## 适用场景

适合需要维护多套华为云资源编排服务（RFS）模板的解决方案开发者和伙伴工程团队。可以使用统一的模板创建方案，记录架构与验证证据，并将通过检查的 Terraform、可选的 `userdata` 和交付文档打包。

## 工具组成与开发流程

共享 CLI、模板和开发规则放在 `tools/`、`templates/`、`skills/` 与 `agents/`。每个方案使用独立 Git worktree，方案文件和阶段记录位于该工作区的 `projects/<name>/`。CLI 提供项目初始化、阶段检查、本地验证和打包命令。KooCLI、实时价格查询和 SSH 运行验证是可选能力。

![开发流程图，从项目初始化、架构设计和实现，到本地验证及最终交付](./images/workflow.png)

## 准备环境

安装 Python 3.10 或更高版本、Git 和 Terraform。安装 Python 依赖时需要访问包源。以下本地步骤无需华为云账号，也无需初始化华为云 Terraform Provider。

[下载工具包源码快照（ZIP）](./files/huawei-cloud-solution-kit-source-3c47886.zip)

源码快照对应 `main` 上的提交 [3c47886](https://github.com/Silence352/huawei-cloud-solution-kit/tree/3c478860be0ca985b60059167a4f480905ca1e0b)，适合离线查阅或解压后运行本地检查。项目初始化需要 Git 历史，建议从 GitHub 克隆仓库。

## 操作步骤

1. 克隆仓库，并在仓库根目录创建虚拟环境。

   ```sh
   git clone https://github.com/Silence352/huawei-cloud-solution-kit.git
   cd huawei-cloud-solution-kit
   python -m venv .venv
   ```

2. 在 Windows PowerShell 中运行 `.venv\Scripts\Activate.ps1`，或在 macOS/Linux 中运行 `source .venv/bin/activate`。安装依赖并检查工具路径。

   ```sh
   python -m pip install -r requirements.txt
   python -m tools doctor
   ```

3. 从干净的基础分支创建本地示例项目。下面的 `eu-west-0` 用作项目元数据示例，请按部署目标替换。

   ```sh
   python -m tools new-project kit-demo --owner partner-team --region eu-west-0 --base main
   ```

4. 进入命令输出中 `worktree:` 指定的目录，使用同一个 Python 虚拟环境执行检查。

   ```sh
   python -m tools preflight kit-demo
   python -m tools test-project kit-demo
   ```

## 验证结果

- `doctor` 输出仓库、Python 和 Terraform 的路径。若 Terraform 显示 `not found`，安装 Terraform 并检查 `PATH` 后重试。
- `new-project` 输出 `branch: projects/kit-demo` 和独立工作区路径。该工作区内应能找到 `projects/kit-demo/project.yaml` 和 `projects/kit-demo/kit-demo.tf`。
- `preflight` 应返回 `result: PASS`。`test-project` 应以退出码 `0` 结束。若检查失败，按输出提示修复后重试。

## 后续开发与云端验证

在项目工作区内完成架构确认、模板实现、审查和本地验证。项目通过交付检查后，可用 `python -m tools package-project kit-demo --zip` 生成 RFS 交付附件。

RFS 云端验证需使用具备相应权限的账号。创建资源栈前确认区域、权限、资源费用以及清理责任。验证结束后，通过 RFS 清理测试栈并核对相关资源状态。完整流程见[工具包使用说明（中文）](https://github.com/Silence352/huawei-cloud-solution-kit/blob/3c478860be0ca985b60059167a4f480905ca1e0b/docs/getting-started.md)。
