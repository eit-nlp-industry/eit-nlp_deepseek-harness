# WeKnora media component

English | [中文](README.zh.md)

This component displays knowledge base images in DSH conversations inside n8n, enlarges originals, and uses native video controls for playback and seeking. It is optional and does not change ordinary Markdown or other presets.

## Components and data flow

- @eit-nlp/dsh-weknora-media: Host provider storing server configuration and registering /api/weknora-media/:knowledge_id protected by connection.requestRejection.
- @eit-nlp/dsh-weknora-media-tools: registers weknora_get_media only in the selected preset; verifies actual file ID, type, and knowledge base scope before preparing card metadata.
- @eit-nlp/dsh-weknora-media-view: independent Client plugin displaying media cards below answers, with history replay, image enlargement, and load retries; receives no API key.

The model first finds files using existing search tools, then calls weknora_get_media. The tool returns only file ID, title, media type, and MIME; presentationMeta persists the same stable facts. Image and video bytes stream through protected same-origin routes; they are neither sent to the model nor written into session JSON.

On each load, Host requests WeKnora GET /api/v1/knowledge/:id and GET /api/v1/knowledge/:id/preview, retaining backend permissions and enforcing the administrator-configured knowledge base scope. The existing read-only video preview supports Range, so no public share link, browser-held WeKnora key, additional local copy, or MinIO storage change is needed. Sessions store no expiring signed playback URLs; reopening historical cards authenticates again.

## Enabling in a profile

Install three local packages through the target profile’s package management workflow, adjusting paths for the environment:

```json
{
  "dependencies": {
    "@eit-nlp/dsh-weknora-media": "file:/opt/deepseek-harness/integrations/weknora/media",
    "@eit-nlp/dsh-weknora-media-tools": "file:/opt/deepseek-harness/integrations/weknora/media/tool",
    "@eit-nlp/dsh-weknora-media-view": "file:/opt/deepseek-harness/integrations/weknora/media/view"
  }
}
```

Append @eit-nlp/dsh-weknora-media to dsh.profile.bundles to insert the Host provider and Client view. Do not insert duplicate provider/view entries manually. The server reads WEKNORA_BASE_URL, WEKNORA_API_KEY, and optional WEKNORA_TENANT_ID and WEKNORA_KNOWLEDGE_BASE_IDS.

Insert the plugin entry from preset-tool.example.yml into the plugins array of presets requiring media, and add instructions.zh.txt rules to their existing persona. Keep media tools out of the top level so other presets do not receive them automatically. Both sides can configure the same toolPrefix to distinguish these tools; the default is weknora.

Custom n8n profile configuration must precede the n8n-managed workspace directory section. Container dependency links must point to container-accessible /opt/deepseek-harness paths rather than host-only directories. After loading new packages, reload that workspace’s Harness from n8n; other services need no restart.

A profile currently supports one WeKnora media provider. Tenants must use their own profiles and keys; shared administrator credentials do not replace user isolation.

## User workflow

Select a WeKnora knowledge assistant with media enabled and ask:

- Show a drawing, specifying its filename or model.
- Play a video, specifying its name.
- Show images and videos together.

Users need no tool names, internal IDs, paths, or playback URLs. Choose a file first if several candidates cannot be distinguished. Images appear below the answer and can be enlarged; native video controls support pause, seek, and fullscreen. Reload requests the protected resource again. Playback is a user action in the card; the assistant must not claim the user finished watching merely because it attached a card.

## Supported formats and permissions

Supported images are PNG/JPEG/GIF/WebP/AVIF/BMP; supported video containers are MP4/WebM/Ogg, subject to browser codec support. This component does not transcode videos, recognize content, or generate subtitles; videos indexed by filename can still play. Media routes do not serve SVG/HTML or other documents, avoiding active content presented as images.

Only UUID file IDs are accepted, not external URLs, local paths, or arbitrary headers. Browser authentication and knowledge base authorization occur before reading bytes; unauthenticated requests return 401 and out-of-scope requests return 403. HTTP responses use private, no-store and nosniff, and forward single-range Range, Content-Range, and Content-Length. Streaming respects backpressure, and client disconnection cancels the upstream request.

knowledgeBaseIds restricts both media prepare and actual loading. When empty, scope depends on the deployment key’s server permissions. Revoking backend access also prevents historical cards from loading. Do not assign an overly privileged shared key to users with fewer permissions.

## Build and checks

These are optional external plugins in the repository, outside default profiles and root workspace package scanning. The dynamic Client uses the standard clientBundle builder; lib/client.js must exist at deployment. Run from the repository:

```sh
cd integrations/weknora/media/view
../../../../node_modules/.bin/tsdown --config tsdown.config.ts
cd ../../../..
node --test integrations/weknora/media/tests/*.test.mjs integrations/weknora/media/view/tests/*.test.mjs
```

Commit built Client files so production activation does not require rebuilding the entire frontend inside n8n. Rebuild after Client source changes; editing source alone does not make the browser compile it.

Verification should cover actual pixel loading, image enlargement, advancing video time and seeking, history reopening, unauthenticated access, and out-of-scope access. Preparing a card does not replace playback testing. Media cards add no image/video byte tokens to the model, only one tool definition, short metadata, and ordinary text retrieval. Multiple model search rounds may still add tokens.

To disable, remove media tools from presets first, then remove the provider and view. Session text remains; historical cards are hidden without the view. Presets and knowledge base workflows that never enabled this component remain unchanged.
