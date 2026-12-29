---
title: "Skill: DWS Cluster CPU Intelligent Diagnosis"
date: 2026-12-28
tags: [Big Data, Data Warehouse]
excerpt: "Diagnose root causes of high CPU usage on DWS clusters and report."
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/bigdata/dws/huawei-cloud-dws-cpu-diag
linkText: View skill source
---

## Overview

**DWS Cluster CPU Intelligent Diagnosis** combines KooCLI (hcloud ≥ 3.2.0) with the DWS Autopilot MCP Server to collect CPU metrics, analyze customer-side/system-side root causes and output a standardized diagnosis report.

- Collect cluster CPU metrics and host information
- Correlate long transactions, concurrency and top process/command CPU usage
- Analyze customer-side and system-side root causes and give remediation advice

## Installation

Node.js ≥ 18 is required to run `npx skills`. Install this skill with npx:

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-dws-cpu-diag
```

This skill accesses Huawei Cloud through hcloud (KooCLI). Configure CLI credentials first (`hcloud configure`) and make sure `hcloud configure list` shows a valid profile. Never paste AK/SK directly in the conversation.

## Example Prompts

```text
The dws-prod-01 cluster CPU stays above 90%, help me find the root cause.
```

```text
When the 'data-warehouse' cluster CPU alarmed yesterday, which SQL was running?
```

## Dependencies

| Dependency | Version |
| --- | --- |
| hcloud (KooCLI) | ≥ 3.2.0 |
| DWS Autopilot MCP Server | — |

## Permissions

- DWS cluster read-only (list/get clusters)
- DWS monitoring read-only (metric data/host overview)
