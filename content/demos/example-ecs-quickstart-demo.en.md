---
title: Example: Elastic Cloud Server Quick Start Demo
date: 2026-12-20
tags: [ECS, Quick Start, Hands-on]
excerpt: A complete walkthrough from creating an instance to deploying a web app, getting started with ECS in ten minutes.
link: https://github.com/huaweicloud-samples
linkText: View sample repository
---

## Demo Overview

This is a hands-on lab for beginners: create an Elastic Cloud Server (ECS) from scratch, configure a security group, and deploy an accessible web page. By the end, you will be familiar with the most common ECS operations.

## What You Will Do

- Create a VPC, subnet, and security group
- Purchase and log in to an ECS instance
- Install Nginx and publish a static page
- Verify access and clean up resources

## Environment Preparation

| Item | Recommended Configuration |
| --- | --- |
| Instance flavor | Entry-level 2 vCPU / 4 GiB |
| Image | Public image Ubuntu 22.04 |
| Network | New VPC and subnet with an EIP attached |
| Security group | Allow inbound ports 22 and 80 |

> Release the instance and EIP promptly after the lab to avoid unnecessary charges.

## Steps

### 1. Create the network and security group

Create a VPC and subnet in the console, and allow inbound TCP 22 and TCP 80 in the security group. In production, open port 22 only to trusted IP addresses.

### 2. Create and log in to the instance

Select the Ubuntu image and bind an EIP when creating the ECS. After the instance is ready, log in over SSH:

```bash
ssh -i ~/.ssh/my-key.pem ubuntu@<your-eip>
```

### 3. Deploy the web page

Update the package index and install Nginx:

```bash
sudo apt-get update
sudo apt-get install -y nginx
```

Write a sample page to the default site directory:

```bash
echo "<h1>Hello from Huawei Cloud ECS</h1>" | sudo tee /var/www/html/index.html
```

### 4. Verify access

Open `http://<your-eip>` in a browser. If you see the page content, the deployment succeeded. If not, check the security group port 80, the Nginx service status, and the system firewall in order.

## Clean Up

After the lab, delete the ECS instance, the EIP, and any unused VPC and security group.

## Next Steps

- Use [Cloud Resource Cost Estimator](../tools/example-cloud-cost-estimator.en.md) to estimate costs for different flavors.
