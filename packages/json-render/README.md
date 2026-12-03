---
description: "Map rendering protocols and the server-backed render_ui tool."
kind: "package-group"
---

# JSON rendering packages

English | [中文](README.zh.md)

## Summary

This group contains the DSH map protocol and server-backed rendering tool; the client rendering package owns browser presentation.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

<a id="packages"></a>
## Packages

| Package | Responsibility |
| --- | --- |
| [protocol](protocol/README.md) | Shared DSH map fields and location adapter identities |
| [tool-json-render](tool-json-render/README.md) | Generation requests, component completion checks, and host map assembly |

<a id="related-documentation"></a>
## Related documentation

The [tool subsystem](../../docs/subsystems/tools.md) owns tool registration and execution. Browser rendering remains in [client/ui-json-render](../client/ui-json-render/README.md).

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Maintainer context</summary>

None.

</details>
