# EIT agent homes

English | [中文](README.zh.md)

These directories are the agent homes in this checkout. Set `DSH_HOME` to one directory and start its `n8n-web` profile. The profile name is stored in the home; this checkout does not need the n8n application.

## Homes

Each directory below is under `dsh-data/eit-nlp@outlook.com/`.

| Directory | What you get |
| --- | --- |
| `机器狗-test-POw4jOHBbPamGKJE` | Campus robot-dog presets, including v0.3 and v0.3.1, the vision consoles, and background robot jobs. |
| `Aris-sg3PqrXt033ICv8X` | Acceptance and development presets. The appearance preference is `robotDog`. |
| `EIT_knowledge_base-3UHyxEKiSqC0h75S` | Knowledge presets for EST retrieval, WeKnora, and the energy assistant. |
| `management-lSspjHJCWkyptTyJ` | Smart management (HR and legacy-tenant finance) and a separate current-tenant finance preset. The selected default preset is finance. |
| `claratest_fyc-3Tjs3gjjIpBRZ9AC` | The v0.2 preset. |
| `test_lyj-oH4G8va8T3fc8vCo` | The web profile plus a Hindsight MCP client. |

## Prepare the checkout

From the repository root, use Node `^24.22.3 || >=26.13.1` and pnpm `11.28.5`.

```sh
pnpm install
pnpm run build
```

When a home contains `.env.example`, copy it to `.env` in that same directory and fill the empty values. `.env` is not committed.

## Start one home

`dsh --profile n8n-web --help` prints the web flags. This invocation serves the robot-dog home on loopback without opening a browser:

```sh
export DSH_HOME="$PWD/dsh-data/eit-nlp@outlook.com/机器狗-test-POw4jOHBbPamGKJE"
pnpm dsh --profile n8n-web --no-open --host 127.0.0.1 --port 13181
```

Open `http://127.0.0.1:13181`. Add `--trusted-host` only when the browser uses a different host name from the bind address. Repeat the flag for each extra name.

Ctrl+C stops the process. One port serves one home; start another home on another port.

Startup registers the home directories `workspace` and `modes`. A directory that is already registered keeps that record.

## Paths outside this checkout

Local plugin links are relative to each profile. `documentsDirectory` and the robot-dog data directories resolve from `DSH_HOME`.

The robot-dog, knowledge-base, and `test_lyj` profiles link `@eit-nlp/dsh-skill2workflow` to `/opt/skill2workflow/dsh-plugins/skill2workflow`. Clone `eit-nlp-industry/skill2workflow` and point that link at the clone.

The knowledge-base profile links EST presets under `/data/dsh/est_knowledge_base` and WeKnora plugins under `/opt/deepseek-harness/integrations/weknora`. Point each path at the installation on the machine that runs `dsh`. The finance preset launches Feishu MCP from `integrations/feishu-mcp`; run `npm install` there before using finance. The management profile loads `@deepseek-ai/dsh-feishu` for HR. Its `feishu` skill and CLI path are available profile-wide. Link the HR app on the Feishu plugin page before using HR; commands use `--as bot`, which needs app credentials and no user sign-in. The CLI uses its own default app configuration, shared with the terminal; the MCP environment variables do not configure it. The linked app must have access to the HR base. See the [Feishu plugin](../packages/connector/feishu/README.md) for supported platforms and account setup.

Smart management uses the `modes/management-preset` directory and retains preset ID `hr`. HR uses the Feishu CLI; legacy finance uses the `legacy_finance` MCP server with `FEISHU_APP_ID` / `FEISHU_APP_SECRET`. Its `management-finance-funds` skill targets the original finance base. The independent finance preset uses `FEISHU_PRODUCTION_APP_ID` / `FEISHU_PRODUCTION_APP_SECRET` and its current-tenant base. Both finance servers use the repository MCP integration. Their app credentials do not configure the HR CLI. HR and finance share `management-form` / `management-text`; business skills own fields, calculations, and writes. Cross-domain operations show each target and authorization and report results separately.

`test_lyj` connects to Hindsight at `http://10.37.0.21:8889/mcp/default/` and fails startup when that server is down, because `failOnStartupError` is true.
