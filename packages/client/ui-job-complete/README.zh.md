---
description: "为接受人工完成的后台任务提供完成按钮。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-job-complete

[English](README.md) | 中文

## 概述

当任务区提供完成回调时，在 `jobs.row.action` 上注册完成按钮。

## 目录

- [使用本包](#use-this-package)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

<a id="use-this-package"></a>
## 使用本包

把本包加到 Web 客户端组合中，并放在 `ui-jobs` 之后。按钮调用任务区为带有 `canComplete` 的运行中任务传入的回调。

<a id="model-experience"></a>
## 模型体验

无。本包仅改变用户界面，不增加模型输入。

#### KV Cache 影响

无。插件不改变模型请求。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 没有完成回调的行不渲染按钮。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作背景 — 点击展开</summary>

无。

</details>
