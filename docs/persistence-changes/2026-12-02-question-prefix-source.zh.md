---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-12-02-question-prefix-source

[English](2026-12-02-question-prefix-source.md) | 中文

## 概述

登记用户消息、开发者消息、收件箱插入和辅助标题请求消息中的 question-prefix 消息来源。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

```yaml persistence-change
schemaVersion: 1
id: 2026-12-02-question-prefix-source
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-24-todo-reminder-source"
    after: "44f9ca637ef15f0d05b35fe0b8f039f8dfe65200c79f230cfea33980fcaf627d"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "c8ae72fcab753e339da276133bd79e9e7125574a9a4185f22bcfaf469e264dec"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-todo-reminder-source"
    after: "563f49ef54bf31a0a63745b1077964c636f9f1010692194b3fb773db5191b5dd"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "1cf6f535a69e8005785f756e8e23908325a2252d8037220403dcfeb2a36dc5a2"
    decision: same-version
```

<a id="compatibility"></a>
## 兼容性

保持 Session 格式 V4。唯一的结构新增是带 source 字符串的 question-prefix 来源，既有来源分支和消息角色保持不变。新读取方保留全部历史记录。旧版 V4 读取方接纳未知的生产方来源种类，并在解码、分离采用和消息推导时保留其 JSON 元数据，因此无需 question-prefix 插件也能将新提示读取为已记录的用户文本。该来源不授予权限，也不增加回放动作。收件箱插入沿用相同的消息表示。标题请求的变化是该来源新增沿 Message[] 传播，并非新角色或标题调度指令，辅助请求记录仍为审计数据。

<a id="verification"></a>
## 验证

pnpm exec vitest run packages/mcp/question-prefix/tests/prefix.spec.ts packages/session/session-format-v3-to-v4/tests/attribution.spec.ts packages/session/session-format-v3-to-v4/tests/message-sources.spec.ts packages/session/session-title-llm/tests/llm.spec.ts --maxWorkers=2：4 个文件、32 个测试通过。来源测试覆盖已发布的 V4 编解码器、原生恢复、分离采用和未安装生产方时的消息推导。标题测试验证已记录的辅助请求。

<a id="dev-note"></a>
## 开发备注

无。
