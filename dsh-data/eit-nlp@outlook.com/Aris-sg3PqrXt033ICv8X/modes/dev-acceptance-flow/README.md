# Development and acceptance coordination protocol (draft v1)

English | [中文](README.zh.md)

This directory defines the Host coordination JSON protocol and state machine. Its handoff records determine release admission. The `aris-acceptance` ledger provides a project audit trail.

## Persisted files

Paths are relative to the target project root (`project_root`).

| Path | Contents |
|---|---|
| `.flow/flow.json` | Current coordination state, replaced as one file |
| `.flow/submissions/<submission_id>.json` | Immutable submission records, appended as new files |
| `.flow/reviews/<review_id>.json` | Immutable acceptance results, appended as new files |
| `.flow/findings.json` | Mutable finding lifecycle records |
| `.flow/outbox/<action>.json` | Next Host action, such as `prompt_acceptance` |
| `.flow/outbox-done/` | Archive of delivered outbox entries |
| `.flow/dispatch/` | Pending prompts written by the file driver as JSON and text |
| `.flow/host-journal.jsonl` | Host processing log |
| `.flow/host-seen.json` | Deduplication of rejected events |
| `.development/` | Development state whose tasks remain owned by development |
| `acceptance-data/projects/<project_id>/` | Acceptance audit ledger written by acceptance tools |

After restart, the Host resumes from `flow_status` and `active_submission_id` in `.flow/flow.json`. Session ids associate records with sessions.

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

Display `acceptance_passed` and `delivery_completed` separately. Acceptance confirms review completion. Deployment requires its own successful outcome.

State transitions require all of the following evidence.

1. Validated `submission` and `review` JSON.
2. `review.submission_id === flow.active_submission_id`.
3. `review.reviewed_revision === submission.code_revision`.

## Development and acceptance handoff

Development (`development`) uses the following acceptance-waiting state.

- `state.phase = ACCEPTANCE_GATE`
- `state.status = AWAITING_ACCEPTANCE`
- Skill `flow-acceptance-handoff`

Enter `PACKAGE` only after writing a valid `submission` and receiving Host acceptance admission.
The prohibited `WAITING_FOR_APPROVAL` state must stay unused. Acceptance writes `.flow/reviews/<id>.json` as described in `aris-acceptance-preset/FLOW-REVIEW.md`.

Acceptance (`aris-acceptance`) ledger mapping:

Acceptance (`aris-acceptance`) maps verdicts to ledger operations as follows.

| Protocol verdict | Ledger operation |
|---|---|
| `passed` | `acceptance_record` with `verdict=pass`, without an error-book entry |
| `changes_required` | Each blocking finding becomes `acceptance_record` with `fail` or `error_book_add` |
| `blocked` | Write a review and any necessary explanation. A blocked review must never become a violation marked `fail` |

## Schema files

- `schemas/flow.schema.json`
- `schemas/submission.schema.json`
- `schemas/review.schema.json`
- `schemas/findings.schema.json`
- `schemas/defs.schema.json` for shared definitions

## Host validators

The pure JavaScript modules in this directory validate transitions. Callers own session creation, prompt delivery, and filesystem I/O.

| Module | Responsibility |
|---|---|
| `validate.js` | Flow, submission, and review validation, plus `ledgerPolicyForVerdict` |
| `transitions.js` | Valid transitions including `bootstrapFlow`, `applySubmission`, and `applyReview` |
| `findings.js` | Merge stable finding lifecycle records |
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

A repeated `event_id` returns `{ ok: true, ignored: true }` and preserves state.
Passing an old `submission_id` against a new `active_submission_id` returns `STALE_OR_FOREIGN_SUBMISSION`.

```sh
npm test --prefix modes/dev-acceptance-flow
```

## Minimal Host loop

`store.js` reads and writes `.flow/`. `host-loop.js` scans or polls submissions and reviews, invokes validators, and persists state and outbox entries.
Start a Web conversation with the `development` preset and the project root as cwd, then work from the PRD. `flow-host-bridge` binds that session and writes `.flow`. It creates the acceptance session after the first submission, so this workflow needs no separate `cli.js start` call.

During submission, remediation, and user waiting, a new development session in the same directory cannot replace `development_session_id`. An existing bound acceptance session retains its binding and prevents duplicate acceptance sessions. Remediation prompts prefer the original development session recorded in the outbox.

### Multiple PRDs in one directory

A project may contain several PRDs, such as `PRD.md` and `PRD-income.md`. Each cycle selects one.

1. Before opening a Web `development` session, write `.active-prd` in the project root with one relative path. It accepts `#` comments.
2. For CLI use, run `cli.js start --project-root … --prd PRD-income.md`.
3. When `.active-prd` differs from the `.flow` `prd_relpath`, auto-bind archives `.flow/` as `.flow-archive-<timestamp>` and bootstraps the new PRD only outside submission, remediation, user waiting, and delivery. An active cycle rejects an implicit PRD change with `prd_mismatch`.
4. CLI `start --force` also archives the whole `.flow/` directory before starting a cycle.

Except for `PRD.md`, the default `project_id` includes the PRD filename suffix. For example, `my-app` with `PRD-income.md` becomes `my-app-prd-income`. Development and acceptance read only the selected PRD.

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

A successful submission usually writes `prompt_acceptance` to the outbox.
A `passed` review writes `prompt_development_delivery`. A `changes_required` review writes `prompt_development_remediation`.
If the flow still names a placeholder development session, remediation stays queued. Opening a `development` Web session at the same project root lets auto-bind replace that placeholder and deliver the prompt.
A successful `start` also writes `prompt_development_start`.

## Outbox consumer

`outbox-consumer.js` reads the outbox, formats prompts through `prompt-templates.js`, and sends them through an injected SessionDriver.

| Driver | Behavior |
|---|---|
| `file` (default) | Writes `.flow/dispatch/*.json` and `.txt` |
| `memory` | Test driver |
| `stdout` | CLI debug output |
| `sdk` | Child-process Harness using JSON-RPC `session/prompt` |
| `createHostSessionControllerDriver` | In-process `sessionController.prompt` while Web owns the writer lock |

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

An external SDK `resume` may encounter the writer lock when Web already opened the Session. Mount `flow-host-bridge` with `createHostSessionControllerDriver` to use the existing process.
