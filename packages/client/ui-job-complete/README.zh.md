---
description: "为接受人工完成的后台任务提供完成按钮。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-job-complete

[English](README.md) | 中文

## 摘要

当任务区提供完成回调时，在 `jobs.row.action` 上注册完成按钮。

## 目录

- [使用本包](#use-this-package)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)

<a id="use-this-package"></a>
## 使用本包

把本包加到 Web 客户端组合中，并放在 `ui-jobs` 之后。按钮调用任务区为带有 `canComplete` 的运行中任务传入的回调。

<a id="model-experience"></a>
## 模型体验

None, as the complete button calls the jobs service and adds no model input.

#### KV Cache effect

None; the plugin does not change model requests.

<a id="known-limitations-and-deferred-work"></a>
## 已知限制与后续工作

- 没有完成回调的行不渲染按钮。
