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
| `management-lSspjHJCWkyptTyJ` | Finance and HR presets. The selected default preset is finance. |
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

## Paths to retarget before the first start

The homes were saved with paths from the machine that packaged them. Point those paths at this checkout before the first start.

Each profile `package.json` links local plugins with `link:/data/dsh/...`. Replace `/data/dsh` with the `dsh-data` directory in this checkout.

The robot-dog, knowledge-base, and `test_lyj` profiles also link `@eit-nlp/dsh-skill2workflow` to `/opt/skill2workflow/dsh-plugins/skill2workflow`. Clone `eit-nlp-industry/skill2workflow` and point that link at the clone.

`cordis.patch.yml` sets `documentsDirectory` to a `/data/dsh/...` home. Change it to the local `DSH_HOME`.

`test_lyj` connects to Hindsight at `http://10.37.0.21:8889/mcp/default/` and fails startup when that server is down, because `failOnStartupError` is true.
