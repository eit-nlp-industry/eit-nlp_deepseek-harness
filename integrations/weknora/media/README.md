# WeKnora media component

English | [中文](README.zh.md)

This optional component shows knowledge-base images with enlargement and plays seekable video through native controls in n8n DSH conversations. Ordinary Markdown and other presets retain their behavior.

## Components and data flow

- @eit-nlp/dsh-weknora-media is the Host provider. It stores server configuration and registers /api/weknora-media/:knowledge_id protected by connection.requestRejection.
- @eit-nlp/dsh-weknora-media-tools registers weknora_get_media only in selected presets. It verifies file ids, types, and knowledge-base scope before preparing card metadata.
- @eit-nlp/dsh-weknora-media-view displays cards below answers, supports history replay, image enlargement, and load retries, and receives no API key.

The model finds a file through existing search tools, then calls weknora_get_media. The result and persisted presentationMeta contain the file id, title, media type, and MIME. A protected same-origin route streams image and video bytes without passing them to the model or persisting them in Session JSON.

Every load rechecks GET /api/v1/knowledge/:id and GET /api/v1/knowledge/:id/preview using backend permissions and the administrator’s knowledge-base scope. Existing readonly video previews support Range, so this workflow needs no public sharing, browser-held WeKnora key, additional local copies, or MinIO changes. Sessions retain no expiring signed playback URL. Reopening a historical card reauthorizes access.

## Enable in a profile

Install the three local packages through the target profile’s package workflow using deployment-specific paths.

```json
{
  "dependencies": {
    "@eit-nlp/dsh-weknora-media": "file:/opt/deepseek-harness/integrations/weknora/media",
    "@eit-nlp/dsh-weknora-media-tools": "file:/opt/deepseek-harness/integrations/weknora/media/tool",
    "@eit-nlp/dsh-weknora-media-view": "file:/opt/deepseek-harness/integrations/weknora/media/view"
  }
}
```

Append @eit-nlp/dsh-weknora-media to dsh.profile.bundles to mount the Host provider and Client view once. The server reads WEKNORA_BASE_URL, WEKNORA_API_KEY, optional WEKNORA_TENANT_ID, and WEKNORA_KNOWLEDGE_BASE_IDS.

Insert the preset-tool.example.yml row into each preset requiring media and append instructions.zh.txt to its persona. Keep media tools scoped to those presets. Both sides can use the same custom toolPrefix, default weknora, to distinguish another tool group.

Place n8n custom profile configuration before the n8n-managed workspace directory section. Dependency links must resolve to container-visible /opt/deepseek-harness paths. After loading packages, reload that workspace’s Harness from n8n. Other services can remain running.

Each profile supports one WeKnora media provider. Separate tenants use separate profiles and keys. Shared administrator credentials cannot provide user isolation.

## User requests

Choose a media-enabled WeKnora knowledge assistant and make requests such as the following.

- Show a drawing, identified by filename or model.
- Play a named video.
- Show images and videos together.

Users can ask without tool names, internal ids, paths, or playback URLs. Disambiguate indistinguishable candidates first. Image cards support enlargement. Native video controls support pause, seeking, and fullscreen. Reload requests the protected resource again. A card attachment confirms delivery, while viewing remains a user action.

## Supported media and permissions

Supported images are PNG/JPEG/GIF/WebP/AVIF/BMP, with MP4/WebM/Ogg video subject to browser codec support. Videos indexed by filename can play without recognition. The component performs no transcoding, recognition, or subtitle generation. The route excludes SVG, HTML, and other documents to avoid serving active content as images.

The route accepts UUID file ids and rejects external URLs, local paths, and arbitrary headers. Browser authentication and base authorization precede byte access. Unauthenticated requests return 401 and out-of-scope requests return 403. Responses use private, no-store, and nosniff, forwarding single-range Range, Content-Range, and Content-Length. Streaming follows backpressure and cancels upstream work when the client disconnects.

knowledgeBaseIds limits both preparation and loading. Empty configuration delegates scope to the deployment key’s backend permissions. Revoked permissions also block historical cards. Match the shared key’s permissions to every user who can access the profile.

## Build and checks

This optional external plugin is excluded from default profiles and root workspace package discovery. Its dynamic Client uses the standard clientBundle builder, and deployment requires lib/client.js. Run these commands from the repository.

```sh
cd integrations/weknora/media/view
../../../../node_modules/.bin/tsdown --config tsdown.config.ts
cd ../../../..
node --test integrations/weknora/media/tests/*.test.mjs integrations/weknora/media/view/tests/*.test.mjs
```

Keep the built Client file in the commit so production activation needs no full n8n frontend rebuild. Rebuild after editing Client sources so the browser receives the changes.

Verification covers actual pixels, enlargement, video time progression and seeking, history reopening, unauthenticated access, and out-of-scope access. A prepared card alone cannot establish playback. Media adds a tool definition and short metadata to model context, with ordinary text retrieval. Media bytes add no model tokens. Repeated retrieval can still add tokens.

To disable, remove preset media tools first, then the provider and view. Conversation text remains, while historical cards require the view. Other presets and knowledge workflows retain their configuration.
