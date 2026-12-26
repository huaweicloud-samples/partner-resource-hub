---
title: Example: Planning a three-node Nacos cluster
date: 2026-12-26
tags: [Nacos, ECS, ELB, RDS, Terraform]
excerpt: Trace a request through a Nacos cluster and use Terraform locally to check the private addresses of its three nodes.
---

## How requests reach the cluster

In this example, applications connect to an internal load balancer (ELB). Each of three Elastic Cloud Server (ECS) instances runs one Nacos node. The nodes share an RDS for MySQL database for configuration data.

![Applications reach three Nacos nodes through a private load balancer](./images/architecture.png)

## Presentation

The two slides explain the cluster layout and how to check the node addresses.

[Nacos cluster and address plan](./files/solution.pptx)

## Check the node addresses

[Download the Terraform address example](./files/terraform.zip). Extract the archive and run these commands in the directory containing `main.tf`. The example calculates addresses locally without reserving IPs or creating cloud resources.

```sh
terraform init -backend=false
terraform plan
```

The default subnet is `10.20.0.0/24`. Compare the three output addresses with the private addresses you plan to assign to ECS. Check that all nodes use the same membership list.

![Three sample addresses in the default subnet](./images/step-01.png)

To try a different subnet, run `terraform plan -var="subnet=10.30.0.0/24"`. New to ECS? See the [ECS quick start](../../demos/example-ecs-quickstart-demo.en.md).
