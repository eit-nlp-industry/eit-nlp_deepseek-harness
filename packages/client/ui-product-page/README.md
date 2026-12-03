---
description: "Browser page for appearances other than light, dark, and system."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-product-page

English | [中文](README.zh.md)

## Summary

Registers the local page while `body` has `data-dsh-product-theme`. Light, dark, and system keep the upstream page.

## Table of Contents

- [Use this package](#use-this-package)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

Add the package to the Web client composition after the theme, conversation, chat, layout, and sidebar plugins. It contributes the EIT mark, hero copy, view-menu placement, Ctrl+L, running dots, document title, and page CSS only while a product appearance is selected.

<a id="model-experience"></a>
## Model Experience

None, as product-page presentation does not construct model input.

#### KV Cache effect

None; the plugin does not change model requests.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- The page activates only after the theme presenter sets `data-dsh-product-theme`.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
