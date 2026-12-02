# Development mode

English | [中文](README.zh.md)

Preset ID: `development`. Display name: 研发模式.

This is a profile bundle for the Aris home. It does not replace the repository’s standard preset or change the existing supervision and acceptance preset. DeepSeek Harness does not read `$DSH_HOME/.agent-presets/`. This directory inserts an `@deepseek-ai/dsh-agent-preset` declaration through `cordis.patch.yml`, mounted by `dsh.profile.bundles` in `profiles/n8n-web/package.json`.

## Selection

Restart the Harness for this home, then select “研发模式” in the new-session mode list. Existing open sessions retain their preset.

## Removal

Remove the `@local/dsh-development-preset` dependency and bundle entry from `profiles/n8n-web/package.json`, remove the `node_modules/@local/dsh-development-preset` link, and restart Harness. This directory can then be deleted. Leave `aris-acceptance-preset` intact.

## Mounted plugins

persona, time-context, tool-bash, tool-pwsh, tool-fs, tool-fs-search, skill-filesystem, tool-skill, command-goal, tool-goal, tool-todo, tool-web, compaction.

There is no ask_user, approval, subagent, or plugin manager. Skills load only from this directory’s `skills/` (`includeDefaultRoots: false`). Git runs through shell. This profile has no Playwright MCP; use the target project’s Playwright for Web verification, or report the verification gap in the final report.

The PRD is the sole specification. The preset does not install OpenSpec or create `openspec/` in the target project. Tasks and tracking go in `.development/`; review and verification results go in `artifacts/`. UI progress is a complete `todo_write` mirror of `tasks.json`, with exactly one item `in_progress`.

## Acceptance gate

After `FINAL_VERIFICATION`, enter `ACCEPTANCE_GATE` (`status=AWAITING_ACCEPTANCE`), write `.flow/submissions/`, and stop; **do not enter `PACKAGE` before host acceptance authorizes release**. See skill `flow-acceptance-handoff` for handoff details and `../dev-acceptance-flow/` for the host protocol. `AWAITING_ACCEPTANCE` is not human approval and differs from the prohibited `WAITING_FOR_APPROVAL`.
