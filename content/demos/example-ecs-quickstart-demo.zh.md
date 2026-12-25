---
title: 示例：弹性云服务器快速入门 Demo
date: 2026-12-20
tags: [ECS, 入门, 实操]
excerpt: 从创建实例到部署 Web 应用的完整演示，十分钟上手弹性云服务器 ECS。
link: https://github.com/huaweicloud-samples
linkText: 查看示例仓库
---

## Demo 简介

这是一个面向初学者的动手实验：从零创建一台弹性云服务器（ECS），配置安全组并部署一个可访问的 Web 页面。完成后你将熟悉云服务器最常用的几个操作。

## 你将完成

- 创建 VPC、子网与安全组
- 购买并登录一台 ECS 实例
- 安装 Nginx 并发布静态页面
- 验证访问并清理资源

## 环境准备

| 项目 | 建议配置 |
| --- | --- |
| 实例规格 | 2 vCPU / 4 GiB 入门规格 |
| 镜像 | 公共镜像 Ubuntu 22.04 |
| 网络 | 新建 VPC 与子网，绑定弹性公网 IP |
| 安全组 | 入方向放通 22、80 端口 |

> 实验结束后请及时释放实例与弹性公网 IP，避免产生不必要的费用。

## 操作步骤

### 1. 创建网络与安全组

在控制台创建 VPC 和子网，并在安全组入方向规则中放通 TCP 22 与 TCP 80。生产环境建议仅对可信 IP 开放 22 端口。

### 2. 创建并登录实例

创建 ECS 时选择 Ubuntu 镜像并绑定弹性公网 IP。实例就绪后，通过 SSH 登录：

```bash
ssh -i ~/.ssh/my-key.pem ubuntu@<your-eip>
```

### 3. 部署 Web 页面

登录后更新软件源并安装 Nginx：

```bash
sudo apt-get update
sudo apt-get install -y nginx
```

将示例页面写入默认站点目录：

```bash
echo "<h1>Hello from Huawei Cloud ECS</h1>" | sudo tee /var/www/html/index.html
```

### 4. 验证访问

在浏览器中打开 `http://<your-eip>`，如果看到页面内容说明部署成功。若无法访问，依次检查安全组 80 端口、Nginx 服务状态与系统防火墙。

## 清理资源

实验完成后，删除 ECS 实例、弹性公网 IP 以及不再使用的 VPC 与安全组。

## 下一步

- 了解[云资源成本评估工具](../tools/example-cloud-cost-estimator.zh.md)估算不同规格的费用。
