---
description: "Displays a workflow submission as its receipt."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-workflow-receipt

English | [中文](README.zh.md)

## Summary

A user-text rule shows `我已提交编辑后的流程` when the Session text starts with that receipt and the workflow marker. The stored text is unchanged.

## Table of Contents

- [Use this package](#use-this-package)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

Add the package to the Web client composition. It registers one user-text rule on `uiConversation.userText`.

<a id="model-experience"></a>
## Model Experience

None, as the receipt rule changes displayed text and leaves the Session text unchanged.

#### KV Cache effect

None; the plugin does not change model requests.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- The rule matches only a message that starts with the receipt marker.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
