---
description: "把流程提交显示为回执。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-workflow-receipt

[English](README.md) | 中文

## 概述

当会话文本以回执和流程标记开头时，用户文本规则只显示「我已提交编辑后的流程」。已存储的文本不变。

## 目录

- [使用本包](#use-this-package)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

<a id="use-this-package"></a>
## 使用本包

把本包加到 Web 客户端组合中。它在 `uiConversation.userText` 上注册一条用户文本规则。

<a id="model-experience"></a>
## 模型体验

无，因为回执规则只改变显示文本，Session 文本保持不变。

#### KV 缓存影响

无；本插件不改变模型请求。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 规则只匹配以回执标记开头的消息。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者上下文</summary>

无。

</details>
