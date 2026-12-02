---
description: "地图渲染协议与调用服务端的 render_ui 工具。"
kind: "package-group"
---

# JSON 渲染包

[English](README.md) | 中文

## 概述

本组包含 DSH 地图协议和服务端渲染工具；浏览器展示由客户端渲染包负责。

## 目录

- [包](#packages)
- [相关文档](#related-documentation)
- [开发备注](#dev-note)

<a id="packages"></a>
## 包

| 包 | 职责 |
| --- | --- |
| [protocol](protocol/README.zh.md) | 共用的 DSH 地图字段和定位适配器标识 |
| [tool-json-render](tool-json-render/README.zh.md) | 生成请求、组件完整性检查与宿主地图装配 |

<a id="related-documentation"></a>
## 相关文档

[工具子系统](../../docs/subsystems/tools.zh.md)负责工具注册与执行。浏览器渲染位于 [client/ui-json-render](../client/ui-json-render/README.zh.md)。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者上下文</summary>

无。

</details>
