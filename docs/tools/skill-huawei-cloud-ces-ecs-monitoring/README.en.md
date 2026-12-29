---
title: "Skill: ECS Performance Monitoring & Load Query"
date: 2026-12-28
tags: [AIOps, Monitoring, FinOps, Rightsizing]
excerpt: "Query ECS CPU, memory, disk IO and network performance metrics."
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/monitoring/ces/huawei-cloud-ces-ecs-monitoring
linkText: View skill source
---

## Overview

**ECS Performance Monitoring & Load Query** collects fine-grained ECS metrics via CES — real-time and historical CPU, memory, disk IOPS and network throughput — evaluating load bottlenecks and producing a health score.

- CPU/memory/disk IO/network metric queries
- Real-time and historical data
- Load-bottleneck analysis and health evaluation

## Installation

Node.js ≥ 18 is required to run `npx skills`. Install this skill with npx:

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-ces-ecs-monitoring
```

This skill accesses Huawei Cloud through hcloud (KooCLI). Configure CLI credentials first (`hcloud configure`) and make sure `hcloud configure list` shows a valid profile. Never paste AK/SK directly in the conversation.

## Example Prompts

```text
Show the CPU and memory usage of web-server-01 over the last 24 hours.
```

```text
Is disk IOPS or network throughput the bottleneck on db-server-03?
```

```text
Evaluate the load on web-01, web-02 and api-server-05 and suggest which of them can be downsized.
```

## Dependencies

| Dependency | Version |
| --- | --- |
| hcloud (KooCLI) | Latest |

## Permissions

- ECS cloud server read-only (list/get instances)
- CES monitoring read-only (metrics/metric data)
