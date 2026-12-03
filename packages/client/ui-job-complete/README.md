---
description: "Complete button for a background job that accepts manual completion."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-job-complete

English | [中文](README.zh.md)

## Summary

Registers a complete button on `jobs.row.action` when the jobs section offers a complete callback.

## Table of Contents

- [Use this package](#use-this-package)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

Add the package to the Web client composition after `ui-jobs`. The button calls the callback the jobs section passes for a running job with `canComplete`.

<a id="model-experience"></a>
## Model Experience

None, as the complete button calls the jobs service and adds no model input.

#### KV Cache effect

None; the plugin does not change model requests.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- A row without a complete callback renders no button.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
