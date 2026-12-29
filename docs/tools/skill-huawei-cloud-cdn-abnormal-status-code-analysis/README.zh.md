---
title: "Skill: CDN 业务异常分析"
date: 2026-12-28
tags: [网络, CDN调优]
excerpt: "分析 CDN 4xx/5xx 异常，区分边缘拦截与源站故障。"
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/edge/cdn/huawei-cloud-cdn-abnormal-status-code-analysis
linkText: 查看 Skill 源码
---

## 简介

**CDN 业务异常分析**基于华为云 CDN 访问日志量化分析 4xx/5xx 异常响应比例，精准区分客户端请求错误、CDN 节点策略拦截与源站故障，提供回源超时排查与防护策略优化方案。

- 4xx/5xx 量级统计与定位
- 边缘生成 vs 回源生成判定
- 访问日志取证与根因收敛

## 安装

需要 Node.js ≥ 18 以运行 `npx skills`。使用 npx 安装本 Skill：

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-cdn-abnormal-status-code-analysis
```

本 Skill 通过 hcloud（KooCLI）访问华为云，请先完成 CLI 凭据配置（`hcloud configure`），并确保 `hcloud configure list` 能查到有效配置。请勿在对话中直接粘贴 AK/SK。

## 示例提示词

```text
分析下 www.example.com 昨天出现的 5xx，是边缘还是源站的问题。
```

```text
统计 cdn.example.com 昨天 4xx 的量级和主要类型。
```

```text
cdn.example.com 的 403 突然变多了，帮我定位原因。
```

## 依赖

| 依赖 | 版本 |
| --- | --- |
| hcloud (KooCLI) | ≥ 3.2.0 |
| Python | ≥ 3.8 |
| requests | ≥ 2.25 |

## 权限说明

- CDN 域名查询只读权限（含域名配置查询）
- CDN 日志只读权限（日志取证）
