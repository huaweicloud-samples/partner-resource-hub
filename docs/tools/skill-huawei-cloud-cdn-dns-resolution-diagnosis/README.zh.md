---
title: "Skill: CDN 域名解析探测与诊断"
date: 2026-12-28
tags: [网络, CDN调优]
excerpt: "探测 CDN 域名的 CNAME、解析延迟与 IP 归属，定位解析异常。"
link: https://github.com/huaweicloud/huaweicloud-skills/tree/master/skills/edge/cdn/huawei-cloud-cdn-dns-resolution-diagnosis
linkText: 查看 Skill 源码
---

## 简介

**CDN 域名解析探测与诊断**利用 hcloud 与多地域 DNS 探针排查 CDN 加速域名解析异常，探测 CNAME 指向正确性、不同运营商递归解析延迟及局部劫持，验证域名是否正确解析到华为云 CDN。

- 校验 CNAME 指向
- DNS 解析探测与延迟分析
- IP 归属校验（是否华为云 CDN）

## 安装

需要 Node.js ≥ 18 以运行 `npx skills`。使用 npx 安装本 Skill：

```bash
npx skills add huaweicloud/huaweicloud-skills --skill huawei-cloud-cdn-dns-resolution-diagnosis
```

本 Skill 通过 hcloud（KooCLI）访问华为云，请先完成 CLI 凭据配置（`hcloud configure`），并确保 `hcloud configure list` 能查到有效配置。请勿在对话中直接粘贴 AK/SK。

## 示例提示词

```text
为什么 www.example.com 没解析到华为云 CDN？帮我诊断下。
```

```text
看下 cdn.example.com 的 CNAME 配得对不对。
```

```text
探测一下 assets.example.com 在不同运营商的解析延迟。
```

## 依赖

| 依赖 | 版本 |
| --- | --- |
| hcloud (KooCLI) | ≥ 3.2.0 |
| Python | ≥ 3.8 |
| dnspython | ≥ 2.1 |

## 权限说明

- CDN 域名查询只读权限（域名列表、域名详情、IP 归属查询）
- CDN 域名配置查询只读权限
