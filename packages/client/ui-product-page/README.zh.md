---
description: "除浅色、深色和跟随系统之外的浏览器页面。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-product-page

[English](README.md) | 中文

## 摘要

在 `body` 带有 `data-dsh-product-theme` 时注册本地页面。浅色、深色和跟随系统保持上游页面。

## 目录

- [使用本包](#use-this-package)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)

<a id="use-this-package"></a>
## 使用本包

把本包加到 Web 客户端组合中，并放在主题、对话、聊天、布局和侧栏插件之后。仅当选中产品外观时，它提供 EIT 标识、欢迎文案、视图菜单位置、Ctrl+L、运行中的点、文档标题和页面样式。

<a id="model-experience"></a>
## 模型体验

None, as product-page presentation does not construct model input.

#### KV Cache effect

None; the plugin does not change model requests.

<a id="known-limitations-and-deferred-work"></a>
## 已知限制与后续工作

- 页面只在主题呈现器写上 `data-dsh-product-theme` 之后生效。
