---
title: "Skill: DWS 集群 CPU 智能诊断"
date: 2026-12-28
tags: [大数据, 数仓运维]
excerpt: "诊断 DWS 集群 CPU 使用率过高的根因并输出报告。"
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/bigdata/dws/huawei-cloud-dws-cpu-diag
linkText: 查看 Skill 源码
---

## 简介

**DWS 集群 CPU 智能诊断**结合 KooCLI（hcloud ≥ 3.2.0）与 DWS Autopilot MCP Server，自动采集 CPU 指标并分析客户侧 / 系统侧根因，输出标准化诊断报告，适用于 CPU 使用率过高、CPU 告警等场景。

- 采集集群 CPU 指标与主机信息
- 关联长事务、并发与 Top 进程/命令级 CPU 消耗
- 分析客户侧与系统侧根因并给出处置建议

## 安装

需要 Node.js ≥ 18 以运行 `npx skills`。使用 npx 安装本 Skill：

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-dws-cpu-diag
```

本 Skill 通过 hcloud（KooCLI）访问华为云，请先完成 CLI 凭据配置（`hcloud configure`），并确保 `hcloud configure list` 能查到有效配置。请勿在对话中直接粘贴 AK/SK。

## 示例提示词

```text
dws-prod-01 这个集群 CPU 一直 90% 以上，帮我诊断根因。
```

```text
分析下 'data-warehouse' 集群昨天 CPU 告警时是哪些 SQL 在跑。
```

## 依赖

| 依赖 | 版本 |
| --- | --- |
| hcloud (KooCLI) | ≥ 3.2.0 |
| DWS Autopilot MCP Server | — |

## 权限说明

- DWS 集群只读权限（查询集群列表与详情）
- DWS 监控只读权限（查询指标数据与主机概览）
