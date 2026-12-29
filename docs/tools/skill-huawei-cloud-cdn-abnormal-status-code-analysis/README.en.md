---
title: "Skill: CDN Abnormal Status Code Analysis"
date: 2026-12-28
tags: [Network, CDN]
excerpt: "Analyze CDN 4xx/5xx errors, distinguishing edge blocking from origin failures."
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/edge/cdn/huawei-cloud-cdn-abnormal-status-code-analysis
linkText: View skill source
---

## Overview

**CDN Abnormal Status Code Analysis** quantitatively analyzes 4xx/5xx abnormal responses from Huawei Cloud CDN access logs, distinguishing client errors, edge-policy blocks and origin failures, and providing root-cause narrowing and mitigation advice.

- 4xx/5xx volume statistics and localization
- Edge-generated vs origin-generated determination
- Access-log forensics and root-cause narrowing

## Installation

Node.js ≥ 18 is required to run `npx skills`. Install this skill with npx:

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-cdn-abnormal-status-code-analysis
```

This skill accesses Huawei Cloud through hcloud (KooCLI). Configure CLI credentials first (`hcloud configure`) and make sure `hcloud configure list` shows a valid profile. Never paste AK/SK directly in the conversation.

## Example Prompts

```text
Analyze yesterday's 5xx on www.example.com - is it edge or origin?
```

```text
Count yesterday's 4xx volume and main types for cdn.example.com.
```

```text
403s on cdn.example.com spiked, help me find the cause.
```

## Dependencies

| Dependency | Version |
| --- | --- |
| hcloud (KooCLI) | ≥ 3.2.0 |
| Python | ≥ 3.8 |
| requests | ≥ 2.25 |

## Permissions

- CDN domain query read-only (including domain configuration queries)
- CDN log read-only (log forensics)
