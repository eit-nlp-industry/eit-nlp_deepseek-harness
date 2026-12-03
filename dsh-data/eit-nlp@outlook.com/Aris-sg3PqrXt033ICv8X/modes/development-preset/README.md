# Development mode

English | [中文](README.zh.md)

Preset id `development`. Display name 研发模式.

This profile bundle belongs to the Aris home. It contributes its own preset while preserving the shipped standard preset and the existing supervision and acceptance preset. Harness loads it through the `@deepseek-ai/dsh-agent-preset` declaration in `cordis.patch.yml` and the `dsh.profile.bundles` list in `profiles/n8n-web/package.json`. Harness no longer reads `$DSH_HOME/.agent-presets/`.

## Select the preset

After restarting this home, select 研发模式 for a new conversation. Existing conversations retain their selected preset.

## Remove the preset

Remove the `@local/dsh-development-preset` dependency and bundle entry from `profiles/n8n-web/package.json`, remove its `node_modules/@local/dsh-development-preset` link, and restart Harness. The preset directory can then be removed. Preserve `aris-acceptance-preset`.

## Mounted plugins

persona, time-context, tool-bash, tool-pwsh, tool-fs, tool-fs-search, skill-filesystem, tool-skill, command-goal, tool-goal, tool-todo, tool-web, and compaction.

The composition omits ask_user, approval, subagents, and Plugin Manager. Skills come only from this directory’s `skills/` through `includeDefaultRoots: false`. Git runs through the shell. Web verification uses the target project’s Playwright because this profile has no Playwright MCP. Report any resulting verification gap.

The PRD owns the specification. The preset leaves OpenSpec uninstalled and creates no `openspec/` directory. Tasks and tracking live in `.development/`, while review and verification results live in `artifacts/`. UI progress mirrors all of `tasks.json` through `todo_write`, with one task `in_progress` at a time.

## Acceptance admission

After `FINAL_VERIFICATION`, enter `ACCEPTANCE_GATE` with `status=AWAITING_ACCEPTANCE`, write `.flow/submissions/`, and stop. Enter `PACKAGE` only after Host acceptance admission.
The `flow-acceptance-handoff` skill owns the handoff details. The Host coordination protocol lives in `../dev-acceptance-flow/`.
`AWAITING_ACCEPTANCE` waits for acceptance results. The prohibited `WAITING_FOR_APPROVAL` state remains unused.
