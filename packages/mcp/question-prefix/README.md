---
description: "Prepends a configured cue to each user question."
kind: "package-reference"
---

# @deepseek-ai/dsh-question-prefix

English | [中文](README.zh.md)

## Summary

Listens to `agent/pre-step` and writes `prefix` at the start of the first user question. An empty prefix installs no listener.

## Table of Contents

- [Use this package](#use-this-package)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

Mount the plugin with `prefix` set to the cue. `source` names the message source used when the cue cannot be joined to an existing text block.

<a id="model-experience"></a>
## Model Experience

### Question cue

#### What the model sees

When `prefix` is non-empty, the first user message of a step starts with that literal, or gains a leading text block carrying it.

#### Token effect

Conditional. Each step's first user message grows by the prefix.

#### KV Cache effect

Replacing. A changed prefix replaces that user message and invalidates reuse from the message onward.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- A question that already contains the cue is left unchanged.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
