---
description: "Global render_ui tool that requests a json-render display or form from a running server."
kind: "package-reference"
---

# @deepseek-ai/dsh-tool-json-render

English | [中文](README.zh.md)

## Summary

Use `render_ui` to show complete displays and editable forms through a running v0.2.10 server. Displays continue the turn; successful forms wait for the user. Forms support a default submit or a declared set of independent operation buttons. The shared presentation Skill guides ordinary agents before tool selection. Generation failures preserve a written fallback and provide correction diagnostics.

## Table of Contents

- [Use this package](#use-this-package)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

List Chart in components to select rich_content for bar, line, or donut charts. Chart requires labels and named series whose values match the label count.

Only an explicit `components: ["MapPreview"]` declaration enables the new map preparation, completion checks, and degradation handling. `rich_content`, layout wording, `places`, and `tracking` do not identify a map request. Other components retain their original generation and acceptance behavior; their names remain layout hints. In mixed requests, only MapPreview is enforced.

For MapPreview, provide `places` and optional `route` in `business_data`. Live maps additionally require `tracking: {source, trackId, position: {x, y, status?}}` at that root. Coordinates must come from the position provider and be within 0–100; `tracking.position` must not contain a self-referential `$state`. A supplied top-level `position` can also initialize tracking. Missing or invalid live coordinates stop the call before HTTP; remove `tracking` to request a static map when no real position is available. The host accepts `robot-live`, or `robot-demo` with `trackId: campus-route`, and never invents tracking identifiers or coordinates.

Static and live maps require a nonempty `places: [{id, label, x, y}]` array with unique IDs and coordinates in 0–100; an optional `route` is an ordered array of those IDs. The host accepts `points`/`name` and `route.pointOrder` aliases, but rejects conflicting aliases, inconsistent route legs, unknown route IDs, and incomplete coordinates before HTTP. The installed catalog owns component limits and validation. Visible returned maps receive the validated places and route as literal props, replacing generated data and bindings; an omitted route removes a generated route. Original places/points and route objects are retained in business_data.map_source when normalization changes them, preserving notes and leg instructions for other components; a conflicting existing map_source is rejected. Other layout props and unrelated state remain subject to their existing rules.

The host asks generation to omit MapPreview `position` and `tracking`, then assembles them from the supplied facts. It fixes `props.position` to `{$state: '/tracking/position'}`, sets `props.tracking` to `{source, trackId}`, and initializes `state.initial.tracking.position`. Generated identifiers and alternate paths are replaced; unrelated state is preserved. Maps without requested tracking have generated tracking removed. Map props and resolved coordinate bindings are validated before the layout is published. This establishes the subscription configuration; a real trajectory still requires a working host location service.

Map fields and coordinate decoding are shared with the browser through [json-render/protocol](../protocol/README.md). Only explicit maps send `required_components: ["MapPreview"]` and optional `map_binding`. Updated services enforce this map requirement in full/progressive generation and label map-list fallbacks as `degraded`; DSH applies those guards only to explicit map requests.

A degraded map remains a failure. The result includes the bounded service failure reason and issue codes, messages, and paths when available, with credential-like text and network addresses omitted. Correct an actionable request once rather than repeating it unchanged; no response-side assembly turns a declared service fallback into success.

Mount the plugin on the host, not inside one agent preset. Agents inherit the tool. A preset can remove it with `tools.restrict`. Change when the model calls it by editing `description`.

The enabled host mount also supplies shared presentation guidance before any tool call. Ordinary presets inherit it even when they replace their persona, and no personal Skill installation or per-preset prompt is needed. Maintain the canonical [presentation Skill](skills/select-dsh-presentation/SKILL.md) and its references in this package; they ship in the published package and are included together in the prompt, so agents need neither a `skill` tool nor file tools to read them. Restart the host after installing a new package or changing these resources. Tool descriptions and schemas remain authoritative for available capabilities. Restricting `render_ui` does not grant an alternative rendering path; the shared guidance instructs the agent to use only available tools. Disabling this plugin removes both the tool and its guidance.

The shared rules cover text, native questions, dynamic forms, browsing, ordering, workflows, stage changes and form buttons. They allow at most one native question to clarify business intent; once intent is known, three or more related fields use one json-render form rather than a native questionnaire or repeated questions. These are model instructions, not a runtime tool-routing check or button handlers. A preset with `complete: true` deliberately replaces every other system section, including these rules; its author must include the desired guidance in that complete prompt or use an ordinary persona override.

```yaml
- id: tool-json-render
  name: '@deepseek-ai/dsh-tool-json-render'
  config:
    baseUrl: http://10.37.0.21:3001
    description: Call render_ui only for comparison tables.
```

`JSON_RENDER_BASE_URL` overrides an empty `baseUrl`. Each attempt times out after `timeoutMs` (default 60000). The tool tries three times. HTTP 400 is not retried. A generation failure such as `MODEL_OUTPUT_INVALID` stops after that response. An image GET 401, 403, or 404 is a separate browser request and does not call the render server again.

Set `mediaRoot` to an absolute directory, or set `JSON_RENDER_MEDIA_ROOT` when `mediaRoot` is empty. The directory holds `index.json` and the image files it names. Each row has `id`, `file`, and `alt`, and may have `caption` and `owner`. `file` is a relative path inside the directory. The tool reads that catalog only for a call whose `business_data.image` has `assetId`, `id`, or `src`, then sends `image.src`, `image.alt`, and `image.caption`. `src` is `/api/media/<id>/content` with the id copied unchanged. Disk paths, tokens, `component`, and `type` are not sent. A row with `owner` is visible only when it equals `mediaOwner` or `JSON_RENDER_MEDIA_OWNER`. A row without `owner` is shared by the authenticated operator. An unknown image is rejected before any render request.

When `mediaRoot` is set and the Web server is present, the plugin registers `GET /api/media/<id>/content` on the page origin. The connection service applies the same login cookie and Host/Origin checks as other `/api` routes before the file is read. The response is the image bytes and an image `Content-Type`, or a short plain-text status. PNG, JPEG, GIF, and WebP are accepted after the file extension and the leading bytes agree. The handler resolves the real path, refuses directory traversal and links that leave the directory, and does not accept a path from the query string. `/api/file` remains a separate authenticated file route and is not an Image `src`. A deployment that already proxies `/api` to this host covers the media path. A deployment that serves the page from another origin must proxy `GET /api/media/` to the same host so the browser can send the login cookie. Do not put a bearer token in the URL.

The json-render server must already be running at v0.2.10, the same release as the installed `@eit/json-render-*` packages. This package calls `POST /v1/render` with `format` `json-render-v1`, `user_query`, `business_data`, optional `prompt_mode` (`full` or `progressive`), and `context.locale` / `context.intent`. It does not send `mode`, `profile`, `catalog`, or `framework`. Omit `intent` for an ordinary display so the server uses base. `generic_filters` and `generic_pick_one` select the forms catalog. Listing `Image`, `ImageUpload`, `Tabs`, `MapPreview`, `SortableSequence`, `Collapsible`, `CodeBlock`, or `Workflow` in `components` selects `rich_content` for the whole layout and includes those requested component names in `user_query`. A direct Generation SDK call uses `baseRenderProfile`, `formsRenderProfile`, or `richRenderProfile` for that same choice and does not reuse the HTTP fields. An image call sends `context.intent` `rich_content` and `context.locale` `zh-CN`. `image.src` is the catalog path already stored in `business_data`, copied without a domain or encoding. `ImageUpload` only names `uploadTarget`.

Display calls default to `answer_presentation: replace`: the interface must contain the complete answer. Use `supplement` when necessary explanations remain in the written answer. The model still writes a complete fallback, while the browser selects the visible answer from persisted result metadata. Forms always remain supplementary. Failed calls never declare a replacement.

Without `form_actions`, the host retains a reachable enabled `form.submit` Button or adds one using `submit_label` (default “提交”). Set `submit_button=false` only for an explicit request without submit; it disables host insertion and asks the service to omit the default Button. These options are not server API fields.

For multiple form operations, pass the complete `form_actions` list in display order, with one unique `intent` and a non-empty `label` per button. Supported intents are `submit`, `save_draft`, `reset`, `skip`, `cancel`, and `submit_and_add`. This list overrides `submit_button` and `submit_label`; include `submit` when confirmation is required. The host removes generated Buttons, preserves fields and links, and appends the declared parallel action bar. It asks the service not to generate Buttons or an operation-choice field. Only the layout instruction is sent to the render service; `form_actions` is a host option. Buttons use `form.submit` to collect current values and attach `{ form_action: { intent, label } }`; they do not reset fields or execute business operations locally. Deploy the matching client package to forward both the intent and values to the agent. An empty list, duplicate intent, blank label, or use in display mode is rejected before HTTP. Omit this parameter for the existing default single-submit behavior.

<a id="model-experience"></a>
## Model Experience

### render_ui

#### What the model sees

The tool description is the configured `description`, or the default that names `render_ui`, `display`, `form`, `business_data`, `generic_filters`, `generic_pick_one`, `rich_content`, `components`, `Image`, `assetId`, and `ask_user_question`. Display and form both require `business_data` with the detailed facts. For an image the model sets `business_data.image.assetId` and does not invent a URL. A successful result is one sentence, `界面已附上`, and does not include the payload. Compatible server validation failures carry a structured `error` with code, requestId, stage, and field issues. Parse failures preserve `rawOutput`; validation failures also preserve the rejected `invalidPayload`. Native results append this diagnostic JSON for correction and persist it as `renderFailure` metadata. Rejected data is not a successful UI payload and must not be rendered. The model may make one corrected call or continue in text; it must not repeat the same request or expose diagnostic JSON to the user. Other failures tell the model to continue in text or supply the facts. Successful payloads and the server profile are stored only as result metadata. Debug mode records `format`, `intent`, `prompt_mode`, error `code`, `requestId`, and safe diagnostics, and omits prompts, business data, secrets, and resource addresses.

#### Token effect

One tool schema is added for every agent that inherits `render_ui`. The enabled mount adds the complete packaged Skill body and three reference documents to ordinary system prompts, including requests that ultimately use text or native questions; it makes no separate Skill-loading call. Successful results add a short sentence without layout JSON. Failure diagnostics include the rejected output and increase result tokens accordingly.

#### KV Cache effect

The description and shared guidance are fixed for the life of the mount. Updating the packaged guidance changes the prompt prefix after remount or restart. A result sentence extends the conversation without rewriting that prefix.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- The server must be started separately at v0.2.10. This tool does not launch it. An older server has no `rich_content` catalog, so Image and the other rich components fail generation.
- The image route is unmounted until `mediaRoot` or `JSON_RENDER_MEDIA_ROOT` names an absolute directory. The page and the API share one origin in the shipped Web profile. A split frontend must proxy `GET /api/media/` with the login cookie. Image load failures stay in the browser.
- Form choices are `generic_filters` and `generic_pick_one`. Rich layouts use `rich_content`, which already includes base and form components.
- Programmatic tool calling receives the canonical result, including a successful payload or structured failure. Native function calling receives the sentence and available failure diagnostic JSON.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Maintainer context</summary>

None.

</details>
