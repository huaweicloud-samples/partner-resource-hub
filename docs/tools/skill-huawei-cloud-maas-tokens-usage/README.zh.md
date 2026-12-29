---
title: "Skill: MaaS 模型服务 Token 消耗统计"
date: 2026-12-28
tags: [AI, MaaS]
excerpt: "实时查询华为云 MaaS 平台的大模型 Token 用量与请求统计。"
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/ai/maas/huawei-cloud-maas-tokens-usage
linkText: 查看 Skill 源码
---

## 简介

**MaaS 模型服务 Token 消耗统计**是一个只读型华为云 Agent Skill，用于查询华为云 MaaS（模型即服务）平台的模型用量统计数据。数据来源于 MaaS `ShowStatistics` 接口，与控制台展示一致。

- 总消耗 Token 数，Prompt 与 Completion Token 分布
- 总请求次数与总错误数，并推导错误率
- 按预置服务 / 我的服务 / 自定义端点及时间范围查询
- 只读查询，不修改任何资源

## 安装

需要 Node.js ≥ 18 以运行 `npx skills`。使用 npx 安装本 Skill：

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-maas-tokens-usage
```

安装后通过环境变量 `HW_ACCESS_KEY` / `HW_SECRET_KEY`（临时凭据另加 `HW_SECURITY_TOKEN`）配置凭据，凭据仅保留在 Python 进程内存中。请勿在对话中直接粘贴 AK/SK。

## 示例提示词

```text
查一下最近 7 天 MaaS 预置服务消耗了多少 Token，按 API Key 分一下。
```

```text
统计我账号下 'qwen-prod' 这个 API Key 上个月的调用次数和错误率。
```

## 依赖

| 依赖 | 版本 |
| --- | --- |
| Python | ≥ 3.8 |
| huaweicloudsdkcore | 最新版 |
| requests | 最新版 |

## 权限说明

- ModelArts 监控读权限（查询 MaaS ShowStatistics 统计）
- IAM 项目只读权限（解析 project_id）
