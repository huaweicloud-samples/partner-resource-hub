---
title: "Skill: ECS 性能指标监控与负载查询"
date: 2026-12-28
tags: [智能运维（AIOps）, 监控与异常检测, FinOps, 规格合理化与降配]
excerpt: "查询 ECS 的 CPU、内存、磁盘 IO 与网络等性能指标。"
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/monitoring/ces/huawei-cloud-ces-ecs-monitoring
linkText: 查看 Skill 源码
---

## 简介

**ECS 性能指标监控与负载查询**基于 CES 采集 ECS 实例的精细化性能指标，支持实时与历史 CPU 使用率、内存占用、磁盘读写 IOPS、网络进出吞吐量等查询，多维度评估负载瓶颈并生成健康评分。

- CPU/内存/磁盘 IO/网络等指标查询
- 实时与历史数据
- 负载瓶颈分析与健康评估

## 安装

需要 Node.js ≥ 18 以运行 `npx skills`。使用 npx 安装本 Skill：

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-ces-ecs-monitoring
```

本 Skill 通过 hcloud（KooCLI）访问华为云，请先完成 CLI 凭据配置（`hcloud configure`），并确保 `hcloud configure list` 能查到有效配置。请勿在对话中直接粘贴 AK/SK。

## 示例提示词

```text
看下 web-server-01 最近 24 小时的 CPU 和内存使用率。
```

```text
分析下 db-server-03 的磁盘 IOPS 和网络吞吐是不是瓶颈。
```

```text
评估一下 web-01、web-02、api-server-05 这几台的负载情况，看看哪些可以降配。
```

## 依赖

| 依赖 | 版本 |
| --- | --- |
| hcloud (KooCLI) | 最新版 |

## 权限说明

- ECS 云服务器只读权限（查询实例列表与详情）
- CES 监控只读权限（查询指标与指标数据）
