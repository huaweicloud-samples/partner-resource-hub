---
title: "Skill: CDN DNS Resolution Diagnosis"
date: 2026-12-28
tags: [Network, CDN]
excerpt: "Probe CDN domain CNAME, resolution latency and IP attribution to diagnose issues."
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/edge/cdn/huawei-cloud-cdn-dns-resolution-diagnosis
linkText: View skill source
---

## Overview

**CDN DNS Resolution Diagnosis** uses hcloud and multi-region DNS probes to diagnose CDN domain resolution problems, verifying CNAME correctness, recursive resolution latency across carriers and local hijacking, and confirming whether a domain resolves to Huawei Cloud CDN.

- Verify CNAME pointing
- DNS resolution probing and latency analysis
- IP attribution check (whether it resolves to Huawei Cloud CDN)

## Installation

Node.js ≥ 18 is required to run `npx skills`. Install this skill with npx:

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-cdn-dns-resolution-diagnosis
```

This skill accesses Huawei Cloud through hcloud (KooCLI). Configure CLI credentials first (`hcloud configure`) and make sure `hcloud configure list` shows a valid profile. Never paste AK/SK directly in the conversation.

## Example Prompts

```text
Why doesn't www.example.com resolve to Huawei Cloud CDN? Diagnose it.
```

```text
Is the CNAME for cdn.example.com configured correctly?
```

```text
Probe the resolution latency of assets.example.com across carriers.
```

## Dependencies

| Dependency | Version |
| --- | --- |
| hcloud (KooCLI) | ≥ 3.2.0 |
| Python | ≥ 3.8 |
| dnspython | ≥ 2.1 |

## Permissions

- CDN domain query read-only (domain list, domain detail, IP info)
- CDN domain configuration query read-only
