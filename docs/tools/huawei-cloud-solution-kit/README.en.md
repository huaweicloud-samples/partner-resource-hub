---
title: "Huawei Cloud Solution Kit for Developing and Packaging RFS Templates"
date: 2026-12-31
tags: [Huawei Cloud, RFS, Terraform, Python, Git]
excerpt: "Develop, validate, and package Huawei Cloud RFS solutions in separate Git worktrees using a Python CLI, project templates, and workflow checks."
link: https://github.com/Silence352/huawei-cloud-solution-kit
linkText: "View the GitHub repository"
---

## Use cases

This toolkit is for solution developers and partner engineering teams that maintain multiple templates for Huawei Cloud Resource Formation Service (RFS). Use standard templates to start a project, record design and validation evidence, and package checked Terraform files, optional `userdata`, and delivery documentation.

## Components and workflow

The shared CLI, templates, and development guidance live in `tools/`, `templates/`, `skills/`, and `agents/`. Each solution has its own Git worktree, with solution files and stage records under `projects/<name>/`. The CLI initializes projects, checks workflow stages, runs local validation, and builds delivery packages. KooCLI, live pricing queries, and SSH runtime validation are optional.

![Workflow from project setup and design through implementation, local validation, and delivery](./images/workflow-en.png)

## Prerequisites

Install Python 3.10 or later, Git, and Terraform. Installing Python dependencies requires access to a package index. The local steps below can run without a Huawei Cloud account or an initialized Huawei Cloud Terraform provider.

[Download the toolkit source snapshot (ZIP)](./files/huawei-cloud-solution-kit-source-3c47886.zip)

The source snapshot comes from commit [3c47886](https://github.com/Silence352/huawei-cloud-solution-kit/tree/3c478860be0ca985b60059167a4f480905ca1e0b) on `main`. Use it to browse the source offline or run local checks after extraction. Clone the repository from GitHub for project initialization, which requires Git history.

## Getting started

1. Clone the repository and create a virtual environment at its root.

   ```sh
   git clone https://github.com/Silence352/huawei-cloud-solution-kit.git
   cd huawei-cloud-solution-kit
   python -m venv .venv
   ```

2. Run `.venv\Scripts\Activate.ps1` in Windows PowerShell or `source .venv/bin/activate` on macOS or Linux. Install the dependencies and check the tool paths.

   ```sh
   python -m pip install -r requirements.txt
   python -m tools doctor
   ```

3. Start from a clean base branch and create a local sample project. Replace `eu-west-0`, the example value in the project metadata, with your target region.

   ```sh
   python -m tools new-project kit-demo --owner partner-team --region eu-west-0 --base main
   ```

4. Open the directory shown on the `worktree:` line and run the checks with the same Python virtual environment.

   ```sh
   python -m tools preflight kit-demo
   python -m tools test-project kit-demo
   ```

## Verify the result

- `doctor` prints the repository, Python, and Terraform paths. If Terraform shows `not found`, install it, check `PATH`, and try again.
- `new-project` prints `branch: projects/kit-demo` and the path to the separate worktree. Look for `projects/kit-demo/project.yaml` and `projects/kit-demo/kit-demo.tf` in that worktree.
- `preflight` should return `result: PASS`. `test-project` should finish with exit code `0`. If a check fails, follow the output and retry.

## Development and cloud validation

Use the project worktree to approve the design, implement the template, review it, and run local validation. Once the project passes its delivery checks, run `python -m tools package-project kit-demo --zip` to build the RFS delivery package.

Cloud validation requires a Huawei Cloud account with the appropriate permissions. Before creating a stack, confirm the region, permissions, expected charges, and who will clean up the resources. After validation, remove the test stack through RFS and verify the status of its resources. See the [toolkit user guide (Chinese)](https://github.com/Silence352/huawei-cloud-solution-kit/blob/3c478860be0ca985b60059167a4f480905ca1e0b/docs/getting-started.md) for the full workflow.
