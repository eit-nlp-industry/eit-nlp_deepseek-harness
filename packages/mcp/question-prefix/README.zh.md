---
description: "在每条用户问题前加上配置的提示。"
kind: "package-reference"
---

# @deepseek-ai/dsh-question-prefix

[English](README.md) | 中文

## 概述

监听 `agent/pre-step`，把 `prefix` 写到第一条用户问题的开头。空前缀不安装监听器。

## 目录

- [使用本包](#use-this-package)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

<a id="use-this-package"></a>
## 使用本包

挂载本插件并设置 `prefix`。当提示无法并入已有文本块时，`source` 作为该消息来源的名称。

<a id="model-experience"></a>
## 模型体验

### 问题提示

#### 模型看到的内容

`prefix` 非空时，一步中的第一条用户消息以该字面文本开头，或在前面增加一个携带它的文本块。

#### Token 影响

有条件。每一步的第一条用户消息增加这段前缀。

#### KV Cache 影响

替换。前缀变化会替换该用户消息，并使从该消息起的复用失效。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

- 已经包含该提示的问题保持不变。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作背景 — 点击展开</summary>

无。

</details>
