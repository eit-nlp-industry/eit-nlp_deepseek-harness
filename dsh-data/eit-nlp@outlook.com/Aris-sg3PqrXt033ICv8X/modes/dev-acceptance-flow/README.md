# Development and acceptance coordination protocol (draft v1)

English | [中文](README.zh.md)

This directory defines the host coordinator’s minimal JSON protocol and state machine. This protocol holds authoritative handoff data; the `aris-acceptance` ledger serves only as a per-project audit trail and does not authorize host release.

## Files on disk

Paths are relative to the target project root (`project_root`):

| Path | Contents |
|---|---|
| `.flow/flow.json` | Current coordination state, overwritten as one file |
| `.flow/submissions/<submission_id>.json` | Immutable submission records; append new files only |
| `.flow/reviews/<review_id>.json` | Immutable acceptance results; append new files only |
| `.flow/findings.json` | Mutable lifecycle table for stable findings |
| `.flow/outbox/<action>.json` | Next action written by the host loop, such as `prompt_acceptance` |
| `.flow/outbox-done/` | Archive of delivered outbox entries |
| `.flow/dispatch/` | Prompts queued by the file driver, in JSON and TXT |
| `.flow/host-journal.jsonl` | Host processing log |
| `.flow/host-seen.json` | Deduplication of rejected events |
| `.development/` | Existing development state; this protocol does not copy tasks |
| `acceptance-data/projects/<project_id>/` | Acceptance ledger audit written by acceptance tools |

After restarting, the host recovers from `flow_status` and `active_submission_id` in `.flow/flow.json`; session IDs provide correlation and are not independent state sources.

## State machine

```
                    ┌──────────────────────┐
                    │     bootstrapping    │
                    └──────────┬───────────┘
                               │ 会话与 project_id 就绪
                               ▼
                    ┌──────────────────────┐
           ┌───────►│      developing      │◄──────────────┐
           │        └──────────┬───────────┘               │
           │                   │ 研发需用户澄清              │ 用户已回复
           │                   ▼                           │
           │        ┌──────────────────────┐               │
           │        │    awaiting_user     │───────────────┘
           │        └──────────────────────┘
           │                   │ 最终自检通过并写出 submission
           │                   ▼
           │        ┌──────────────────────┐
           │        │ awaiting_acceptance  │
           │        └──────────┬───────────┘
           │         ┌─────────┼─────────┐
           │         │         │         │
           │    blocked   changes_   passed
           │         │    required       │
           │         ▼         ▼         ▼
           │  awaiting_user  remediating  acceptance_passed
           │  或 failed_     │                │
           │  terminal       │ 新 submission   │ 宿主放行 PACKAGE
           │                 └──────┐         ▼
           │                        │    delivering
           │                        │         │
           │                        │         ▼
           │                        │  delivery_completed
           │                        │
           │     超 max_remediation_rounds
           │                        ▼
           │                 needs_manual
           └──── 未超轮次且继续开发 ─┘
```

Display `acceptance_passed` and `delivery_completed` separately; acceptance does not imply successful deployment.

Chat messages saying “passed” or “complete” must not trigger transitions. Valid transitions require:

1. Validated `submission` / `review` JSON.
2. `review.submission_id === flow.active_submission_id`.
3. `review.reviewed_revision === submission.code_revision`.

## Development and acceptance contracts

Development (`development`) supports waiting for acceptance:

- `state.phase = ACCEPTANCE_GATE`
- `state.status = AWAITING_ACCEPTANCE`
- Skill: `flow-acceptance-handoff`

Do not enter `PACKAGE` before writing a valid `submission`. Do not reuse the prohibited `WAITING_FOR_APPROVAL`. Acceptance must write `.flow/reviews/<id>.json` (see `aris-acceptance-preset/FLOW-REVIEW.md`).

Acceptance (`aris-acceptance`) ledger mapping:

| Protocol `verdict` | Ledger call |
|---|---|
| `passed` | `acceptance_record` with `verdict=pass`; do not record an error-book entry |
| `changes_required` | Each blocking finding becomes `acceptance_record` with `fail`, or `error_book_add` |
| `blocked` | **Never** record a violation as `fail`; write only the review and, if needed, an ordinary explanation |

## Schema files

- `schemas/flow.schema.json`
- `schemas/submission.schema.json`
- `schemas/review.schema.json`
- `schemas/findings.schema.json`
- `schemas/defs.schema.json` (shared definitions)

## Host validators

Executable guards are plain JS modules in this directory. They **do not** create sessions, send `prompt`, or write files; callers own I/O.

| Module | Responsibility |
|---|---|
| `validate.js` | Validate flow / submission / review fields; `ledgerPolicyForVerdict` |
| `transitions.js` | Valid transitions including `bootstrapFlow`, `applySubmission`, and `applyReview` |
| `findings.js` | Merge lifecycles for stable findings |
| `index.js` | Public exports |

```js
import {
  bootstrapFlow,
  applySubmission,
  applyReview,
  applyStartDelivery,
  applyDeliveryCompleted,
} from '@local/dsh-dev-acceptance-flow'

const boot = bootstrapFlow({
  project_id: 'todo-demo',
  project_root: '/projects/todo-demo',
  development_session_id: 'sess-dev',
  acceptance_session_id: 'sess-acc',
})

const submitted = applySubmission({
  flow: boot.flow,
  submission, // 已按 schema 写出的对象
  findings: boot.findings,
})
if (!submitted.ok) throw new Error(submitted.message)

const reviewed = applyReview({
  flow: submitted.flow,
  submission,
  review,
  findings: submitted.findings,
})
// reviewed.action: acceptance_passed | remediating | acceptance_blocked | needs_manual
// reviewed.ledgerPolicy: 是否允许写验收账本违约
```

