# EIT 智能体目录

[English](README.md) | 中文

这些目录是本仓库里的智能体家目录。把 `DSH_HOME` 指到其中一个目录，再启动它的 `n8n-web` profile。这个 profile 名字写在家目录里；使用本仓库不需要 n8n 应用。

## 目录

下表中的每个目录都在 `dsh-data/eit-nlp@outlook.com/` 下面。

| Directory | What you get |
| --- | --- |
| `机器狗-test-POw4jOHBbPamGKJE` | 校园机器狗预设，包括 v0.3 和 v0.3.1、观察调试台，以及机器人后台任务。 |
| `Aris-sg3PqrXt033ICv8X` | 验收和开发预设。外观偏好是 `robotDog`。 |
| `EIT_knowledge_base-3UHyxEKiSqC0h75S` | 知识库预设，覆盖 EST 检索、WeKnora 和储能助手。 |
| `management-lSspjHJCWkyptTyJ` | 智能管理（人事与旧租户财务）以及独立的新租户财务预设。默认选中的预设是 finance。 |
| `claratest_fyc-3Tjs3gjjIpBRZ9AC` | v0.2 预设。 |
| `test_lyj-oH4G8va8T3fc8vCo` | Web profile，另外挂了 Hindsight MCP 客户端。 |

## 准备仓库

在仓库根目录使用 Node `^24.22.3 || >=26.13.1` 和 pnpm `11.28.5`。

```sh
pnpm install
pnpm run build
```

家目录里如果有 `.env.example`，把它复制成同一目录下的 `.env` 并填上值。`.env` 不进入版本库。

## 启动一个家目录

`dsh --profile n8n-web --help` 会打印 Web 参数。下面这条命令在本机回环地址上启动机器狗，并且不打开浏览器：

```sh
export DSH_HOME="$PWD/dsh-data/eit-nlp@outlook.com/机器狗-test-POw4jOHBbPamGKJE"
pnpm dsh --profile n8n-web --no-open --host 127.0.0.1 --port 13181
```

打开 `http://127.0.0.1:13181`。只有浏览器使用的主机名和绑定地址不同时，才加 `--trusted-host`。每个额外的名字都要单独写一次这个参数。

Ctrl+C 结束进程。一个端口只服务一个家目录；另一个家目录换一个端口启动。

启动时会登记家目录下的 `workspace` 和 `modes`。同一目录已经登记过时，沿用原来的记录。

## 仓库外面的路径

各 profile 里的本地插件链接是相对路径。`documentsDirectory` 和机器狗的数据目录从 `DSH_HOME` 解析。

机器狗、知识库和 `test_lyj` 仍把 `@eit-nlp/dsh-skill2workflow` 链接到 `/opt/skill2workflow/dsh-plugins/skill2workflow`。克隆 `eit-nlp-industry/skill2workflow`，再把这条链接指到克隆目录。

知识库 profile 把 EST 预设链到 `/data/dsh/est_knowledge_base`，把 WeKnora 插件链到 `/opt/deepseek-harness/integrations/weknora`。把这些路径改到运行 `dsh` 的机器上的安装位置。财务预设从 `integrations/feishu-mcp` 启动飞书 MCP，使用财务前先在该目录执行 `npm install`。管理 profile 为人事加载 `@deepseek-ai/dsh-feishu`，其 `feishu` 技能和 CLI 路径在整个 profile 中可用。使用人事前，在飞书插件页关联人事应用；业务命令使用 `--as bot`，只需应用凭据，无需用户登录。CLI 使用与终端共享的默认应用配置，MCP 环境变量不会配置 CLI。关联的应用必须有权访问人事多维表格。支持平台和账号设置见[飞书插件](../packages/connector/feishu/README.zh.md)。

智能管理使用 `modes/management-preset` 目录，沿用预设 ID `hr`。人事使用飞书 CLI；旧财务使用 `legacy_finance` MCP 服务和 `FEISHU_APP_ID` / `FEISHU_APP_SECRET`，其 `management-finance-funds` 技能指向原财务账本。独立的财务预设使用 `FEISHU_PRODUCTION_APP_ID` / `FEISHU_PRODUCTION_APP_SECRET` 和新租户账本。两个财务服务均使用仓库内的 MCP 集成，应用凭据不会配置人事 CLI。人事与财务共用 `management-form` / `management-text`，字段、计算和写入规则由各业务技能负责。跨业务操作逐项展示目标与授权，分别报告执行结果。

`test_lyj` 连接 `http://10.37.0.21:8889/mcp/default/` 上的 Hindsight。`failOnStartupError` 为 true，所以这台服务不在时启动会失败。
