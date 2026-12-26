---
title: 示例：Nacos 三节点集群架构与地址规划
date: 2026-12-26
tags: [Nacos, ECS, ELB, RDS, Terraform]
excerpt: 通过一张架构图了解客户端如何访问 Nacos，再用 Terraform 在本地核对三个节点的内网地址。
---

## 请求如何到达集群

在这个示例中，应用连接内网负载均衡器（ELB）。三台弹性云服务器（ECS）各运行一个 Nacos 节点，节点共用一个 RDS for MySQL 数据库来存储配置信息。

![Nacos 集群架构，应用通过内网 ELB 访问三个节点](./images/architecture.png)

## 方案演示

这份英文演示文稿用两页介绍集群布局和地址核对方法。

[Nacos 集群架构与地址规划（英文）](./files/solution.pptx)

## 核对节点地址

[下载 Terraform 地址规划示例](./files/terraform.zip)，解压后在包含 `main.tf` 的目录执行以下命令。示例只在本地计算地址，不会预留 IP 或创建云资源。

```sh
terraform init -backend=false
terraform plan
```

默认子网为 `10.20.0.0/24`。请将输出的三个地址与计划分配给 ECS 的内网地址逐一核对，并确认各节点使用相同的成员列表。

![默认子网内的三个示例地址](./images/step-01.png)

要试用其他网段，可运行 `terraform plan -var="subnet=10.30.0.0/24"`。如果你还没有使用过 ECS，可先阅读[弹性云服务器快速入门](../../demos/example-ecs-quickstart-demo.zh.md)。