A repeated `event_id` returns `{ ok: true, ignored: true }` without changing state. A passing review for an old `submission_id` against a new `active_submission_id` returns `STALE_OR_FOREIGN_SUBMISSION`.

```sh
npm test --prefix modes/dev-acceptance-flow
```

## Minimal host loop

`store.js` reads and writes `.flow/`; `host-loop.js` scans or polls `submissions/` and `reviews/`, calls validators, and writes state and outbox entries. **Recommended automatic workflow**: create a Web UI session using the `development` preset, set cwd to the project root, and work from the PRD. `flow-host-bridge` binds the session and writes `.flow` automatically; the first submission creates the acceptance session. Running `cli.js start` separately is unnecessary.

**Session affinity**: during submission, remediation, or user clarification, a new development session in the same directory cannot replace `development_session_id`. An existing bound acceptance session is retained instead of being rebound or duplicated. Remediation prompts prefer the original development session recorded in the outbox.

### Multiple PRDs in one directory

A project directory may contain multiple PRDs, such as `PRD.md` and `PRD-income.md`; each cycle uses exactly one:

1. Web UI: before starting, write `.active-prd` in the project root with one relative path; `#` comments are allowed. Then open a `development` session.
2. CLI: `cli.js start --project-root … --prd PRD-income.md`
3. Host auto-bind: if `.active-prd` differs from `.flow`’s `prd_relpath` and no submission, remediation, clarification, or delivery is active, archive the old `.flow/` as `.flow-archive-<timestamp>` and bootstrap from the new PRD. Active cycles reject an implicit PRD change with `prd_mismatch`.
4. CLI `start --force` also archives the entire `.flow/` before starting a new cycle.

By default, `project_id` includes a suffix from the PRD filename, except for `PRD.md`: directory `my-app` with `PRD-income.md` becomes `my-app-prd-income`. Development and acceptance read only the selected PRD.

```sh
# 可选：脚本化登记（一般不需要）
node modes/dev-acceptance-flow/cli.js start \
  --project-root /path/to/todo-demo \
  --prd PRD.md \
  --project-id todo-demo

# 查看协调状态
node modes/dev-acceptance-flow/cli.js status --project-root /path/to/todo-demo

# 手工初始化（已有研发会话 id 时；--acc-session 可选）
node modes/dev-acceptance-flow/cli.js init \
  --project-root /path/to/todo-demo \
  --project-id todo-demo \
  --dev-session sess-dev

# 研发写出 .flow/submissions/sub-001.json 后扫一次
node modes/dev-acceptance-flow/cli.js once --project-root /path/to/todo-demo

# 持续监听
node modes/dev-acceptance-flow/cli.js watch --project-root /path/to/todo-demo

# 查看状态
node modes/dev-acceptance-flow/cli.js status --project-root /path/to/todo-demo
```

A successful submission normally emits `prompt_acceptance`. Acceptance `passed` emits `prompt_development_delivery`; `changes_required` emits `prompt_development_remediation`. If the flow still holds a placeholder development session, remediation remains queued; creating a Web UI `development` session in the same project root lets `auto-bind` rebind and deliver it. A successful `start` also writes `prompt_development_start`.

## Outbox consumer

`outbox-consumer.js` reads the outbox, builds messages with `prompt-templates.js`, and sends them through an injectable SessionDriver:

| Driver | Behavior |
|---|---|
| `file` (default) | Write `.flow/dispatch/*.json` and `.txt` |
| `memory` | Tests |
| `stdout` | CLI diagnostic output |
| `sdk` | Child Harness process, using real JSON-RPC `session/prompt` |
| `createHostSessionControllerDriver` | Same-process `sessionController.prompt` when Web UI holds the lock |

```sh
# 校验交接 + 投递 outbox（file driver）
node modes/dev-acceptance-flow/cli.js cycle --project-root /path/to/project

# 真实 session/prompt（需 DSH_HOME；profile 默认 n8n-web）
DSH_HOME=/data/dsh/eit-nlp@outlook.com/Aris-sg3PqrXt033ICv8X \
  node modes/dev-acceptance-flow/cli.js cycle \
  --project-root /path/to/project \
  --driver sdk

# 投递后等待 agent idle
node modes/dev-acceptance-flow/cli.js outbox --project-root /path/to/project --driver sdk --wait-idle
```

```js
import {
  createSdkSessionDriver,
  createHostSessionControllerDriver,
  runHostCycle,
} from '@local/dsh-dev-acceptance-flow'

// A. 自动化：SDK 子进程 → session/prompt
const sdk = createSdkSessionDriver({
  dshHome: process.env.DSH_HOME,
  profile: 'n8n-web',
  cwd: projectRoot,
})
await runHostCycle({ projectRoot, driver: sdk })
await sdk.close()

// B. Web 同进程：Cordis 里注入 sessionController
const host = createHostSessionControllerDriver(ctx.sessionController)
await runHostCycle({ projectRoot, driver: host })
```

When Web UI already has the same Session open, external SDK `resume` may encounter a writer lock. Mount `flow-host-bridge` (`createHostSessionControllerDriver`) instead of competing for the lock from a second process.
