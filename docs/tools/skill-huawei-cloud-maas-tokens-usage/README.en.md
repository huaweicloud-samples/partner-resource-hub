---
title: "Skill: MaaS Model Service Token Usage Statistics"
date: 2026-12-28
tags: [AI, MaaS]
excerpt: "Query Huawei Cloud MaaS model token usage and request statistics in real time."
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/ai/maas/huawei-cloud-maas-tokens-usage
linkText: View skill source
---

## Overview

**MaaS Model Service Token Usage Statistics** is a read-only Huawei Cloud Agent Skill that queries model usage statistics on Huawei Cloud MaaS. Data comes from the MaaS `ShowStatistics` API and matches the console view.

- Total tokens with Prompt/Completion distribution
- Total requests and errors, with derived error rate
- Query preset service, my service or custom endpoint over a time range
- Read-only; never modifies any resource

## Installation

Node.js ≥ 18 is required to run `npx skills`. Install this skill with npx:

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-maas-tokens-usage
```

After installation, configure credentials via `HW_ACCESS_KEY` / `HW_SECRET_KEY` (add `HW_SECURITY_TOKEN` for temporary credentials); credentials stay only in Python process memory. Never paste AK/SK directly in the conversation.

## Example Prompts

```text
How many tokens did MaaS preset service use in the last 7 days, broken down by API Key?
```

```text
Show the request count and error rate for my API Key 'qwen-prod' last month.
```

## Dependencies

| Dependency | Version |
| --- | --- |
| Python | ≥ 3.8 |
| huaweicloudsdkcore | Latest |
| requests | Latest |

## Permissions

- ModelArts monitoring read (query MaaS ShowStatistics)
- IAM project read (resolve project_id)
