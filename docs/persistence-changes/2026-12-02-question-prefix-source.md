---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-02-question-prefix-source

English | [中文](2026-12-02-question-prefix-source.zh.md)

## Summary

Records the question-prefix message source in user messages, developer messages, inbox insertions, and auxiliary title request messages.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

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
## Compatibility

Keeps Session format V4. The only structural addition is the question-prefix source with its source string; existing source alternatives and message roles remain unchanged. New readers retain all historical records. Older V4 readers admit unknown producer-owned source kinds and preserve their JSON metadata through decoding, detached adoption, and message derivation. They can therefore read the new cue as the recorded user text without the question-prefix plugin. The source grants no authority and adds no replay action. Inbox insertions retain the same message representation. The title request change is the same source addition propagated through Message[], not a new role or title dispatch instruction; auxiliary request records remain audit data.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/mcp/question-prefix/tests/prefix.spec.ts packages/session/session-format-v3-to-v4/tests/attribution.spec.ts packages/session/session-format-v3-to-v4/tests/message-sources.spec.ts packages/session/session-title-llm/tests/llm.spec.ts --maxWorkers=2: 4 files and 32 tests passed. The attribution tests exercise the released V4 codec, native restore, detached adoption, and message derivation with an uninstalled producer. Title tests verify the recorded auxiliary request.

<a id="dev-note"></a>
## Dev Note

None.
